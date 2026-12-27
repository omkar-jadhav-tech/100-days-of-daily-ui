(function () {
  'use strict';

  var GST_RATE = 0.18;
  var STORAGE_KEY = 'dailyui-day17-rating-v1';
  var inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

  /* ---- Totals: items are MRP incl. GST; split into excl. GST + GST 18% ---- */
  function recomputeTotals() {
    var nodes = document.querySelectorAll('[data-price]');
    var total = 0;
    nodes.forEach(function (n) { total += Number(n.getAttribute('data-price')) || 0; });
    var excl = Math.round(total / (1 + GST_RATE));
    var gst = total - excl;
    var exclEl = document.getElementById('sum-excl');
    var gstEl = document.getElementById('sum-gst');
    var totalEl = document.getElementById('sum-total');
    if (exclEl) exclEl.textContent = '₹' + inr.format(excl);
    if (gstEl) gstEl.textContent = '₹' + inr.format(gst);
    if (totalEl) totalEl.textContent = '₹' + inr.format(total);
    // 26900 + 4900 + 5900 = 37700; 37700 / 1.18 = 31949.15 -> 31949 excl. GST; GST = 5751.
    console.assert(excl + gst === total, 'Receipt totals must reconcile: excl + GST = total');
    return total;
  }
  recomputeTotals();

  /* ---- Toast ---- */
  var toast = document.getElementById('toast');
  var toastText = document.getElementById('toast-text');
  var toastTimer = null;
  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.hidden = true; }, 2600);
  }

  /* ---- Copy tracking ID (clipboard API + textarea fallback) ---- */
  var copyBtn = document.getElementById('copy-btn');
  var copyBtnText = document.getElementById('copy-btn-text');
  var copyStatus = document.getElementById('copy-status');
  var trackingId = document.getElementById('tracking-id');
  var copyTimer = null;

  function setCopied() {
    if (copyBtnText) copyBtnText.textContent = 'Copied!';
    if (copyBtn) copyBtn.classList.add('copied');
    if (copyStatus) copyStatus.textContent = 'Tracking ID copied to clipboard.';
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(function () {
      if (copyBtnText) copyBtnText.textContent = 'Copy';
      if (copyBtn) copyBtn.classList.remove('copied');
      if (copyStatus) copyStatus.textContent = '';
    }, 2000);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  if (copyBtn && trackingId) {
    copyBtn.addEventListener('click', function () {
      var text = trackingId.textContent.trim();
      function done(ok) {
        if (ok) { setCopied(); } else if (copyStatus) { copyStatus.textContent = 'Copy failed — select the Tracking ID to copy it manually.'; }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  }

  /* ---- 5-star rating (hover/focus preview, click to set, persisted) ---- */
  var starsWrap = document.getElementById('stars');
  var ratingMsg = document.getElementById('rating-msg');
  var stars = starsWrap ? Array.prototype.slice.call(starsWrap.querySelectorAll('.star')) : [];
  var currentRating = 0;

  function paint(value) {
    stars.forEach(function (star, i) {
      var on = i < value;
      star.classList.toggle('filled', on);
      star.setAttribute('aria-checked', String(currentRating === i + 1));
    });
  }

  function setRating(value, announce) {
    currentRating = value;
    paint(value);
    try { window.localStorage.setItem(STORAGE_KEY, String(value)); } catch (e) { /* storage unavailable */ }
    if (announce && ratingMsg) {
      ratingMsg.textContent = 'Thanks for your feedback';
      ratingMsg.classList.remove('thanks');
      void ratingMsg.offsetWidth; /* restart pop animation */
      ratingMsg.classList.add('thanks');
    }
  }

  stars.forEach(function (star, i) {
    var value = i + 1;
    star.addEventListener('click', function () { setRating(value, true); });
    star.addEventListener('mouseenter', function () { paint(value); });
    star.addEventListener('focus', function () { paint(value); });
  });
  if (starsWrap) {
    starsWrap.addEventListener('mouseleave', function () { paint(currentRating); });
    starsWrap.addEventListener('focusout', function (e) {
      if (!starsWrap.contains(e.relatedTarget)) paint(currentRating);
    });
    starsWrap.addEventListener('keydown', function (e) {
      var idx = stars.indexOf(document.activeElement);
      if (idx === -1) return;
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = Math.min(stars.length - 1, idx + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = Math.max(0, idx - 1);
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = stars.length - 1;
      if (next !== null) { e.preventDefault(); stars[next].focus(); }
    });
  }

  try {
    var saved = parseInt(window.localStorage.getItem(STORAGE_KEY) || '0', 10);
    if (saved >= 1 && saved <= 5) {
      currentRating = saved;
      paint(saved);
      if (ratingMsg) {
        ratingMsg.textContent = 'Thanks for your feedback';
        ratingMsg.classList.add('thanks');
      }
    }
  } catch (e) { /* storage unavailable */ }

  /* ---- Print / Email ---- */
  var printBtn = document.getElementById('print-btn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  var emailBtn = document.getElementById('email-btn');
  if (emailBtn) emailBtn.addEventListener('click', function () {
    showToast('Receipt sent to your email');
  });
})();
