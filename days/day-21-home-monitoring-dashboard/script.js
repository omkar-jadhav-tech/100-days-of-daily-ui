(() => {
  'use strict';

  const STORAGE_KEY = 'dailyui-day21-home-v1';
  const MIN_TEMP = 18;
  const MAX_TEMP = 28;
  const INDOOR_TEMP = 22.5;
  const DIAL_RADIUS = 92;
  const DIAL_CENTER = 120;
  const DIAL_ARC_LEN = 2 * Math.PI * DIAL_RADIUS * 0.75; // 433.54

  const DEFAULT_STATE = {
    targetTemp: 22,
    mode: 'cool',
    roomFilter: 'all',
    devices: {
      lights: true,
      purifier: true,
      lock: true,
      blinds: false,
      homepod: true
    }
  };

  const DEVICE_META = {
    lights: { watts: 65, onLabel: 'On', offLabel: 'Off' },
    purifier: { watts: 42, onLabel: 'On', offLabel: 'Off' },
    lock: { watts: 5, onLabel: 'Locked', offLabel: 'Unlocked' },
    blinds: { watts: 18, onLabel: 'Open', offLabel: 'Closed' },
    homepod: { watts: 24, onLabel: 'Playing', offLabel: 'Standby' }
  };

  const MODE_META = {
    cool: { statusPrefix: 'Cooling to', glow: '#0071E3' },
    eco: { statusPrefix: 'Eco saving mode', glow: '#34C759' },
    auto: { statusPrefix: 'Auto comfort', glow: '#FF9500' }
  };

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneCompat(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        targetTemp: clampTemp(Number(parsed.targetTemp ?? DEFAULT_STATE.targetTemp)),
        mode: MODE_META[parsed.mode] ? parsed.mode : DEFAULT_STATE.mode,
        roomFilter: typeof parsed.roomFilter === 'string' ? parsed.roomFilter : 'all',
        devices: {
          lights: Boolean(parsed.devices?.lights ?? DEFAULT_STATE.devices.lights),
          purifier: Boolean(parsed.devices?.purifier ?? DEFAULT_STATE.devices.purifier),
          lock: Boolean(parsed.devices?.lock ?? DEFAULT_STATE.devices.lock),
          blinds: Boolean(parsed.devices?.blinds ?? DEFAULT_STATE.devices.blinds),
          homepod: Boolean(parsed.devices?.homepod ?? DEFAULT_STATE.devices.homepod)
        }
      };
    } catch {
      return structuredCloneCompat(DEFAULT_STATE);
    }
  }

  function structuredCloneCompat(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
  }

  function clampTemp(value) {
    if (Number.isNaN(value)) return DEFAULT_STATE.targetTemp;
    return Math.min(MAX_TEMP, Math.max(MIN_TEMP, Math.round(value)));
  }

  const state = loadState();

  // DOM References
  const homeSubtitleEl = document.getElementById('home-subtitle');
  const securityPillEl = document.getElementById('security-pill');
  const securityPillTextEl = document.getElementById('security-pill-text');
  const activeCountTextEl = document.getElementById('active-count-text');
  const liveKwPillEl = document.getElementById('live-kw-pill');

  const roomChips = Array.from(document.querySelectorAll('.room-chip'));

  const climateCardEl = document.getElementById('climate-card');
  const climateWattBadgeEl = document.getElementById('climate-watt-badge');
  const thermostatDialEl = document.getElementById('thermostat-dial');
  const dialTicksEl = document.getElementById('dial-ticks');
  const dialProgressEl = document.getElementById('dial-progress');
  const dialThumbEl = document.getElementById('dial-thumb');
  const dialThumbHaloEl = document.getElementById('dial-thumb-halo');
  const thumbGlowFilterEl = document.querySelector('#thumbGlow feDropShadow');
  const targetTempEl = document.getElementById('target-temp');
  const climateStatusTextEl = document.getElementById('climate-status-text');
  const stepperReadoutEl = document.getElementById('stepper-readout');
  const minusTempBtn = document.getElementById('minus-temp');
  const plusTempBtn = document.getElementById('plus-temp');
  const modeButtons = Array.from(document.querySelectorAll('.mode-btn'));

  const cameraLockBadgeEl = document.getElementById('camera-lock-badge');
  const cameraTimestampEl = document.getElementById('camera-timestamp');
  const cameraFlashEl = document.getElementById('camera-flash');
  const snapshotBtn = document.getElementById('snapshot-btn');
  const snapshotToastEl = document.getElementById('snapshot-toast');
  const snapshotToastTextEl = document.getElementById('snapshot-toast-text');
  const lockBtn = document.getElementById('lock-btn');
  const lockBtnIconEl = document.getElementById('lock-btn-icon');
  const lockBtnLabelEl = document.getElementById('lock-btn-label');

  const energyLiveKwEl = document.getElementById('energy-live-kw');
  const energyHvacWEl = document.getElementById('energy-hvac-w');
  const energyDevicesWEl = document.getElementById('energy-devices-w');
  const barTotalEl = document.getElementById('bar-total');
  const barHvacEl = document.getElementById('bar-hvac');
  const barDevicesEl = document.getElementById('bar-devices');

  const devicesFilterLabelEl = document.getElementById('devices-filter-label');
  const devicesActiveSummaryEl = document.getElementById('devices-active-summary');
  const deviceTiles = Array.from(document.querySelectorAll('.device-tile'));

  let toastTimer = null;
  let isDraggingDial = false;

  // Build SVG dial tick marks (11 major steps: 18..28°C)
  function renderDialTicks() {
    if (!dialTicksEl) return;
    const ns = 'http://www.w3.org/2000/svg';
    dialTicksEl.innerHTML = '';
    const totalTicks = 20; // 0.5°C increments across 10°C span
    for (let i = 0; i <= totalTicks; i++) {
      const ratio = i / totalTicks;
      const angleRad = ((135 + ratio * 270) * Math.PI) / 180;
      const isMajor = i % 2 === 0;
      const outerR = 112;
      const innerR = isMajor ? 104 : 107;
      const x1 = DIAL_CENTER + innerR * Math.cos(angleRad);
      const y1 = DIAL_CENTER + innerR * Math.sin(angleRad);
      const x2 = DIAL_CENTER + outerR * Math.cos(angleRad);
      const y2 = DIAL_CENTER + outerR * Math.sin(angleRad);

      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', x1.toFixed(2));
      line.setAttribute('y1', y1.toFixed(2));
      line.setAttribute('x2', x2.toFixed(2));
      line.setAttribute('y2', y2.toFixed(2));
      line.setAttribute('stroke-width', isMajor ? '2' : '1.4');
      line.setAttribute('opacity', isMajor ? '0.85' : '0.45');
      dialTicksEl.appendChild(line);
    }
  }

  function computeHvacWatts() {
    const temp = state.targetTemp;
    if (state.mode === 'cool') {
      return Math.round(240 + Math.max(0, 24 - temp) * 70);
    }
    if (state.mode === 'eco') {
      return Math.round(110 + Math.max(0, 24 - temp) * 28);
    }
    return Math.round(170 + Math.abs(INDOOR_TEMP - temp) * 55);
  }

  function computeDevicesWatts() {
    let total = 0;
    let activeCount = 0;
    const keys = Object.keys(DEVICE_META);
    for (const key of keys) {
      if (state.devices[key]) {
        activeCount += 1;
        total += DEVICE_META[key].watts;
      }
    }
    return { total, activeCount, totalCount: keys.length };
  }

  function formatTime(date) {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function updateClock() {
    if (cameraTimestampEl) {
      cameraTimestampEl.textContent = formatTime(new Date());
    }
  }

  function renderClimate() {
    const temp = state.targetTemp;
    const ratio = (temp - MIN_TEMP) / (MAX_TEMP - MIN_TEMP);
    const dashOffset = DIAL_ARC_LEN * (1 - ratio);
    const angleRad = ((135 + ratio * 270) * Math.PI) / 180;
    const thumbX = DIAL_CENTER + DIAL_RADIUS * Math.cos(angleRad);
    const thumbY = DIAL_CENTER + DIAL_RADIUS * Math.sin(angleRad);

    climateCardEl.setAttribute('data-mode', state.mode);
    dialProgressEl.style.strokeDashoffset = dashOffset.toFixed(2);
    dialThumbEl.setAttribute('cx', thumbX.toFixed(2));
    dialThumbEl.setAttribute('cy', thumbY.toFixed(2));
    dialThumbHaloEl.setAttribute('cx', thumbX.toFixed(2));
    dialThumbHaloEl.setAttribute('cy', thumbY.toFixed(2));

    if (thumbGlowFilterEl) {
      thumbGlowFilterEl.setAttribute('flood-color', MODE_META[state.mode].glow);
    }

    targetTempEl.textContent = `${temp}°C`;
    stepperReadoutEl.textContent = `${temp}°C`;
    thermostatDialEl.setAttribute('aria-valuenow', String(temp));
    thermostatDialEl.setAttribute('aria-valuetext', `${temp} degrees Celsius`);

    if (state.mode === 'cool') {
      climateStatusTextEl.textContent = `Cooling to ${temp}°C`;
    } else if (state.mode === 'eco') {
      climateStatusTextEl.textContent = 'Eco saving mode';
    } else {
      climateStatusTextEl.textContent = 'Auto comfort';
    }

    minusTempBtn.disabled = temp <= MIN_TEMP;
    plusTempBtn.disabled = temp >= MAX_TEMP;

    for (const btn of modeButtons) {
      const isCurrent = btn.dataset.mode === state.mode;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    }

    const hvacWatts = computeHvacWatts();
    climateWattBadgeEl.textContent = `${hvacWatts} W`;
  }

  function renderSecurityAndCamera() {
    const isLocked = Boolean(state.devices.lock);

    securityPillEl.classList.toggle('is-armed', isLocked);
    securityPillEl.classList.toggle('is-unarmed', !isLocked);
    securityPillTextEl.textContent = isLocked ? 'Security Armed' : 'Entry Unlocked';

    cameraLockBadgeEl.classList.toggle('is-locked', isLocked);
    cameraLockBadgeEl.classList.toggle('is-unlocked', !isLocked);
    cameraLockBadgeEl.textContent = isLocked ? 'Locked' : 'Unlocked';

    lockBtn.classList.toggle('is-locked', isLocked);
    lockBtn.classList.toggle('is-unlocked', !isLocked);
    lockBtn.setAttribute('aria-pressed', String(isLocked));
    lockBtnLabelEl.textContent = isLocked ? 'Unlock Door' : 'Lock Door';

    // Swap padlock shackle path between locked and unlocked
    if (lockBtnIconEl) {
      lockBtnIconEl.innerHTML = isLocked
        ? '<rect x="3" y="11" width="18" height="11" rx="2.5"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>'
        : '<rect x="3" y="11" width="18" height="11" rx="2.5"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path>';
    }

    const modeName = state.mode.charAt(0).toUpperCase() + state.mode.slice(1);
    homeSubtitleEl.textContent = isLocked
      ? `All systems nominal · ${modeName} mode`
      : `Front door unlocked · ${modeName} mode`;
  }

  function renderDevicesAndRoomFilter() {
    let visibleCount = 0;

    for (const chip of roomChips) {
      const isSelected = chip.dataset.room === state.roomFilter;
      chip.classList.toggle('is-active', isSelected);
      chip.setAttribute('aria-pressed', String(isSelected));
    }

    for (const tile of deviceTiles) {
      const deviceId = tile.dataset.device;
      const room = tile.dataset.room;
      const isOn = Boolean(state.devices[deviceId]);
      const meta = DEVICE_META[deviceId];

      const matchesRoom = state.roomFilter === 'all' || room === state.roomFilter;
      tile.classList.toggle('is-hidden', !matchesRoom);
      if (matchesRoom) visibleCount += 1;

      tile.classList.toggle('is-on', isOn);

      const switchBtn = tile.querySelector('.ios-switch');
      if (switchBtn) {
        switchBtn.setAttribute('aria-checked', String(isOn));
      }

      const stateLabel = tile.querySelector('.device-state');
      if (stateLabel && meta) {
        const statusWord = isOn ? meta.onLabel : meta.offLabel;
        const watts = isOn ? meta.watts : 0;
        stateLabel.textContent = `${statusWord} · ${watts} W`;
      }
    }

    if (state.roomFilter === 'all') {
      devicesFilterLabelEl.textContent = `All Rooms · ${visibleCount} connected devices`;
    } else {
      const noun = visibleCount === 1 ? 'device' : 'devices';
      devicesFilterLabelEl.textContent = `${state.roomFilter} · ${visibleCount} ${noun}`;
    }
  }

  function renderMetricsAndEnergy() {
    const hvacWatts = computeHvacWatts();
    const { total: devicesWatts, activeCount, totalCount } = computeDevicesWatts();
    const totalWatts = hvacWatts + devicesWatts;
    const totalKw = (totalWatts / 1000).toFixed(2);

    activeCountTextEl.textContent = `${activeCount} of ${totalCount} Active`;
    devicesActiveSummaryEl.textContent = `${activeCount} of ${totalCount} On`;
    liveKwPillEl.textContent = `${totalKw} kW`;

    energyLiveKwEl.textContent = `${totalKw} kW`;
    energyHvacWEl.textContent = `${hvacWatts} W`;
    energyDevicesWEl.textContent = `${devicesWatts} W`;

    const totalBarPct = Math.min(100, Math.max(8, Math.round((totalWatts / 1000) * 100)));
    const hvacPct = totalWatts > 0 ? Math.round((hvacWatts / totalWatts) * 100) : 0;
    const devicesPct = totalWatts > 0 ? Math.round((devicesWatts / totalWatts) * 100) : 0;

    barTotalEl.style.width = `${totalBarPct}%`;
    barHvacEl.style.width = `${hvacPct}%`;
    barDevicesEl.style.width = `${devicesPct}%`;
  }

  function renderAll() {
    renderClimate();
    renderSecurityAndCamera();
    renderDevicesAndRoomFilter();
    renderMetricsAndEnergy();
  }

  function setTemperature(nextTemp) {
    const clamped = clampTemp(nextTemp);
    if (clamped === state.targetTemp) return;
    state.targetTemp = clamped;
    saveState();
    renderClimate();
    renderMetricsAndEnergy();
  }

  function updateTempFromPointer(clientX, clientY) {
    const rect = thermostatDialEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;

    let angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angleDeg < 0) angleDeg += 360;

    // 135deg is start (18°C), sweeping 270deg clockwise to 45deg (28°C)
    const rel = (angleDeg - 135 + 360) % 360;
    let ratio;
    if (rel > 270) {
      ratio = rel > 315 ? 0 : 1;
    } else {
      ratio = rel / 270;
    }

    setTemperature(MIN_TEMP + ratio * (MAX_TEMP - MIN_TEMP));
  }

  // Event Listeners: Thermostat Stepper & Modes
  minusTempBtn.addEventListener('click', () => setTemperature(state.targetTemp - 1));
  plusTempBtn.addEventListener('click', () => setTemperature(state.targetTemp + 1));

  for (const btn of modeButtons) {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.mode;
      if (!MODE_META[nextMode] || nextMode === state.mode) return;
      state.mode = nextMode;
      saveState();
      renderClimate();
      renderSecurityAndCamera();
      renderMetricsAndEnergy();
    });
  }

  // Event Listeners: Direct Click & Drag on SVG Dial
  thermostatDialEl.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    isDraggingDial = true;
    thermostatDialEl.classList.add('is-dragging');
    thermostatDialEl.setPointerCapture(event.pointerId);
    updateTempFromPointer(event.clientX, event.clientY);
  });

  thermostatDialEl.addEventListener('pointermove', (event) => {
    if (!isDraggingDial) return;
    updateTempFromPointer(event.clientX, event.clientY);
  });

  function stopDialDrag(event) {
    if (!isDraggingDial) return;
    isDraggingDial = false;
    thermostatDialEl.classList.remove('is-dragging');
    if (thermostatDialEl.hasPointerCapture(event.pointerId)) {
      thermostatDialEl.releasePointerCapture(event.pointerId);
    }
  }

  thermostatDialEl.addEventListener('pointerup', stopDialDrag);
  thermostatDialEl.addEventListener('pointercancel', stopDialDrag);

  thermostatDialEl.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
      event.preventDefault();
      setTemperature(state.targetTemp + 1);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setTemperature(state.targetTemp - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setTemperature(MIN_TEMP);
    } else if (event.key === 'End') {
      event.preventDefault();
      setTemperature(MAX_TEMP);
    }
  });

  // Event Listeners: Camera Snapshot & Lock Door
  snapshotBtn.addEventListener('click', () => {
    const stamp = formatTime(new Date());
    cameraFlashEl.classList.remove('is-flashing');
    void cameraFlashEl.offsetWidth;
    cameraFlashEl.classList.add('is-flashing');

    snapshotToastTextEl.textContent = `Snapshot saved · ${stamp}`;
    snapshotToastEl.hidden = false;

    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      snapshotToastEl.hidden = true;
    }, 2800);
  });

  function toggleDevice(deviceId) {
    if (!(deviceId in state.devices)) return;
    state.devices[deviceId] = !state.devices[deviceId];
    saveState();
    renderSecurityAndCamera();
    renderDevicesAndRoomFilter();
    renderMetricsAndEnergy();
  }

  lockBtn.addEventListener('click', () => {
    toggleDevice('lock');
  });

  // Event Listeners: Room Filter Chips
  for (const chip of roomChips) {
    chip.addEventListener('click', () => {
      const nextRoom = chip.dataset.room || 'all';
      if (nextRoom === state.roomFilter) return;
      state.roomFilter = nextRoom;
      saveState();
      renderDevicesAndRoomFilter();
    });
  }

  // Event Listeners: Device Tiles & iOS Switches
  for (const tile of deviceTiles) {
    const deviceId = tile.dataset.device;
    const switchBtn = tile.querySelector('.ios-switch');

    if (switchBtn) {
      switchBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleDevice(deviceId);
      });
    }

    tile.addEventListener('click', () => {
      toggleDevice(deviceId);
    });
  }

  // Init
  renderDialTicks();
  updateClock();
  window.setInterval(updateClock, 1000);
  renderAll();
})();
