"use strict";

// The lifecycle belongs to the application windows, independent of Task Manager.
const runtimeControl = (() => {
  const limit = 60,
    ids = Object.keys(apps),
    history = [];
  const sessions = new Map();
  const notices = new Map();
  const clock = (seconds) =>
    String(Math.floor(seconds / 60)).padStart(2, "0") +
    ":" +
    String(seconds % 60).padStart(2, "0");
  const read = (s) => Math.floor((performance.now() - s.start) / 1000);

  function log(s, message) {
    history.push(
      "[" + clock(s.seconds) + "]  " + apps[s.id] + "  ·  " + message,
    );
    if (history.length > 200) history.shift();
    const list = $("#runtime-log");
    if (list) {
      const follow =
        list.scrollHeight - list.scrollTop - list.clientHeight < 10;
      list.textContent = history.join("\n");
      if (follow) list.scrollTop = list.scrollHeight;
    }
  }

  function alertUser(id, message) {
    const now = performance.now();
    notices.set(id, { now, message: apps[id] + " · " + message });
    notify(
      [...notices.values()]
        .filter((item) => now - item.now < 3300)
        .map((item) => item.message)
        .join("\n"),
    );
  }

  function opened(id) {
    const s = {
      id,
      start: performance.now(),
      seconds: 0,
      window: windows[id],
      running: true,
    };
    sessions.set(id, s);
    notices.delete(id);
    log(s, "Application started.");
    log(s, "Sensor activated. Monitoring runtime.");
    sample(s);
  }

  function sample(s) {
    if (!s.running || sessions.get(s.id) !== s || windows[s.id] !== s.window)
      return;
    clearTimeout(s.timer);
    const elapsed = read(s);
    const changed = elapsed !== s.seconds;
    s.seconds = elapsed;
    if (elapsed >= limit) {
      s.expired = true;
      log(s, "Time limit reached.");
      log(s, "Actuator sent termination command.");
      closeWin(s.id);
      return;
    }
    if (elapsed >= 30 && elapsed < 50 && !s.checked) {
      s.checked = true;
      log(s, "Controller checked. Within time limit.");
    }
    if (elapsed >= 50 && !s.warned) {
      s.warned = true;
      const warning = "Warning. " + (limit - elapsed) + " seconds remaining.";
      log(s, warning);
      alertUser(s.id, warning);
    }
    render(s.id, changed);
    // Schedule against the original timestamp, never count timer callbacks.
    s.timer = setTimeout(
      () => sample(s),
      Math.max(
        1,
        Math.ceil(s.start + (elapsed + 1) * 1000 - performance.now()),
      ),
    );
  }

  function closed(id) {
    const s = sessions.get(id);
    if (!s || !s.running) return;
    clearTimeout(s.timer);
    s.seconds = read(s);
    s.running = false;
    const media = id === "music" ? audio : video;
    s.confirmed =
      !windows[id] &&
      !s.window.isConnected &&
      !active().includes(id) &&
      media.paused &&
      !media.hasAttribute("src") &&
      !$("#dock-" + id).classList.contains("running");
    if (!s.expired) log(s, "Application closed manually.");
    if (s.confirmed) {
      log(s, "Feedback confirmed application closed.");
      log(s, "System returned to idle state.");
      if (s.expired)
        alertUser(
          id,
          "Closed at the 60-second time limit. " +
            ram[id] +
            " MB RAM released.",
        );
    } else {
      log(s, "Feedback could not confirm shutdown.");
      alertUser(id, "Shutdown not confirmed.");
    }
    render(id, true);
  }

  function markup(id) {
    return `<div class="rc-card panel" id="rc-${id}">
      <div class="rc-head">${badge(id)}<b data-field="power"></b><button class="secondary"></button></div>
      <div class="rc-times">
        <div>Elapsed Time<strong data-field="elapsed"></strong></div>
        <div>Remaining Time<strong data-field="left"></strong></div>
        <div>Time Limit<strong>01:00</strong></div>
      </div>
      <progress max="60" aria-label="${apps[id]} elapsed seconds"></progress>
      <div class="rc-loop">
        <div>Setpoint<b>60 s</b></div><i>→</i>
        <div>Controller<b data-field="decision"></b></div><i>→</i>
        <div>Actuator<b data-field="action"></b></div><i>→</i>
        <div>Application<b data-field="app"></b></div>
        <i style="grid-column:3">↑</i><i style="grid-column:7">↓</i>
        <div style="grid-column:3/6">Feedback<b data-field="feedback"></b></div><i>←</i>
        <div>Sensor<b data-field="sensor"></b></div>
      </div>
      <div class="rc-status" data-field="status"></div>
    </div>`;
  }

  function render(id, pulse = false) {
    const root = $("#rc-" + id);
    if (!root) return;
    const s = sessions.get(id),
      on = !!windows[id],
      seconds = s?.seconds ?? 0;
    const fault = s && !on && !s.confirmed,
      expired = s?.expired,
      warn = on && s.warned;
    const values = {
      power: on ? "ON" : "OFF",
      elapsed: clock(seconds),
      left: clock(Math.max(0, limit - seconds)),
      decision: on ? (warn ? "Warning" : "Normal") : "Idle",
      action: expired ? "Close sent" : "Standby",
      app: on ? "Running" : "Off",
      feedback: on
        ? "Running confirmed"
        : !s
          ? "Idle"
          : fault
            ? "Unconfirmed"
            : "Closed confirmed",
      sensor: on ? seconds + " s" : "Idle",
      status: fault
        ? "Check shutdown"
        : expired
          ? "Time Limit Reached · Application closed"
          : warn
            ? "Warning · " + (limit - seconds) + " seconds remaining"
            : on
              ? "Running · Within time limit"
              : s
                ? "Closed manually · Idle"
                : "OFF · Waiting for launch",
    };
    root.dataset.mode =
      fault || expired ? "limit" : warn ? "warning" : on ? "normal" : "idle";
    for (const [key, value] of Object.entries(values))
      root.querySelector('[data-field="' + key + '"]').textContent = value;
    root.querySelector("progress").value = Math.min(limit, seconds);
    const button = root.querySelector("button");
    button.textContent = on ? "Close" : "Open";
    button.setAttribute("aria-label", button.textContent + " " + apps[id]);
    if (
      pulse &&
      !windows.tasks.hidden &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      root
        .querySelectorAll("i")
        .forEach((arrow, index) =>
          arrow.animate(
            [
              { opacity: 0.45 },
              { opacity: 1, transform: "scale(1.22)" },
              { opacity: 0.65 },
            ],
            { duration: 260, delay: [0, 1, 2, 5, 3, 4][index] * 80 },
          ),
        );
  }

  function mount() {
    html(
      "#stage",
      `<div id="runtime"><h2>Application Runtime Control System</h2>
      <div class="rc-grid">${ids.map(markup).join("")}</div>
      <div class="rc-head">System Activity Log<small>Time since each launch</small></div>
      <div id="runtime-log" role="log" tabindex="0"></div></div>`,
    );
    for (const id of ids) {
      $("#rc-" + id + " button").onclick = () =>
        windows[id] ? closeWin(id) : launch(id);
      render(id);
    }
    const list = $("#runtime-log");
    list.textContent = history.join("\n") || "No application activity yet.";
    list.scrollTop = list.scrollHeight;
    $("#tasks .content").scrollTop = 0;
  }

  function catchUp() {
    for (const s of sessions.values()) if (s.running) sample(s);
  }
  document.addEventListener("visibilitychange", catchUp);
  window.addEventListener("pageshow", catchUp);
  return { opened, closed, mount };
})();
