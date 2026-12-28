document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const SAVE_KEY = 'dailyui_day29_saved_places';
  const MIN_SCALE = 0.5;
  const MAX_SCALE = 3;
  const ZOOM_STEP = 1.4;

  const svg = document.querySelector('.map-svg');
  const landmarks = document.getElementById('landmarks');
  const sheet = document.getElementById('placeSheet');
  const dirPanel = document.getElementById('directionsPanel');

  const state = { tx: 0, ty: 0, scale: 1, dragging: false };

  const PLACES = [
    { id: 'juhu', name: 'Juhu Beach', category: 'Parks',
      desc: 'Iconic sandy beach on the western suburb coast with sunset views and street food.', x: 250, y: 320 },
    { id: 'bandra', name: 'Bandra', category: 'Cafes',
      desc: 'Trendy western suburb known for cafes, boutiques, and the Bandra fort promenade.', x: 310, y: 400 },
    { id: 'bkc', name: 'BKC', category: 'Transit',
      desc: "Bandra Kurla Complex, Mumbai's modern business district with offices and malls.", x: 440, y: 370 },
    { id: 'powai', name: 'Powai Lake', category: 'Parks',
      desc: 'Serene artificial lake in the northeast surrounded by greenery and jogging tracks.', x: 475, y: 290 },
    { id: 'marine', name: 'Marine Drive', category: 'Cafes',
      "desc": "The Queen's Necklace — a C-shaped coastal boulevard along South Mumbai's waterfront.", x: 370, y: 620 },
    { id: 'gateway', name: 'Gateway of India', category: 'Studios',
      desc: 'Iconic arch monument on the Apollo Bunder waterfront, colonial-era landmark.', x: 380, y: 700 },
    { id: 'colaba', name: 'Colaba', category: 'Studios',
      desc: 'Historic southern precinct with art galleries, cafes, and the Colaba Causeway market.', x: 340, y: 740 },
  ];

  let savedSet = new Set(JSON.parse(localStorage.getItem(SAVE_KEY) || '[]'));
  let currentPlaceId = null;

  function applyTransform() {
    svg.style.transform = `translate(${state.tx}px,${state.ty}px) scale(${state.scale})`;
  }

  function clampScale(s) {
    return Math.min(Math.max(s, MIN_SCALE), MAX_SCALE);
  }

  // Zoom so the given screen point stays fixed under the cursor.
  function zoomTo(s, cx, cy) {
    s = clampScale(s);
    const k = s / state.scale;
    state.tx = cx - (cx - state.tx) * k;
    state.ty = cy - (cy - state.ty) * k;
    state.scale = s;
    applyTransform();
  }

  function recenter() {
    state.tx = 0;
    state.ty = 0;
    state.scale = 1;
    applyTransform();
  }

  // ---------- Map controls ----------
  document.getElementById('zoomIn').addEventListener('click', (e) => {
    e.stopPropagation();
    const v = document.getElementById('map');
    zoomTo(clampScale(state.scale * ZOOM_STEP), v.clientWidth / 2, v.clientHeight / 2);
  });
  document.getElementById('zoomOut').addEventListener('click', (e) => {
    e.stopPropagation();
    const v = document.getElementById('map');
    zoomTo(clampScale(state.scale / ZOOM_STEP), v.clientWidth / 2, v.clientHeight / 2);
  });
  document.getElementById('recenter').addEventListener('click', (e) => {
    e.stopPropagation();
    recenter();
  });

  // ---------- Pan (pointer drag) ----------
  svg.addEventListener('pointerdown', (e) => {
    // Don't pan when starting on a landmark pin; let its click handler open the sheet.
    if (e.target.closest('.pin')) return;
    state.dragging = true;
    state._sx = e.clientX;
    state._sy = e.clientY;
    state._tx = state.tx;
    state._ty = state.ty;
    svg.setPointerCapture(e.pointerId);
  });

  window.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    state.tx = state._tx + (e.clientX - state._sx);
    state.ty = state._ty + (e.clientY - state._sy);
    applyTransform();
  });

  window.addEventListener('pointerup', (e) => {
    if (state.dragging) {
      state.dragging = false;
      try { svg.releasePointerCapture(e.pointerId); } catch (_) {}
    }
  });

  window.addEventListener('pointercancel', () => { state.dragging = false; });

  // ---------- Category + search filtering ----------
  const activeCategory = { value: 'all' };
  let searchText = '';

  function matchesFilter(place) {
    const catOk = activeCategory.value === 'all' || place.category.toLowerCase() === activeCategory.value;
    const textOk = searchText === '' || place.name.toLowerCase().includes(searchText);
    return catOk && textOk;
  }

  function refreshPins() {
    [...landmarks.children].forEach((pin) => {
      const place = PLACES.find((p) => p.id === pin.dataset.id);
      const show = place && matchesFilter(place);
      pin.style.opacity = show ? '1' : '0.35';
      pin.style.pointerEvents = show ? 'auto' : 'none';
    });
  }

  document.querySelectorAll('.category-pills .pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.category-pills .pill').forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-checked', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-checked', 'true');
      activeCategory.value = pill.dataset.category;
      refreshPins();
    });
  });

  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', (e) => {
    searchText = (e.target.value || '').toLowerCase();
    refreshPins();
  });

  // ---------- Pin click -> place detail sheet ----------
  landmarks.addEventListener('click', (e) => {
    const pin = e.target.closest('.pin');
    if (!pin) return;
    openPlace(pin.dataset.id);
  });

  function openPlace(id) {
    const place = PLACES.find((p) => p.id === id);
    if (!place) return;
    currentPlaceId = id;

    document.getElementById('sheetName').textContent = place.name;
    document.getElementById('sheetCategory').textContent = place.category;
    document.getElementById('sheetDesc').textContent = place.desc;

    const toggle = document.getElementById('saveToggle');
    const label = document.querySelector('.save-toggle');
    const saved = savedSet.has(id);
    toggle.checked = saved;
    label.setAttribute('aria-checked', saved ? 'true' : 'false');

    sheet.hidden = false;
    // Allow display to be computed before starting the transition.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => sheet.classList.add('open'));
    });
  }

  function closeSheet() {
    sheet.classList.remove('open');
    const once = (e) => {
      if (e.propertyName === 'transform' || e.propertyName === 'opacity') {
        sheet.hidden = true;
        sheet.removeEventListener('transitionend', once);
      }
    };
    sheet.addEventListener('transitionend', once);
  }

  document.getElementById('closeSheet').addEventListener('click', closeSheet);
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) closeSheet();
  });

  // ---------- Save toggle (localStorage) ----------
  const saveToggle = document.getElementById('saveToggle');
  saveToggle.addEventListener('change', () => {
    const checked = saveToggle.checked;
    const label = document.querySelector('.save-toggle');
    label.setAttribute('aria-checked', checked ? 'true' : 'false');
    if (checked && currentPlaceId) savedSet.add(currentPlaceId);
    else if (currentPlaceId) savedSet.delete(currentPlaceId);
    localStorage.setItem(SAVE_KEY, JSON.stringify([...savedSet]));
  });

  // ---------- Directions panel ----------
  dirPanel.hidden = false;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => dirPanel.classList.add('open'));
  });

  const routeSvg = document.querySelector('.route-svg');
  const routeLine = document.querySelector('.route-line');

  function restartRouteAnim() {
    routeSvg.classList.remove('animate');
    void routeLine.offsetHeight; // reflow to restart animation
    routeSvg.classList.add('animate');
  }

  function setDirections(mode) {
    const d = mode === 'drive' ? { dist: '12 km', eta: '28 min' } : { dist: '4.5 km', eta: '55 min' };
    document.getElementById('dirDistance').textContent = d.dist;
    document.getElementById('dirEta').textContent = d.eta;
    restartRouteAnim();
  }

  document.querySelectorAll('.dir-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dir-toggle').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      setDirections(btn.dataset.mode);
    });
  });

  setDirections('drive');

  document.getElementById('dirStart').addEventListener('click', () => {
    // Placeholder action: restart the route animation as a visual "start".
    restartRouteAnim();
  });

  // Initial render.
  applyTransform();
  refreshPins();
});
