(() => {
  'use strict';

  const SAVE_KEY = 'dailyui_day29_saved_places';
  const MIN_SCALE = 0.55;
  const MAX_SCALE = 3.2;
  const ZOOM_STEP = 1.35;
  const USER_POS = { x: 540, y: 390 };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PLACES = {
    juhu: {
      id: 'juhu', name: 'Juhu Beach', filter: 'parks',
      category: 'Beach · Juhu, Western Suburbs',
      rating: '4.6 (18.2k reviews)', hours: 'Open 24 hours',
      desc: 'Iconic sandy beach on the western suburb coast — famous for sunset views, pav bhaji stalls and gentle Arabian Sea breezes.',
      x: 355, y: 302,
      drive: { dist: '6.8 km', eta: '24 min' }, walk: { dist: '6.1 km', eta: '74 min' },
    },
    bandra: {
      id: 'bandra', name: 'Subko Craft Coffee', filter: 'cafes',
      category: 'Specialty café · Bandra West',
      rating: '4.9 (3.1k reviews)', hours: 'Open · Closes 11:00 PM',
      desc: 'Specialty coffee roastery and café in the heart of Bandra West — slow-brewed single origins, fresh bakes and leafy courtyard seating.',
      x: 462, y: 368,
      drive: { dist: '3.2 km', eta: '12 min' }, walk: { dist: '2.9 km', eta: '35 min' },
    },
    bkc: {
      id: 'bkc', name: 'Jio World Garden', filter: 'transit',
      category: 'Garden · Bandra Kurla Complex',
      rating: '4.7 (9.4k reviews)', hours: 'Open · Closes 10:00 PM',
      desc: 'A landscaped 2-acre garden in the heart of BKC with themed lawns, water features and shaded walkways between the towers.',
      x: 618, y: 336,
      drive: { dist: '4.6 km', eta: '15 min' }, walk: { dist: '4.1 km', eta: '49 min' },
    },
    powai: {
      id: 'powai', name: 'Powai Lake', filter: 'parks',
      category: 'Lake · Powai, Northeastern Mumbai',
      rating: '4.5 (7.8k reviews)', hours: 'Open 24 hours',
      desc: 'Serene artificial lake ringed by jogging tracks and green banks, with the IIT Bombay campus on its northern shore.',
      x: 845, y: 302,
      drive: { dist: '11.4 km', eta: '32 min' }, walk: { dist: '9.8 km', eta: '118 min' },
    },
    marine: {
      id: 'marine', name: 'Marine Drive', filter: 'cafes',
      category: 'Seafront promenade · South Mumbai',
      rating: '4.8 (12.4k reviews)', hours: 'Open 24 hours',
      desc: "The Queen's Necklace — a gentle C-shaped boulevard along South Mumbai's waterfront, lined with art-deco facades, sea breeze and evening promenaders.",
      x: 592, y: 606,
      drive: { dist: '9.6 km', eta: '28 min' }, walk: { dist: '7.4 km', eta: '89 min' },
    },
    gateway: {
      id: 'gateway', name: 'Gateway of India', filter: 'studios',
      category: 'Historic landmark · Apollo Bunder',
      rating: '4.8 (21.6k reviews)', hours: 'Open 24 hours',
      desc: 'Colonial-era basalt arch monument on the Apollo Bunder waterfront, built to welcome visitors arriving by sea to Mumbai Harbour.',
      x: 655, y: 688,
      drive: { dist: '11.2 km', eta: '34 min' }, walk: { dist: '8.9 km', eta: '107 min' },
    },
    colaba: {
      id: 'colaba', name: 'Colaba Causeway', filter: 'studios',
      category: 'Market & galleries · Colaba',
      rating: '4.6 (15.3k reviews)', hours: 'Open · Closes 10:30 PM',
      desc: 'Historic southern precinct-artery with art galleries, street boutiques, pavement markets and the Taj Mahal Palace nearby.',
      x: 602, y: 738,
      drive: { dist: '12.0 km', eta: '36 min' }, walk: { dist: '9.6 km', eta: '115 min' },
    },
  };

  // ---------- DOM ----------
  const app = document.getElementById('app');
  const mapContainer = document.getElementById('mapContainer');
  const mapSvg = document.getElementById('mapSvg');
  const routePath = document.getElementById('routePath');
  const routeCasing = document.getElementById('routeCasing');
  const pinEls = Array.from(document.querySelectorAll('.pin[data-id]'));

  const sheet = document.getElementById('placeSheet');
  const sheetName = document.getElementById('sheetName');
  const sheetCategory = document.getElementById('sheetCategory');
  const sheetRating = document.getElementById('sheetRating');
  const sheetHours = document.getElementById('sheetHours');
  const sheetDesc = document.getElementById('sheetDesc');
  const saveBtn = document.getElementById('saveBtn');
  const saveLabel = document.getElementById('saveLabel');

  const dirPanel = document.getElementById('directionsPanel');
  const dirDestination = document.getElementById('dirDestination');
  const dirDistance = document.getElementById('dirDistance');
  const dirEta = document.getElementById('dirEta');
  const modeBtns = Array.from(document.querySelectorAll('.mode-btn[data-mode]'));

  const toastPill = document.getElementById('toastPill');
  const toastMessage = document.getElementById('toastMessage');

  const searchInput = document.getElementById('mapSearch');
  const pillBtns = Array.from(document.querySelectorAll('.pill[data-category]'));

  // ---------- State ----------
  const state = { tx: 0, ty: 0, scale: 1, dragging: false, sx: 0, sy: 0, stx: 0, sty: 0 };
  let selectedId = 'marine';
  let travelMode = 'drive';
  let activeFilter = 'all';
  let searchText = '';
  let toastTimer = null;

  const savedPlaces = loadSaved();

  function loadSaved() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []);
    } catch {
      return new Set();
    }
  }

  function persistSaved() {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(Array.from(savedPlaces)));
    } catch {
      /* storage unavailable — keep in-memory state only */
    }
  }

  // ---------- Toast ----------
  function showToast(message) {
    toastMessage.textContent = message;
    toastPill.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toastPill.hidden = true; }, 2200);
  }

  // ---------- Transform / pan & zoom ----------
  function applyTransform() {
    mapSvg.style.transform = `translate(${state.tx}px, ${state.ty}px) scale(${state.scale})`;
  }

  function clampScale(s) {
    return Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
  }

  function zoomTo(nextScale, cx, cy) {
    const s = clampScale(nextScale);
    const k = s / state.scale;
    state.tx = cx - (cx - state.tx) * k;
    state.ty = cy - (cy - state.ty) * k;
    state.scale = s;
    applyTransform();
  }

  function zoomIn() {
    zoomTo(state.scale * ZOOM_STEP, mapContainer.clientWidth / 2, mapContainer.clientHeight / 2);
  }

  function zoomOut() {
    zoomTo(state.scale / ZOOM_STEP, mapContainer.clientWidth / 2, mapContainer.clientHeight / 2);
  }

  function recenter() {
    state.tx = 0;
    state.ty = 0;
    state.scale = 1;
    applyTransform();
  }

  document.getElementById('zoomIn').addEventListener('click', zoomIn);
  document.getElementById('zoomOut').addEventListener('click', zoomOut);
  document.getElementById('recenterBtn').addEventListener('click', recenter);

  mapSvg.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pin')) return;
    state.dragging = true;
    state.sx = e.clientX;
    state.sy = e.clientY;
    state.stx = state.tx;
    state.sty = state.ty;
    mapSvg.style.cursor = 'grabbing';
    try { mapSvg.setPointerCapture(e.pointerId); } catch { /* noop */ }
  });

  mapSvg.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    state.tx = state.stx + (e.clientX - state.sx);
    state.ty = state.sty + (e.clientY - state.sy);
    applyTransform();
  });

  function endPan(e) {
    if (!state.dragging) return;
    state.dragging = false;
    mapSvg.style.cursor = 'grab';
    try { mapSvg.releasePointerCapture(e.pointerId); } catch { /* noop */ }
  }

  mapSvg.addEventListener('pointerup', endPan);
  mapSvg.addEventListener('pointercancel', endPan);

  mapSvg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = mapContainer.getBoundingClientRect();
    zoomTo(state.scale * (e.deltaY < 0 ? 1.12 : 0.89), e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });

  // ---------- Filtering ----------
  function refreshPins() {
    pinEls.forEach((pinEl) => {
      const place = PLACES[pinEl.dataset.id];
      if (!place) return;
      const catOk = activeFilter === 'all' || place.filter === activeFilter;
      const q = searchText.trim().toLowerCase();
      const textOk = !q || place.name.toLowerCase().includes(q) || place.category.toLowerCase().includes(q);
      const show = catOk && textOk;
      pinEl.classList.toggle('is-filtered', !show);
      pinEl.style.display = show ? '' : 'none';
    });
  }

  pillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      pillBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      activeFilter = btn.dataset.category;
      refreshPins();
    });
  });

  searchInput.addEventListener('input', () => {
    searchText = searchInput.value;
    refreshPins();
  });

  // ---------- Route ----------
  function buildRouteD(target) {
    const ux = USER_POS.x;
    const uy = USER_POS.y;
    const dx = target.x - ux;
    const dy = target.y - uy;
    const c1x = ux + dx * 0.35;
    const c1y = uy - 30;
    const c2x = ux + dx * 0.75;
    const c2y = uy + dy * 0.72;
    return `M${ux},${uy} C${c1x},${c1y} ${c2x},${c2y} ${target.x},${target.y}`;
  }

  function animateRoute(place) {
    const d = buildRouteD(place);
    routePath.setAttribute('d', d);
    routeCasing.setAttribute('d', d);
    routeCasing.style.opacity = '1';
    if (reducedMotion) {
      routePath.style.transition = 'none';
      routePath.style.strokeDasharray = 'none';
      routePath.style.strokeDashoffset = '0';
      return;
    }
    routePath.style.transition = '';
    const len = routePath.getTotalLength();
    routePath.style.strokeDasharray = `${len}`;
    routePath.style.strokeDashoffset = `${len}`;
    routeCasing.style.strokeDasharray = `${len}`;
    routeCasing.style.strokeDashoffset = `${len}`;
    // Force reflow so the transition runs from the hidden state.
    void routePath.getBoundingClientRect();
    requestAnimationFrame(() => {
      routePath.style.strokeDashoffset = '0';
      routeCasing.style.strokeDashoffset = '0';
    });
  }

  function clearRoute() {
    routePath.setAttribute('d', '');
    routeCasing.setAttribute('d', '');
  }

  // ---------- Place sheet ----------
  function updateSaveUI() {
    const saved = savedPlaces.has(selectedId);
    saveBtn.setAttribute('aria-checked', String(saved));
    saveLabel.textContent = saved ? 'Saved' : 'Save';
  }

  function openSheet() {
    dirPanel.classList.remove('open');
    dirPanel.setAttribute('aria-hidden', 'true');
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
  }

  function selectPlace(id) {
    const place = PLACES[id];
    if (!place) return;
    selectedId = id;

    sheetName.textContent = place.name;
    sheetCategory.textContent = place.category;
    sheetRating.textContent = place.rating;
    sheetHours.textContent = place.hours;
    sheetDesc.textContent = place.desc;
    updateSaveUI();

    pinEls.forEach((pinEl) => {
      pinEl.classList.toggle('is-selected', pinEl.dataset.id === id);
    });

    dirDestination.textContent = place.name;
    updateDirections();
    animateRoute(place);

    if (!dirPanel.classList.contains('open')) {
      openSheet();
    }
  }

  pinEls.forEach((pinEl) => {
    pinEl.addEventListener('click', (e) => {
      e.stopPropagation();
      selectPlace(pinEl.dataset.id);
    });
    pinEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectPlace(pinEl.dataset.id);
      }
    });
  });

  document.getElementById('sheetClose').addEventListener('click', () => {
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    clearRoute();
    pinEls.forEach((pinEl) => pinEl.classList.remove('is-selected'));
  });

  saveBtn.addEventListener('click', () => {
    if (savedPlaces.has(selectedId)) {
      savedPlaces.delete(selectedId);
      updateSaveUI();
      persistSaved();
      showToast('Removed from your places');
    } else {
      savedPlaces.add(selectedId);
      updateSaveUI();
      persistSaved();
      showToast('Saved to your places');
    }
  });

  // ---------- Directions ----------
  function updateDirections() {
    const place = PLACES[selectedId];
    if (!place) return;
    const info = travelMode === 'walk' ? place.walk : place.drive;
    dirDistance.textContent = info.dist;
    dirEta.textContent = info.eta;
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      travelMode = btn.dataset.mode;
      updateDirections();
      animateRoute(PLACES[selectedId]);
    });
  });

  document.getElementById('directionsBtn').addEventListener('click', () => {
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    dirPanel.classList.add('open');
    dirPanel.setAttribute('aria-hidden', 'false');
    updateDirections();
    animateRoute(PLACES[selectedId]);
  });

  document.getElementById('dirBack').addEventListener('click', () => {
    dirPanel.classList.remove('open');
    dirPanel.setAttribute('aria-hidden', 'true');
    openSheet();
  });

  document.getElementById('startRouteBtn').addEventListener('click', () => {
    animateRoute(PLACES[selectedId]);
    showToast(`Starting route to ${PLACES[selectedId].name}`);
  });

  // ---------- Init: default place populated + route preview ----------
  selectPlace('marine');
  refreshPins();
  applyTransform();
  // Re-run route animation shortly after load so it plays visibly on first paint.
  window.setTimeout(() => animateRoute(PLACES[selectedId]), reducedMotion ? 0 : 350);

  // Keep reference used (app wrapper) to avoid confusion in strict linters.
  void app;
})();
