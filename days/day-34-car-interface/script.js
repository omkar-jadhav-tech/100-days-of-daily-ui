(function () {
  'use strict';

  var STORAGE_KEY = 'dailyui_day34_cockpit';
  var CIRCUMFERENCE = 2 * Math.PI * 70; /* speed ring r=70 */
  var REMAINING_KM = 295;
  var MODE_BASE_RANGE = { eco: 340, comfort: 305, sport: 262 };
  var MODE_NOTES = {
    eco: 'Eco · longest range, gentlest response',
    comfort: 'Comfort · balanced range and pace',
    sport: 'Sport · shortest range, sharpest response'
  };
  var TRACKS = [
    { title: 'Midnight Drive', artist: 'Neon Coast', duration: 214 },
    { title: 'City Lights', artist: 'Aria Vale', duration: 187 },
    { title: 'Highway Sun', artist: 'The Northern Pines', duration: 243 }
  ];

  function defaults() {
    return {
      mode: 'comfort',
      temp: 21,
      fan: 2,
      speed: 78,
      toggles: { ac: true, lights: true, lock: true },
      media: { index: 0, playing: true, progress: 42 }
    };
  }

  function clamp(n, lo, hi) {
    var v = Number(n);
    if (!isFinite(v)) return lo;
    return Math.min(hi, Math.max(lo, v));
  }

  function loadState() {
    var state = defaults();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return state;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return state;
      if (saved.mode && MODE_BASE_RANGE[saved.mode]) state.mode = saved.mode;
      state.temp = clamp(saved.temp, 16, 28);
      state.fan = clamp(saved.fan, 1, 3);
      state.speed = clamp(Math.round(saved.speed), 0, 140);
      if (saved.toggles && typeof saved.toggles === 'object') {
        ['ac', 'lights', 'lock'].forEach(function (k) {
          if (typeof saved.toggles[k] === 'boolean') state.toggles[k] = saved.toggles[k];
        });
      }
      if (saved.media && typeof saved.media === 'object') {
        var idx = clamp(Math.round(saved.media.index), 0, TRACKS.length - 1);
        state.media.index = idx;
        state.media.playing = saved.media.playing !== false;
        state.media.progress = clamp(saved.media.progress, 0, TRACKS[idx].duration - 1);
      }
      return state;
    } catch (e) {
      return state;
    }
  }

  var state = loadState();

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* storage unavailable (private mode) — controls still work */ }
  }

  function $(id) { return document.getElementById(id); }

  var els = {
    clock: $('clockTime'), date: $('dateLabel'),
    speedArc: $('speedArc'), speedValue: $('speedValue'), speedRange: $('speedRange'),
    speedOutput: $('speedOutput'), rangeValue: $('rangeValue'), etaValue: $('etaValue'),
    modeNote: $('modeNote'), brakeBtn: $('brakeBtn'), accelBtn: $('accelBtn'),
    tempMinus: $('tempMinus'), tempPlus: $('tempPlus'), tempValue: $('tempValue'),
    toggleAc: $('toggleAc'), toggleLights: $('toggleLights'), toggleLock: $('toggleLock'),
    lockState: $('lockState'),
    trackTitle: $('trackTitle'), trackArtist: $('trackArtist'),
    mediaFill: $('mediaProgressFill'), mediaCurrent: $('mediaCurrent'),
    mediaDuration: $('mediaDuration'), mediaState: $('mediaState'),
    playPauseBtn: $('playPauseBtn'), prevBtn: $('prevBtn'), nextBtn: $('nextBtn'),
    locateBtn: $('locateBtn'), mapLive: $('mapLive')
  };
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll('.mode-btn'));
  var fanBtns = Array.prototype.slice.call(document.querySelectorAll('.fan-btn'));

  /* ---------- clock ---------- */
  function tickClock() {
    if (!els.clock) return;
    var now = new Date();
    var hh = String(now.getHours());
    var mm = String(now.getMinutes());
    if (hh.length < 2) hh = '0' + hh;
    if (mm.length < 2) mm = '0' + mm;
    els.clock.textContent = hh + ':' + mm;
    if (els.date) {
      var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      els.date.textContent = days[now.getDay()];
    }
  }
  tickClock();
  window.setInterval(tickClock, 20000);

  /* ---------- telemetry ---------- */
  function rangeFor(mode, speed) {
    var base = MODE_BASE_RANGE[mode] || MODE_BASE_RANGE.comfort;
    var penalty = 0;
    if (speed > 80) penalty = (speed - 80) * 0.0035;
    else if (speed < 35) penalty = (35 - speed) * 0.0012;
    return Math.max(40, Math.round(base * (1 - penalty)));
  }

  function etaText(speed) {
    if (speed <= 0) return '—';
    var mins = Math.round((REMAINING_KM / speed) * 60);
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    if (h <= 0) return m + ' min';
    return h + ' hr ' + m + ' min';
  }

  function renderTelemetry() {
    var speed = state.speed;
    if (els.speedValue) els.speedValue.textContent = String(speed);
    if (els.speedOutput) els.speedOutput.textContent = speed + ' kmh';
    if (els.speedRange && Number(els.speedRange.value) !== speed) els.speedRange.value = String(speed);
    if (els.speedArc) {
      var offset = CIRCUMFERENCE * (1 - clamp(speed, 0, 140) / 140);
      els.speedArc.style.strokeDasharray = CIRCUMFERENCE.toFixed(1);
      els.speedArc.style.strokeDashoffset = offset.toFixed(1);
    }
    if (els.rangeValue) els.rangeValue.textContent = rangeFor(state.mode, speed) + ' km';
    if (els.etaValue) els.etaValue.textContent = etaText(speed);
    if (els.modeNote) els.modeNote.textContent = MODE_NOTES[state.mode] || MODE_NOTES.comfort;
    modeBtns.forEach(function (btn) {
      var active = btn.getAttribute('data-mode') === state.mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setSpeed(v) {
    state.speed = clamp(Math.round(v), 0, 140);
    renderTelemetry();
    saveState();
  }

  if (els.speedRange) {
    els.speedRange.addEventListener('input', function () { setSpeed(els.speedRange.value); });
  }
  if (els.brakeBtn) els.brakeBtn.addEventListener('click', function () { setSpeed(state.speed - 10); });
  if (els.accelBtn) els.accelBtn.addEventListener('click', function () { setSpeed(state.speed + 10); });
  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mode = btn.getAttribute('data-mode');
      if (mode && MODE_BASE_RANGE[mode]) {
        state.mode = mode;
        renderTelemetry();
        saveState();
      }
    });
  });

  /* ---------- climate ---------- */
  function renderClimate() {
    if (els.tempValue) els.tempValue.textContent = state.temp + '°C';
    if (els.tempMinus) els.tempMinus.disabled = state.temp <= 16;
    if (els.tempPlus) els.tempPlus.disabled = state.temp >= 28;
    fanBtns.forEach(function (btn) {
      var active = Number(btn.getAttribute('data-fan')) === state.fan;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  if (els.tempMinus) els.tempMinus.addEventListener('click', function () {
    state.temp = clamp(state.temp - 1, 16, 28); renderClimate(); saveState();
  });
  if (els.tempPlus) els.tempPlus.addEventListener('click', function () {
    state.temp = clamp(state.temp + 1, 16, 28); renderClimate(); saveState();
  });
  fanBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.fan = clamp(Number(btn.getAttribute('data-fan')), 1, 3);
      renderClimate(); saveState();
    });
  });

  /* ---------- toggles ---------- */
  function renderToggles() {
    var map = [
      { btn: els.toggleAc, on: state.toggles.ac, sub: 'Cooling' },
      { btn: els.toggleLights, on: state.toggles.lights, sub: 'Auto beam' }
    ];
    map.forEach(function (t) {
      if (!t.btn) return;
      t.btn.classList.toggle('is-on', t.on);
      t.btn.setAttribute('aria-pressed', t.on ? 'true' : 'false');
      var small = t.btn.querySelector('small');
      if (small) small.textContent = t.on ? t.sub : 'Off';
    });
    if (els.toggleLock) {
      var locked = state.toggles.lock;
      els.toggleLock.classList.toggle('is-on', locked);
      els.toggleLock.setAttribute('aria-pressed', locked ? 'true' : 'false');
      var lockedIcon = els.toggleLock.querySelector('.icon-locked');
      var unlockedIcon = els.toggleLock.querySelector('.icon-unlocked');
      if (lockedIcon) lockedIcon.hidden = !locked;
      if (unlockedIcon) unlockedIcon.hidden = locked;
      if (els.lockState) els.lockState.textContent = locked ? 'Locked' : 'Unlocked';
    }
  }

  function bindToggle(btn, key) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.toggles[key] = !state.toggles[key];
      renderToggles(); saveState();
    });
  }
  bindToggle(els.toggleAc, 'ac');
  bindToggle(els.toggleLights, 'lights');
  bindToggle(els.toggleLock, 'lock');

  /* ---------- media ---------- */
  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' + r : String(r));
  }

  function renderMedia() {
    var track = TRACKS[state.media.index] || TRACKS[0];
    if (els.trackTitle) els.trackTitle.textContent = track.title;
    if (els.trackArtist) els.trackArtist.textContent = track.artist;
    if (els.mediaDuration) els.mediaDuration.textContent = fmtTime(track.duration);
    if (els.mediaCurrent) els.mediaCurrent.textContent = fmtTime(state.media.progress);
    if (els.mediaFill) {
      els.mediaFill.style.width = clamp((state.media.progress / track.duration) * 100, 0, 100) + '%';
    }
    if (els.mediaState) els.mediaState.textContent = state.media.playing ? 'Playing' : 'Paused';
    if (els.playPauseBtn) {
      els.playPauseBtn.setAttribute('aria-label', state.media.playing ? 'Pause' : 'Play');
      var pauseIcon = els.playPauseBtn.querySelector('.icon-pause');
      var playIcon = els.playPauseBtn.querySelector('.icon-play');
      if (pauseIcon) pauseIcon.hidden = !state.media.playing;
      if (playIcon) playIcon.hidden = state.media.playing;
    }
  }

  function nextTrack() {
    state.media.index = (state.media.index + 1) % TRACKS.length;
    state.media.progress = 0;
    state.media.playing = true;
    renderMedia(); saveState();
  }
  function prevTrack() {
    /* Restart the track if more than 3s in, otherwise go back — like a real head unit. */
    if (state.media.progress > 3) {
      state.media.progress = 0;
    } else {
      state.media.index = (state.media.index - 1 + TRACKS.length) % TRACKS.length;
      state.media.progress = 0;
    }
    renderMedia(); saveState();
  }

  if (els.nextBtn) els.nextBtn.addEventListener('click', nextTrack);
  if (els.prevBtn) els.prevBtn.addEventListener('click', prevTrack);
  if (els.playPauseBtn) {
    els.playPauseBtn.addEventListener('click', function () {
      state.media.playing = !state.media.playing;
      renderMedia(); saveState();
    });
  }

  window.setInterval(function () {
    if (!state.media.playing) return;
    var track = TRACKS[state.media.index];
    state.media.progress += 1;
    if (state.media.progress >= track.duration) {
      state.media.index = (state.media.index + 1) % TRACKS.length;
      state.media.progress = 0;
    }
    renderMedia();
    saveState();
  }, 1000);

  /* ---------- locate ---------- */
  if (els.locateBtn) {
    els.locateBtn.addEventListener('click', function () {
      if (els.mapLive) els.mapLive.textContent = 'Map centred on your position at ' + (els.clock ? els.clock.textContent : '') + '.';
    });
  }

  /* ---------- initial render ---------- */
  renderTelemetry();
  renderClimate();
  renderToggles();
  renderMedia();
  saveState();
})();
