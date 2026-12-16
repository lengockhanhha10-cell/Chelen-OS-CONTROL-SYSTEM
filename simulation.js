"use strict";
const topics = [
  "Process Scheduling",
  "Deadlock",
  "Resource Ordering Convention",
  "Possible Starvation",
];
let taskTab = 0,
  timer,
  rr,
  step,
  aging,
  startTime;
const stamp = (n) => Number(n.toFixed(1)) + "s";
const badge = (id) => (id ? icons[symbols[id]] + apps[id] : "—");
const card = (id, state, color, note = "") =>
  `<div class="panel process">${badge(id)}<b class="${color}">${state}</b><small>${note}</small></div>`;
function taskUI() {
  html(
    "#tasks .content",
    '<div class="label">Operating System Simulation</div>' +
      tabs(["Scheduling", "Deadlock", "Convention", "Starvation", "Control System"], "taskPage") +
      '<div id="stage"></div>',
  );
  taskPage(0);
}
function stopSim() {
  clearInterval(timer);
  timer = null;
}
function taskPage(i) {
  stopSim();
  taskTab = i;
  step = 0;
  aging = null;
  all("#tasks .tabs button").forEach((b, j) =>
    b.classList.toggle("selected", j === i),
  );
  if (i === 4) return runtimeControl.mount();
  html(
    "#stage",
    `<h2>${topics[i]} Simulation</h2>${!i ? '<div id="rr"></div>' : `<div id="scene"></div><div class="controls"><button class="primary" id="start" onclick="begin()">Start Simulation</button>${i === 1 ? '<button class="secondary" id="resolve" disabled onclick="resolveLock()">Resolve Deadlock</button>' : i === 3 ? '<button class="secondary" disabled id="aging" onclick="enableAging()">Enable Aging</button>' : ""}<button class="secondary" onclick="taskPage(taskTab)">Reset</button></div>`}`,
  );
  if (!i) {
    rr = { current: null, origin: performance.now(), slots: [], until: 0 };
    schedule();
    timer = setInterval(schedule, 80);
  } else if (i === 3) starve(0);
  else locks();
}
function timeline(slots) {
  return (
    '<p>CPU Timeline</p><div class="timeline">' +
    slots
      .slice(-6)
      .map(
        ([id, start, end]) =>
          `<div class="${id}">${id === "music" ? "JSM" : "CIN"}<br>${stamp(start)} – ${stamp(end)}</div>`,
      )
      .join("") +
    "</div>"
  );
}
// Only real, open applications join this two-second ready queue.
function schedule() {
  const ids = active(),
    now = performance.now();
  if (!ids.length) {
    if (rr.current || !$("#rr").children.length)
      html(
        "#rr",
        '<p>Round Robin · Time Quantum 2 seconds</p><div class="panel">CPU Idle · Ready Queue empty</div><p>Open Jisoo Music or Cinema to start.</p>',
      );
    rr.current = null;
    rr.slots = [];
    return;
  }
  function dispatch(id, t) {
    rr.current = id;
    rr.until = t + 2000;
    rr.slots.push([id, (t - rr.origin) / 1000, (t - rr.origin) / 1000 + 2]);
    rr.slots = rr.slots.slice(-6);
    rr.dirty = true;
  }
  if (!rr.current) {
    rr.origin = now;
    dispatch(ids[0], now);
  }
  if (!ids.includes(rr.current)) {
    rr.slots.at(-1)[2] = (now - rr.origin) / 1000;
    dispatch(ids[0], now);
  }
  while (now >= rr.until)
    dispatch(ids.find((id) => id !== rr.current) || rr.current, rr.until);
  const next = ids.find((id) => id !== rr.current);
  if (rr.dirty || next !== rr.next) {
    rr.dirty = false;
    rr.next = next;
    html(
      "#rr",
      `<div class="panel">Round Robin · Time Quantum 2 seconds<b id="left"></b></div><div class="meter"><div></div></div>
 <div class="pair">${card(rr.current, "Running", "green", "Current Process")}${card(next || rr.current, next ? "Ready" : "Continues", next ? "blue" : "green", "Next Process")}</div>
 <div class="panel">Ready Queue <b class="blue">${next ? apps[next] : "Empty"}</b></div>${timeline(rr.slots)}<small>Current slot shows its scheduled end · JSM = Jisoo Music · CIN = Cinema</small>`,
    );
  }
  $("#left").textContent = ((rr.until - now) / 1000).toFixed(1) + "s remaining";
  $("#rr .meter div").style.width = (rr.until - now) / 20 + "%";
}
function begin() {
  $("#start").disabled = true;
  startTime = performance.now();
  if (taskTab === 3) {
    $("#aging").disabled = false;
    starve(0);
    timer = setInterval(() => {
      const t = Math.floor((performance.now() - startTime) / 1000);
      if (t !== step) {
        step = t;
        starve(t);
      }
    }, 100);
  } else {
    step = 1;
    locks();
    timer = setInterval(() => {
      step++;
      locks();
      if (step === (taskTab === 1 ? 5 : 8)) stopSim();
    }, 1250);
  }
}
function resolveLock() {
  if (step !== 5) return;
  stopSim();
  step = 6;
  locks();
}
const messages = [
  [
    "Opposite acquisition orders can form a cycle.",
    "Jisoo Music acquires R1.",
    "Cinema acquires R2.",
    "Jisoo Music requests R2. Cinema holds it.",
    "Cinema requests R1. Jisoo Music holds it.",
    "DEADLOCK DETECTED · Both processes are blocked. Neither process can continue.",
    "Cinema aborted in simulation. R2 released. Jisoo Music now holds both locks and resumes.",
  ],
  [
    "Both processes request R1 before R2.",
    "Jisoo Music acquires R1.",
    "Cinema waits for R1 without holding R2.",
    "Jisoo Music acquires R2.",
    "Jisoo Music completes its work.",
    "Both locks released.",
    "Cinema acquires R1.",
    "Cinema acquires R2.",
    "DEADLOCK PREVENTED · Both finished and released their locks. Circular wait prevented.",
  ],
];
function locks() {
  const d = taskTab === 1,
    s = step,
    dead = d && s === 5,
    solved = d && s === 6;
  // Edges go from a resource to its owner and from a requester to a resource.
  const edges = d
    ? [
        s >= 1,
        s >= 3 && !solved,
        s >= 2 && !solved,
        s >= 4 && !solved,
        solved,
        false,
      ]
    : [
        s >= 1 && s <= 4,
        false,
        s === 7,
        s >= 2 && s <= 5,
        s === 3 || s === 4,
        s === 6 || s === 7,
      ];
  const [ja, jf, cf, ca, fj, ac] = edges;
  const state = (blocked, done, run) =>
    blocked
      ? d && s >= 4
        ? '<b class="blocked">Blocked</b>'
        : '<b class="wait">Waiting</b>'
      : done
        ? '<b class="done">Completed</b>'
        : run
          ? '<b class="green">Running</b>'
          : '<b class="blue">Ready</b>';
  const arrow = (show, glyph, waiting = false) =>
    `<i class="${show ? (dead ? "dead" : waiting ? "wait" : "green") : "off"}">${glyph}</i>`;
  html(
    "#scene",
    `<small>${d ? "Resource Allocation Graph · R1 Exclusive Audio Device · R2 Shared File Lock" : "Resource order for both processes · 01 Audio Device → 02 File Lock"}</small>
 <div class="graph">
 <div>${badge("music")}${state(jf, !d && s >= 4, ja)}</div>
 ${arrow(jf || fj, jf ? "→" : "←", jf)}
 <div>R2 · File Lock<small>${cf ? "Cinema" : fj ? "Jisoo Music" : "Free"}</small></div>
 ${arrow(ja, "↑")}<span>${solved ? "Resolved" : s ? "Step " + s : "Ready"}</span>${arrow(cf, "↓")}
 <div>R1 · Audio Device<small>${ja ? "Jisoo Music" : ac ? "Cinema" : "Free"}</small></div>
 ${arrow(ca || ac, ca ? "←" : "→", ca)}
 <div>${badge("cinema")}${solved ? '<b class="done">Aborted</b>' : state(ca, !d && s === 8, cf || ac)}</div></div>
 <div class="panel ${dead ? "dead" : solved || (!d && s === 8) ? "green" : ""}">${messages[d ? 0 : 1][s]}</div>
 ${
   d
     ? `<div class="checks">${["Mutual Exclusion", "Hold and Wait", "No Preemption", "Circular Wait"].map((t, i) => (s >= [1, 3, 1, 4][i] && !(solved && i % 2) ? `<span class="green">✓ ${t}</span>` : "○ " + t)).join(" ")}</div>`
     : '<div class="pair"><small>Without Convention<br>Circular wait · Both blocked · Deadlock detected</small><small>With Convention<br>No circular wait · Sequential access · Deadlock prevented</small></div>'
 }`,
  );
  if (d) $("#resolve").disabled = !dead;
}
function enableAging() {
  aging = Math.floor((performance.now() - startTime) / 1000);
  $("#aging").disabled = true;
  starve(aging);
}
function starve(t) {
  const level =
    aging === null ? 1 : Math.min(4, 1 + Math.floor((t - aging) / 2));
  const won = level > 3 && t % 2 === 0,
    risk = t >= 10 && !won;
  if (won) stopSim();
  const slots = [];
  for (let j = Math.max(0, Math.floor(t / 2) - 5); j <= Math.floor(t / 2); j++)
    slots.push([won && j === t / 2 ? "cinema" : "music", 2 * j, 2 * j + 2]);
  html(
    "#scene",
    `<small>Priority Scheduling · Jisoo Music always has work. Higher numbers run first.</small>
 <div class="pair">${card("music", won || !$("#start").disabled ? "Ready" : "Running", won || !$("#start").disabled ? "blue" : "green", "High · 3 / CPU time " + t + "s")}
 ${card("cinema", won ? "Running" : risk ? "Ready · Starvation Risk" : "Ready", won ? "green" : risk ? "risk" : "blue", ["", "Low", "Medium", "High", "Highest"][level] + " · " + level + " / Waiting " + (won ? 0 : t) + "s")}</div>
 <div class="meter"><div style="width:${level * 25}%"></div></div><small>Cinema priority · Aging adds 1 every 2 seconds of additional waiting.</small>
 ${timeline($("#start").disabled ? slots : [])}
 <div class="panel ${won ? "green" : risk ? "risk" : ""}">${won ? "STARVATION PREVENTED · Aging increased Cinema's priority. Cinema received CPU time." : risk ? "POSSIBLE STARVATION · Cinema has been waiting for CPU time for " + t + " seconds." : "Ready Queue · " + ($("#start").disabled ? "Cinema" : "Jisoo Music, Cinema")}</div>
 <small>10 seconds is an illustrative warning threshold. Timeline includes the current CPU slot.</small>`,
  );
}
