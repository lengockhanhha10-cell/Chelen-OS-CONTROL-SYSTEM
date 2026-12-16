const audio = new Audio();
let song = 0;
const time = (t) =>
  Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
const detail = (i) =>
  `<img alt="${tracks[i][0]}" src="${tracks[i][3]}" onerror="this.onerror=null;this.src='cover${i}.svg'"><div class="info">${tracks[i][0]}<small>${tracks[i][1]}</small></div>`;
html(
  "#songs",
  tracks
    .slice(0, 5)
    .map(
      (_, i) =>
        `<button class="line" onclick="choose(${i})"><span class="rank">0${i + 1}</span>${detail(i)}${icons.play}</button>`,
    )
    .join(""),
);
function players() {
  const markup = `<div class="player"><div class="line">${detail(song)}<div class="transport">
 <button title="Previous" onclick="choose(song-1)">${icons["skip-back"]}</button>
 <button title="Play" class="toggle" onclick="toggleMusic()"></button>
 <button title="Next" onclick="choose(song+1)">${icons["skip-forward"]}</button></div></div>
 <input aria-label="Seek music" class="seek" type="range" step=".01" min="0" max="30" oninput="seek(this.value)">
 <div class="times"><span class="elapsed"></span><a href="${tracks[song][4]}" target="_blank" rel="noopener">30s preview · Apple Music ↗</a><span class="duration"></span></div></div>`;
  html("#mini", markup);
  if ($("#full")) html("#full", markup);
  all(".track").forEach((e, i) => e.classList.toggle("selected", song === i));
  progress();
}
function progress() {
  for (const b of all(".toggle")) {
    const title = audio.paused ? "Play" : "Pause";
    if (b.title !== title || !b.firstChild) {
      b.title = title;
      b.innerHTML = icons[title.toLowerCase()];
    }
  }
  const d = audio.duration || 30,
    t = audio.currentTime || 0;
  for (const p of all(".player")) {
    const r = p.querySelector(".seek");
    r.max = d;
    r.value = t;
    r.style.setProperty("--p", (100 * t) / d + "%");
    p.querySelector(".elapsed").textContent = time(t);
    p.querySelector(".duration").textContent = time(Math.round(d));
  }
}
function source() {
  launch("music", true);
  if (!audio.getAttribute("src") || audio.error) audio.src = tracks[song][2];
}
function seek(t) {
  source();
  audio.currentTime = +t;
  progress();
}
function choose(i) {
  song = (i + tracks.length) % tracks.length;
  audio.src = tracks[song][2];
  players();
  toggleMusic(true);
}
function toggleMusic(force = false) {
  if (!force && !audio.paused) return audio.pause();
  source();
  audio.play().catch((e) => {
    if (e.name !== "AbortError")
      notify(
        "Preview unavailable. Check your connection or try another track.",
      );
  });
}
audio.onended = () => choose(song + 1);
for (const e of ["timeupdate", "loadedmetadata", "play", "pause", "seeked"])
  audio.addEventListener(e, progress);
function musicUI() {
  html(
    "#music .content",
    `<h2>JISOO / MUSIC</h2><div id="full"></div>
 <div class="vol">${icons["volume-2"]}<input type="range" aria-label="Music volume" value="${audio.volume}" min="0" max="1" step=".01" oninput="audio.volume=+this.value"><small>RAM 128 MB · Simulation</small></div>
 <div class="times">Apple Music previews<span id="storage"></span></div>
 ${tracks.map((_, i) => `<button class="track" onclick="choose(${i})">${detail(i)}${icons.play}</button>`).join("")}`,
  );
  players();
  const label = $("#storage");
  const assets = [
    "music.js",
    "tracks.js",
    ...tracks.map((_, i) => "cover" + i + ".svg"),
  ];
  Promise.all(assets.map(async (f) => (await (await fetch(f)).blob()).size))
    .then(
      (sizes) =>
        (label.textContent =
          "App storage · " +
          (sizes.reduce((a, b) => a + b, 0) / 1024).toFixed(1) +
          " KB"),
    )
    .catch(() => (label.textContent = "Storage unavailable"));
}
players();
