"use strict";

/* =========================================================
   Countdown Timer — Day 14 (vanilla JS)
   Timing is timestamp-based: while running we store an absolute
   end time (Date.now() + remaining) and derive the remaining time
   from the clock on every frame, so pause/resume and throttled
   rAF/intervals never drift.
   ========================================================= */

var STORAGE_KEY = "day14-countdown-v1";
var DEFAULT_DURATION_MS = 345000; /* 05:45 — matches the source readout */
var MAX_DURATION_MS = (99 * 3600 + 59 * 60 + 59) * 1000;
var CIRCLE_C = 2 * Math.PI * 112; /* progress ring r=112 */
var PLAY_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
var PAUSE_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';

var phone = document.getElementById("phone");
var toggleBtn = document.getElementById("toggleBtn");
var toggleLabel = document.getElementById("toggleLabel");
var pauseBtn = document.getElementById("pauseBtn");
var pauseLabel = document.getElementById("pauseLabel");
var resetBtn = document.getElementById("resetBtn");
var statusText = document.getElementById("statusText");
var timeDisplay = document.getElementById("timeDisplay");
var timeRow = document.getElementById("timeRow");
var ampmEl = document.getElementById("ampm");
var endLine = document.getElementById("endLine");
var endTimeEl = document.getElementById("endTime");
var progressArc = document.getElementById("progressArc");
var presetBtns = Array.prototype.slice.call(document.querySelectorAll(".preset-btn"));
var customForm = document.getElementById("customForm");
var customFieldset = document.getElementById("customFieldset");
var hoursInput = document.getElementById("hoursInput");
var minutesInput = document.getElementById("minutesInput");
var secondsInput = document.getElementById("secondsInput");
var customError = document.getElementById("customError");
var menuBtn = document.getElementById("menuBtn");
var navSettings = document.getElementById("navSettings");
var settingsPanel = document.getElementById("settingsPanel");
var settingsClose = document.getElementById("settingsClose");
var soundToggle = document.getElementById("soundToggle");
var navClock = document.getElementById("navClock");
var navList = document.getElementById("navList");

/* ---------- State ---------- */
var state = "idle"; /* idle | running | paused | done */
var durationMs = DEFAULT_DURATION_MS;
var remainingMs = durationMs;
var endAtMs = 0;
var rafId = null;
var intervalId = null;
var soundEnabled = true;
var audioCtx = null;
var lastShownSecond = -1;

/* ---------- Dotted tick ring (generated, source outer dotted ring) ---------- */
(function buildTicks() {
  var ticks = document.getElementById("ticks");
  var NS = "http://www.w3.org/2000/svg";
  for (var i = 0; i < 60; i++) {
    var angle = (i * Math.PI) / 30;
    var isHour = i % 5 === 0;
    var r = 147;
    var dot = document.createElementNS(NS, "circle");
    dot.setAttribute("cx", (160 + r * Math.cos(angle)).toFixed(2));
    dot.setAttribute("cy", (160 + r * Math.sin(angle)).toFixed(2));
    dot.setAttribute("r", isHour ? "2.4" : "1.4");
    dot.setAttribute("fill", "#edf1fb");
    dot.setAttribute("fill-opacity", isHour ? "0.9" : "0.45");
    ticks.appendChild(dot);
  }
})();

/* ---------- Persistence ---------- */
function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      durationMs: durationMs,
      sound: soundEnabled
    }));
  } catch (err) { /* storage unavailable (e.g. blocked) — timer still works */ }
}

function loadSettings() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    var data = JSON.parse(raw);
    if (typeof data.sound === "boolean") {
      soundEnabled = data.sound;
      soundToggle.checked = data.sound;
    }
    if (typeof data.durationMs === "number" && data.durationMs >= 1000 && data.durationMs <= MAX_DURATION_MS) {
      durationMs = Math.round(data.durationMs);
      remainingMs = durationMs;
    }
  } catch (err) { /* ignore malformed/blocked storage */ }
}

/* ---------- Formatting ---------- */
function pad2(n) { return (n < 10 ? "0" : "") + n; }

function formatClock(ms) {
  var totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  var h = Math.floor(totalSeconds / 3600);
  var m = Math.floor((totalSeconds % 3600) / 60);
  var s = totalSeconds % 60;
  if (h > 0) return h + ":" + pad2(m) + ":" + pad2(s);
  return pad2(m) + ":" + pad2(s);
}

function spokenRemaining(ms) {
  var totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  var h = Math.floor(totalSeconds / 3600);
  var m = Math.floor((totalSeconds % 3600) / 60);
  var s = totalSeconds % 60;
  var parts = [];
  if (h > 0) parts.push(h + (h === 1 ? " hour" : " hours"));
  if (m > 0 || h > 0) parts.push(m + (m === 1 ? " minute" : " minutes"));
  parts.push(s + (s === 1 ? " second" : " seconds"));
  return parts.join(" ");
}

/* AM/PM + end wall-clock time derived from now + remaining (the orange
   suffix in the source is the PM of the displayed clock time). */
function renderEndTime() {
  var end = new Date(Date.now() + Math.max(0, remainingMs));
  var h24 = end.getHours();
  var suffix = h24 >= 12 ? "PM" : "AM";
  var h12 = h24 % 12;
  if (h12 === 0) h12 = 12;
  ampmEl.textContent = suffix;
  endTimeEl.textContent = pad2(h12) + ":" + pad2(end.getMinutes()) + " " + suffix;
  endLine.firstChild.textContent = state === "done" ? "Finished at " : "Ends ";
}

/* ---------- Rendering ---------- */
function render() {
  var text = formatClock(remainingMs);
  timeDisplay.textContent = text;
  timeRow.classList.toggle("is-long", text.length > 5);
  timeDisplay.setAttribute("aria-label", spokenRemaining(remainingMs) + " remaining");
  if (state === "running" || state === "done") {
    document.title = text + (state === "done" ? " — Time's up" : " · Countdown");
  } else {
    document.title = "Countdown Timer";
  }

  var fraction = durationMs > 0 ? 1 - remainingMs / durationMs : 0;
  if (fraction < 0) fraction = 0;
  if (fraction > 1) fraction = 1;
  progressArc.setAttribute("stroke-dasharray", (fraction * CIRCLE_C).toFixed(2) + " " + CIRCLE_C.toFixed(2));

  renderEndTime();
}

function setStatus(message) {
  if (statusText.textContent !== message) statusText.textContent = message;
}

function syncControls() {
  var running = state === "running";
  var paused = state === "paused";

  if (state === "idle") {
    toggleLabel.textContent = "START";
    toggleBtn.setAttribute("aria-label", "Start timer");
  } else if (running) {
    toggleLabel.textContent = "STOP";
    toggleBtn.setAttribute("aria-label", "Stop and pause timer");
  } else if (paused) {
    toggleLabel.textContent = "RESUME";
    toggleBtn.setAttribute("aria-label", "Resume timer");
  } else {
    toggleLabel.textContent = "AGAIN";
    toggleBtn.setAttribute("aria-label", "Start timer again");
  }

  pauseBtn.disabled = !(running || paused);
  pauseBtn.innerHTML = (paused ? PLAY_SVG : PAUSE_SVG);
  var newPauseLabel = document.createElement("span");
  newPauseLabel.id = "pauseLabel";
  newPauseLabel.textContent = paused ? "Resume" : "Pause";
  pauseBtn.appendChild(newPauseLabel);
  pauseBtn.setAttribute("aria-label", paused ? "Resume timer" : "Pause timer");

  /* Presets/custom are locked only while running; changing them while
     paused simply resets to a fresh idle timer (see setDuration). */
  presetBtns.forEach(function (btn) { btn.disabled = running; });
  customFieldset.disabled = running;
  phone.classList.toggle("is-done", state === "done");
}

/* ---------- Loop ---------- */
function stopLoop() {
  if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
  if (intervalId !== null) { clearInterval(intervalId); intervalId = null; }
}

function loop() {
  if (state !== "running") return;
  updateFromClock();
  if (state === "running") rafId = requestAnimationFrame(loop);
}

function startLoop() {
  stopLoop();
  rafId = requestAnimationFrame(loop);
  /* Backup ticker: keeps the display accurate if rAF is throttled. */
  intervalId = setInterval(function () {
    if (state === "running") updateFromClock();
  }, 200);
}

function updateFromClock() {
  remainingMs = Math.max(0, endAtMs - Date.now());
  render();
  if (remainingMs <= 0) finish();
}

/* ---------- Actions ---------- */
function ensureAudio() {
  try {
    if (!soundEnabled) return null;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  } catch (err) {
    return null;
  }
}

function playCompletionBeep() {
  try {
    var ctx = ensureAudio();
    if (!ctx) return;
    var notes = [880, 880, 1174.66];
    notes.forEach(function (freq, i) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      var start = ctx.currentTime + i * 0.24;
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  } catch (err) { /* audio is optional — never break the timer */ }
}

function startTimer() {
  if (remainingMs <= 0) remainingMs = durationMs;
  ensureAudio(); /* created/resumed inside the user gesture */
  endAtMs = Date.now() + remainingMs;
  state = "running";
  setStatus("Running — press STOP to pause");
  syncControls();
  render();
  startLoop();
}

function pauseTimer() {
  if (state !== "running") return;
  remainingMs = Math.max(0, endAtMs - Date.now());
  state = "paused";
  stopLoop();
  setStatus("Paused — press RESUME to continue");
  syncControls();
  render();
}

function resumeTimer() {
  if (state !== "paused") return;
  ensureAudio();
  endAtMs = Date.now() + remainingMs;
  state = "running";
  setStatus("Running — press STOP to pause");
  syncControls();
  startLoop();
}

function resetTimer() {
  stopLoop();
  state = "idle";
  remainingMs = durationMs;
  setStatus("Ready — press START");
  syncControls();
  render();
}

function finish() {
  stopLoop();
  state = "done";
  remainingMs = 0;
  setStatus("Time's up");
  syncControls();
  render();
  playCompletionBeep();
}

function togglePrimary() {
  if (state === "idle") startTimer();
  else if (state === "running") pauseTimer();
  else if (state === "paused") resumeTimer();
  else if (state === "done") { remainingMs = durationMs; startTimer(); }
}

/* ---------- Duration selection ---------- */
function syncPresetActive() {
  presetBtns.forEach(function (btn) {
    var active = Number(btn.getAttribute("data-seconds")) * 1000 === durationMs;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function syncCustomInputs() {
  var totalSeconds = Math.round(durationMs / 1000);
  hoursInput.value = String(Math.floor(totalSeconds / 3600));
  minutesInput.value = String(Math.floor((totalSeconds % 3600) / 60));
  secondsInput.value = String(totalSeconds % 60);
}

function setDuration(ms) {
  durationMs = ms;
  remainingMs = ms;
  stopLoop();
  state = "idle";
  clearCustomError();
  syncPresetActive();
  syncCustomInputs();
  saveSettings();
  setStatus("Ready — press START");
  syncControls();
  render();
}

presetBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    if (state === "running") return;
    setDuration(Number(btn.getAttribute("data-seconds")) * 1000);
  });
});

/* ---------- Custom duration ---------- */
function showCustomError(message, badInput) {
  customError.textContent = message;
  customError.hidden = false;
  [hoursInput, minutesInput, secondsInput].forEach(function (el) {
    el.setAttribute("aria-invalid", el === badInput ? "true" : "false");
  });
  if (badInput) badInput.focus();
}

function clearCustomError() {
  customError.hidden = true;
  customError.textContent = "";
  [hoursInput, minutesInput, secondsInput].forEach(function (el) {
    el.removeAttribute("aria-invalid");
  });
}

function readField(input, label, max) {
  var raw = input.value.trim();
  if (raw === "") return { value: 0 };
  if (!/^\d+$/.test(raw)) return { error: label + " must be a whole number." , input: input };
  var n = Number(raw);
  if (n > max) return { error: label + " must be " + max + " or less.", input: input };
  return { value: n };
}

customForm.addEventListener("submit", function (event) {
  event.preventDefault();
  if (state === "running") return;
  var h = readField(hoursInput, "Hours", 99);
  if (h.error) return showCustomError(h.error, h.input);
  var m = readField(minutesInput, "Minutes", 59);
  if (m.error) return showCustomError(m.error, m.input);
  var s = readField(secondsInput, "Seconds", 59);
  if (s.error) return showCustomError(s.error, s.input);

  var totalSeconds = h.value * 3600 + m.value * 60 + s.value;
  if (totalSeconds <= 0) {
    return showCustomError("Enter at least 1 second.", secondsInput);
  }
  setDuration(totalSeconds * 1000);
});

[hoursInput, minutesInput, secondsInput].forEach(function (el) {
  el.addEventListener("input", clearCustomError);
});

/* ---------- Controls ---------- */
toggleBtn.addEventListener("click", togglePrimary);
pauseBtn.addEventListener("click", function () {
  if (state === "running") pauseTimer();
  else if (state === "paused") resumeTimer();
});
resetBtn.addEventListener("click", resetTimer);

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") { closeSettings(); return; }
  var target = event.target;
  var tag = target && target.tagName ? target.tagName.toLowerCase() : "";
  if (tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable) return;
  if (event.key === " " && tag !== "button") {
    event.preventDefault();
    togglePrimary();
  } else if ((event.key === "r" || event.key === "R") && tag !== "button") {
    resetTimer();
  }
});

document.addEventListener("visibilitychange", function () {
  if (!document.hidden && state === "running") updateFromClock();
});

/* ---------- Settings panel ---------- */
function openSettings() {
  settingsPanel.hidden = false;
  menuBtn.setAttribute("aria-expanded", "true");
  navSettings.setAttribute("aria-expanded", "true");
  soundToggle.focus();
}

function closeSettings() {
  if (settingsPanel.hidden) return;
  settingsPanel.hidden = true;
  menuBtn.setAttribute("aria-expanded", "false");
  navSettings.setAttribute("aria-expanded", "false");
}

function toggleSettings() {
  if (settingsPanel.hidden) openSettings();
  else closeSettings();
}

menuBtn.addEventListener("click", toggleSettings);
navSettings.addEventListener("click", toggleSettings);
settingsClose.addEventListener("click", function () {
  closeSettings();
  menuBtn.focus();
});
soundToggle.addEventListener("change", function () {
  soundEnabled = soundToggle.checked;
  saveSettings();
  if (soundEnabled) ensureAudio();
});

/* ---------- Bottom nav actions ---------- */
navClock.addEventListener("click", function () {
  closeSettings();
  toggleBtn.focus();
});
navList.addEventListener("click", function () {
  closeSettings();
  var first = presetBtns[0];
  if (first) first.focus();
});

/* ---------- Init ---------- */
loadSettings();
syncPresetActive();
syncCustomInputs();
syncControls();
render();
setStatus("Ready — press START");
