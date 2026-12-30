'use strict';

/* ---------- Data & exact math (computed, then asserted) ---------- */
var ITEMS = [
  { name: 'Brand & UI Design System', detail: 'Figma + Components', amount: 45000 },
  { name: 'Full-Stack Responsive Web Build', detail: 'Frontend + CMS', amount: 85000 },
  { name: 'QA Audit, Speed Optimization & Launch', detail: 'Launch readiness', amount: 30000 }
];

var SUBTOTAL = ITEMS.reduce(function (sum, item) { return sum + item.amount; }, 0);
var DEPOSIT = Math.round(SUBTOTAL * 0.25);
var BALANCE = SUBTOTAL - DEPOSIT;

console.assert(SUBTOTAL === 160000, 'Subtotal must be 160000, got ' + SUBTOTAL);
console.assert(DEPOSIT === 40000, 'Deposit must be 40000, got ' + DEPOSIT);
console.assert(BALANCE === 120000, 'Balance must be 120000, got ' + BALANCE);
console.assert(SUBTOTAL - DEPOSIT === BALANCE, '160000 - 40000 must equal balance');

var STORAGE_KEY = 'dailyui_day46_invoice_v1';
var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ---------- Helpers (local timezone safe: getFullYear/getMonth/getDate) ---------- */
function formatLocalDate(date) {
  return MONTHS[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear();
}

function localMidnight(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysBetween(from, to) {
  return Math.round((localMidnight(to).getTime() - localMidnight(from).getTime()) / 86400000);
}

function formatINR(value) {
  return '₹' + value.toLocaleString('en-IN');
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function storageGet() {
  try {
    var raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    var parsed = JSON.parse(raw);
    if (!parsed || parsed.paid !== true) return null;
    return parsed;
  } catch (err) {
    return null;
  }
}

function storageSet(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    /* storage unavailable (private mode, quota) — demo still works in-memory */
  }
}

function storageClear() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    /* ignore */
  }
}

function byId(id) { return document.getElementById(id); }

/* ---------- Elements ---------- */
var issueDateEl = byId('issueDate');
var dueDateEl = byId('dueDate');
var statusBadge = byId('statusBadge');
var servicesBody = byId('servicesBody');
var subtotalEl = byId('subtotalValue');
var depositEl = byId('depositValue');
var paidValueEl = byId('paidValue');
var paidRow = byId('paidRow');
var paidRowNote = byId('paidRowNote');
var paidStamp = byId('paidStamp');
var balanceEl = byId('balanceValue');
var balanceCaption = byId('balanceCaption');
var totalsSection = document.querySelector('.totals');
var noteCard = byId('noteCard');
var sparkles = byId('sparkles');
var payBtn = byId('payBtn');
var payBtnText = byId('payBtnText');
var copyBtn = byId('copyBtn');
var printBtn = byId('printBtn');
var resetBtn = byId('resetBtn');
var sheetOverlay = byId('sheetOverlay');
var paymentSheet = byId('paymentSheet');
var sheetClose = byId('sheetClose');
var sheetAmount = byId('sheetAmount');
var sheetPayText = byId('sheetPayText');
var sheetPayBtn = byId('sheetPayBtn');
var payForm = byId('payForm');
var payFormView = byId('payFormView');
var receiptView = byId('receiptView');
var receiptDoneBtn = byId('receiptDoneBtn');
var formError = byId('formError');
var toast = byId('toast');
var tabUpi = byId('tabUpi');
var tabCard = byId('tabCard');
var panelUpi = byId('panelUpi');
var panelCard = byId('panelCard');
var upiId = byId('upiId');
var cardNumber = byId('cardNumber');
var cardExpiry = byId('cardExpiry');
var cardCvc = byId('cardCvc');

var paymentState = null; /* null = due, object = paid */
var toastTimer = null;
var lastFocused = null;

/* ---------- Dates: issued today (local), due in 5 days (local) ---------- */
var today = new Date();
var dueDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5);
var dueInDays = daysBetween(today, dueDate);

issueDateEl.textContent = formatLocalDate(today);
dueDateEl.textContent = formatLocalDate(dueDate);

/* ---------- Render services & totals from ITEMS ---------- */
if (servicesBody) {
  servicesBody.textContent = '';
  ITEMS.forEach(function (item) {
    var row = document.createElement('tr');

    var nameCell = document.createElement('td');
    nameCell.textContent = item.name;
    var detail = document.createElement('span');
    detail.className = 'service-detail';
    detail.textContent = '(' + item.detail + ')';
    nameCell.appendChild(detail);

    var amountCell = document.createElement('td');
    amountCell.className = 'col-amount';
    amountCell.textContent = formatINR(item.amount);

    row.appendChild(nameCell);
    row.appendChild(amountCell);
    servicesBody.appendChild(row);
  });
}

subtotalEl.textContent = formatINR(SUBTOTAL);
depositEl.textContent = '−' + formatINR(DEPOSIT);
paidValueEl.textContent = formatINR(BALANCE);
sheetAmount.textContent = formatINR(BALANCE);
sheetPayText.textContent = 'Pay ' + formatINR(BALANCE) + ' securely';

/* ---------- Paid / due state ---------- */
function applyState(state) {
  paymentState = state;
  var isPaid = !!state;

  statusBadge.className = 'status-badge ' + (isPaid ? 'status-paid' : 'status-due');
  statusBadge.textContent = isPaid
    ? 'Paid'
    : 'Due in ' + dueInDays + (dueInDays === 1 ? ' day' : ' days');

  if (totalsSection) totalsSection.classList.toggle('is-paid', isPaid);
  balanceEl.textContent = isPaid ? formatINR(0) : formatINR(BALANCE);
  balanceCaption.textContent = isPaid
    ? 'Originally ' + formatINR(BALANCE) + ' after your ' + formatINR(DEPOSIT) + ' deposit — now settled in full.'
    : 'Balance covers the remaining 75% after your deposit.';

  paidRow.hidden = !isPaid;
  paidStamp.hidden = !isPaid;
  if (isPaid) {
    var methodLabel = state.method === 'card' ? 'by card' : 'via UPI';
    paidRowNote.textContent = state.paidAt
      ? methodLabel + ' · ' + formatLocalDate(new Date(state.paidAt))
      : methodLabel;
  }

  noteCard.classList.toggle('is-paid', isPaid);
  sparkles.hidden = !isPaid;

  payBtn.disabled = isPaid;
  payBtn.setAttribute('aria-disabled', isPaid ? 'true' : 'false');
  payBtnText.textContent = isPaid ? 'Paid in full' : 'Pay ' + formatINR(BALANCE) + ' Now';
  resetBtn.hidden = !isPaid;
}

/* ---------- Toast ---------- */
function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(function () { toast.hidden = true; }, 2600);
}

/* ---------- Payment sheet ---------- */
function showTab(which) {
  var isUpi = which === 'upi';
  tabUpi.classList.toggle('is-active', isUpi);
  tabCard.classList.toggle('is-active', !isUpi);
  tabUpi.setAttribute('aria-selected', isUpi ? 'true' : 'false');
  tabCard.setAttribute('aria-selected', isUpi ? 'false' : 'true');
  tabUpi.tabIndex = isUpi ? 0 : -1;
  tabCard.tabIndex = isUpi ? -1 : 0;
  panelUpi.hidden = !isUpi;
  panelCard.hidden = isUpi;
  hideFormError();
  (isUpi ? upiId : cardNumber).focus();
}

function hideFormError() {
  formError.hidden = true;
  formError.textContent = '';
}

function showFormError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

function openSheet() {
  if (paymentState) return;
  lastFocused = document.activeElement;
  payFormView.hidden = false;
  receiptView.hidden = true;
  receiptView.classList.remove('is-shown');
  sheetOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
  sheetClose.focus();
}

function closeSheet() {
  sheetOverlay.hidden = true;
  document.body.style.overflow = '';
  sheetPayBtn.disabled = false;
  sheetPayText.textContent = 'Pay ' + formatINR(BALANCE) + ' securely';
  if (lastFocused && lastFocused.focus) lastFocused.focus();
}

function completePayment(method) {
  var paidAt = Date.now();
  var ref = 'KR' + String(paidAt).slice(-8);
  var state = { paid: true, method: method, paidAt: paidAt, ref: ref, amount: BALANCE };
  storageSet(state);
  applyState(state);

  byId('receiptAmount').textContent = formatINR(BALANCE);
  byId('receiptMethod').textContent = method === 'card' ? 'Card' : 'UPI' + (upiId.value.trim() ? ' · ' + upiId.value.trim() : '');
  byId('receiptDate').textContent = formatLocalDate(new Date(paidAt));
  byId('receiptRef').textContent = ref;
  byId('receiptBalance').textContent = formatINR(0);

  payFormView.hidden = true;
  receiptView.hidden = false;
  /* restart the check-draw animation on repeat views */
  receiptView.classList.remove('is-shown');
  void receiptView.offsetWidth;
  receiptView.classList.add('is-shown');
  receiptDoneBtn.focus();
}

payBtn.addEventListener('click', openSheet);
sheetClose.addEventListener('click', closeSheet);
receiptDoneBtn.addEventListener('click', function () {
  closeSheet();
  showToast('Payment received — invoice INV-2026-046 is paid.');
});
sheetOverlay.addEventListener('click', function (event) {
  if (event.target === sheetOverlay) closeSheet();
});
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && !sheetOverlay.hidden) closeSheet();
});

tabUpi.addEventListener('click', function () { showTab('upi'); });
tabCard.addEventListener('click', function () { showTab('card'); });
[tabUpi, tabCard].forEach(function (tab, index) {
  tab.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      showTab(index === 0 ? 'card' : 'upi');
    }
  });
});

/* Light input formatting for the demo card fields */
cardNumber.addEventListener('input', function () {
  var digits = cardNumber.value.replace(/\D/g, '').slice(0, 16);
  var groups = [];
  for (var i = 0; i < digits.length; i += 4) groups.push(digits.slice(i, i + 4));
  cardNumber.value = groups.join(' ');
});
cardExpiry.addEventListener('input', function () {
  var digits = cardExpiry.value.replace(/\D/g, '').slice(0, 4);
  cardExpiry.value = digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits;
});
cardCvc.addEventListener('input', function () {
  cardCvc.value = cardCvc.value.replace(/\D/g, '').slice(0, 4);
});

payForm.addEventListener('submit', function (event) {
  event.preventDefault();
  var isUpi = !panelUpi.hidden;
  var method = isUpi ? 'upi' : 'card';

  if (isUpi) {
    var vpa = upiId.value.trim();
    if (!vpa || vpa.indexOf('@') < 1) {
      showFormError('Enter a valid UPI ID (for example, aarav@solislabs).');
      upiId.focus();
      return;
    }
  } else {
    var digits = cardNumber.value.replace(/\D/g, '');
    if (digits.length < 15) {
      showFormError('Enter a valid card number to continue.');
      cardNumber.focus();
      return;
    }
    if (cardExpiry.value.replace(/\D/g, '').length < 4) {
      showFormError('Enter the card expiry (MM/YY).');
      cardExpiry.focus();
      return;
    }
    if (cardCvc.value.replace(/\D/g, '').length < 3) {
      showFormError('Enter the 3-digit CVC.');
      cardCvc.focus();
      return;
    }
  }
  hideFormError();
  sheetPayBtn.disabled = true;
  sheetPayText.textContent = 'Processing…';
  window.setTimeout(function () { completePayment(method); }, prefersReducedMotion() ? 150 : 850);
});

/* ---------- Copy payment link ---------- */
function copyPaymentLink() {
  var url = window.location.href.split('#')[0] + '#pay/INV-2026-046';
  function done() { showToast('Payment link copied to clipboard.'); }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url, done); });
  } else {
    fallbackCopy(url, done);
  }
}

function fallbackCopy(text, done) {
  var box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.style.position = 'absolute';
  box.style.left = '-9999px';
  document.body.appendChild(box);
  box.select();
  try {
    document.execCommand('copy');
    done();
  } catch (err) {
    showToast('Copy this link: ' + text);
  }
  document.body.removeChild(box);
}

copyBtn.addEventListener('click', copyPaymentLink);

/* ---------- Print / reset ---------- */
printBtn.addEventListener('click', function () { window.print(); });

resetBtn.addEventListener('click', function () {
  storageClear();
  applyState(null);
  if (!sheetOverlay.hidden) closeSheet();
  showToast('Demo reset — invoice is due again.');
  payBtn.focus();
});

/* ---------- Restore persisted paid state ---------- */
applyState(storageGet());
