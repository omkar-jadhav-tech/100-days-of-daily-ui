(function () {
  'use strict';

  var LS_KEY = 'dailyui_day33_bag';
  var BASE_PRICE = 399;
  var ENGRAVING_FEE = 12;
  var QTY_MIN = 1;
  var QTY_MAX = 5;

  var REDUCED_MOTION = false;
  try {
    REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    REDUCED_MOTION = false;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  var canvas = byId('productCanvas');
  var productScale = byId('productScale');
  var productFlip = byId('productFlip');
  var unitPriceEl = byId('unitPrice');
  var totalPriceEl = byId('totalPrice');
  var configSummaryEl = byId('configSummary');
  var detailFinishEl = byId('detailFinish');
  var colorwayNameEl = byId('colorwayName');
  var engravingInput = byId('engravingInput');
  var engravingCounterEl = byId('engravingCounter');
  var engravingTextEl = byId('engravingText');
  var qtyValueEl = byId('qtyValue');
  var qtyMinusBtn = byId('qtyMinus');
  var qtyPlusBtn = byId('qtyPlus');
  var buyNowBtn = byId('buyNowBtn');
  var addToBagBtn = byId('addToBagBtn');
  var resetBtn = byId('resetBtn');
  var bagBtn = byId('bagBtn');
  var bagCountEl = byId('bagCount');
  var view360Btn = byId('view360Btn');
  var angleLabelEl = byId('angleLabel');
  var menuBtn = byId('menuBtn');
  var userBtn = byId('userBtn');
  var toastEl = byId('toast');

  var swatchBtns = Array.prototype.slice.call(document.querySelectorAll('.swatch'));
  var finishBtns = Array.prototype.slice.call(document.querySelectorAll('.finish-pill'));
  var sizeBtns = Array.prototype.slice.call(document.querySelectorAll('.size-pill'));
  var galleryDots = Array.prototype.slice.call(document.querySelectorAll('.gallery-dot'));

  var bodyEls = Array.prototype.slice.call(document.querySelectorAll('.product-body'));
  var sideEls = Array.prototype.slice.call(document.querySelectorAll('.product-side'));
  var accentEls = Array.prototype.slice.call(document.querySelectorAll('.product-accent'));
  var accentDotEls = Array.prototype.slice.call(document.querySelectorAll('.product-accent-dot'));

  var DEFAULTS = {
    colorway: 'charcoal',
    finish: 'matte',
    size: 'compact',
    qty: 1,
    engraving: ''
  };

  var state = {
    colorwayKey: DEFAULTS.colorway,
    colorwayLabel: 'Charcoal Black',
    colorAdd: 0,
    finishKey: DEFAULTS.finish,
    finishLabel: 'Matte Black',
    finishAdd: 0,
    sizeKey: DEFAULTS.size,
    sizeLabel: 'Compact',
    sizeAdd: 0,
    qty: DEFAULTS.qty,
    engraving: DEFAULTS.engraving
  };

  var bagCount = 0;
  var lastTotal = BASE_PRICE;
  var isRear = false;
  var toastTimer = null;
  var spinTimer = null;

  /* ---------- helpers ---------- */

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function group(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function money(n) {
    return '$' + group(n);
  }

  function computeUnit() {
    return BASE_PRICE + state.colorAdd + state.finishAdd + state.sizeAdd +
      (state.engraving.trim() ? ENGRAVING_FEE : 0);
  }

  function computeTotal() {
    return computeUnit() * state.qty;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 4000);
  }

  function findButton(btns, key) {
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].getAttribute('data-key') === key) return btns[i];
    }
    return null;
  }

  function markSelected(btns, selected) {
    btns.forEach(function (btn) {
      var isSel = btn === selected;
      btn.classList.toggle('is-selected', isSel);
      btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    });
  }

  /* ---------- pricing render ---------- */

  function renderPrices() {
    var unit = computeUnit();
    var total = computeTotal();
    if (unitPriceEl) unitPriceEl.textContent = money(unit);
    if (totalPriceEl) totalPriceEl.textContent = money(total);
    if (buyNowBtn) buyNowBtn.textContent = 'Buy now for ' + money(unit);
    if (addToBagBtn) addToBagBtn.textContent = 'Add to Bag — ' + money(total);
    if (configSummaryEl) {
      configSummaryEl.textContent =
        state.colorwayLabel + ' · ' + state.finishLabel + ' · ' + state.sizeLabel;
    }
    if (qtyValueEl) qtyValueEl.textContent = String(state.qty);
    if (qtyMinusBtn) qtyMinusBtn.disabled = state.qty <= QTY_MIN;
    if (qtyPlusBtn) qtyPlusBtn.disabled = state.qty >= QTY_MAX;
  }

  function renderBag(pop) {
    if (!bagCountEl) return;
    bagCountEl.textContent = String(bagCount);
    if (bagCount > 0) {
      bagCountEl.removeAttribute('hidden');
    } else {
      bagCountEl.setAttribute('hidden', '');
    }
    if (pop && bagCount > 0 && !REDUCED_MOTION) {
      bagCountEl.classList.remove('pop');
      void bagCountEl.offsetWidth;
      bagCountEl.classList.add('pop');
    }
  }

  /* ---------- persistence ---------- */

  function persist() {
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify({
        count: bagCount,
        lastTotal: lastTotal,
        config: {
          colorway: state.colorwayKey,
          finish: state.finishKey,
          size: state.sizeKey,
          qty: state.qty,
          engraving: state.engraving
        }
      }));
    } catch (e) {
      /* storage unavailable — customizer still works in-memory */
    }
  }

  function loadPersisted() {
    try {
      var raw = window.localStorage.getItem(LS_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;

      if (typeof parsed.count === 'number' && isFinite(parsed.count) && parsed.count > 0) {
        bagCount = Math.floor(parsed.count);
      }
      if (typeof parsed.lastTotal === 'number' && isFinite(parsed.lastTotal) && parsed.lastTotal > 0) {
        lastTotal = Math.floor(parsed.lastTotal);
      }

      var cfg = parsed.config;
      if (!cfg || typeof cfg !== 'object') return;

      if (typeof cfg.colorway === 'string' && findButton(swatchBtns, cfg.colorway)) {
        applyColorway(findButton(swatchBtns, cfg.colorway));
      }
      if (typeof cfg.finish === 'string' && findButton(finishBtns, cfg.finish)) {
        applyFinish(findButton(finishBtns, cfg.finish));
      }
      if (typeof cfg.size === 'string' && findButton(sizeBtns, cfg.size)) {
        applySize(findButton(sizeBtns, cfg.size));
      }
      if (typeof cfg.qty === 'number' && isFinite(cfg.qty)) {
        state.qty = clamp(Math.floor(cfg.qty), QTY_MIN, QTY_MAX);
      }
      if (typeof cfg.engraving === 'string') {
        state.engraving = cfg.engraving.slice(0, 20);
        if (engravingInput) engravingInput.value = state.engraving;
        applyEngravingText();
      }
    } catch (e) {
      bagCount = 0;
      lastTotal = BASE_PRICE;
      state.qty = DEFAULTS.qty;
      state.engraving = DEFAULTS.engraving;
    }
  }

  /* ---------- colorway ---------- */

  function applyColorway(btn) {
    if (!btn) return;
    state.colorwayKey = btn.getAttribute('data-key') || DEFAULTS.colorway;
    state.colorwayLabel = btn.getAttribute('data-label') || 'Charcoal Black';
    state.colorAdd = parseInt(btn.getAttribute('data-add'), 10) || 0;

    var bodyFill = btn.getAttribute('data-body');
    var sideFill = btn.getAttribute('data-side');
    var accent = btn.getAttribute('data-accent');
    var grilleDot = btn.getAttribute('data-grille-dot');
    var engravingFill = btn.getAttribute('data-engraving-fill');

    bodyEls.forEach(function (el) { if (bodyFill) el.style.fill = bodyFill; });
    sideEls.forEach(function (el) { if (sideFill) el.style.fill = sideFill; });
    accentEls.forEach(function (el) { if (accent) el.style.stroke = accent; });
    accentDotEls.forEach(function (el) { if (accent) el.style.fill = accent; });
    if (canvas && grilleDot) canvas.style.setProperty('--grille-dot', grilleDot);
    if (engravingTextEl && engravingFill) engravingTextEl.style.fill = engravingFill;
    if (colorwayNameEl) colorwayNameEl.textContent = state.colorwayLabel;

    markSelected(swatchBtns, btn);
    renderPrices();
  }

  swatchBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyColorway(btn);
      persist();
    });
  });

  /* ---------- finish ---------- */

  function applyFinish(btn) {
    if (!btn) return;
    state.finishKey = btn.getAttribute('data-key') || DEFAULTS.finish;
    state.finishLabel = btn.getAttribute('data-label') || 'Matte Black';
    state.finishAdd = parseInt(btn.getAttribute('data-add'), 10) || 0;

    if (canvas) {
      canvas.classList.remove('finish-matte');
      canvas.classList.remove('finish-gloss');
      canvas.classList.remove('finish-wool');
      canvas.classList.add('finish-' + state.finishKey);
    }
    if (detailFinishEl) detailFinishEl.textContent = state.finishLabel;

    markSelected(finishBtns, btn);
    renderPrices();
  }

  finishBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFinish(btn);
      persist();
    });
  });

  /* ---------- size ---------- */

  function applySize(btn) {
    if (!btn) return;
    state.sizeKey = btn.getAttribute('data-key') || DEFAULTS.size;
    state.sizeLabel = btn.getAttribute('data-label') || 'Compact';
    state.sizeAdd = parseInt(btn.getAttribute('data-add'), 10) || 0;

    if (productScale) {
      productScale.classList.toggle('is-large', state.sizeKey === 'large');
    }

    markSelected(sizeBtns, btn);
    renderPrices();
  }

  sizeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySize(btn);
      persist();
    });
  });

  /* ---------- engraving ---------- */

  function applyEngravingText() {
    var trimmed = state.engraving.trim();
    if (engravingTextEl) {
      engravingTextEl.textContent = trimmed.toUpperCase();
    }
    if (engravingCounterEl) {
      engravingCounterEl.textContent = String(state.engraving.length) + '/20';
    }
    if (productScale) {
      productScale.classList.toggle('has-engraving', trimmed.length > 0);
    }
  }

  if (engravingInput) {
    engravingInput.addEventListener('input', function () {
      state.engraving = engravingInput.value.slice(0, 20);
      applyEngravingText();
      renderPrices();
      persist();
    });
  }

  /* ---------- quantity ---------- */

  if (qtyMinusBtn) {
    qtyMinusBtn.addEventListener('click', function () {
      state.qty = clamp(state.qty - 1, QTY_MIN, QTY_MAX);
      renderPrices();
      persist();
    });
  }
  if (qtyPlusBtn) {
    qtyPlusBtn.addEventListener('click', function () {
      state.qty = clamp(state.qty + 1, QTY_MIN, QTY_MAX);
      renderPrices();
      persist();
    });
  }

  /* ---------- gallery dots ---------- */

  galleryDots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var glow = dot.getAttribute('data-glow');
      if (canvas && glow) {
        canvas.classList.remove('glow-pink');
        canvas.classList.remove('glow-blue');
        canvas.classList.remove('glow-amber');
        canvas.classList.add(glow);
      }
      galleryDots.forEach(function (d) {
        var isActive = d === dot;
        d.classList.toggle('is-active', isActive);
        d.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    });
  });

  /* ---------- 360 view ---------- */

  if (view360Btn) {
    view360Btn.addEventListener('click', function () {
      isRear = !isRear;
      if (angleLabelEl) angleLabelEl.textContent = isRear ? 'Rear' : 'Front';
      view360Btn.setAttribute('aria-pressed', isRear ? 'true' : 'false');

      if (!productFlip) return;
      if (REDUCED_MOTION) {
        productFlip.classList.toggle('is-flipped', isRear);
      } else {
        productFlip.classList.remove('spinning');
        void productFlip.offsetWidth;
        productFlip.classList.add('spinning');
        if (spinTimer) window.clearTimeout(spinTimer);
        spinTimer = window.setTimeout(function () {
          productFlip.classList.remove('spinning');
        }, 1750);
      }
    });
  }

  if (productFlip) {
    productFlip.addEventListener('animationend', function () {
      productFlip.classList.remove('spinning');
    });
  }

  /* ---------- actions ---------- */

  if (addToBagBtn) {
    addToBagBtn.addEventListener('click', function () {
      var total = computeTotal();
      bagCount += state.qty;
      lastTotal = total;
      renderBag(true);
      persist();
      showToast('Added to bag — B.play Home Speaker (' + money(total) + ')');
    });
  }

  if (buyNowBtn) {
    buyNowBtn.addEventListener('click', function () {
      showToast('Checkout total ' + money(computeTotal()) + ' — review your bag to continue');
    });
  }

  if (bagBtn) {
    bagBtn.addEventListener('click', function () {
      if (bagCount > 0) {
        showToast('Bag: ' + bagCount + (bagCount === 1 ? ' item' : ' items') + ' — last total ' + money(lastTotal));
      } else {
        showToast('Your bag is empty — customize your speaker below');
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      var charcoal = findButton(swatchBtns, DEFAULTS.colorway);
      var matte = findButton(finishBtns, DEFAULTS.finish);
      var compact = findButton(sizeBtns, DEFAULTS.size);
      if (charcoal) applyColorway(charcoal);
      if (matte) applyFinish(matte);
      if (compact) applySize(compact);

      state.qty = DEFAULTS.qty;
      state.engraving = DEFAULTS.engraving;
      if (engravingInput) engravingInput.value = '';
      applyEngravingText();

      isRear = false;
      if (angleLabelEl) angleLabelEl.textContent = 'Front';
      if (view360Btn) view360Btn.setAttribute('aria-pressed', 'false');
      if (productFlip) {
        productFlip.classList.remove('is-flipped');
        productFlip.classList.remove('spinning');
      }

      renderPrices();
      persist();
      showToast('Customization reset to default');
    });
  }

  /* ---------- header ---------- */

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      showToast('Menu — customize your speaker below');
    });
  }
  if (userBtn) {
    userBtn.addEventListener('click', function () {
      showToast('Signed in as Kate B.');
    });
  }

  /* ---------- init ---------- */

  loadPersisted();
  renderBag(false);
  renderPrices();
})();
