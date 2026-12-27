(function () {
  "use strict";

  var STORAGE_KEY = "dailyui-day15-state-v1";

  var DEVICES = {
    lamp: {
      name: "Living Room Lights",
      label: "Lights",
      onStatus: "On",
      offStatus: "Off",
      onDetail: "Warm white · 2700K",
      offDetail: "Off · Last set to 2700K",
      watts: 24
    },
    climate: {
      name: "Climate",
      label: "Climate",
      onStatus: "On · 72°",
      offStatus: "72°",
      onDetail: "Cooling to 72°",
      offDetail: "Standby · 72° ambient",
      watts: 1420
    },
    focus: {
      name: "Focus Mode",
      label: "Focus",
      onStatus: "On",
      offStatus: "Off",
      onDetail: "Do Not Disturb · Until 9 PM",
      offDetail: "Calls & alerts allowed",
      watts: 5
    },
    ev: {
      name: "EV Charger",
      label: "EV Charger",
      onStatus: "Charging",
      offStatus: "Off",
      onDetail: "68% · 32 mi/hr",
      offDetail: "Plugged in · Ready",
      watts: 7200
    },
    audio: {
      name: "HomePod Audio",
      label: "HomePod",
      onStatus: "Playing",
      offStatus: "Off",
      onDetail: "Evening Jazz · Living Room",
      offDetail: "Paused · Living Room",
      watts: 34
    },
    lock: {
      name: "Smart Lock",
      label: "Front Door",
      onStatus: "Locked",
      offStatus: "Unlocked",
      onDetail: "Front Door · Secured",
      offDetail: "Front Door · Auto-lock off",
      watts: 2
    }
  };

  var ORDER = ["lamp", "climate", "focus", "ev", "audio", "lock"];

  var DEFAULTS = {
    lamp: true,
    climate: true,
    focus: false,
    ev: false,
    audio: false,
    lock: true
  };

  var EVENING_SCENE = {
    lamp: true,
    climate: false,
    focus: false,
    ev: false,
    audio: true,
    lock: true
  };

  function loadState() {
    var state = {};
    ORDER.forEach(function (id) { state[id] = DEFAULTS[id]; });
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return state;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return state;
      ORDER.forEach(function (id) {
        if (typeof saved[id] === "boolean") state[id] = saved[id];
      });
    } catch (e) {
      /* storage unavailable — fall back to defaults */
    }
    return state;
  }

  var state = loadState();

  var cards = {};
  var toggles = {};
  var glows = {};
  ORDER.forEach(function (id) {
    cards[id] = document.querySelector('[data-card="' + id + '"]');
    toggles[id] = document.querySelector('[data-toggle="' + id + '"]');
    glows[id] = document.querySelector('[data-glow="' + id + '"]');
  });

  var activeCountEl = document.getElementById("activeCount");
  var activeCountWrap = document.getElementById("activeCountWrap");
  var activeNamesEl = document.getElementById("activeNames");
  var powerEl = document.getElementById("powerValue");
  var clockEl = document.getElementById("clock");
  var allOffBtn = document.getElementById("allOffBtn");
  var eveningBtn = document.getElementById("eveningBtn");

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* storage unavailable — state still updates for this session */
    }
  }

  function formatWatts(total) {
    if (total >= 1000) {
      return (total / 1000).toFixed(2).replace(/0$/, "").replace(/\.$/, ".0") + " kW";
    }
    return total + " W";
  }

  function matchesScene(scene) {
    return ORDER.every(function (id) { return state[id] === scene[id]; });
  }

  function render(animateCount) {
    var activeLabels = [];
    var totalWatts = 0;

    ORDER.forEach(function (id) {
      var on = state[id];
      var device = DEVICES[id];
      var card = cards[id];
      var toggle = toggles[id];
      var statusEl = card ? card.querySelector("[data-status]") : null;
      var detailEl = card ? card.querySelector("[data-detail]") : null;

      if (card) card.classList.toggle("is-on", on);
      if (toggle) {
        toggle.setAttribute("aria-checked", on ? "true" : "false");
        toggle.setAttribute(
          "aria-label",
          device.name + " — " + (on ? device.onStatus : device.offStatus)
        );
      }
      if (statusEl) statusEl.textContent = on ? device.onStatus : device.offStatus;
      if (detailEl) detailEl.textContent = on ? device.onDetail : device.offDetail;
      if (glows[id]) glows[id].classList.toggle("is-on", on);

      if (on) {
        activeLabels.push(device.label);
        totalWatts += device.watts;
      }
    });

    if (activeCountEl) {
      var countText = String(activeLabels.length);
      if (activeCountEl.textContent !== countText) {
        activeCountEl.textContent = countText;
        if (animateCount && activeCountWrap) {
          activeCountWrap.classList.remove("pop");
          void activeCountWrap.offsetWidth;
          activeCountWrap.classList.add("pop");
        }
      }
    }

    if (activeNamesEl) {
      if (activeLabels.length === 0) {
        activeNamesEl.textContent = "Everything is off";
      } else if (activeLabels.length === 1) {
        activeNamesEl.textContent = activeLabels[0] + " is on";
      } else if (activeLabels.length === 2) {
        activeNamesEl.textContent = activeLabels[0] + " & " + activeLabels[1];
      } else {
        activeNamesEl.textContent =
          activeLabels.slice(0, -1).join(", ") + " & " + activeLabels[activeLabels.length - 1];
      }
    }

    if (powerEl) powerEl.textContent = formatWatts(totalWatts);

    if (allOffBtn) {
      allOffBtn.setAttribute(
        "aria-pressed",
        ORDER.every(function (id) { return !state[id]; }) ? "true" : "false"
      );
    }
    if (eveningBtn) {
      eveningBtn.setAttribute("aria-pressed", matchesScene(EVENING_SCENE) ? "true" : "false");
    }
  }

  ORDER.forEach(function (id) {
    var toggle = toggles[id];
    if (!toggle) return;
    toggle.addEventListener("click", function () {
      state[id] = !state[id];
      saveState();
      render(true);
    });
  });

  if (allOffBtn) {
    allOffBtn.addEventListener("click", function () {
      ORDER.forEach(function (id) { state[id] = false; });
      saveState();
      render(true);
    });
  }

  if (eveningBtn) {
    eveningBtn.addEventListener("click", function () {
      ORDER.forEach(function (id) { state[id] = EVENING_SCENE[id]; });
      saveState();
      render(true);
    });
  }

  function updateClock() {
    if (!clockEl) return;
    var now = new Date();
    var date = now.toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric"
    });
    var time = now.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit"
    });
    clockEl.textContent = date + " · " + time;
  }

  updateClock();
  window.setInterval(updateClock, 30000);

  render(false);
})();
