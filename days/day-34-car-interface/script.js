/* Day 34 — Car Interface Cockpit (vanilla JS) */
(function () {
  "use strict";

  const STORAGE_KEY = "dailyui_day34_cockpit";

  // ---- DOM refs ----
  const els = {};
  function id(n) { return document.getElementById(n); }
  els.speedBig = id("speedBig");
  els.speedValue = id("speedValue");
  els.rangeValue = id("rangeValue");
  els.modeBadge = id("modeBadge");
  els.arcFill = id("arcFill");
  els.arcCap = id("arcCap");
  els.tempValue = id("tempValue");
  els.trackTitle = id("trackTitle");
  els.trackArtist = id("trackArtist");
  els.progressFill = id("progressFill");
  els.progressTrack = id("progressTrack");
  els.etaValue = id("etaValue");
  els.etaDist = id("etaDist");

  // ---- State ----
  const state = {
    mode: "eco",            // eco | comfort | sport
    speed: 0,               // km/h
    targetSpeed: 0,
    range: 342,             // km
    temp: 22,               // celsius
    fan: false,
    seat: false,
    lights: false,
    mediaPlaying: false,
    mediaTrack: 0,          // index into tracks
    progress: 0,            // 0..100
  };

  const MODES = {
    eco: { accent: "#2f6ff5", label: "Eco", rangeFactor: 1.0, accelStep: 6, brakeStep: 8 },
    comfort: { accent: "#6c9a3b", label: "Comfort", rangeFactor: 0.92, accelStep: 9, brakeStep: 12 },
    sport: { accent: "#d94848", label: "Sport", rangeFactor: 0.78, accelStep: 14, brakeStep: 16 },
  };

  const TRACKS = [
    { title: "Midnight Drive", artist: "Synth Wave" },
    { title: "Coastal Run", artist: "Neon Nights" },
    { title: "Desert Highway", artist: "Dust & Chrome" },
    { title: "City Lights", artist: "Urban Echo" },
  ];

  const TEMP_MIN = 16;
  const TEMP_MAX = 28;

  // ---- Persistence (defensive localStorage) ----
  function loadStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.mode && MODES[parsed.mode]) state.mode = parsed.mode;
        if (typeof parsed.temp === "number") state.temp = clamp(parsed.temp, TEMP_MIN, TEMP_MAX);
        if (typeof parsed.fan === "boolean") state.fan = parsed.fan;
        if (typeof parsed.seat === "boolean") state.seat = parsed.seat;
        if (typeof parsed.lights === "boolean") state.lights = parsed.lights;
        if (typeof parsed.mediaPlaying === "boolean") state.mediaPlaying = parsed.mediaPlaying;
        if (typeof parsed.mediaTrack === "number") state.mediaTrack = parsed.mediaTrack % TRACKS.length;
        if (typeof parsed.range === "number") state.range = parsed.range;
        return true;
      }
    } catch (e) {
      // storage unavailable or corrupt: ignore
    }
    return false;
  }

  function saveStorage() {
    try {
      const payload = {
        mode: state.mode,
        temp: state.temp,
        fan: state.fan,
        seat: state.seat,
        lights: state.lights,
        mediaPlaying: state.mediaPlaying,
        mediaTrack: state.mediaTrack,
        range: state.range,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      // storage unavailable: ignore
    }
  }

  // ---- Helpers ----
  function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }
  function round1(v) { return Math.round(v * 10) / 10; }

  function setText(el, text) {
    if (el && el.textContent !== undefined) el.textContent = String(text);
  }

  function fmtSpeed(v) { return String(Math.round(v)); }
  function fmtRange(v) { return String(Math.round(v)); }
  function fmtTemp(v) { return String(Math.round(v)); }

  // ---- Accent / mode ----
  function applyMode() {
    const m = MODES[state.mode];
    // badge
    setText(els.modeBadge, m.label);
    // root accent variable
    document.documentElement.style.setProperty("--accent", m.accent);
    // pill states
    ["eco", "comfort", "sport"].forEach(function (mode) {
      const btn = id("mode" + mode.charAt(0).toUpperCase() + mode.slice(1));
      if (!btn) return;
      const active = mode === state.mode;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.classList.toggle("active", active);
    });
    // recalc range & speed target based on mode
    recalcRange();
    updateSpeedDisplay();
    saveStorage();
  }

  function setMode(mode) {
    if (!MODES[mode]) return;
    state.mode = mode;
    applyMode();
  }

  // ---- Speed / range simulation ----
  function recalcRange() {
    // Range changes with mode factor; keep a base tied to current speed loosely
    const base = 342;
    const factor = MODES[state.mode].rangeFactor;
    // slight speed penalty
    const speedPenalty = 1 - (state.speed / 400);
    state.range = Math.round(base * factor * Math.max(0.5, speedPenalty));
    const span = els.rangeValue.querySelector(".tabular");
    if (span) setText(span, fmtRange(state.range));
    else setText(els.rangeValue, fmtRange(state.range) + " km");
    saveStorage();
  }

  function setTargetSpeed(v) {
    state.targetSpeed = clamp(v, 0, 200);
  }

  function animateSpeed() {
    // smooth approach toward target
    const diff = state.targetSpeed - state.speed;
    if (Math.abs(diff) < 0.05) {
      state.speed = state.targetSpeed;
      cancelAnimationFrame(els._raf);
      els._raf = null;
      updateSpeedDisplay();
      return;
    }
    state.speed += diff * 0.18;
    updateSpeedDisplay();
    els._raf = requestAnimationFrame(animateSpeed);
  }

  function updateSpeedDisplay() {
    const s = Math.round(state.speed);
    setText(els.speedBig, fmtSpeed(s));
    setText(els.speedValue, fmtSpeed(s));

    // arc: full scale 0..200 mapped to arc dasharray 204
    const dash = 204;
    const pct = clamp(state.speed / 200, 0, 1);
    const offset = dash * (1 - pct);
    els.arcFill.style.strokeDashoffset = offset;
    els.arcCap.style.strokeDashoffset = offset;

    // range recalc occasionally as speed changes
    if (Math.random() < 0.05) recalcRange();
  }

  function accelerate() {
    const step = MODES[state.mode].accelStep;
    setTargetSpeed(clamp(state.speed + step + Math.floor(Math.random() * 4), 0, 200));
    startAnim();
  }

  function brake() {
    const step = MODES[state.mode].brakeStep;
    setTargetSpeed(clamp(state.speed - step - Math.floor(Math.random() * 4), 0, 200));
    startAnim();
  }

  function startAnim() {
    if (els._raf) return;
    els._raf = requestAnimationFrame(animateSpeed);
  }

  // ---- Climate ----
  function applyTemp() {
    setText(els.tempValue, fmtTemp(state.temp));
    const minus = id("tempMinus");
    const plus = id("tempPlus");
    if (minus) minus.disabled = state.temp <= TEMP_MIN;
    if (plus) plus.disabled = state.temp >= TEMP_MAX;
    const card = id("climateCard");
    if (card) {
      card.classList.toggle("temp-active", state.temp >= 23);
    }
    saveStorage();
  }

  function tempDelta(d) {
    state.temp = clamp(state.temp + d, TEMP_MIN, TEMP_MAX);
    applyTemp();
  }

  // ---- Toggles ----
  function setupToggle(labelId, stateKey, svgEl) {
    const label = id(labelId);
    if (!label) return;
    const visual = label.querySelector(".toggle-visual");
    const knob = label.querySelector(".toggle-knob");
    function render() {
      const on = state[stateKey];
      label.classList.toggle("on", on);
      visual.setAttribute("aria-checked", on ? "true" : "false");
      label.setAttribute("aria-pressed", on ? "true" : "false");
      saveStorage();
    }
    label.addEventListener("click", function (e) {
      e.preventDefault();
      state[stateKey] = !state[stateKey];
      render();
    });
    render();
  }

  // ---- Media ----
  const mediaEls = {
    play: id("mediaPlay"),
    prev: id("mediaPrev"),
    next: id("mediaNext"),
  };

  function renderMedia() {
    const t = TRACKS[state.mediaTrack];
    setText(els.trackTitle, t.title);
    setText(els.trackArtist, t.artist);

    const btn = mediaEls.play;
    const svg = btn.querySelector("svg");
    // swap play/pause icon using safe DOM
    if (svg) {
      const existing = svg.querySelector("polygon, path, circle, rect, line");
      if (existing) svg.removeChild(existing);
      if (state.mediaPlaying) {
        // pause: two vertical bars
        const r1 = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        r1.setAttribute("x", "7"); r1.setAttribute("y", "5"); r1.setAttribute("width", "4"); r1.setAttribute("height", "14");
        const r2 = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        r2.setAttribute("x", "13"); r2.setAttribute("y", "5"); r2.setAttribute("width", "4"); r2.setAttribute("height", "14");
        r1.setAttribute("fill", "currentColor"); r2.setAttribute("fill", "currentColor");
        svg.appendChild(r1); svg.appendChild(r2);
      } else {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        p.setAttribute("points", "5 3 19 12 5 21 5 3");
        p.setAttribute("fill", "currentColor");
        svg.appendChild(p);
      }
    }
    btn.setAttribute("aria-pressed", state.mediaPlaying ? "true" : "false");
    btn.setAttribute("aria-label", state.mediaPlaying ? "Pause" : "Play");

    if (els.progressTrack) {
      els.progressTrack.setAttribute("aria-valuenow", Math.round(state.progress));
    }
    setProgressWidth(state.progress);
    saveStorage();
  }

  function setProgressWidth(p) {
    if (els.progressFill) els.progressFill.style.width = clamp(p, 0, 100) + "%";
  }

  function mediaPlayPause() {
    state.mediaPlaying = !state.mediaPlaying;
    renderMedia();
    if (state.mediaPlaying) startProgress();
    else stopProgress();
  }

  function mediaNext() {
    state.mediaTrack = (state.mediaTrack + 1) % TRACKS.length;
    state.progress = 0;
    renderMedia();
  }

  function mediaPrev() {
    state.mediaTrack = (state.mediaTrack - 1 + TRACKS.length) % TRACKS.length;
    state.progress = 0;
    renderMedia();
  }

  let progressRaf = null;
  function startProgress() {
    stopProgress();
    tickProgress();
  }
  function stopProgress() {
    if (progressRaf) { cancelAnimationFrame(progressRaf); progressRaf = null; }
  }
  function tickProgress() {
    if (!state.mediaPlaying) { stopProgress(); return; }
    state.progress = Math.min(100, state.progress + 0.18);
    setProgressWidth(state.progress);
    if (state.progress >= 100) {
      state.progress = 0;
      mediaNext();
    } else {
      progressRaf = requestAnimationFrame(tickProgress);
    }
  }

  // ---- Nav ----
  function applyNav() {
    setText(els.etaValue, "12");
    setText(els.etaDist, "6.4");
  }

  // ---- Init ----
  function init() {
    const hadStorage = loadStorage();

    // Apply restored mode first (sets accent)
    applyMode();

    // Climate
    applyTemp();

    // Toggles
    setupToggle("toggleFan", "fan");
    setupToggle("toggleSeat", "seat");
    setupToggle("toggleLights", "lights");

    // Media
    renderMedia();

    // Nav
    applyNav();

    // Mode buttons
    ["eco", "comfort", "sport"].forEach(function (mode) {
      const btn = id("mode" + mode.charAt(0).toUpperCase() + mode.slice(1));
      if (btn) btn.addEventListener("click", function () { setMode(mode); });
    });

    // Temp buttons
    const mMinus = id("tempMinus");
    const mPlus = id("tempPlus");
    if (mMinus) mMinus.addEventListener("click", function () { tempDelta(-1); });
    if (mPlus) mPlus.addEventListener("click", function () { tempDelta(1); });

    // Demo triggers
    const accel = id("btnAccel");
    const brakeBtn = id("btnBrake");
    if (accel) accel.addEventListener("click", accelerate);
    if (brakeBtn) brakeBtn.addEventListener("click", brake);

    // Media buttons
    if (mediaEls.play) mediaEls.play.addEventListener("click", mediaPlayPause);
    if (mediaEls.prev) mediaEls.prev.addEventListener("click", mediaPrev);
    if (mediaEls.next) mediaEls.next.addEventListener("click", mediaNext);

    // Loading animation on first paint
    document.documentElement.classList.add("loading");
    document.body.classList.add("loading");
    // kick off entrance after a frame
    requestAnimationFrame(function () {
      // start from 0 already; animate to initial target (0) to trigger draw
      startAnim();
    });

    // Save on unload visibility change
    try {
      window.addEventListener("beforeunload", saveStorage);
    } catch (e) { /* ignore */ }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
