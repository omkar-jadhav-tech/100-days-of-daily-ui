/* Day 36 — Special Offer — pure vanilla JS */

/* ---------- Persistence keys ---------- */
const STORAGE = {
  CLAIMED: 'day36_offer_claimed',
  PROMO: 'day36_promo_code',
  BUNDLE: 'day36_selected_bundle',
  TIMER_MS: 'day36_timer_remaining_ms'
};

/* ---------- Pricing rules ---------- */
// sale = Math.floor(base * qty * (1 - discount))
const BUNDLES = {
  solo:  { name: 'Solo Drop',      offer: '40% Off',    base: 24990, qty: 1, discount: 0.40, desc: 'Headphones only' },
  duo:   { name: 'Creator Duo',    offer: 'Save 45%',   base: 24990, qty: 1, discount: 0.45, desc: 'Buy 1 + Travel Case' },
  studio:{ name: 'Studio Pack',    offer: 'Save 50%',   base: 24990, qty: 2, discount: 0.50, desc: '2&#215; Headphones' }
};

const PROMO_CODE = 'SOLSTICE40';
const TOTAL_MS = 48 * 60 * 60 * 1000; // 48:00:00

/* ---------- Elements ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const countdownEl = $('#countdown');
const priceOriginal = $('.price-original');
const priceSale = $('.price-sale');
const savePill = $('.save-pill');
const bundleTabs = $$('.bundle-tabs button');
const bundleCards = $$('.bundle-card');
const bundleBadgeText = $('#bundleBadgeText');
const promoCodeEl = $('#promoCode');
const copyBtn = $('#copyBtn');
const claimBtn = $('#claimBtn');
const reserveSheet = $('#reserveSheet');
const sheetClose = $('#sheetClose');
const sheetDone = $('#sheetDone');
const sheetSummary = $('#sheetSummary');
const mascotWrap = $('#mascot');
const floatGroup = $('#floatGroup');

let timerMs = 0;
let timerInterval = null;
let claimed = false;
let activeBundle = 'solo';

/* ---------- Format helpers ---------- */
function formatMoney(n) {
  return n.toLocaleString('en-IN');
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatTime(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

/* ---------- Mascot / motion helpers ---------- */
function setMascotLevitating(on) {
  if (on) mascotWrap.classList.add('levitate');
  else mascotWrap.classList.remove('levitate');
}

function reactiveShimmer() {
  mascotWrap.classList.add('is-shimmering', 'reactive');
  setTimeout(() => {
    mascotWrap.classList.remove('is-shimmering', 'reactive');
  }, 700);
}

function sparkleMascot() {
  const rect = mascotWrap.getBoundingClientRect();
  const sparkle = document.createElement('div');
  sparkle.className = 'micro-sparkle';
  sparkle.style.left = `${rect.width / 2}px`;
  sparkle.style.top = `${rect.height / 2}px`;
  mascotWrap.appendChild(sparkle);
  requestAnimationFrame(() => {
    sparkle.style.opacity = '1';
    sparkle.style.transform = 'translate(-50%,-50%) scale(1.6)';
  });
  setTimeout(() => sparkle.remove(), 600);
}

/* ---------- Bundle UI ---------- */
function applyBundle(key) {
  if (!(key in BUNDLES)) return;
  const b = BUNDLES[key];
  activeBundle = key;

  // Tabs
  bundleTabs.forEach((t) => {
    const sel = t.dataset.bundle === key;
    t.setAttribute('aria-selected', String(sel));
    t.classList.toggle('active', sel);
  });

  // Cards (slide/select)
  bundleCards.forEach((c) => {
    const sel = c.dataset.bundle === key;
    c.classList.toggle('active', sel);
  });

  // Live price math
  const rawSale = Math.floor(b.base * b.qty * (1 - b.discount));
  const rawSave = b.base * b.qty - rawSale;

  priceSale.textContent = `\u20B9${formatMoney(rawSale)}`;
  savePill.textContent = `You save \u20B9${formatMoney(rawSave)}`;
  bundleBadgeText.innerHTML = `${b.name} &mdash; ${b.offer}`;

  // Reactive mascot shimmer on switch
  reactiveShimmer();
}

/* ---------- Countdown ---------- */
function renderCountdown() {
  countdownEl.textContent = formatTime(timerMs);
  countdownEl.classList.toggle('warn', timerMs <= 10 * 60 * 1000 && timerMs > 0);
  if (timerMs <= 0) {
    countdownEl.textContent = '00:00:00';
    stopTimer();
    countdownEl.classList.remove('warn');
  }
}

function startTimer() {
  stopTimer();
  timerInterval = setInterval(() => {
    timerMs -= 1000;
    if (timerMs < 0) timerMs = 0;
    renderCountdown();
    localStorage.setItem(STORAGE.TIMER_MS, String(timerMs));
    if (timerMs <= 0) stopTimer();
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

/* ---------- Promo copy ---------- */
async function copyPromo() {
  try {
    await navigator.clipboard.writeText(PROMO_CODE);
  } catch (e) {
    // fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = PROMO_CODE;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  copyBtn.textContent = 'Copied!';
  copyBtn.classList.add('copied');
  sparkleMascot();
  reactiveShimmer();

  setTimeout(() => {
    copyBtn.textContent = 'Copy Code';
    copyBtn.classList.remove('copied');
  }, 2000);
}

/* ---------- Claim / reserve sheet ---------- */
function buildSheetSummary() {
  const b = BUNDLES[activeBundle];
  const original = b.base * b.qty;
  const rawSale = Math.floor(b.base * b.qty * (1 - b.discount));
  const save = original - rawSale;

  const rows = [
    { label: 'Item', value: `${b.name} &#215; ${b.qty}` },
    { label: 'Original price', value: `&#8377;${formatMoney(original)}`, muted: true },
    { label: 'Bundle discount', value: `&#8722;&#8377;${formatMoney(save)}`, muted: true },
    { label: 'Promo applied', value: PROMO_CODE, muted: true },
    { label: 'Final price', value: `&#8377;${formatMoney(rawSale)}` }
  ];

  sheetSummary.innerHTML = rows.map((r) => `
    <div class="sheet-row ${r.total ? 'total' : ''}">
      <span class="${r.muted ? 'label' : ''}">${r.label}</span>
      <span class="${r.total ? 'tabular-nums' : ''}">${r.value}</span>
    </div>
  `).join('');

  // mark last row total
  const last = sheetSummary.lastElementChild;
  if (last) last.classList.add('total');
}

function openSheet() {
  buildSheetSummary();
  reserveSheet.showModal();
}

function closeSheet() {
  reserveSheet.close();
}

function claimOffer() {
  claimed = true;
  localStorage.setItem(STORAGE.CLAIMED, 'true');
  localStorage.setItem(STORAGE.PROMO, PROMO_CODE);
  localStorage.setItem(STORAGE.BUNDLE, activeBundle);
  stopTimer();
  localStorage.removeItem(STORAGE.TIMER_MS);

  claimBtn.textContent = 'Offer Claimed';
  claimBtn.disabled = true;
  claimBtn.style.opacity = '0.65';
  claimBtn.style.cursor = 'default';

  copyBtn.disabled = true;
  copyBtn.style.opacity = '0.6';
  copyBtn.style.cursor = 'default';

  bundleTabs.forEach((t) => (t.disabled = true));
  bundleCards.forEach((c) => (c.style.opacity = '0.55'));

  openSheet();
}

/* ---------- Init ---------- */
function init() {
  // Restore persisted state
  const savedClaimed = localStorage.getItem(STORAGE.CLAIMED) === 'true';
  const savedBundle = localStorage.getItem(STORAGE.BUNDLE);
  const savedTimer = localStorage.getItem(STORAGE.TIMER_MS);

  if (savedBundle && savedBundle in BUNDLES) {
    activeBundle = savedBundle;
  }

  if (savedClaimed) {
    claimOffer();
    // keep UI consistent without re-opening sheet if already claimed on reload
    reserveSheet.close();
    // rebuild sheet contents in case it's reopened via DOM (not shown again)
    buildSheetSummary();
    return;
  }

  applyBundle(activeBundle);

  timerMs = savedTimer ? Math.max(0, parseInt(savedTimer, 10)) : TOTAL_MS;
  renderCountdown();
  startTimer();

  setMascotLevitating(true);

  // Mascot hover reactivity
  mascotWrap.addEventListener('mouseenter', reactiveShimmer);
  mascotWrap.addEventListener('touchstart', () => {
    reactiveShimmer();
    sparkleMascot();
  }, { passive: true });

  // Bundle tab events
  bundleTabs.forEach((t) => {
    t.addEventListener('click', () => applyBundle(t.dataset.bundle));
  });

  // Copy
  copyBtn.addEventListener('click', copyPromo);

  // Claim
  claimBtn.addEventListener('click', claimOffer);

  // Sheet close
  sheetClose.addEventListener('click', closeSheet);
  sheetDone.addEventListener('click', closeSheet);
  reserveSheet.addEventListener('click', (e) => {
    if (e.target === reserveSheet) closeSheet();
  });

  // Keyboard escape closes sheet
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && reserveSheet.open) closeSheet();
  });
}

document.addEventListener('DOMContentLoaded', init);
