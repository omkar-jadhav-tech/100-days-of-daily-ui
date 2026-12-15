/* =========================================
   Day 007 — System & Workstation Settings
   Vanilla JS: search, filters, controls, persistence
   ========================================= */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const STORAGE_KEY = "dailyui-day07-settings";

  const DEFAULT_SETTINGS = {
    wifi: true,
    wifiNetwork: "Studio-5G Fiber",
    bluetooth: true,
    hotspot: false,
    brightness: 78,
    surfaceTone: "daylight",
    trueTone: true,
    autoBrightness: true,
    volume: 64,
    audioOutput: "AirPods Pro",
    spatialAudio: true,
    haptics: true,
    focusMode: "Work",
    scheduledSummary: true,
    lockPreviews: true,
    passkeys: true,
    camMicGuard: true,
    analytics: false,
    optimizedBattery: true,
    lowPower: false,
    chartPeriod: "daily"
  };

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch (e) {
      return { ...DEFAULT_SETTINGS };
    }
  }

  let savedSettings = loadSaved();
  let liveSettings = { ...savedSettings };

  /* ----------------------------
     Toast
  ---------------------------- */
  const toast = $("#appleToast");
  const toastText = $("#appleToastText");
  let toastTimer = null;

  function showToast(message) {
    toastText.textContent = message;
    toast.classList.add("show");
    toast.setAttribute("aria-hidden", "false");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
      toast.setAttribute("aria-hidden", "true");
    }, 2600);
  }

  /* ----------------------------
     Spotlight Search
  ---------------------------- */
  const searchInput = $("#spotlightInput");
  const clearSearchBtn = $("#clearSearchBtn");
  const searchWrap = $(".spotlight-wrap");
  const emptyState = $("#emptySearchState");
  const allCards = $$(".bento-card[data-category]");
  let activeCategory = "all";

  function applyFilters() {
    const term = searchInput.value.trim().toLowerCase();
    searchWrap.classList.toggle("has-value", term.length > 0);
    clearSearchBtn.classList.toggle("visible", term.length > 0);
    clearSearchBtn.setAttribute("aria-hidden", term.length > 0 ? "false" : "true");

    let totalVisible = 0;
    allCards.forEach((card) => {
      const category = card.getAttribute("data-category");
      const text = (card.textContent + " " + (card.getAttribute("data-keywords") || "")).toLowerCase();
      const matchesCategory = activeCategory === "all" || category === activeCategory;
      const matchesSearch = !term || text.includes(term);
      const visible = matchesCategory && matchesSearch;
      card.hidden = !visible;
      if (visible) totalVisible++;
    });

    const heroBento = $("#heroBento");
    if (heroBento) {
      const heroVisible = activeCategory === "all" && !term;
      heroBento.hidden = !heroVisible;
    }

    if (emptyState) emptyState.hidden = totalVisible > 0;
  }

  searchInput.addEventListener("input", applyFilters);
  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchInput.focus();
    applyFilters();
  });
  $("#resetEmptySearchBtn")?.addEventListener("click", () => {
    searchInput.value = "";
    applyFilters();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    }
    if (e.key === "Escape" && document.activeElement === searchInput) {
      searchInput.value = "";
      searchInput.blur();
      applyFilters();
    }
  });

  $$(".cat-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      $$(".cat-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeCategory = pill.dataset.category;
      applyFilters();
    });
  });

  /* ----------------------------
     Health Check
  ---------------------------- */
  const healthBtn = $("#healthCheckBtn");
  const healthStatus = $("#healthCheckStatus");

  healthBtn?.addEventListener("click", () => {
    if (healthBtn.classList.contains("loading")) return;
    const original = $(".btn-label", healthBtn).textContent;
    healthBtn.classList.add("loading");
    $(".btn-label", healthBtn).textContent = "Verifying…";
    healthStatus.innerHTML = '<span class="status-dot-sm" aria-hidden="true"></span> Scanning shields…';
    setTimeout(() => {
      healthBtn.classList.remove("loading");
      $(".btn-label", healthBtn).textContent = original;
      healthStatus.innerHTML = '<span class="status-dot-sm" aria-hidden="true"></span> Verified Secure · Just now';
      healthStatus.classList.add("verified");
      showToast("All systems verified secure");
    }, 1200);
  });

  /* ----------------------------
     Settings Controls
  ---------------------------- */
  function setSetting(key, value) {
    if (liveSettings[key] === value) return;
    liveSettings[key] = value;
    updateDerivedUI();
    updateSaveBar();
  }

  function applySettingsToUI() {
    // Toggles
    $$('input[data-setting]').forEach((input) => {
      const key = input.dataset.setting;
      if (typeof liveSettings[key] === "boolean") input.checked = !!liveSettings[key];
    });

    // Sliders
    const brightness = $("#brightnessSlider");
    const volume = $("#volumeSlider");
    if (brightness) brightness.value = liveSettings.brightness;
    if (volume) volume.value = liveSettings.volume;

    // Segmented controls
    $$('[data-setting-group]').forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === liveSettings[btn.dataset.settingGroup]);
    });
    $$('[data-chart-period]').forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.chartPeriod === liveSettings.chartPeriod);
    });

    updateDerivedUI();
  }

  function updateDerivedUI() {
    // Slider readouts and fills
    const brightness = $("#brightnessSlider");
    const volume = $("#volumeSlider");
    const brightnessValue = $("#brightnessValue");
    const volumeValue = $("#volumeValue");

    if (brightness) {
      $("#brightnessCapsule")?.style.setProperty("--fill", brightness.value + "%");
      if (brightnessValue) brightnessValue.textContent = brightness.value + "%";
      $("#brightnessCapsule")?.setAttribute("data-low", Number(brightness.value) < 15 ? "true" : "false");
    }
    if (volume) {
      $("#volumeCapsule")?.style.setProperty("--fill", volume.value + "%");
      if (volumeValue) volumeValue.textContent = volume.value + "%";
      $("#volumeCapsule")?.setAttribute("data-low", Number(volume.value) < 15 ? "true" : "false");
      updateVolumeIcon(Number(volume.value));
    }

    // Surface tone
    document.body.dataset.tone = liveSettings.surfaceTone;

    // Wi-Fi label
    const wifiLabel = $("#wifiNetworkLabel");
    if (wifiLabel) {
      wifiLabel.textContent = liveSettings.wifiNetwork === "Studio-5G Fiber"
        ? "Studio-5G Fiber · 940 Mbps"
        : "iPhone 16 Pro Hotspot · Connected";
    }

    // Live display preview
    updateDisplayPreview();

    // Focus preview
    const focusTag = $("#notifFocusTag");
    const notifText = $("#notifPreviewText");
    if (focusTag && notifText) {
      const mode = liveSettings.focusMode;
      if (mode === "Work") {
        focusTag.textContent = "WORK FOCUS";
        notifText.textContent = "Only priority alerts from Calendar & Slack are shown.";
      } else if (mode === "Personal") {
        focusTag.textContent = "PERSONAL FOCUS";
        notifText.textContent = "Messages from favorites and People are allowed through.";
      } else {
        focusTag.textContent = "DO NOT DISTURB";
        notifText.textContent = "All alerts are silenced. Emergency bypass is available.";
      }
    }

    // Screen time chart
    updateChart();
  }

  function updateDisplayPreview() {
    const card = $("#displayPreview");
    const wallpaper = $("#previewWallpaper");
    const brightnessBadge = $("#previewBrightnessBadge");
    const brightnessMeta = $("#previewBrightnessMeta");
    const focusBadge = $("#previewFocusBadge");
    const bannerText = $("#previewBannerText");
    const focusMeta = $("#previewFocusMeta");
    const toneMeta = $("#previewToneMeta");
    const wifiIcon = $("#previewWifiIcon");
    const wifiLabel = $("#previewWifiLabel");

    const brightness = Number(liveSettings.brightness);
    const tone = liveSettings.surfaceTone;
    const toneFilters = {
      daylight: "saturate(1.05) contrast(1.02)",
      warm: "sepia(0.22) saturate(1.12) hue-rotate(-6deg) contrast(0.98)",
      contrast: "contrast(1.28) saturate(1.18)"
    };
    const brightnessFilter = `brightness(${(0.48 + (brightness / 100) * 0.72).toFixed(2)})`;

    if (wallpaper) {
      wallpaper.style.filter = `${brightnessFilter} ${toneFilters[tone] || toneFilters.daylight}`;
    }
    if (brightnessBadge) brightnessBadge.textContent = `${brightness}%`;
    if (brightnessMeta) brightnessMeta.textContent = `${brightness}%`;

    const focusMap = {
      Work: { badge: "Work Focus", banner: "Work Focus · Priority alerts active", meta: "Work" },
      Personal: { badge: "Personal Focus", banner: "Personal Focus · Favorites allowed", meta: "Personal" },
      "Do Not Disturb": { badge: "Do Not Disturb", banner: "Do Not Disturb · Alerts silenced", meta: "DND" }
    };
    const focus = focusMap[liveSettings.focusMode] || focusMap.Work;
    if (focusBadge) focusBadge.textContent = focus.badge;
    if (bannerText) bannerText.textContent = focus.banner;
    if (focusMeta) focusMeta.textContent = focus.meta;

    const toneLabels = { daylight: "Crisp", warm: "Warm", contrast: "Contrast" };
    if (toneMeta) toneMeta.textContent = toneLabels[tone] || "Crisp";
    if (card) card.dataset.tone = tone;

    const wifiOnline = !!liveSettings.wifi;
    if (wifiIcon) wifiIcon.style.opacity = wifiOnline ? "1" : "0.35";
    if (wifiLabel) {
      wifiLabel.textContent = !wifiOnline
        ? "Offline"
        : liveSettings.wifiNetwork === "Studio-5G Fiber"
          ? "Studio-5G"
          : "Hotspot";
    }
  }

  function updateVolumeIcon(v) {
    const icon = $("#volumeIcon");
    if (!icon) return;
    if (v === 0) {
      icon.innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="22" y1="9" x2="16" y2="15"></line><line x1="16" y1="9" x2="22" y2="15"></line>';
    } else if (v < 50) {
      icon.innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>';
    } else {
      icon.innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
    }
  }

  function updateChart() {
    const metric = $("#screenTimeMetric");
    const legend = $("#chartLegendText");
    const fills = $$(".bar-fill", $("#screenTimeChart"));
    const daily = [48, 66, 54, 78, 60, 35, 42];
    const weekly = [62, 48, 70, 55, 82, 44, 68];
    const vals = liveSettings.chartPeriod === "weekly" ? weekly : daily;

    if (metric) metric.textContent = liveSettings.chartPeriod === "weekly" ? "Weekly Avg: 5h 02m" : "Today: 4h 18m";
    if (legend) legend.textContent = liveSettings.chartPeriod === "weekly" ? "Daily Avg: 4h 52m" : "Weekly Avg: 5h 02m";

    fills.forEach((fill, i) => {
      if (vals[i] !== undefined) fill.style.height = vals[i] + "%";
      fill.classList.toggle("active", i === 4);
    });
  }

  // Toggle listeners
  $$('input[data-setting][type="checkbox"]').forEach((input) => {
    input.addEventListener("change", () => setSetting(input.dataset.setting, input.checked));
  });

  // Slider listeners
  $("#brightnessSlider")?.addEventListener("input", (e) => setSetting("brightness", Number(e.target.value)));
  $("#volumeSlider")?.addEventListener("input", (e) => setSetting("volume", Number(e.target.value)));

  // Segmented control listeners
  $$('[data-setting-group]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.dataset.settingGroup;
      setSetting(group, btn.dataset.value);
      $$(`[data-setting-group="${group}"]`).forEach((b) => b.classList.toggle("active", b === btn));
    });
  });
  $$('[data-chart-period]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const period = btn.dataset.chartPeriod;
      setSetting("chartPeriod", period);
      $$("[data-chart-period]").forEach((b) => b.classList.toggle("active", b === btn));
      updateChart();
    });
  });

  /* ----------------------------
     Test Alert
  ---------------------------- */
  $("#testAlertBtn")?.addEventListener("click", () => {
    const mode = liveSettings.focusMode;
    const messages = {
      Work: "Work Focus: Calendar reminder — Design review in 10 min",
      Personal: "Personal Focus: Mom · Photos from the weekend",
      "Do Not Disturb": "DND: Silent — emergency alerts still pass through"
    };
    showToast(messages[mode] || "Test alert delivered");
  });

  /* ----------------------------
     Unsaved Changes Bar
  ---------------------------- */
  const unsavedBar = $("#unsavedBar");
  const unsavedCountText = $("#unsavedCountText");

  function countChanges() {
    return Object.keys(liveSettings).filter((key) => liveSettings[key] !== savedSettings[key]).length;
  }

  function updateSaveBar() {
    const count = countChanges();
    if (count > 0) {
      unsavedCountText.textContent = `${count} unsaved change${count === 1 ? "" : "s"}`;
      unsavedBar.classList.add("visible");
      unsavedBar.setAttribute("aria-hidden", "false");
    } else {
      unsavedBar.classList.remove("visible");
      unsavedBar.setAttribute("aria-hidden", "true");
    }
  }

  $("#resetChangesBtn")?.addEventListener("click", () => {
    liveSettings = { ...savedSettings };
    applySettingsToUI();
    updateSaveBar();
    showToast("Changes reset");
  });

  $("#saveChangesBtn")?.addEventListener("click", () => {
    savedSettings = { ...liveSettings };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSettings));
    } catch (e) {
      console.warn("Could not persist settings", e);
    }
    updateSaveBar();
    showToast("Settings saved");
  });

  /* ----------------------------
     Init
  ---------------------------- */
  applySettingsToUI();
  applyFilters();
})();