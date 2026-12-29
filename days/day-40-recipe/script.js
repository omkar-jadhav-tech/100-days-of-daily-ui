(function () {
  "use strict";

  const STORAGE_KEY = "dailyui_day40_recipe";
  const BASE_SERVINGS = 2;
  const MIN_SERVINGS = 1;
  const MAX_SERVINGS = 8;
  const RING_RADIUS = 21;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  const NUTRITION_PER_SERVING = {
    kcal: 560,
    protein: 26,
    carbs: 48,
    fat: 28
  };

  const INGREDIENT_GROUPS = [
    {
      id: "paneer",
      title: "Herb-Roasted Paneer",
      items: [
        { id: "ing-paneer", name: "Firm paneer, 2 cm cubes", amount: 220, unit: "g" },
        { id: "ing-olive-oil-1", name: "Extra-virgin olive oil", amount: 1, unit: "tbsp" },
        { id: "ing-oregano", name: "Dried oregano & crushed rosemary", amount: 1, unit: "tsp" },
        { id: "ing-paprika", name: "Smoked paprika", amount: 0.5, unit: "tsp" },
        { id: "ing-garlic", name: "Garlic cloves, finely grated", amount: 2, unit: "cloves" },
        { id: "ing-salt-pepper", name: "Flaky sea salt & black pepper", amount: 0.5, unit: "tsp" }
      ]
    },
    {
      id: "grains",
      title: "Ancient Grain & Greens Base",
      items: [
        { id: "ing-farro", name: "Farro & wild rice medley, rinsed", amount: 140, unit: "g" },
        { id: "ing-broth", name: "Low-sodium vegetable broth", amount: 360, unit: "ml" },
        { id: "ing-kale", name: "Tuscan kale, stems removed & ribboned", amount: 80, unit: "g" },
        { id: "ing-tomatoes", name: "Cherry heirloom tomatoes, halved", amount: 160, unit: "g" },
        { id: "ing-beans", name: "Cannellini white beans, drained", amount: 120, unit: "g" }
      ]
    },
    {
      id: "pesto",
      title: "Sweet Basil Pesto Drizzle",
      items: [
        { id: "ing-basil", name: "Fresh sweet basil leaves, packed", amount: 45, unit: "g" },
        { id: "ing-pinenuts", name: "Toasted pine nuts", amount: 25, unit: "g" },
        { id: "ing-parm", name: "Aged vegetarian parmesan, grated", amount: 30, unit: "g" },
        { id: "ing-olive-oil-2", name: "Cold-pressed olive oil", amount: 3, unit: "tbsp" },
        { id: "ing-lemon", name: "Fresh lemon juice & zest", amount: 1, unit: "tbsp" }
      ]
    }
  ];

  const COOKING_STEPS = [
    {
      id: "step-1",
      title: "Simmer Farro & Wild Rice Medley",
      body: "Combine rinsed farro & wild rice with vegetable broth and a pinch of salt in a heavy saucepan. Bring to a gentle boil, cover tightly, and simmer over low heat until grains are tender and nutty.",
      timer: {
        id: "timer-1",
        label: "Grain Simmer",
        durationSeconds: 1320
      }
    },
    {
      id: "step-2",
      title: "Marinate & Roast Herb Paneer",
      body: "Toss paneer cubes with olive oil, oregano, rosemary, smoked paprika, grated garlic, and flaky salt. Spread in a single layer on a parchment-lined tray and roast at 210°C (410°F) until golden and crisp at the edges.",
      timer: {
        id: "timer-2",
        label: "Oven Roast",
        durationSeconds: 840
      }
    },
    {
      id: "step-3",
      title: "Blend Velvety Sweet Basil Pesto",
      body: "Pulse packed sweet basil leaves, toasted pine nuts, vegetarian parmesan, lemon zest, and lemon juice until coarsely chopped. Stream in olive oil until smooth, vibrant emerald, and spoonable.",
      timer: {
        id: "timer-3",
        label: "Pesto Emulsion",
        durationSeconds: 180
      }
    },
    {
      id: "step-4",
      title: "Wilt Tuscan Kale & Warm Tomatoes",
      body: "In a wide skillet over medium heat, warm the halved heirloom tomatoes and cannellini beans with a teaspoon of oil until tomatoes just blister. Fold in ribboned kale for the final minute until glossy green.",
      timer: {
        id: "timer-4",
        label: "Skillet Sear",
        durationSeconds: 240
      }
    },
    {
      id: "step-5",
      title: "Assemble & Drizzle Warm Bowls",
      body: "Divide warm farro & wild rice across ceramic bowls. Arrange wilted kale, blistered tomatoes, white beans, and herb-roasted paneer in crisp quadrants, then finish generously with sweet basil pesto.",
      timer: null
    }
  ];

  // State Management
  let state = createDefaultState();
  let tickIntervalId = null;

  function getAllIngredientIds() {
    const ids = [];
    for (let i = 0; i < INGREDIENT_GROUPS.length; i += 1) {
      const items = INGREDIENT_GROUPS[i].items;
      for (let j = 0; j < items.length; j += 1) {
        ids.push(items[j].id);
      }
    }
    return ids;
  }

  function createDefaultTimers() {
    const map = {};
    for (let i = 0; i < COOKING_STEPS.length; i += 1) {
      const step = COOKING_STEPS[i];
      if (step.timer) {
        map[step.timer.id] = {
          durationSeconds: step.timer.durationSeconds,
          remainingSeconds: step.timer.durationSeconds,
          status: "idle",
          lastTickAt: null
        };
      }
    }
    return map;
  }

  function createDefaultState() {
    return {
      servings: BASE_SERVINGS,
      checkedIngredients: {},
      completedSteps: {},
      timers: createDefaultTimers()
    };
  }

  function clampServings(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return BASE_SERVINGS;
    return Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, Math.round(n)));
  }

  function safeStorageGet(key) {
    try {
      if (typeof window === "undefined" || !window.localStorage) return null;
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_err) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (typeof window === "undefined" || !window.localStorage) return;
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // Ignore storage quota or private mode restrictions gracefully
    }
  }

  function loadPersistedState() {
    const saved = safeStorageGet(STORAGE_KEY);
    const fresh = createDefaultState();
    if (!saved || typeof saved !== "object") {
      return fresh;
    }

    fresh.servings = clampServings(saved.servings);

    if (saved.checkedIngredients && typeof saved.checkedIngredients === "object") {
      const validIds = new Set(getAllIngredientIds());
      Object.keys(saved.checkedIngredients).forEach(function (id) {
        if (validIds.has(id) && saved.checkedIngredients[id] === true) {
          fresh.checkedIngredients[id] = true;
        }
      });
    }

    if (saved.completedSteps && typeof saved.completedSteps === "object") {
      const validSteps = new Set(COOKING_STEPS.map(function (s) { return s.id; }));
      Object.keys(saved.completedSteps).forEach(function (id) {
        if (validSteps.has(id) && saved.completedSteps[id] === true) {
          fresh.completedSteps[id] = true;
        }
      });
    }

    if (saved.timers && typeof saved.timers === "object") {
      const now = Date.now();
      Object.keys(fresh.timers).forEach(function (timerId) {
        const defaultT = fresh.timers[timerId];
        const savedT = saved.timers[timerId];
        if (!savedT || typeof savedT !== "object") return;

        let remaining = Number(savedT.remainingSeconds);
        if (!Number.isFinite(remaining)) remaining = defaultT.durationSeconds;
        remaining = Math.max(0, Math.min(defaultT.durationSeconds, remaining));

        let status = typeof savedT.status === "string" ? savedT.status : "idle";
        if (!["idle", "running", "paused", "done"].includes(status)) {
          status = "idle";
        }

        let lastTickAt = Number.isFinite(savedT.lastTickAt) ? savedT.lastTickAt : null;

        if (status === "running" && lastTickAt !== null) {
          const elapsedSec = Math.max(0, (now - lastTickAt) / 1000);
          remaining = Math.max(0, remaining - elapsedSec);
          if (remaining <= 0.05) {
            remaining = 0;
            status = "done";
            lastTickAt = null;
          } else {
            lastTickAt = now;
          }
        } else if (remaining <= 0) {
          remaining = 0;
          status = "done";
          lastTickAt = null;
        } else if (status === "running") {
          lastTickAt = now;
        }

        fresh.timers[timerId] = {
          durationSeconds: defaultT.durationSeconds,
          remainingSeconds: remaining,
          status: status,
          lastTickAt: lastTickAt
        };
      });
    }

    return fresh;
  }

  function persistState() {
    safeStorageSet(STORAGE_KEY, state);
  }

  // Culinary Quantity Formatting
  function formatVulgarFraction(decimal) {
    const whole = Math.floor(decimal + 1e-6);
    const frac = decimal - whole;
    const fractions = [
      { v: 0, sym: "" },
      { v: 0.25, sym: "¼" },
      { v: 0.333, sym: "⅓" },
      { v: 0.5, sym: "½" },
      { v: 0.667, sym: "⅔" },
      { v: 0.75, sym: "¾" },
      { v: 1, sym: "" }
    ];

    let best = fractions[0];
    let minDiff = Infinity;
    for (let i = 0; i < fractions.length; i += 1) {
      const diff = Math.abs(frac - fractions[i].v);
      if (diff < minDiff) {
        minDiff = diff;
        best = fractions[i];
      }
    }

    if (best.v === 1) {
      return String(whole + 1);
    }
    if (best.sym === "") {
      return whole > 0 ? String(whole) : "0";
    }
    return whole > 0 ? String(whole) + " " + best.sym : best.sym;
  }

  function formatScaledAmount(baseAmount, unit, servings) {
    const scaled = (baseAmount * servings) / BASE_SERVINGS;

    if (unit === "g" || unit === "ml") {
      const rounded = scaled >= 100 ? Math.round(scaled / 5) * 5 : Math.round(scaled);
      return String(Math.max(1, rounded)) + " " + unit;
    }

    if (unit === "cloves") {
      const rounded = Math.max(1, Math.round(scaled * 2) / 2);
      const label = rounded === 1 ? "clove" : "cloves";
      return formatVulgarFraction(rounded) + " " + label;
    }

    if (unit === "tbsp" || unit === "tsp") {
      const snapped = Math.max(0.25, Math.round(scaled * 4) / 4);
      return formatVulgarFraction(snapped) + " " + unit;
    }

    return String(Math.round(scaled * 10) / 10) + " " + unit;
  }

  function formatClock(totalSeconds) {
    const safe = Math.max(0, Math.ceil(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  // Gentle Culinary Chime using Web Audio API (no external audio assets)
  function playCompletionChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      [587.33, 880].forEach(function (freq, idx) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.6);
      });
    } catch (_err) {
      // Audio playback skipped cleanly if blocked by browser policy
    }
  }

  // SVG Helpers
  function createCheckSvg() {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "13");
    svg.setAttribute("height", "13");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "3");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M20 6 9 17l-5-5");
    svg.appendChild(path);
    return svg;
  }

  function createTimerIconSvg(status) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    if (status === "done") {
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", "M20 6 9 17l-5-5");
      svg.appendChild(path);
    } else {
      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "12");
      circle.setAttribute("r", "8");
      const hands = document.createElementNS(svgNS, "path");
      hands.setAttribute("d", "M12 8v4l2.5 2");
      svg.appendChild(circle);
      svg.appendChild(hands);
    }
    return svg;
  }

  // Rendering Functions
  function renderServingsAndNutrition() {
    const servingsEl = document.getElementById("servings-value");
    const decBtn = document.getElementById("servings-dec");
    const incBtn = document.getElementById("servings-inc");
    const scopeEl = document.getElementById("nutrition-scope");
    const yieldLabel = document.getElementById("ingredients-yield-label");

    const s = state.servings;
    const noun = s === 1 ? "serving" : "servings";

    if (servingsEl) servingsEl.textContent = String(s);
    if (decBtn) decBtn.disabled = s <= MIN_SERVINGS;
    if (incBtn) incBtn.disabled = s >= MAX_SERVINGS;
    if (scopeEl) scopeEl.textContent = "Total for " + s + " " + noun;
    if (yieldLabel) yieldLabel.textContent = "Scaled for " + s + " " + noun;

    const presetButtons = document.querySelectorAll(".preset-chip");
    presetButtons.forEach(function (btn) {
      const val = Number(btn.getAttribute("data-servings"));
      const active = val === s;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const kcalEl = document.getElementById("macro-kcal");
    const proteinEl = document.getElementById("macro-protein");
    const carbsEl = document.getElementById("macro-carbs");
    const fatEl = document.getElementById("macro-fat");

    if (kcalEl) {
      kcalEl.textContent = (NUTRITION_PER_SERVING.kcal * s).toLocaleString("en-US");
    }
    if (proteinEl) {
      proteinEl.innerHTML = String(NUTRITION_PER_SERVING.protein * s) + "<small>g</small>";
    }
    if (carbsEl) {
      carbsEl.innerHTML = String(NUTRITION_PER_SERVING.carbs * s) + "<small>g</small>";
    }
    if (fatEl) {
      fatEl.innerHTML = String(NUTRITION_PER_SERVING.fat * s) + "<small>g</small>";
    }
  }

  function renderIngredients() {
    const container = document.getElementById("ingredients-list");
    if (!container) return;

    container.innerHTML = "";
    let totalCount = 0;
    let checkedCount = 0;

    INGREDIENT_GROUPS.forEach(function (group) {
      const section = document.createElement("div");
      section.className = "ingredient-group";

      const heading = document.createElement("h3");
      heading.className = "ingredient-group-title";
      heading.textContent = group.title;
      section.appendChild(heading);

      const ul = document.createElement("ul");
      ul.className = "ingredient-ul";

      group.items.forEach(function (item) {
        totalCount += 1;
        const isChecked = Boolean(state.checkedIngredients[item.id]);
        if (isChecked) checkedCount += 1;

        const li = document.createElement("li");
        const label = document.createElement("label");
        label.className = "ingredient-row" + (isChecked ? " is-checked" : "");
        label.setAttribute("for", item.id);

        const left = document.createElement("span");
        left.className = "ingredient-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "ingredient-checkbox";
        checkbox.id = item.id;
        checkbox.checked = isChecked;
        checkbox.addEventListener("change", function () {
          if (checkbox.checked) {
            state.checkedIngredients[item.id] = true;
          } else {
            delete state.checkedIngredients[item.id];
          }
          persistState();
          renderIngredients();
        });

        const checkBoxVisual = document.createElement("span");
        checkBoxVisual.className = "custom-check";
        checkBoxVisual.appendChild(createCheckSvg());

        const nameSpan = document.createElement("span");
        nameSpan.className = "ingredient-name";
        nameSpan.textContent = item.name;

        left.appendChild(checkbox);
        left.appendChild(checkBoxVisual);
        left.appendChild(nameSpan);

        const qtySpan = document.createElement("span");
        qtySpan.className = "ingredient-qty tabular-nums";
        qtySpan.textContent = formatScaledAmount(item.amount, item.unit, state.servings);

        label.appendChild(left);
        label.appendChild(qtySpan);
        li.appendChild(label);
        ul.appendChild(li);
      });

      section.appendChild(ul);
      container.appendChild(section);
    });

    const pill = document.getElementById("ingredients-progress-pill");
    const bar = document.getElementById("ingredients-progress-bar");
    if (pill) pill.textContent = checkedCount + " / " + totalCount;
    if (bar) {
      const pct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
      bar.style.width = pct + "%";
    }
  }

  function renderSteps() {
    const listEl = document.getElementById("steps-list");
    if (!listEl) return;

    listEl.innerHTML = "";
    let doneCount = 0;

    COOKING_STEPS.forEach(function (step, index) {
      const isDone = Boolean(state.completedSteps[step.id]);
      if (isDone) doneCount += 1;

      const timerState = step.timer ? state.timers[step.timer.id] : null;
      const isRunning = timerState && timerState.status === "running";

      const li = document.createElement("li");
      li.className = "step-card" + (isDone ? " is-done" : "") + (isRunning ? " is-running" : "");
      li.setAttribute("data-step-id", step.id);

      const top = document.createElement("div");
      top.className = "step-top";

      const titleWrap = document.createElement("div");
      titleWrap.className = "step-title-wrap";

      const numBadge = document.createElement("span");
      numBadge.className = "step-num tabular-nums";
      numBadge.textContent = String(index + 1);

      const heading = document.createElement("h3");
      heading.className = "step-heading";
      heading.textContent = step.title;

      titleWrap.appendChild(numBadge);
      titleWrap.appendChild(heading);

      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "step-done-btn" + (isDone ? " is-active" : "");
      doneBtn.setAttribute("aria-pressed", isDone ? "true" : "false");
      doneBtn.appendChild(createCheckSvg());
      const doneText = document.createElement("span");
      doneText.textContent = isDone ? "Done" : "Mark Done";
      doneBtn.appendChild(doneText);

      doneBtn.addEventListener("click", function () {
        if (state.completedSteps[step.id]) {
          delete state.completedSteps[step.id];
        } else {
          state.completedSteps[step.id] = true;
        }
        persistState();
        renderSteps();
      });

      top.appendChild(titleWrap);
      top.appendChild(doneBtn);

      const body = document.createElement("p");
      body.className = "step-body";
      body.textContent = step.body;

      li.appendChild(top);
      li.appendChild(body);

      if (step.timer && timerState) {
        li.appendChild(buildTimerWidget(step.timer, timerState));
      }

      listEl.appendChild(li);
    });

    const pill = document.getElementById("steps-progress-pill");
    const banner = document.getElementById("completion-banner");
    if (pill) pill.textContent = doneCount + " / " + COOKING_STEPS.length + " Done";
    if (banner) banner.hidden = doneCount < COOKING_STEPS.length;

    updateTopbarActiveTimerPill();
  }

  function buildTimerWidget(timerDef, timerState) {
    const svgNS = "http://www.w3.org/2000/svg";
    const widget = document.createElement("div");
    widget.className = "timer-widget" + (timerState.status === "done" ? " is-finished" : "");
    widget.setAttribute("data-timer-id", timerDef.id);

    const left = document.createElement("div");
    left.className = "timer-left";

    const ringBox = document.createElement("div");
    ringBox.className = "timer-ring-box";

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 52 52");
    svg.setAttribute("class", "timer-ring-svg");
    svg.setAttribute("aria-hidden", "true");

    const track = document.createElementNS(svgNS, "circle");
    track.setAttribute("cx", "26");
    track.setAttribute("cy", "26");
    track.setAttribute("r", String(RING_RADIUS));
    track.setAttribute("class", "timer-ring-track");

    const progress = document.createElementNS(svgNS, "circle");
    progress.setAttribute("cx", "26");
    progress.setAttribute("cy", "26");
    progress.setAttribute("r", String(RING_RADIUS));
    progress.setAttribute("class", "timer-ring-progress");
    progress.setAttribute("stroke-dasharray", RING_CIRCUMFERENCE.toFixed(2));
    progress.setAttribute("stroke-dashoffset", computeDashOffset(timerState).toFixed(2));

    svg.appendChild(track);
    svg.appendChild(progress);

    const iconOverlay = document.createElement("span");
    iconOverlay.className = "timer-ring-icon";
    iconOverlay.appendChild(createTimerIconSvg(timerState.status));

    ringBox.appendChild(svg);
    ringBox.appendChild(iconOverlay);

    const readout = document.createElement("div");
    readout.className = "timer-readout";

    const clock = document.createElement("span");
    clock.className = "timer-clock tabular-nums";
    clock.textContent = formatClock(timerState.remainingSeconds);

    const meta = document.createElement("span");
    meta.className = "timer-meta";
    meta.textContent = getTimerStatusLabel(timerDef.label, timerState.status);

    readout.appendChild(clock);
    readout.appendChild(meta);

    left.appendChild(ringBox);
    left.appendChild(readout);

    const controls = document.createElement("div");
    controls.className = "timer-controls";

    const primaryBtn = document.createElement("button");
    primaryBtn.type = "button";
    primaryBtn.className = "timer-btn-primary" + (timerState.status === "running" ? " is-paused-mode" : "");

    if (timerState.status === "running") {
      primaryBtn.textContent = "Pause";
    } else if (timerState.status === "paused") {
      primaryBtn.textContent = "Resume";
    } else if (timerState.status === "done") {
      primaryBtn.textContent = "Restart";
    } else {
      primaryBtn.textContent = "Start Timer";
    }

    primaryBtn.addEventListener("click", function () {
      handleTimerPrimaryAction(timerDef.id);
    });

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "timer-btn-reset";
    resetBtn.textContent = "Reset";
    resetBtn.disabled = timerState.status === "idle" && timerState.remainingSeconds === timerState.durationSeconds;

    resetBtn.addEventListener("click", function () {
      handleTimerReset(timerDef.id);
    });

    controls.appendChild(primaryBtn);
    controls.appendChild(resetBtn);

    widget.appendChild(left);
    widget.appendChild(controls);
    return widget;
  }

  function computeDashOffset(timerState) {
    if (!timerState || timerState.durationSeconds <= 0) return 0;
    const elapsedFraction = 1 - (timerState.remainingSeconds / timerState.durationSeconds);
    const clamped = Math.max(0, Math.min(1, elapsedFraction));
    return RING_CIRCUMFERENCE * (1 - clamped);
  }

  function getTimerStatusLabel(label, status) {
    if (status === "running") return label + " · Running";
    if (status === "paused") return label + " · Paused";
    if (status === "done") return label + " · Complete!";
    return label + " · Ready";
  }

  // Timer Engine
  function handleTimerPrimaryAction(timerId) {
    const t = state.timers[timerId];
    if (!t) return;

    if (t.status === "running") {
      syncRunningTimers();
      t.status = "paused";
      t.lastTickAt = null;
    } else if (t.status === "done") {
      t.remainingSeconds = t.durationSeconds;
      t.status = "running";
      t.lastTickAt = Date.now();
    } else {
      t.status = "running";
      t.lastTickAt = Date.now();
    }

    persistState();
    ensureTickLoop();
    renderSteps();
  }

  function handleTimerReset(timerId) {
    const t = state.timers[timerId];
    if (!t) return;
    t.remainingSeconds = t.durationSeconds;
    t.status = "idle";
    t.lastTickAt = null;
    persistState();
    ensureTickLoop();
    renderSteps();
  }

  function syncRunningTimers() {
    const now = Date.now();
    let anyChanged = false;
    let justFinished = false;

    Object.keys(state.timers).forEach(function (timerId) {
      const t = state.timers[timerId];
      if (t.status !== "running" || t.lastTickAt === null) return;

      const deltaSec = Math.max(0, (now - t.lastTickAt) / 1000);
      if (deltaSec <= 0) return;

      t.remainingSeconds = Math.max(0, t.remainingSeconds - deltaSec);
      t.lastTickAt = now;
      anyChanged = true;

      if (t.remainingSeconds <= 0.05) {
        t.remainingSeconds = 0;
        t.status = "done";
        t.lastTickAt = null;
        justFinished = true;
      }
    });

    if (justFinished) {
      playCompletionChime();
    }

    return anyChanged;
  }

  function updateTimerWidgetsInPlace() {
    let anyRunning = false;

    COOKING_STEPS.forEach(function (step) {
      if (!step.timer) return;
      const t = state.timers[step.timer.id];
      if (!t) return;
      if (t.status === "running") anyRunning = true;

      const widget = document.querySelector('[data-timer-id="' + step.timer.id + '"]');
      if (!widget) {
        return;
      }

      if (t.status === "done") {
        renderSteps();
        return;
      }

      const clockEl = widget.querySelector(".timer-clock");
      const ringEl = widget.querySelector(".timer-ring-progress");
      const metaEl = widget.querySelector(".timer-meta");

      if (clockEl) clockEl.textContent = formatClock(t.remainingSeconds);
      if (ringEl) ringEl.setAttribute("stroke-dashoffset", computeDashOffset(t).toFixed(2));
      if (metaEl) metaEl.textContent = getTimerStatusLabel(step.timer.label, t.status);
    });

    updateTopbarActiveTimerPill();

    if (!anyRunning && tickIntervalId !== null) {
      window.clearInterval(tickIntervalId);
      tickIntervalId = null;
    }
  }

  function updateTopbarActiveTimerPill() {
    const pill = document.getElementById("active-timer-pill");
    const summary = document.getElementById("active-timer-summary");
    if (!pill || !summary) return;

    const running = [];
    COOKING_STEPS.forEach(function (step) {
      if (!step.timer) return;
      const t = state.timers[step.timer.id];
      if (t && t.status === "running") {
        running.push({ label: step.timer.label, remaining: t.remainingSeconds });
      }
    });

    if (running.length === 0) {
      pill.hidden = true;
      return;
    }

    running.sort(function (a, b) { return a.remaining - b.remaining; });
    const next = running[0];
    const extra = running.length > 1 ? " (+" + (running.length - 1) + ")" : "";
    summary.textContent = next.label + " · " + formatClock(next.remaining) + extra;
    pill.hidden = false;
  }

  function ensureTickLoop() {
    const hasRunning = Object.keys(state.timers).some(function (id) {
      return state.timers[id].status === "running";
    });

    if (hasRunning && tickIntervalId === null) {
      tickIntervalId = window.setInterval(function () {
        const changed = syncRunningTimers();
        if (changed) {
          persistState();
          updateTimerWidgetsInPlace();
        }
      }, 250);
    } else if (!hasRunning && tickIntervalId !== null) {
      window.clearInterval(tickIntervalId);
      tickIntervalId = null;
    }
  }

  // Event Binding
  function bindStaticControls() {
    const decBtn = document.getElementById("servings-dec");
    const incBtn = document.getElementById("servings-inc");
    const checkAllBtn = document.getElementById("check-all-btn");
    const clearChecksBtn = document.getElementById("clear-checks-btn");
    const resetAllBtn = document.getElementById("reset-all-btn");

    if (decBtn) {
      decBtn.addEventListener("click", function () {
        setServings(state.servings - 1);
      });
    }

    if (incBtn) {
      incBtn.addEventListener("click", function () {
        setServings(state.servings + 1);
      });
    }

    document.querySelectorAll(".preset-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        const target = Number(chip.getAttribute("data-servings"));
        setServings(target);
      });
    });

    if (checkAllBtn) {
      checkAllBtn.addEventListener("click", function () {
        getAllIngredientIds().forEach(function (id) {
          state.checkedIngredients[id] = true;
        });
        persistState();
        renderIngredients();
      });
    }

    if (clearChecksBtn) {
      clearChecksBtn.addEventListener("click", function () {
        state.checkedIngredients = {};
        persistState();
        renderIngredients();
      });
    }

    if (resetAllBtn) {
      resetAllBtn.addEventListener("click", function () {
        state = createDefaultState();
        persistState();
        ensureTickLoop();
        renderAll();
      });
    }
  }

  function setServings(nextServings) {
    const clamped = clampServings(nextServings);
    if (clamped === state.servings) return;
    state.servings = clamped;
    persistState();
    renderServingsAndNutrition();
    renderIngredients();
  }

  function renderAll() {
    renderServingsAndNutrition();
    renderIngredients();
    renderSteps();
  }

  function init() {
    state = loadPersistedState();
    persistState();
    bindStaticControls();
    renderAll();
    ensureTickLoop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
