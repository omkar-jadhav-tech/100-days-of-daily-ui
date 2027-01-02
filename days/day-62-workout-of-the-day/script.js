/* PULSE — Workout of the Day */
(function () {
  "use strict";

  var STORE_KEY = "pulse_day62_v1";
  var CIRC = 2 * Math.PI * 68;

  var LEVELS = {
    beginner: { label: "Beginner", work: 30, rest: 10, minutes: "14 min", kcal: "~150 kcal", cue: "Beginner \u00b7 Work 30s \u00b7 Rest 10s between moves" },
    standard: { label: "Standard", work: 45, rest: 15, minutes: "20 min", kcal: "~210 kcal", cue: "Standard \u00b7 Work 45s \u00b7 Rest 15s between moves" },
    rx: { label: "Rx", work: 60, rest: 10, minutes: "26 min", kcal: "~290 kcal", cue: "Rx \u00b7 Work 60s \u00b7 Rest 10s between moves" }
  };

  var MOVES = [
    {
      id: "wgs", name: "World's Greatest Stretch", focus: "Hip Mobility",
      scale: { beginner: "6 reps / side \u00b7 30s", standard: "8 reps / side \u00b7 45s", rx: "10 reps / side \u00b7 60s" },
      why: "Opens hips, thoracic spine and ankles in one pattern \u2014 the exact chain that tightens from desk sitting, and a safe way to warm every joint before loading it.",
      cue: "Inhale as you open the chest; exhale as you rotate. Keep the front knee tracking over toes."
    },
    {
      id: "squats", name: "Tempo Air Squats", focus: "Lower Body",
      scale: { beginner: "8 reps \u00b7 30s", standard: "12 reps \u00b7 45s", rx: "18 reps \u00b7 60s" },
      why: "Slow 3-second descents build tendon tolerance and knee tracking without load \u2014 strength that protects joints in daily life.",
      cue: "3 seconds down, 1 second pause, drive through heels. Chest tall, knees out."
    },
    {
      id: "deadbug", name: "Dead Bug Core Press", focus: "Core Stability",
      scale: { beginner: "6 / side \u00b7 30s", standard: "10 / side \u00b7 45s", rx: "14 / side \u00b7 60s" },
      why: "Trains anti-extension: the deep core learns to brace while limbs move \u2014 the pattern that protects your lower back in lifts and sport.",
      cue: "Exhale fully as you extend; ribs down, lower back glued to the floor. Move slow."
    },
    {
      id: "lunge", name: "Reverse Lunge + Reach", focus: "Balance & Reach",
      scale: { beginner: "5 / side \u00b7 30s", standard: "8 / side \u00b7 45s", rx: "12 / side \u00b7 60s" },
      why: "Single-leg strength plus overhead reach links ankle, hip and shoulder mobility \u2014 balance work that lowers fall risk and builds athletic posture.",
      cue: "Step back long, reach both arms up as you descend. Soft landing, controlled rise."
    }
  ];

  var wodDate = document.getElementById("wodDate");
  var statDuration = document.getElementById("statDuration");
  var statKcal = document.getElementById("statKcal");
  var levelSwitch = document.getElementById("levelSwitch");
  var levelCue = document.getElementById("levelCue");
  var streakText = document.getElementById("streakText");
  var ringFill = document.getElementById("ringFill");
  var ringTime = document.getElementById("ringTime");
  var ringMove = document.getElementById("ringMove");
  var timerStatus = document.getElementById("timerStatus");
  var startPauseBtn = document.getElementById("startPauseBtn");
  var skipBtn = document.getElementById("skipBtn");
  var completeBtn = document.getElementById("completeBtn");
  var timerMain = document.getElementById("timerMain");
  var completionCard = document.getElementById("completionCard");
  var completionSub = document.getElementById("completionSub");
  var resetWodBtn = document.getElementById("resetWodBtn");
  var circuitList = document.getElementById("circuitList");
  var habitBtn = document.getElementById("habitBtn");

  var state = {
    level: "standard",
    streak: 6,
    completed: false,
    checks: {},
    habit: false,
    openTips: {}
  };

  var timer = { running: false, segIndex: 0, remain: 45, endsAt: 0, tickId: null, segments: [] };

  function todayKey() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (LEVELS[s.level]) state.level = s.level;
      if (typeof s.streak === "number" && s.streak >= 0) state.streak = s.streak;
      state.completed = s.completedDate === todayKey();
      if (s.checks && typeof s.checks === "object") state.checks = s.checks;
      state.habit = !!s.habit;
    } catch (e) { /* ignore */ }
  }
  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        level: state.level,
        streak: state.streak,
        completedDate: state.completed ? todayKey() : "",
        checks: state.checks,
        habit: state.habit
      }));
    } catch (e) { /* ignore */ }
  }

  function fmtTime(sec) {
    var s = Math.max(0, Math.ceil(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function buildSegments() {
    var lv = LEVELS[state.level];
    var segs = [];
    MOVES.forEach(function (mv, i) {
      segs.push({ kind: "work", moveId: mv.id, name: mv.name, dur: lv.work, moveIndex: i });
      if (i < MOVES.length - 1) segs.push({ kind: "rest", moveId: null, name: "Rest", dur: lv.rest, moveIndex: i });
    });
    return segs;
  }

  function currentSegment() { return timer.segments[timer.segIndex] || null; }

  function renderTimer() {
    var seg = currentSegment();
    if (!seg) return;
    var frac = seg.dur > 0 ? Math.min(1, Math.max(0, timer.remain / seg.dur)) : 0;
    ringFill.style.strokeDasharray = CIRC.toFixed(1);
    ringFill.style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(1);
    ringFill.style.stroke = seg.kind === "rest" ? "#0071E3" : "#FF5A36";
    ringTime.textContent = fmtTime(timer.remain);
    ringMove.textContent = seg.kind === "rest" ? "Rest \u00b7 next: " + MOVES[Math.min(seg.moveIndex + 1, MOVES.length - 1)].name : seg.name;
    var moveNo = seg.kind === "rest" ? Math.min(seg.moveIndex + 2, MOVES.length) : seg.moveIndex + 1;
    timerStatus.textContent = (timer.running ? (seg.kind === "rest" ? "Resting" : "Working") : "Ready") + " \u00b7 Move " + Math.min(moveNo, MOVES.length) + " of " + MOVES.length + " \u00b7 " + LEVELS[state.level].label;
    startPauseBtn.textContent = timer.running ? "Pause" : (timer.remain < currentSegment().dur && timer.segIndex >= 0 && timer.remain !== currentSegment().dur ? "Resume" : "Start");
  }

  function stopTick() {
    if (timer.tickId) { clearInterval(timer.tickId); timer.tickId = null; }
    timer.running = false;
  }

  function tick() {
    var left = (timer.endsAt - Date.now()) / 1000;
    if (left <= 0) {
      advanceSegment();
      return;
    }
    timer.remain = left;
    renderTimer();
  }

  function startSegmentCountdown() {
    var seg = currentSegment();
    if (!seg) return;
    timer.endsAt = Date.now() + timer.remain * 1000;
    timer.running = true;
    stopTick();
    timer.running = true;
    timer.tickId = setInterval(tick, 200);
    renderTimer();
  }

  function advanceSegment() {
    stopTick();
    if (timer.segIndex < timer.segments.length - 1) {
      timer.segIndex += 1;
      timer.remain = currentSegment().dur;
      startSegmentCountdown();
    } else {
      completeWod();
    }
  }

  function resetTimer() {
    stopTick();
    timer.segments = buildSegments();
    timer.segIndex = 0;
    timer.remain = timer.segments[0].dur;
    renderTimer();
  }

  function renderStreak() {
    streakText.textContent = state.streak + "-Day Streak";
  }

  function renderLevel() {
    var lv = LEVELS[state.level];
    statDuration.textContent = lv.minutes;
    statKcal.textContent = lv.kcal;
    levelCue.textContent = lv.cue;
    levelSwitch.querySelectorAll(".seg-btn").forEach(function (b) {
      var on = b.getAttribute("data-level") === state.level;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function renderCircuit() {
    circuitList.innerHTML = "";
    MOVES.forEach(function (mv, i) {
      var done = !!state.checks[mv.id];
      var open = !!state.openTips[mv.id];
      var card = document.createElement("article");
      card.className = "move-card";
      card.setAttribute("data-move", mv.id);

      var top = document.createElement("div");
      top.className = "move-top";
      var num = document.createElement("span");
      num.className = "move-num";
      num.textContent = String(i + 1);
      top.appendChild(num);

      var head = document.createElement("div");
      head.className = "move-head";
      var nm = document.createElement("h4");
      nm.className = "move-name";
      nm.textContent = mv.name;
      var focus = document.createElement("span");
      focus.className = "focus-pill";
      focus.textContent = mv.focus;
      head.appendChild(nm);
      head.appendChild(focus);
      top.appendChild(head);

      var check = document.createElement("button");
      check.type = "button";
      check.className = "check-btn" + (done ? " done" : "");
      check.setAttribute("aria-pressed", done ? "true" : "false");
      check.setAttribute("aria-label", (done ? "Mark incomplete: " : "Mark complete: ") + mv.name);
      check.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
      check.addEventListener("click", function () {
        state.checks[mv.id] = !state.checks[mv.id];
        saveState();
        renderCircuit();
      });
      top.appendChild(check);
      card.appendChild(top);

      var scale = document.createElement("p");
      scale.className = "move-scale num";
      scale.setAttribute("data-scale-for", mv.id);
      scale.textContent = mv.scale[state.level];
      card.appendChild(scale);

      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "tip-toggle";
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      var tLabel = document.createElement("span");
      tLabel.textContent = "Why It Helps & Form Cue";
      var chev = document.createElement("span");
      chev.className = "chev";
      chev.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      toggle.appendChild(tLabel);
      toggle.appendChild(chev);
      toggle.addEventListener("click", function () {
        state.openTips[mv.id] = !state.openTips[mv.id];
        renderCircuit();
      });
      card.appendChild(toggle);

      if (open) {
        var drawer = document.createElement("div");
        drawer.className = "tip-drawer";
        var why = document.createElement("p");
        why.textContent = mv.why;
        var cue = document.createElement("p");
        cue.innerHTML = "<b>Form cue:</b> ";
        cue.appendChild(document.createTextNode(mv.cue));
        drawer.appendChild(why);
        drawer.appendChild(cue);
        card.appendChild(drawer);
      }

      circuitList.appendChild(card);
    });
  }

  function renderHabit() {
    habitBtn.textContent = state.habit ? "Logged \u2713" : "Log Habit";
    habitBtn.classList.toggle("logged", state.habit);
    habitBtn.setAttribute("aria-pressed", state.habit ? "true" : "false");
  }

  function renderCompletion() {
    completionCard.classList.toggle("hidden", !state.completed);
    timerMain.classList.toggle("hidden", state.completed);
    if (state.completed) {
      completionSub.textContent = "Streak extended to " + state.streak + (state.streak === 1 ? " day" : " days") + " \u2014 nice work.";
      renderStreak();
    }
  }

  function renderAll() {
    renderLevel();
    renderStreak();
    renderCircuit();
    renderHabit();
    renderCompletion();
  }

  function completeWod() {
    stopTick();
    if (!state.completed) {
      state.completed = true;
      state.streak += 1;
      saveState();
    }
    renderCompletion();
    renderStreak();
  }

  startPauseBtn.addEventListener("click", function () {
    if (timer.running) {
      var seg = currentSegment();
      if (seg) timer.remain = Math.max(0.1, (timer.endsAt - Date.now()) / 1000);
      stopTick();
      renderTimer();
    } else {
      startSegmentCountdown();
    }
  });

  skipBtn.addEventListener("click", function () {
    stopTick();
    if (timer.segIndex < timer.segments.length - 1) {
      timer.segIndex += 1;
      timer.remain = currentSegment().dur;
      startSegmentCountdown();
    } else {
      completeWod();
    }
  });

  completeBtn.addEventListener("click", completeWod);

  resetWodBtn.addEventListener("click", function () {
    if (state.completed) {
      state.completed = false;
      state.streak = Math.max(0, state.streak - 1);
    }
    saveState();
    resetTimer();
    renderCompletion();
    renderStreak();
  });

  levelSwitch.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".seg-btn") : null;
    if (!btn) return;
    state.level = btn.getAttribute("data-level");
    saveState();
    stopTick();
    resetTimer();
    renderLevel();
    renderCircuit();
  });

  habitBtn.addEventListener("click", function () {
    state.habit = !state.habit;
    saveState();
    renderHabit();
  });

  var now = new Date();
  try {
    wodDate.textContent = now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  } catch (e) {
    wodDate.textContent = "Workout of the Day";
  }

  loadState();
  saveState();
  resetTimer();
  renderAll();
})();
