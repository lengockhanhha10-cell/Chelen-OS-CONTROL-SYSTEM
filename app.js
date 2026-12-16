"use strict";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const html = (q, v) => ($(q).innerHTML = v);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const people = ["Halen", "Cherry", "Vivian", "Tia"],
  role = (u) => (u === "Halen" ? "Administrator" : "Standard User");
const avatar = (u) => `<img class="avatar" alt="${u}" src="${u}.jpg">`;
let user, toastId;
function notify(message) {
  $("#toast").textContent = message;
  $("#toast").className = "show";
  clearTimeout(toastId);
  toastId = setTimeout(() => ($("#toast").className = ""), 3400);
}
html(
  "#flower",
  Array.from(
    { length: 8 },
    (_, i) =>
      `<ellipse cy="-10" ry="9" rx="4.5" transform="rotate(${45 * i})"/>`,
  ).join(""),
);
all("[data-icon]").forEach((e) => (e.innerHTML = icons[e.dataset.icon]));
html(
  "#login",
  `<strong>${$("header strong").innerHTML.replace('id="flower"', 'class="flower"')}</strong>
<div class="hour"></div><div class="day"></div><h1>Who's using Chelen OS?</h1>
<div class="profiles">${people.map((u) => `<button onclick="enter('${u}')">${avatar(u)}<b>${u}</b><small>${role(u)}</small></button>`).join("")}</div>
<small>User access simulation · Select a profile to sign in</small>`,
);
function enter(u) {
  user = u;
  html(
    "#tools",
    `<button title="Settings" onclick="launch('settings')">${icons["settings-2"]}Settings</button><button title="Task Manager" onclick="launch('tasks')">${icons.activity}Task Manager</button><button title="Switch User" onclick="switchUser()">${avatar(u)}<span>${u}</span></button>`,
  );
  $("#login").inert = true;
  $("#desktop").inert = false;
}
function switchUser() {
  for (const id of ["settings", "tasks"]) if (windows[id]) closeWin(id);
  $("#toast").className = "";
  user = null;
  $("#desktop").inert = true;
  $("#login").inert = false;
}
function tick() {
  const now = new Date();
  $(".hour").textContent = $("#clock").textContent = now
    .toTimeString()
    .slice(0, 5);
  $(".day").textContent = $("#date").textContent = now.toLocaleDateString(
    "en-US",
    { dateStyle: "full" },
  );
}
tick();
setInterval(tick, 1000);
async function weather() {
  try {
    const { temperature_2m: t, weather_code: c } = (
      await (
        await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=21.03&longitude=105.85&current=temperature_2m,weather_code",
          { signal: AbortSignal.timeout(9000) },
        )
      ).json()
    ).current;
    const [icon, name] =
      c === 0
        ? ["sun", "Clear"]
        : c <= 3
          ? ["cloud", "Cloudy"]
          : c <= 48
            ? ["cloud-fog", "Fog"]
            : c >= 95
              ? ["cloud-lightning", "Storm"]
              : (c >= 71 && c <= 77) || c >= 85
                ? ["cloud-snow", "Snow"]
                : ["cloud-rain", "Rain"];
    html("#weather", icons[icon] + `Hanoi · ${Math.round(t)}°C · ${name}`);
  } catch {
    html("#weather", icons["cloud-off"] + " Hanoi · Weather unavailable");
  }
}
weather();
setInterval(weather, 900000);

const apps = { music: "Jisoo Music", cinema: "Cinema" },
  names = { ...apps, settings: "Settings", tasks: "Task Manager" };
const ram = { music: 128, cinema: 256 },
  symbols = { music: "audio-lines", cinema: "clapperboard" };
const windows = {},
  active = () => Object.keys(windows).filter((id) => apps[id]);
let z = 1,
  released = "";
html(
  "#dock",
  Object.keys(apps)
    .map(
      (id) =>
        `<button id="dock-${id}" onclick="launch('${id}')">${icons[symbols[id]]}${apps[id]}</button>`,
    )
    .join(""),
);
function sync() {
  const running = active();
  for (const id in apps)
    $("#dock-" + id).classList.toggle("running", !!windows[id]);
  $("#count").textContent =
    running.length + " App" + (running.length === 1 ? "" : "s") + " Running";
  if ($("#memory")) memory();
  if ($("#rr")) schedule();
}
function fit(w, x, y, width, height) {
  if (w.classList.contains("max")) return;
  const bound = (x, m) => Math.min(Math.max(0, x), Math.max(0, m));
  Object.assign(w.style, {
    width: Math.min(width, innerWidth) + "px",
    height: Math.min(height, innerHeight - 166) + "px",
  });
  w.style.left = bound(x, innerWidth - w.offsetWidth) + "px";
  w.style.top =
    Math.max(66, bound(y, innerHeight - 93 - w.offsetHeight)) + "px";
}
onresize = () =>
  Object.values(windows).forEach((w) =>
    fit(w, w.offsetLeft, w.offsetTop, w.offsetWidth, w.offsetHeight),
  );
function launch(id, background = false) {
  let w = windows[id];
  if (w) {
    if (!background) {
      all("#tools button")
        .find((b) => b.title === names[id])
        ?.classList.remove("selected");
      w.hidden = false;
      w.style.zIndex = ++z;
      if (id === "tasks" && !$("#rr") && taskTab === 0) taskPage(0);
    }
    return;
  }
  w = windows[id] = document.createElement("div");
  w.id = id;
  w.className = "win";
  w.innerHTML = `<div class="bar"><b>${names[id]}</b><div>${["Minimize", "Maximize", "Close"].map((v, i) => `<button title="${v}">${icons[["minus", "square", "x"][i]]}</button>`).join("")}</div></div><div class="content"></div><div class="grip"></div>`;
  $("#windowLayer").append(w);
  const width = { music: 475, cinema: 830, settings: 730, tasks: 820 }[id],
    height = id === "cinema" ? 650 : 680;
  fit(
    w,
    id === "music" ? innerWidth * 0.12 : (innerWidth - width) / 2 + 35,
    Math.max(75, (innerHeight - height) / 2),
    width,
    height,
  );
  w.style.zIndex = ++z;
  w.onfocusin = () => {
    if (+w.style.zIndex !== z) w.style.zIndex = ++z;
  };
  w.onpointerdown = (e) => {
    w.style.zIndex = ++z;
    const resize = e.target.matches(".grip");
    if (
      w.matches(".max") ||
      e.target.closest("button") ||
      !(resize || e.target.closest(".bar"))
    )
      return;
    const { offsetLeft: x, offsetTop: y, offsetWidth: a, offsetHeight: b } = w;
    w.setPointerCapture(e.pointerId);
    w.onpointermove = (m) => {
      let dx = m.clientX - e.clientX,
        dy = m.clientY - e.clientY;
      if (resize)
        fit(
          w,
          x,
          y,
          Math.max(355, Math.min(innerWidth - x, a + dx)),
          Math.max(260, Math.min(innerHeight - y - 94, b + dy)),
        );
      else fit(w, x + dx, y + dy, a, b);
    };
    w.onlostpointercapture = () => (w.onpointermove = null);
  };
  const [min, max, exit] = w.querySelectorAll(".bar button");
  min.onclick = () => {
    if (id === "tasks") {
      taskPage(taskTab);
      stopSim();
      if (!taskTab) html("#stage", "");
    }
    if (!apps[id]) {
      const tool = all("#tools button").find((b) => b.title === names[id]);
      tool.classList.add("selected");
    }
    const box = w.getBoundingClientRect();
    w.hidden = true;
    const ghost = document.createElement("div");
    ghost.className = "ghost";
    Object.assign(ghost.style, {
      left: box.left + "px",
      top: box.top + "px",
      width: box.width + "px",
      height: box.height + "px",
    });
    $("#windowLayer").append(ghost);
    ghost.animate(
      [
        { opacity: 0.65 },
        { opacity: 0, transform: "translateY(35vh) scale(.18)" },
      ],
      200,
    ).onfinish = () => ghost.remove();
  };
  max.onclick = () => {
    const before = w.getBoundingClientRect(),
      large = w.classList.toggle("max");
    if (!large) onresize();
    max.title = large ? "Restore" : "Maximize";
    max.innerHTML = icons[large ? "copy" : "square"];
    const after = w.getBoundingClientRect();
    w.animate(
      [
        {
          transformOrigin: "0 0",
          transform: `translate(${before.x - after.x}px,${before.y - after.y}px) scale(${before.width / after.width},${before.height / after.height})`,
        },
        { transformOrigin: "0 0", transform: "none" },
      ],
      210,
    );
  };
  exit.onclick = () => closeWin(id);
  if (id === "music") musicUI();
  if (id === "cinema") cinemaUI();
  if (id === "settings") settingsUI();
  if (id === "tasks") taskUI();
  w.hidden = background;
  if (apps[id]) runtimeControl.opened(id);
  sync();
}
function closeWin(id) {
  const w = windows[id];
  all("#tools button")
    .find((b) => b.title === names[id])
    ?.classList.remove("selected");
  if (id === "tasks") stopSim();
  if (apps[id]) {
    const media = id === "music" ? audio : video;
    media.pause();
    media.removeAttribute("src");
    media.load();
    released =
      names[id] + " closed successfully. " + ram[id] + " MB RAM released.";
    notify(released);
  }
  delete windows[id];
  w.inert = true;
  w.remove();
  sync();
  if (!w.hidden && user) {
    const ghost = document.createElement("div");
    ghost.className = "ghost";
    ghost.style.cssText = w.style.cssText;
    if (w.classList.contains("max")) ghost.classList.add("max");
    $("#windowLayer").append(ghost);
    ghost.animate(
      [{ opacity: 0.7 }, { opacity: 0, transform: "scale(.93)" }],
      160,
    ).onfinish = () => ghost.remove();
  }
  if (id === "music") players();
  if (apps[id]) runtimeControl.closed(id);
}
sync();

const video = document.createElement("video");
let film = 0;
const movies = [
  ["bunny", "Big Buck Bunny", "Comedy", "9:56"],
  ["sintel", "Sintel", "Fantasy", "14:48"],
  ["spring", "Spring", "Adventure", "7:44"],
];
video.controls = true;
video.playsInline = true;
video.onerror = () => {
  if (video.getAttribute("src"))
    notify("Movie unavailable. Check the extracted files and browser codecs.");
};
function cinemaUI() {
  html(
    "#cinema .content",
    `<div class="films">${movies.map(([key, name, genre, d], i) => `<button onclick="screenFilm(${i},true)"><img src="${key}.jpg" alt=""><div>${name}<small>${genre} · ${d}</small></div></button>`).join("")}</div>`,
  );
  $("#cinema .content").prepend(video);
  screenFilm(film);
}
function screenFilm(i, play = false) {
  film = i;
  const [key, title] = movies[i];
  if (video.getAttribute("src") !== key + ".mp4") {
    video.poster = key + ".jpg";
    video.src = key + ".mp4";
    video.title = title;
  }
  all(".films button").forEach((b, j) =>
    b.classList.toggle("selected", i === j),
  );
  if (play)
    video.play().catch((e) => {
      if (e.name !== "AbortError")
        notify("Use the video controls to play this movie.");
    });
}
const settings = [
  "File Management",
  "Memory Management",
  "Device Management",
  "Security",
];
const hints = [
  "Save, rename or move a file.",
  "Show how much RAM an app releases when it closes.",
  "Select an output device or inspect a print queue.",
  "Give one user permission to edit a shared file.",
];
function tabs(labels, fn, symbols = []) {
  return `<div class="tabs">${labels.map((label, i) => `<button onclick="${fn}(${i})">${icons[symbols[i]] || ""}${label}</button>`).join("")}</div>`;
}
function settingsUI() {
  html(
    "#settings .content",
    tabs(settings, "page", [
      "folder",
      "memory-stick",
      "headphones",
      "shield-check",
    ]) + '<div id="pane"></div>',
  );
  page(0);
}
function page(i) {
  all("#settings .tabs button").forEach((b, j) =>
    b.classList.toggle("selected", j === i),
  );
  html("#pane", `<p>${hints[i]}</p><div id="view"></div>`);
  [
    files,
    () => {
      html("#view", '<div id="memory"></div>');
      memory();
    },
    devices,
    security,
  ][i]();
}
const key = "chelen.v3.files";
const seed = [
  [
    "Chelen Project",
    "Chelen OS 3.0\nOperating Systems presentation\nTeam: Halen, Cherry, Vivian and Tia",
  ],
  ["Playlist", tracks.map((t) => t[0]).join("\n")],
  ["Movie List", movies.map((m) => m[1]).join("\n")],
  ["Music Notes", "JISOO and BLACKPINK · Preview playlist"],
].map(([name, text], id) => ({
  name: name + ".txt",
  text,
  folder: id === 3 ? "Documents" : "Shared",
  access: [],
}));
function read() {
  return JSON.parse(localStorage.getItem(key)) || seed;
}
function write(data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    notify("Storage unavailable. Changes were not saved.");
    return false;
  }
}
if (!localStorage.getItem(key)) write(seed);
let selected = 0,
  target = "Cherry";
const admin = () => user === "Halen";
const can = (f) => admin() || f.access.includes(user);
const pick = (fn) =>
  `<select aria-label="Shared File" onchange="selected=+this.value;${fn}()">${read()
    .map(
      (f, i) =>
        `<option value="${i}" ${i === selected ? "selected" : ""}>${f.folder}/${esc(f.name)}</option>`,
    )
    .join("")}</select>`;
function files() {
  const f = read()[selected];
  html(
    "#view",
    `<div class="times">Shared File<b class="${can(f) ? "green" : "blue"}">${user} · ${admin() ? "Full Access" : can(f) ? "Can Edit" : "Read Only"}</b></div>${pick("files")}
 <label>Contents<textarea>${esc(f.text)}</textarea></label>
 <button class="primary" onclick="edit('Save')">Save</button><hr>
 <div class="pair"><label>File name<input id="filename" value="${esc(f.name)}"></label><label>Folder<select id="folder">${["Shared", "Documents"].map((n) => `<option ${f.folder === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
 <div class="pair"><button class="secondary" onclick="edit('Rename')">Rename</button><button class="secondary" onclick="edit('Move')">Move</button></div>`,
  );
}
function edit(action) {
  const data = read(),
    f = data[selected];
  if (!can(f))
    return notify(
      action === "Save"
        ? "Access Denied\nYou have read-only access."
        : "Permission Denied\nYou do not have permission to edit this shared file.",
    );
  if (action === "Save") f.text = $("textarea").value;
  if (action === "Rename") {
    let n = $("#filename").value.trim();
    if (!n || /[\\/]/.test(n) || n.length > 100)
      return notify("Enter a valid file name.");
    f.name = /\.txt$/i.test(n) ? n : n + ".txt";
  }
  if (action === "Move") f.folder = $("#folder").value;
  if (
    data.some(
      (g) =>
        g !== f &&
        g.folder === f.folder &&
        g.name.toLowerCase() === f.name.toLowerCase(),
    )
  )
    return notify("A file with this name already exists.");
  if (!write(data)) return;
  const draft = $("textarea").value;
  files();
  $("textarea").value = draft;
  notify(
    "File " +
      { Save: "saved", Rename: "renamed", Move: "moved" }[action] +
      " successfully.",
  );
}
function security() {
  const f = read()[selected],
    granted = f.access.includes(target);
  html(
    "#view",
    `<div class="panel">${avatar(user)}<div class="info">Current User · ${user}<small>${role(user)} · ${admin() ? "Full Access" : can(f) ? "Can Edit" : "Read Only"}</small></div><small>Access Control Simulation</small></div>
 Shared File${pick("security")}User Access
 ${people
   .slice(1)
   .map(
     (u) =>
       `<button class="track ${admin() && target === u ? "selected" : ""}" ${admin() ? "" : "disabled"} onclick="target='${u}';security()">${avatar(u)}<div class="info">${u}<small>${role(u)}</small></div>${f.access.includes(u) ? '<b class="green">Can Edit</b>' : '<b class="blue">Read Only</b>'}</button>`,
   )
   .join("")}
 ${admin() ? `<div class="pair controls"><button class="primary" onclick="grant(true)" ${granted ? "disabled" : ""}>Grant Edit Permission</button><button class="secondary" onclick="grant(false)" ${granted ? "" : "disabled"}>Revoke Edit Permission</button></div>` : "<p>Only Halen can change permissions.</p>"}`,
  );
}
function grant(yes) {
  if (!admin()) return;
  const data = read(),
    f = data[selected];
  f.access = f.access.filter((n) => n !== target);
  if (yes) f.access.push(target);
  if (!write(data)) return;
  security();
  notify(
    (yes ? "Permission Granted" : "Permission Revoked") +
      "\n" +
      target +
      (yes ? " can now edit " : " can no longer edit ") +
      f.name +
      ".",
  );
}
function memory() {
  const used = active().reduce((n, id) => n + ram[id], 0);
  html(
    "#memory",
    `<h2>Simulated Memory Management</h2><div class="pair">${["Total", "Used", "Available"].map((t, i) => `<div class="panel"><small>${t} RAM</small><b>${[4096, used, 4096 - used][i]} MB</b></div>`).join("")}</div>
 <div class="meter"><div style="width:${used / 40.96}%"></div></div>
 ${Object.keys(apps)
   .map(
     (id) =>
       `<div class="panel">${icons[symbols[id]]}<b class="info">${apps[id]}</b>${windows[id] ? ram[id] : 0} MB${windows[id] ? `<button class="secondary" onclick="closeWin('${id}')">Close</button>` : " · Closed"}</div>`,
   )
   .join("")}<p class="green">${released}</p>`,
  );
}
async function devices() {
  const view = $("#view");
  view.innerHTML = "<p>Checking audio outputs…</p>";
  let reason = "This browser does not support audio output selection.";
  try {
    if (
      audio.setSinkId &&
      video.setSinkId &&
      navigator.mediaDevices?.enumerateDevices
    ) {
      const outputs = (await navigator.mediaDevices.enumerateDevices()).filter(
        (d) => d.kind === "audiooutput" && d.deviceId,
      );
      if (outputs.length) {
        view.innerHTML = `<label>Output for both apps<select id="outputs">${outputs.map((d, i) => `<option value="${i}" ${audio.sinkId === d.deviceId ? "selected" : ""}>${esc(d.label || "Audio output " + (i + 1))}</option>`).join("")}</select></label><button class="primary">Apply Output</button>`;
        view.querySelector("button").onclick = async () => {
          const id = outputs[view.querySelector("select").value].deviceId,
            old = audio.sinkId;
          try {
            await audio.setSinkId(id);
            await video.setSinkId(id);
            notify("Output applied to both apps.");
          } catch (e) {
            await audio.setSinkId(old).catch(() => {});
            queue(view, "Audio routing failed · " + e.name);
          }
        };
        return;
      }
      reason =
        "No audio outputs exposed. Check browser permissions and connected devices.";
    }
  } catch (e) {
    reason = "Audio access failed · " + e.name;
  }
  queue(view, reason);
}
async function queue(view, reason) {
  view.innerHTML = `<p>${esc(reason)}</p><h2>Print queue</h2><div class="panel">Checking…</div><button class="secondary" onclick="page(2)">Refresh</button>`;
  const panel = view.querySelector(".panel");
  try {
    const rows = await (
      await fetch("/queue", { headers: { "X-Chelen": "queue" } })
    ).json();
    panel.textContent = rows.error
      ? rows.error
      : rows.join("\n") || "No pending print jobs.";
  } catch {
    panel.textContent =
      "Cannot reach the local print service. Start python3 run.py.";
  }
}
