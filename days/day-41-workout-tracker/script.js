'use strict';

/* Storage */
var STORAGE_KEY = 'dailyui_day41_workout_v1';
var GOALS = { workouts: 5, volume: 20000, activeMin: 150 };
var REST_PRESETS = [60, 90, 120];
var REDUCED_MOTION = false;
try { REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { REDUCED_MOTION = false; }

/* Routine program data: 4 exercises per routine, 3 starting sets each */
var ROUTINES = [
  {
    id: 'push', name: 'Push Day', muscles: 'Chest & Triceps', accent: '#FF3B30', icon: 'zap', est: '~55 min',
    exercises: [
      { id: 'bench-press', name: 'Barbell Bench Press', muscle: 'Chest', sets: [{ kg: 60, reps: 8 }, { kg: 60, reps: 8 }, { kg: 57.5, reps: 6 }] },
      { id: 'incline-db-press', name: 'Incline Dumbbell Press', muscle: 'Upper chest', sets: [{ kg: 24, reps: 10 }, { kg: 24, reps: 10 }, { kg: 22, reps: 9 }] },
      { id: 'overhead-press', name: 'Overhead Press', muscle: 'Shoulders', sets: [{ kg: 40, reps: 8 }, { kg: 40, reps: 8 }, { kg: 37.5, reps: 7 }] },
      { id: 'triceps-pushdown', name: 'Triceps Pushdown', muscle: 'Triceps', sets: [{ kg: 25, reps: 12 }, { kg: 25, reps: 12 }, { kg: 22.5, reps: 11 }] }
    ]
  },
  {
    id: 'pull', name: 'Pull Day', muscles: 'Back & Biceps', accent: '#0071E3', icon: 'anchor', est: '~60 min',
    exercises: [
      { id: 'deadlift', name: 'Deadlift', muscle: 'Posterior chain', sets: [{ kg: 100, reps: 5 }, { kg: 100, reps: 5 }, { kg: 95, reps: 5 }] },
      { id: 'barbell-row', name: 'Barbell Row', muscle: 'Upper back', sets: [{ kg: 55, reps: 10 }, { kg: 55, reps: 10 }, { kg: 50, reps: 9 }] },
      { id: 'lat-pulldown', name: 'Lat Pulldown', muscle: 'Lats', sets: [{ kg: 50, reps: 12 }, { kg: 50, reps: 12 }, { kg: 45, reps: 11 }] },
      { id: 'barbell-curl', name: 'Barbell Curl', muscle: 'Biceps', sets: [{ kg: 22.5, reps: 12 }, { kg: 22.5, reps: 12 }, { kg: 20, reps: 10 }] }
    ]
  },
  {
    id: 'legs', name: 'Leg Day', muscles: 'Quads & Glutes', accent: '#34C759', icon: 'flame', est: '~65 min',
    exercises: [
      { id: 'back-squat', name: 'Back Squat', muscle: 'Quads', sets: [{ kg: 80, reps: 8 }, { kg: 80, reps: 8 }, { kg: 75, reps: 7 }] },
      { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscle: 'Glutes & hamstrings', sets: [{ kg: 70, reps: 10 }, { kg: 70, reps: 10 }, { kg: 65, reps: 9 }] },
      { id: 'leg-press', name: 'Leg Press', muscle: 'Quads', sets: [{ kg: 120, reps: 12 }, { kg: 120, reps: 12 }, { kg: 110, reps: 11 }] },
      { id: 'walking-lunge', name: 'Walking Lunge', muscle: 'Glutes', sets: [{ kg: 20, reps: 10 }, { kg: 20, reps: 10 }, { kg: 18, reps: 10 }] }
    ]
  },
  {
    id: 'fullbody', name: 'Full Body', muscles: 'Power Circuit', accent: '#AF52DE', icon: 'repeat', est: '~45 min',
    exercises: [
      { id: 'goblet-squat', name: 'Goblet Squat', muscle: 'Legs', sets: [{ kg: 24, reps: 12 }, { kg: 24, reps: 12 }, { kg: 22, reps: 11 }] },
      { id: 'kettlebell-swing', name: 'Kettlebell Swing', muscle: 'Hips', sets: [{ kg: 20, reps: 15 }, { kg: 20, reps: 15 }, { kg: 18, reps: 14 }] },
      { id: 'single-arm-row', name: 'Single-Arm Row', muscle: 'Back', sets: [{ kg: 22, reps: 10 }, { kg: 22, reps: 10 }, { kg: 20, reps: 10 }] },
      { id: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', muscle: 'Quads & glutes', sets: [{ kg: 16, reps: 8 }, { kg: 16, reps: 8 }, { kg: 14, reps: 8 }] }
    ]
  }
];

/* Seeded history (Mon-Sun pattern) so the first week is never flat */
var VOLUME_PATTERN = [4850, 3250, 0, 6100, 2900, 5400, 0];
var ACTIVE_PATTERN = [48, 32, 0, 61, 29, 54, 0];

/* ---------- Local-timezone date helpers (no ISO-string date slicing) ---------- */
function pad2(n) { return String(n).padStart(2, '0'); }
function dateKey(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
function startOfDay(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
function mondayIndex(d) { return (d.getDay() + 6) % 7; }
function mondayOf(d) { var x = startOfDay(d); return addDays(x, -mondayIndex(x)); }
function weekDates() {
  var mon = mondayOf(new Date()), out = [];
  for (var i = 0; i < 7; i++) out.push(addDays(mon, i));
  return out;
}
function fmtDay(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }

/* ---------- Formatting ---------- */
function fmtInt(v) { return Math.round(Number(v) || 0).toLocaleString('en-US'); }
function fmtKg(v) { return (Math.round((Number(v) || 0) * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }); }
function fmtKgFull(v) { return fmtInt(v) + ' kg'; }
function fmtCompactKg(v) {
  v = Number(v) || 0;
  if (v >= 1000) return (Math.round(v / 100) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'k kg';
  return fmtInt(v) + ' kg';
}
function fmtChartVal(v) {
  if (v >= 1000) return (Math.round(v / 100) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'k';
  return fmtInt(v);
}
function fmtClock(totalSec) {
  var s = Math.max(0, Math.floor(totalSec || 0));
  return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
}
function fmtRest(totalSec) {
  var s = Math.max(0, Math.ceil(totalSec || 0));
  return Math.floor(s / 60) + ':' + pad2(s % 60);
}
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

/* ---------- Inline Lucide-style icons built with safe DOM APIs ---------- */
var ICON_DEFS = {
  zap: [{ t: 'path', d: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z' }],
  anchor: [
    { t: 'circle', cx: 12, cy: 5, r: 3 },
    { t: 'path', d: 'M12 22V8' },
    { t: 'path', d: 'M5 12H2a10 10 0 0 0 20 0h-3' }
  ],
  flame: [{ t: 'path', d: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z' }],
  repeat: [
    { t: 'path', d: 'm17 2 4 4-4 4' },
    { t: 'path', d: 'M3 11v-1a4 4 0 0 1 4-4h14' },
    { t: 'path', d: 'm7 22-4-4 4-4' },
    { t: 'path', d: 'M21 13v1a4 4 0 0 1-4 4H3' }
  ],
  check: [{ t: 'path', d: 'M20 6 9 17l-5-5' }],
  plus: [{ t: 'path', d: 'M5 12h14' }, { t: 'path', d: 'M12 5v14' }],
  trophy: [
    { t: 'path', d: 'M6 9H4.5a2.5 2.5 0 0 1 0-5H6' },
    { t: 'path', d: 'M18 9h1.5a2.5 2.5 0 0 0 0-5H18' },
    { t: 'path', d: 'M4 22h16' },
    { t: 'path', d: 'M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22' },
    { t: 'path', d: 'M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22' },
    { t: 'path', d: 'M18 2H6v7a6 6 0 0 0 12 0V2Z' }
  ]
};
var SVG_NS = 'http://www.w3.org/2000/svg';
function makeIcon(name, size) {
  var svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size || 18));
  svg.setAttribute('height', String(size || 18));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  (ICON_DEFS[name] || []).forEach(function (def) {
    var el = document.createElementNS(SVG_NS, def.t);
    Object.keys(def).forEach(function (k) { if (k !== 't') el.setAttribute(k, String(def[k])); });
    svg.appendChild(el);
  });
  return svg;
}
function svgEl(tag, attrs) {
  var el = document.createElementNS(SVG_NS, tag);
  if (attrs) Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
  return el;
}

/* ---------- State ---------- */
function seedDailyVolumes() {
  var vols = {};
  var today = startOfDay(new Date());
  var mon = mondayOf(today);
  var i, d, key;
  for (i = 0; i < 7; i++) {
    d = addDays(mon, i);
    if (d < today) vols[dateKey(d)] = VOLUME_PATTERN[i];
  }
  for (i = 6; i >= 1; i--) {
    d = addDays(today, -i);
    key = dateKey(d);
    if (!(key in vols)) vols[key] = VOLUME_PATTERN[mondayIndex(d)];
  }
  return vols;
}
function seededActiveBeforeToday() {
  var today = startOfDay(new Date());
  var mon = mondayOf(today);
  var sum = 0;
  for (var i = 0; i < 7; i++) {
    var d = addDays(mon, i);
    if (d < today) sum += ACTIVE_PATTERN[i];
  }
  return sum;
}
function buildDefaultState() {
  var routines = {}, bests = {};
  ROUTINES.forEach(function (r) {
    routines[r.id] = {
      exercises: r.exercises.map(function (ex) {
        return {
          id: ex.id,
          sets: ex.sets.map(function (s) { return { kg: s.kg, reps: s.reps, done: false, pr: false }; })
        };
      })
    };
    r.exercises.forEach(function (ex, idx) {
      bests[ex.id] = idx === 0 ? Math.max(0, ex.sets[0].kg - 2.5) : ex.sets[0].kg;
    });
  });
  return {
    version: 1,
    activeRoutineId: 'push',
    routines: routines,
    bests: bests,
    dailyVolumes: seedDailyVolumes(),
    elapsedBaseSec: 0,
    workoutStartedAt: null,
    workoutRunning: false,
    sessionDateKey: dateKey(),
    restPreset: 90,
    restTotalSec: 90,
    restRemainingSec: 90,
    restEndAt: null,
    restRunning: false
  };
}
function sanitizeSet(s) {
  var kg = parseFloat(s && s.kg), reps = parseInt(s && s.reps, 10);
  return {
    kg: isFinite(kg) ? clamp(kg, 0, 999) : 0,
    reps: isFinite(reps) ? clamp(reps, 0, 999) : 0,
    done: !!(s && s.done),
    pr: !!(s && s.pr && s.done)
  };
}
function sanitizeState(raw) {
  var st = buildDefaultState();
  if (!raw || typeof raw !== 'object') return st;
  if (ROUTINES.some(function (r) { return r.id === raw.activeRoutineId; })) st.activeRoutineId = raw.activeRoutineId;
  if (raw.routines && typeof raw.routines === 'object') {
    ROUTINES.forEach(function (r) {
      var saved = raw.routines[r.id];
      if (!saved || !Array.isArray(saved.exercises)) return;
      r.exercises.forEach(function (ex, i) {
        var savedEx = saved.exercises[i];
        if (!savedEx || !Array.isArray(savedEx.sets) || savedEx.sets.length === 0) return;
        st.routines[r.id].exercises[i].sets = savedEx.sets.slice(0, 12).map(sanitizeSet);
      });
    });
  }
  if (raw.bests && typeof raw.bests === 'object') {
    Object.keys(st.bests).forEach(function (id) {
      var v = parseFloat(raw.bests[id]);
      if (isFinite(v) && v >= 0) st.bests[id] = clamp(v, 0, 999);
    });
  }
  if (raw.dailyVolumes && typeof raw.dailyVolumes === 'object') {
    var vols = {};
    Object.keys(raw.dailyVolumes).forEach(function (k) {
      var v = parseFloat(raw.dailyVolumes[k]);
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isFinite(v) && v >= 0) vols[k] = clamp(v, 0, 1000000);
    });
    if (Object.keys(vols).length) st.dailyVolumes = vols;
  }
  var elapsed = parseFloat(raw.elapsedBaseSec);
  if (isFinite(elapsed)) st.elapsedBaseSec = clamp(elapsed, 0, 86400);
  if (typeof raw.workoutStartedAt === 'number' && isFinite(raw.workoutStartedAt)) st.workoutStartedAt = raw.workoutStartedAt;
  st.workoutRunning = !!raw.workoutRunning && typeof st.workoutStartedAt === 'number';
  if (typeof raw.sessionDateKey === 'string') st.sessionDateKey = raw.sessionDateKey;
  if (REST_PRESETS.indexOf(raw.restPreset) !== -1) st.restPreset = raw.restPreset;
  var rt = parseFloat(raw.restTotalSec), rr = parseFloat(raw.restRemainingSec);
  if (isFinite(rt)) st.restTotalSec = clamp(rt, 1, 3600);
  if (isFinite(rr)) st.restRemainingSec = clamp(rr, 0, 3600);
  if (typeof raw.restEndAt === 'number' && isFinite(raw.restEndAt)) st.restEndAt = raw.restEndAt;
  st.restRunning = !!raw.restRunning && typeof st.restEndAt === 'number';
  return st;
}
function loadState() {
  try {
    var rawText = window.localStorage.getItem(STORAGE_KEY);
    if (!rawText) return buildDefaultState();
    return sanitizeState(JSON.parse(rawText));
  } catch (e) {
    return buildDefaultState();
  }
}
var state = loadState();
function save() {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable: session still works in-memory */ }
}

/* Roll the workout clock over at local midnight; finish any stale rest timer */
if (state.sessionDateKey !== dateKey()) {
  state.elapsedBaseSec = 0;
  state.workoutRunning = false;
  state.workoutStartedAt = null;
  if (state.restRunning && state.restEndAt && state.restEndAt <= Date.now()) {
    state.restRunning = false; state.restEndAt = null; state.restRemainingSec = 0;
  }
  state.sessionDateKey = dateKey();
  save();
} else if (state.restRunning && state.restEndAt && state.restEndAt <= Date.now()) {
  state.restRunning = false; state.restEndAt = null; state.restRemainingSec = 0;
}

/* ---------- Derived data ---------- */
function routineById(id) {
  for (var i = 0; i < ROUTINES.length; i++) if (ROUTINES[i].id === id) return ROUTINES[i];
  return ROUTINES[0];
}
function exerciseState(routineId, exerciseId) {
  var r = state.routines[routineId];
  if (!r) return null;
  for (var i = 0; i < r.exercises.length; i++) if (r.exercises[i].id === exerciseId) return r.exercises[i];
  return null;
}
function routineProgress(id) {
  var total = 0, done = 0, volume = 0;
  var r = state.routines[id];
  if (!r) return { total: 0, done: 0, volume: 0 };
  r.exercises.forEach(function (ex) {
    ex.sets.forEach(function (s) {
      total++;
      if (s.done) { done++; volume += s.kg * s.reps; }
    });
  });
  return { total: total, done: done, volume: volume };
}
function sessionTotals() {
  var done = 0, volume = 0;
  ROUTINES.forEach(function (r) {
    var p = routineProgress(r.id);
    done += p.done; volume += p.volume;
  });
  return { done: done, volume: volume };
}
function todayKey() { return dateKey(new Date()); }
function todayVolume() { return state.dailyVolumes[todayKey()] || 0; }
function weekVolume() {
  var sum = 0;
  weekDates().forEach(function (d) { sum += state.dailyVolumes[dateKey(d)] || 0; });
  return sum;
}
function workoutsThisWeek() {
  var today = startOfDay(new Date());
  var count = 0;
  weekDates().forEach(function (d) {
    if (d <= today && (state.dailyVolumes[dateKey(d)] || 0) > 0) count++;
  });
  return Math.min(GOALS.workouts, count);
}
function adjustTodayVolume(delta) {
  var k = todayKey();
  state.dailyVolumes[k] = Math.max(0, (state.dailyVolumes[k] || 0) + delta);
}
function workoutElapsedSec() {
  var sec = state.elapsedBaseSec || 0;
  if (state.workoutRunning && typeof state.workoutStartedAt === 'number') {
    sec += Math.max(0, (Date.now() - state.workoutStartedAt) / 1000);
  }
  return sec;
}
function activeMinutesTotal() { return seededActiveBeforeToday() + workoutElapsedSec() / 60; }
function currentRestRemaining() {
  if (state.restRunning && typeof state.restEndAt === 'number') {
    return Math.max(0, (state.restEndAt - Date.now()) / 1000);
  }
  return Math.max(0, state.restRemainingSec || 0);
}

/* ---------- DOM refs ---------- */
function byId(id) { return document.getElementById(id); }
var els = {
  todayLabel: byId('today-label'), weekLabel: byId('week-label'), weekSummary: byId('week-summary'),
  pageTitle: byId('page-title'), pageSubtitle: byId('page-subtitle'),
  ringsDate: byId('rings-date'), ringsFoot: byId('rings-foot'),
  ringWorkouts: byId('ring-workouts'), ringVolume: byId('ring-volume'), ringActive: byId('ring-active'),
  ringCenterValue: byId('ring-center-value'),
  legendWorkouts: byId('legend-workouts'), legendVolume: byId('legend-volume'), legendActive: byId('legend-active'),
  legendVolumeGoal: byId('legend-volume-goal'), legendActiveGoal: byId('legend-active-goal'),
  carousel: byId('routine-carousel'),
  loggerCard: document.querySelector('.logger-card'),
  loggerTitle: byId('logger-title'), loggerSubtitle: byId('logger-subtitle'),
  loggerProgressText: byId('logger-progress-text'), loggerVolumeText: byId('logger-volume-text'),
  loggerProgressBar: byId('logger-progress-bar'),
  exerciseList: byId('exercise-list'),
  chartSummary: byId('chart-summary'), chartFoot: byId('chart-foot'), weekChart: byId('week-chart'),
  restStatus: byId('rest-status'), restTimeBig: byId('rest-time-big'), restProgress: byId('rest-progress'),
  restToggleLabel: byId('rest-toggle-label'),
  sbRestTime: byId('sb-rest-time'), sbRestProgress: byId('sb-rest-progress'),
  sbPresetLabel: byId('sb-preset-label'), sbPresetBtn: byId('sb-preset-btn'),
  sbWorkoutTime: byId('sb-workout-time'), sbVolume: byId('sb-volume'),
  sbIconPlay: byId('sb-icon-play'), sbIconPause: byId('sb-icon-pause'), sbToggleWorkout: byId('sb-toggle-workout'),
  srStatus: byId('sr-status')
};

function announce(msg) {
  els.srStatus.textContent = '';
  window.requestAnimationFrame(function () { els.srStatus.textContent = msg; });
}

/* ---------- Rings ---------- */
function setRing(el, ratio) {
  if (!el) return;
  var r = parseFloat(el.getAttribute('data-r')) || 0;
  var c = 2 * Math.PI * r;
  el.style.strokeDasharray = c.toFixed(2);
  el.style.strokeDashoffset = (c * (1 - clamp(ratio, 0, 1))).toFixed(2);
}
function updateRings() {
  var workouts = workoutsThisWeek();
  var volume = weekVolume();
  var active = Math.floor(activeMinutesTotal());
  setRing(els.ringWorkouts, workouts / GOALS.workouts);
  setRing(els.ringVolume, volume / GOALS.volume);
  setRing(els.ringActive, activeMinutesTotal() / GOALS.activeMin);
  els.legendWorkouts.textContent = workouts + '/' + GOALS.workouts;
  els.legendVolume.textContent = fmtKgFull(volume);
  els.legendActive.textContent = active + ' min';
  els.legendVolumeGoal.textContent = 'of ' + fmtInt(GOALS.volume) + ' kg goal';
  els.legendActiveGoal.textContent = 'of ' + GOALS.activeMin + ' min goal';
  els.ringCenterValue.textContent = workouts + '/' + GOALS.workouts;
  els.weekSummary.textContent = workouts + ' of ' + GOALS.workouts + ' workouts';
  var totals = sessionTotals();
  els.ringsFoot.textContent =
    'Session ' + fmtClock(workoutElapsedSec()) + ' · ' + totals.done + ' sets done · ' + fmtKgFull(todayVolume()) + ' today';
}
function primeRingsEmpty() {
  [els.ringWorkouts, els.ringVolume, els.ringActive].forEach(function (el) {
    if (!el) return;
    el.style.transition = 'none';
    setRing(el, 0);
  });
  void document.body.getBoundingClientRect();
  [els.ringWorkouts, els.ringVolume, els.ringActive].forEach(function (el) {
    if (el) el.style.transition = '';
  });
}

/* ---------- 7-day chart ---------- */
function barPath(x, y, w, h) {
  var r = Math.min(6, h / 2, w / 2);
  return 'M ' + x + ' ' + (y + h) +
    ' L ' + x + ' ' + (y + r) +
    ' Q ' + x + ' ' + y + ' ' + (x + r) + ' ' + y +
    ' L ' + (x + w - r) + ' ' + y +
    ' Q ' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) +
    ' L ' + (x + w) + ' ' + (y + h) + ' Z';
}
function renderChart() {
  var host = els.weekChart;
  while (host.firstChild) host.removeChild(host.firstChild);
  var dates = weekDates();
  var today = startOfDay(new Date());
  var tKey = dateKey(today);
  var values = dates.map(function (d) {
    var k = dateKey(d);
    return { date: d, key: k, vol: state.dailyVolumes[k] || 0, isToday: k === tKey, isFuture: d > today };
  });
  var maxVol = 4000;
  values.forEach(function (v) { if (v.vol > maxVol) maxVol = v.vol; });
  var scaleMax = Math.ceil((maxVol * 1.15) / 1000) * 1000;

  var svg = svgEl('svg', { viewBox: '0 0 340 182', 'aria-hidden': 'true', focusable: 'false' });
  var baseline = 140, plotH = 102;
  [0.25, 0.5, 0.75, 1].forEach(function (f) {
    var y = baseline - f * plotH;
    svg.appendChild(svgEl('line', { x1: 12, x2: 328, y1: y, y2: y, stroke: 'rgba(29,29,31,.07)', 'stroke-dasharray': '3 5' }));
  });

  var dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  values.forEach(function (v, i) {
    var barW = 28, x = 20 + i * 44 + 8, cx = x + barW / 2;
    var h = v.vol > 0 ? Math.max(6, (v.vol / scaleMax) * plotH) : 5;
    var y = baseline - h;
    var fill = v.isToday ? '#FF3B30' : (v.vol > 0 && !v.isFuture ? '#34C759' : '#E4E4E9');
    var group = svgEl('g', {});
    var title = svgEl('title', {});
    title.textContent = v.date.toLocaleDateString('en-US', { weekday: 'long' }) + ': ' + fmtInt(v.vol) + ' kg';
    group.appendChild(title);
    var bar = svgEl('path', { d: barPath(x, y, barW, h), fill: fill });
    if (v.vol > 0 && !v.isToday) bar.setAttribute('opacity', '0.88');
    group.appendChild(bar);
    svg.appendChild(group);

    if (v.vol > 0) {
      var val = svgEl('text', {
        x: cx, y: y - 8, 'text-anchor': 'middle', 'font-size': '10.5',
        'font-weight': v.isToday ? '800' : '600',
        fill: v.isToday ? '#FF3B30' : '#6E6E73'
      });
      val.textContent = fmtChartVal(v.vol);
      svg.appendChild(val);
    }
    var day = svgEl('text', {
      x: cx, y: baseline + 19, 'text-anchor': 'middle', 'font-size': '11.5',
      'font-weight': v.isToday ? '800' : '600',
      fill: v.isToday ? '#1D1D1F' : '#6E6E73'
    });
    day.textContent = dayLetters[i];
    svg.appendChild(day);
    var num = svgEl('text', {
      x: cx, y: baseline + 34, 'text-anchor': 'middle', 'font-size': '9.5', fill: '#A1A1A6'
    });
    num.textContent = String(v.date.getDate());
    svg.appendChild(num);
  });

  svg.appendChild(svgEl('line', { x1: 12, x2: 328, y1: baseline, y2: baseline, stroke: 'rgba(29,29,31,.14)', 'stroke-width': '1' }));
  host.appendChild(svg);

  var wv = weekVolume(), wc = workoutsThisWeek();
  els.chartSummary.textContent = 'This week · ' + fmtKgFull(wv) + ' · ' + wc + (wc === 1 ? ' workout' : ' workouts');
  els.chartFoot.textContent =
    fmtDay(dates[0]) + ' – ' + fmtDay(dates[6]) + ' · today ' + fmtKgFull(todayVolume());
}

/* ---------- Carousel ---------- */
function renderCarousel() {
  while (els.carousel.firstChild) els.carousel.removeChild(els.carousel.firstChild);
  ROUTINES.forEach(function (r) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'routine-card' + (r.id === state.activeRoutineId ? ' is-active' : '');
    btn.dataset.routineId = r.id;
    btn.style.setProperty('--accent', r.accent);
    btn.setAttribute('aria-pressed', r.id === state.activeRoutineId ? 'true' : 'false');
    btn.setAttribute('aria-label', r.name + ', ' + r.muscles + (r.id === state.activeRoutineId ? ', selected' : ''));

    var top = document.createElement('span'); top.className = 'routine-card-top';
    var iconWrap = document.createElement('span'); iconWrap.className = 'routine-icon';
    iconWrap.appendChild(makeIcon(r.icon, 21));
    var pill = document.createElement('span'); pill.className = 'routine-active-pill'; pill.textContent = 'Active';
    top.appendChild(iconWrap); top.appendChild(pill);

    var name = document.createElement('span'); name.className = 'routine-name'; name.textContent = r.name;
    var muscles = document.createElement('span'); muscles.className = 'routine-muscles'; muscles.textContent = r.muscles;

    var meta = document.createElement('span'); meta.className = 'routine-meta';
    ['4 exercises', r.est, ''].forEach(function (label, i) {
      var chip = document.createElement('span');
      chip.className = 'tabular-nums';
      if (i === 2) { chip.dataset.routineSets = r.id; chip.textContent = '0 sets'; }
      else chip.textContent = label;
      meta.appendChild(chip);
    });

    var progRow = document.createElement('span'); progRow.className = 'routine-progress-row';
    var track = document.createElement('span'); track.className = 'routine-track';
    var fill = document.createElement('span'); fill.className = 'routine-fill'; fill.dataset.routineFill = r.id;
    track.appendChild(fill);
    var progText = document.createElement('span');
    progText.className = 'routine-progress-text tabular-nums';
    progText.dataset.routineProgressText = r.id;
    progText.textContent = '0%';
    progRow.appendChild(track); progRow.appendChild(progText);

    btn.appendChild(top); btn.appendChild(name); btn.appendChild(muscles);
    btn.appendChild(meta); btn.appendChild(progRow);
    btn.addEventListener('click', function () { selectRoutine(r.id, true); });
    els.carousel.appendChild(btn);
  });
  updateCarouselProgress();
}
function updateCarouselProgress() {
  ROUTINES.forEach(function (r) {
    var p = routineProgress(r.id);
    var pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
    var fill = els.carousel.querySelector('[data-routine-fill="' + r.id + '"]');
    if (fill) fill.style.width = pct + '%';
    var txt = els.carousel.querySelector('[data-routine-progress-text="' + r.id + '"]');
    if (txt) txt.textContent = p.done + '/' + p.total + ' · ' + pct + '%';
    var sets = els.carousel.querySelector('[data-routine-sets="' + r.id + '"]');
    if (sets) sets.textContent = p.done + ' of ' + p.total + ' sets';
  });
  var cards = els.carousel.querySelectorAll('.routine-card');
  Array.prototype.forEach.call(cards, function (card) {
    var active = card.dataset.routineId === state.activeRoutineId;
    card.classList.toggle('is-active', active);
    card.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}
function scrollActiveCardIntoView() {
  var card = els.carousel.querySelector('[data-routine-id="' + state.activeRoutineId + '"]');
  if (!card) return;
  els.carousel.scrollLeft = Math.max(0, card.offsetLeft - 2);
}
function selectRoutine(id, scrollToLogger) {
  if (state.routines[id]) state.activeRoutineId = id;
  save();
  updateCarouselProgress();
  updateIntro();
  renderLogger();
  if (scrollToLogger && window.innerWidth < 1024) {
    els.loggerCard.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
  }
}
function scrollCarousel(dir) {
  var c = els.carousel;
  var behavior = REDUCED_MOTION ? 'auto' : 'smooth';
  var max = c.scrollWidth - c.clientWidth;
  if (dir > 0 && c.scrollLeft >= max - 4) { c.scrollTo({ left: 0, behavior: behavior }); return; }
  if (dir < 0 && c.scrollLeft <= 4) { c.scrollTo({ left: max, behavior: behavior }); return; }
  c.scrollBy({ left: dir * 274, behavior: behavior });
}

/* ---------- Logger ---------- */
function evaluatePR(exerciseId, set) {
  if (!set.done || set.kg <= 0) { if (set.kg <= 0) set.pr = false; return false; }
  var best = state.bests[exerciseId] || 0;
  if (set.kg > best) { state.bests[exerciseId] = set.kg; set.pr = true; return true; }
  if (set.kg < best) set.pr = false;
  return false;
}
function refreshRowUI(row, set) {
  if (!row) return;
  row.classList.toggle('is-done', !!set.done);
  row.classList.toggle('is-pr', !!set.done && !!set.pr);
  var btn = row.querySelector('.set-check-btn');
  if (btn) {
    btn.setAttribute('aria-pressed', set.done ? 'true' : 'false');
    btn.setAttribute('aria-label', set.done
      ? (set.pr ? 'Completed, personal record. Activate to undo' : 'Completed. Activate to undo')
      : 'Mark set complete');
  }
}
function updateExerciseBadges(exerciseId) {
  var card = els.exerciseList.querySelector('[data-exercise-card="' + exerciseId + '"]');
  if (!card) return;
  var exState = null;
  ROUTINES.forEach(function (r) {
    var found = exerciseState(r.id, exerciseId);
    if (found) exState = found;
  });
  if (!exState) return;
  var anyPr = exState.sets.some(function (s) { return s.done && s.pr; });
  var badge = card.querySelector('[data-pr-for="' + exerciseId + '"]');
  if (badge) badge.hidden = !anyPr;
  var bestPill = card.querySelector('[data-best-for="' + exerciseId + '"]');
  var best = state.bests[exerciseId] || 0;
  if (bestPill) bestPill.textContent = best > 0 ? 'Best ' + fmtKg(best) + ' kg' : 'No best yet';
}
function updateLoggerHeader() {
  var p = routineProgress(state.activeRoutineId);
  var pct = p.total ? (p.done / p.total) * 100 : 0;
  els.loggerProgressText.textContent = p.done + ' of ' + p.total + ' sets';
  els.loggerVolumeText.textContent = fmtKgFull(p.volume) + ' lifted';
  els.loggerProgressBar.style.width = pct + '%';
}
function findSet(routineId, exerciseId, setIndex) {
  var ex = exerciseState(routineId, exerciseId);
  return ex ? ex.sets[setIndex] : null;
}
function handleSetInput(routineId, exerciseId, setIndex, kind, input) {
  var set = findSet(routineId, exerciseId, setIndex);
  if (!set) return;
  var row = input.closest('.set-row');
  var isKg = kind === 'kg';
  var raw = parseFloat(input.value);
  var value = isFinite(raw) ? clamp(isKg ? raw : Math.round(raw), 0, 999) : 0;
  var oldContribution = set.done ? set.kg * set.reps : 0;
  set[kind] = value;
  input.value = isKg ? String(value) : String(Math.round(value));
  if (set.done) {
    adjustTodayVolume(set.kg * set.reps - oldContribution);
    evaluatePR(exerciseId, set);
    refreshRowUI(row, set);
    updateExerciseBadges(exerciseId);
    updateStatsUI();
  }
  save();
}
function toggleSetComplete(routineId, exerciseId, setIndex, btn) {
  var set = findSet(routineId, exerciseId, setIndex);
  if (!set) return;
  var ex = exerciseState(routineId, exerciseId);
  var exMeta = null;
  routineById(routineId).exercises.forEach(function (e) { if (e.id === exerciseId) exMeta = e; });
  var row = btn.closest('.set-row');
  set.done = !set.done;
  if (set.done) {
    adjustTodayVolume(set.kg * set.reps);
    evaluatePR(exerciseId, set);
    btn.classList.remove('is-popping');
    void btn.getBoundingClientRect();
    btn.classList.add('is-popping');
    window.setTimeout(function () { btn.classList.remove('is-popping'); }, 420);
    startRestTimer();
    if (!state.workoutRunning && workoutElapsedSec() < 1) startWorkoutTimer();
    announce((exMeta ? exMeta.name : 'Exercise') + ' set ' + (setIndex + 1) + ' complete.' +
      (set.pr ? ' New personal record at ' + fmtKg(set.kg) + ' kilograms.' : ' Rest timer started.'));
  } else {
    adjustTodayVolume(-set.kg * set.reps);
    set.pr = false;
    announce((exMeta ? exMeta.name : 'Exercise') + ' set ' + (setIndex + 1) + ' marked incomplete.');
  }
  refreshRowUI(row, set);
  if (ex) updateExerciseBadges(exerciseId);
  updateStatsUI();
  save();
}
function buildSetRow(routineId, exerciseId, exName, set, setIndex) {
  var row = document.createElement('div');
  row.className = 'set-row' + (set.done ? ' is-done' : '') + (set.done && set.pr ? ' is-pr' : '');
  row.dataset.exerciseId = exerciseId;
  row.dataset.setIndex = String(setIndex);

  var idx = document.createElement('span');
  idx.className = 'set-index tabular-nums';
  idx.textContent = String(setIndex + 1);
  idx.setAttribute('aria-hidden', 'true');

  var kgInput = document.createElement('input');
  kgInput.type = 'number';
  kgInput.className = 'set-input kg-input tabular-nums';
  kgInput.min = '0'; kgInput.max = '999'; kgInput.step = '2.5';
  kgInput.inputMode = 'decimal';
  kgInput.value = String(set.kg);
  kgInput.setAttribute('aria-label', exName + ' set ' + (setIndex + 1) + ', kilograms');

  var repsInput = document.createElement('input');
  repsInput.type = 'number';
  repsInput.className = 'set-input reps-input tabular-nums';
  repsInput.min = '0'; repsInput.max = '999'; repsInput.step = '1';
  repsInput.inputMode = 'numeric';
  repsInput.value = String(set.reps);
  repsInput.setAttribute('aria-label', exName + ' set ' + (setIndex + 1) + ', repetitions');

  kgInput.addEventListener('change', function () { handleSetInput(routineId, exerciseId, setIndex, 'kg', kgInput); });
  repsInput.addEventListener('change', function () { handleSetInput(routineId, exerciseId, setIndex, 'reps', repsInput); });

  var checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.className = 'set-check-btn';
  checkBtn.appendChild(makeIcon('check', 18));
  checkBtn.addEventListener('click', function () { toggleSetComplete(routineId, exerciseId, setIndex, checkBtn); });

  row.appendChild(idx); row.appendChild(kgInput); row.appendChild(repsInput); row.appendChild(checkBtn);
  refreshRowUI(row, set);
  return row;
}
function renderLogger() {
  var routine = routineById(state.activeRoutineId);
  var rState = state.routines[routine.id];
  els.loggerCard.style.setProperty('--accent', routine.accent);
  els.loggerTitle.textContent = routine.name;
  els.loggerSubtitle.textContent = routine.muscles;

  while (els.exerciseList.firstChild) els.exerciseList.removeChild(els.exerciseList.firstChild);

  routine.exercises.forEach(function (meta, exIdx) {
    var exState = rState ? rState.exercises[exIdx] : { id: meta.id, sets: [] };
    var card = document.createElement('article');
    card.className = 'exercise-card';
    card.dataset.exerciseCard = meta.id;

    var head = document.createElement('div'); head.className = 'exercise-head';
    var titleWrap = document.createElement('div'); titleWrap.className = 'exercise-title-wrap';
    var indexBubble = document.createElement('span'); indexBubble.className = 'exercise-index tabular-nums';
    indexBubble.textContent = pad2(exIdx + 1);
    var titles = document.createElement('div');
    var nameEl = document.createElement('span'); nameEl.className = 'exercise-name'; nameEl.textContent = meta.name;
    var muscleEl = document.createElement('span'); muscleEl.className = 'exercise-muscle'; muscleEl.textContent = meta.muscle;
    titles.appendChild(nameEl); titles.appendChild(muscleEl);
    titleWrap.appendChild(indexBubble); titleWrap.appendChild(titles);

    var badges = document.createElement('div'); badges.className = 'exercise-badges';
    var prBadge = document.createElement('span');
    prBadge.className = 'pr-badge tabular-nums';
    prBadge.dataset.prFor = meta.id;
    prBadge.appendChild(makeIcon('trophy', 12));
    var prText = document.createElement('span'); prText.textContent = 'PR';
    prBadge.appendChild(prText);
    prBadge.hidden = true;
    var bestPill = document.createElement('span');
    bestPill.className = 'best-pill tabular-nums';
    bestPill.dataset.bestFor = meta.id;
    var best = state.bests[meta.id] || 0;
    bestPill.textContent = best > 0 ? 'Best ' + fmtKg(best) + ' kg' : 'No best yet';
    badges.appendChild(prBadge); badges.appendChild(bestPill);
    head.appendChild(titleWrap); head.appendChild(badges);
    card.appendChild(head);

    var setsHead = document.createElement('div'); setsHead.className = 'sets-head';
    [['Set', ''], ['KG', ''], ['Reps', ''], ['Done', 'sets-head-check']].forEach(function (pair) {
      var s = document.createElement('span');
      s.textContent = pair[0];
      if (pair[1]) s.className = pair[1];
      if (!pair[1]) s.setAttribute('aria-hidden', 'true');
      setsHead.appendChild(s);
    });
    card.appendChild(setsHead);

    var list = document.createElement('div'); list.className = 'sets-list';
    exState.sets.forEach(function (set, setIdx) {
      list.appendChild(buildSetRow(routine.id, meta.id, meta.name, set, setIdx));
    });
    card.appendChild(list);

    var addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'add-set-btn';
    addBtn.appendChild(makeIcon('plus', 15));
    var addLabel = document.createElement('span'); addLabel.textContent = 'Add set';
    addBtn.appendChild(addLabel);
    addBtn.setAttribute('aria-label', 'Add a set to ' + meta.name);
    addBtn.addEventListener('click', function () {
      var ex = exerciseState(routine.id, meta.id);
      if (!ex) return;
      var last = ex.sets[ex.sets.length - 1];
      var newSet = { kg: last ? last.kg : 20, reps: last ? last.reps : 10, done: false, pr: false };
      ex.sets.push(newSet);
      var row = buildSetRow(routine.id, meta.id, meta.name, newSet, ex.sets.length - 1);
      list.appendChild(row);
      updateLoggerHeader();
      updateCarouselProgress();
      save();
      var focusInput = row.querySelector('.kg-input');
      if (focusInput) focusInput.focus({ preventScroll: true });
      announce('Set ' + ex.sets.length + ' added to ' + meta.name + '.');
    });
    card.appendChild(addBtn);

    els.exerciseList.appendChild(card);
    updateExerciseBadges(meta.id);
  });
  updateLoggerHeader();
}
function updateIntro() {
  var routine = routineById(state.activeRoutineId);
  els.pageTitle.textContent = routine.name + ' is on deck.';
  els.pageSubtitle.textContent = routine.muscles + ' — log each set, chase your bests, and let the rest timer keep you honest.';
}

/* ---------- Workout timer ---------- */
function updateWorkoutUI() {
  var elapsed = workoutElapsedSec();
  els.sbWorkoutTime.textContent = fmtClock(elapsed);
  var running = !!state.workoutRunning;
  els.sbIconPlay.hidden = running;
  els.sbIconPause.hidden = !running;
  els.sbToggleWorkout.setAttribute('aria-label', running ? 'Pause workout timer' : 'Start workout timer');
}
function startWorkoutTimer() {
  if (state.workoutRunning) return;
  state.workoutRunning = true;
  state.workoutStartedAt = Date.now();
  state.sessionDateKey = dateKey();
  save();
  updateWorkoutUI();
}
function pauseWorkoutTimer() {
  if (!state.workoutRunning) return;
  state.elapsedBaseSec = workoutElapsedSec();
  state.workoutRunning = false;
  state.workoutStartedAt = null;
  save();
  updateWorkoutUI();
  updateRings();
}
function toggleWorkoutTimer() {
  if (state.workoutRunning) { pauseWorkoutTimer(); announce('Workout timer paused at ' + fmtClock(workoutElapsedSec()) + '.'); }
  else { startWorkoutTimer(); announce('Workout timer started.'); }
}

/* ---------- Rest timer ---------- */
var lastRestShown = -1;
function updatePresetChips() {
  var chips = document.querySelectorAll('[data-preset]');
  Array.prototype.forEach.call(chips, function (chip) {
    chip.setAttribute('aria-pressed', String(parseInt(chip.dataset.preset, 10) === state.restPreset));
  });
  els.sbPresetLabel.textContent = state.restPreset + 's';
  els.sbPresetBtn.setAttribute('aria-label', 'Rest preset ' + state.restPreset + ' seconds. Activate to change preset.');
}
function setRestPreset(sec) {
  if (REST_PRESETS.indexOf(sec) === -1) sec = 90;
  state.restPreset = sec;
  state.restTotalSec = sec;
  state.restRemainingSec = sec;
  if (state.restRunning) state.restEndAt = Date.now() + sec * 1000;
  save();
  updatePresetChips();
  updateRestUI();
}
function setRestRing(el, ratio) {
  if (!el) return;
  var r = parseFloat(el.getAttribute('r')) || 0;
  var c = 2 * Math.PI * r;
  el.style.strokeDasharray = c.toFixed(2);
  el.style.strokeDashoffset = (c * (1 - clamp(ratio, 0, 1))).toFixed(2);
}
function updateRestUI() {
  var remaining = currentRestRemaining();
  var total = Math.max(1, state.restTotalSec || state.restPreset);
  var ratio = clamp(remaining / total, 0, 1);
  var displaySec = state.restRunning ? Math.ceil(remaining) : Math.round(remaining);
  els.restTimeBig.textContent = fmtRest(displaySec);
  els.sbRestTime.textContent = fmtRest(displaySec);
  setRestRing(els.restProgress, ratio);
  setRestRing(els.sbRestProgress, ratio);
  var running = !!state.restRunning;
  els.restProgress.setAttribute('stroke', remaining > 0 ? '#FF3B30' : '#D8D8DE');
  els.sbRestProgress.setAttribute('stroke', remaining > 0 ? '#FF3B30' : '#D8D8DE');
  if (running) {
    els.restStatus.textContent = 'Resting';
    els.restToggleLabel.textContent = 'Pause rest';
  } else if (remaining <= 0) {
    els.restStatus.textContent = 'Done — go';
    els.restToggleLabel.textContent = 'Start rest';
  } else if (remaining < total) {
    els.restStatus.textContent = 'Paused';
    els.restToggleLabel.textContent = 'Resume rest';
  } else {
    els.restStatus.textContent = 'Ready';
    els.restToggleLabel.textContent = 'Start rest';
  }
  els.restStatus.classList.toggle('is-running', running);
}
function startRestTimer() {
  state.restTotalSec = state.restPreset;
  state.restRemainingSec = state.restPreset;
  state.restRunning = true;
  state.restEndAt = Date.now() + state.restPreset * 1000;
  save();
  updateRestUI();
}
function pauseRestTimer() {
  state.restRemainingSec = currentRestRemaining();
  state.restRunning = false;
  state.restEndAt = null;
  save();
  updateRestUI();
}
function toggleRestTimer() {
  if (state.restRunning) {
    pauseRestTimer();
    announce('Rest timer paused with ' + fmtRest(currentRestRemaining()) + ' remaining.');
  } else {
    var rem = currentRestRemaining();
    if (rem <= 0) { rem = state.restPreset; state.restTotalSec = state.restPreset; }
    state.restRemainingSec = rem;
    state.restRunning = true;
    state.restEndAt = Date.now() + rem * 1000;
    save();
    updateRestUI();
    announce('Rest timer started for ' + fmtRest(rem) + '.');
  }
}
function addRest15() {
  var rem = currentRestRemaining();
  if (state.restRunning && typeof state.restEndAt === 'number') {
    state.restEndAt += 15000;
    state.restTotalSec += 15;
  } else if (rem <= 0) {
    state.restTotalSec = 15;
    state.restRemainingSec = 15;
    state.restRunning = true;
    state.restEndAt = Date.now() + 15000;
  } else {
    state.restRemainingSec = rem + 15;
    state.restTotalSec += 15;
  }
  save();
  updateRestUI();
  announce('15 seconds added to rest.');
}
function skipRest() {
  var wasRunning = state.restRunning;
  state.restRunning = false;
  state.restEndAt = null;
  state.restRemainingSec = 0;
  save();
  updateRestUI();
  if (wasRunning || currentRestRemaining() === 0) announce('Rest skipped. Next set when ready.');
}
var audioCtx = null;
function chime() {
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume();
    var t = audioCtx.currentTime;
    [880, 1318.5].forEach(function (freq, i) {
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.12, t + i * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.16 + 0.42);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t + i * 0.16);
      osc.stop(t + i * 0.16 + 0.45);
    });
  } catch (e) { /* chime is a nicety, never block the timer */ }
}
function finishRest() {
  state.restRunning = false;
  state.restEndAt = null;
  state.restRemainingSec = 0;
  save();
  updateRestUI();
  announce('Rest over. Time for the next set.');
  chime();
  try { if (navigator.vibrate) navigator.vibrate(180); } catch (e) { /* ignore */ }
}

/* ---------- Bottom bar + stats ---------- */
function updateBottomStats() {
  var totals = sessionTotals();
  els.sbVolume.textContent = fmtCompactKg(totals.volume);
}
function updateStatsUI() {
  updateRings();
  renderChart();
  updateLoggerHeader();
  updateCarouselProgress();
  updateBottomStats();
}

/* ---------- Tick loop ---------- */
var lastActiveMinShown = Math.floor(activeMinutesTotal());
window.setInterval(function () {
  if (state.restRunning) {
    var rem = currentRestRemaining();
    var shown = Math.ceil(rem);
    if (shown !== lastRestShown) { lastRestShown = shown; updateRestUI(); }
    if (rem <= 0) { lastRestShown = -1; finishRest(); }
  }
  if (state.workoutRunning) {
    updateWorkoutUI();
    var am = Math.floor(activeMinutesTotal());
    if (am !== lastActiveMinShown) { lastActiveMinShown = am; updateRings(); }
  }
}, 200);
window.addEventListener('beforeunload', save);

/* ---------- Events ---------- */
byId('carousel-prev').addEventListener('click', function () { scrollCarousel(-1); });
byId('carousel-next').addEventListener('click', function () { scrollCarousel(1); });
els.sbToggleWorkout.addEventListener('click', toggleWorkoutTimer);
byId('sb-add15').addEventListener('click', addRest15);
byId('sb-skip-rest').addEventListener('click', skipRest);
byId('rest-toggle-btn').addEventListener('click', toggleRestTimer);
byId('rest-add15-btn').addEventListener('click', addRest15);
byId('rest-skip-btn').addEventListener('click', skipRest);
els.sbPresetBtn.addEventListener('click', function () {
  var idx = REST_PRESETS.indexOf(state.restPreset);
  var next = REST_PRESETS[(idx + 1) % REST_PRESETS.length];
  setRestPreset(next);
  announce('Rest preset set to ' + next + ' seconds.');
});
Array.prototype.forEach.call(document.querySelectorAll('[data-preset]'), function (chip) {
  chip.addEventListener('click', function () {
    setRestPreset(parseInt(chip.dataset.preset, 10));
    announce('Rest preset set to ' + state.restPreset + ' seconds.');
  });
});
byId('reset-btn').addEventListener('click', function () {
  try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
  state = buildDefaultState();
  save();
  lastRestShown = -1;
  lastActiveMinShown = Math.floor(activeMinutesTotal());
  renderAll();
  scrollActiveCardIntoView();
  announce('Week reset. All saved progress cleared and reseeded.');
});

/* ---------- Header labels + init ---------- */
function renderAll() {
  renderCarousel();
  updateIntro();
  renderLogger();
  updatePresetChips();
  updateWorkoutUI();
  updateRestUI();
  updateStatsUI();
}
(function init() {
  var now = new Date();
  var dates = weekDates();
  els.todayLabel.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  els.weekLabel.textContent = 'Week of ' + fmtDay(dates[0]);
  els.ringsDate.textContent = fmtDay(dates[0]) + ' – ' + fmtDay(dates[6]);
  renderAll();
  scrollActiveCardIntoView();
  primeRingsEmpty();
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { updateRings(); });
  });
})();
