(function () {
  'use strict';

  var LS_KEY = 'dailyui_day32_backing';
  var BASE_PLEDGED = 71398;
  var GOAL = 22461;
  var BASE_BACKERS = 1248;

  var REDUCED_MOTION = false;
  try {
    REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    REDUCED_MOTION = false;
  }

  var pledgeAmountEl = document.getElementById('pledgeAmount');
  var progressTrack = document.getElementById('progressTrack');
  var progressFill = document.getElementById('progressFill');
  var fundedLabel = document.getElementById('fundedLabel');
  var statPledged = document.getElementById('statPledged');
  var statFunded = document.getElementById('statFunded');
  var statBackers = document.getElementById('statBackers');
  var backBtn = document.getElementById('backBtn');
  var bookmarkBtn = document.getElementById('bookmarkBtn');
  var shareBtn = document.getElementById('shareBtn');
  var menuBtn = document.getElementById('menuBtn');
  var userBtn = document.getElementById('userBtn');
  var customAmount = document.getElementById('customAmount');
  var pledgePanel = document.getElementById('pledgePanel');
  var pledgeSummary = document.getElementById('pledgeSummary');
  var pledgeTierName = document.getElementById('pledgeTierName');
  var pledgeAmountDisplay = document.getElementById('pledgeAmountDisplay');
  var confirmBtn = document.getElementById('confirmBtn');
  var toast = document.getElementById('toast');
  var tierInputs = Array.prototype.slice.call(document.querySelectorAll('.tier-input'));
  var tierCards = Array.prototype.slice.call(document.querySelectorAll('[data-tier-card]'));

  var extraAmount = 0;
  var extraBackers = 0;
  var bookmarked = false;

  var toastTimer = null;
  var rafIds = [];

  /* ---------- helpers ---------- */

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function group(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function formatMoney(n) {
    return '€' + group(n);
  }

  function formatCount(n) {
    return group(n);
  }

  function fundedPercent(pledged) {
    return (pledged / GOAL) * 100;
  }

  function formatPercent(p) {
    var r = Math.round(p * 10) / 10;
    if (Number.isInteger(r)) return String(r) + '%';
    return r.toFixed(1) + '%';
  }

  function currentPledged() {
    return BASE_PLEDGED + extraAmount;
  }

  function currentBackers() {
    return BASE_BACKERS + extraBackers;
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 4000);
  }

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function cancelAnimations() {
    rafIds.forEach(function (id) {
      window.cancelAnimationFrame(id);
    });
    rafIds = [];
  }

  function animateNumber(el, from, to, formatter, duration) {
    if (!el) return;
    if (REDUCED_MOTION || duration <= 0 || from === to) {
      el.textContent = formatter(to);
      return;
    }
    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var t = clamp((ts - start) / duration, 0, 1);
      var value = from + (to - from) * easeOut(t);
      el.textContent = formatter(value);
      if (t < 1) {
        var id = window.requestAnimationFrame(frame);
        rafIds.push(id);
      } else {
        el.textContent = formatter(to);
      }
    }
    var rafId = window.requestAnimationFrame(frame);
    rafIds.push(rafId);
  }

  function renderTotals(animateFrom) {
    var pledged = currentPledged();
    var backers = currentBackers();
    var pct = fundedPercent(pledged);
    var capped = clamp(pct, 0, 100);

    if (progressFill) {
      // Force a reflow so the width transition runs from the previous value.
      void progressFill.offsetWidth;
      progressFill.style.width = capped + '%';
    }
    if (progressTrack) {
      progressTrack.setAttribute('aria-valuenow', String(Math.round(capped)));
      progressTrack.setAttribute('aria-valuetext', formatPercent(pct) + ' funded');
    }
    if (fundedLabel && !animateFrom) {
      fundedLabel.textContent = formatPercent(pct) + ' funded — goal exceeded';
    }

    if (animateFrom) {
      animateNumber(
        fundedLabel,
        fundedPercent(animateFrom.pledged),
        pct,
        function (v) { return formatPercent(v) + ' funded — goal exceeded'; },
        900
      );
      animateNumber(pledgeAmountEl, animateFrom.pledged, pledged, formatMoney, 900);
      animateNumber(statPledged, animateFrom.pledged, pledged, formatMoney, 900);
      animateNumber(
        statFunded,
        fundedPercent(animateFrom.pledged),
        pct,
        function (v) { return formatPercent(v); },
        900
      );
      animateNumber(statBackers, animateFrom.backers, backers, formatCount, 900);
    } else {
      if (pledgeAmountEl) pledgeAmountEl.textContent = formatMoney(pledged);
      if (statPledged) statPledged.textContent = formatMoney(pledged);
      if (statFunded) statFunded.textContent = formatPercent(pct);
      if (statBackers) statBackers.textContent = formatCount(backers);
    }
  }

  /* ---------- persistence ---------- */

  function loadPersisted() {
    try {
      var raw = window.localStorage.getItem(LS_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      if (typeof parsed.extraAmount === 'number' && isFinite(parsed.extraAmount) && parsed.extraAmount > 0) {
        extraAmount = Math.floor(parsed.extraAmount);
      }
      if (typeof parsed.extraBackers === 'number' && isFinite(parsed.extraBackers) && parsed.extraBackers > 0) {
        extraBackers = Math.floor(parsed.extraBackers);
      }
      bookmarked = parsed.bookmarked === true;
    } catch (e) {
      extraAmount = 0;
      extraBackers = 0;
      bookmarked = false;
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(
        LS_KEY,
        JSON.stringify({
          extraAmount: extraAmount,
          extraBackers: extraBackers,
          bookmarked: bookmarked
        })
      );
    } catch (e) {
      /* storage unavailable — campaign still works in-memory */
    }
  }

  /* ---------- bookmark ---------- */

  function renderBookmark() {
    if (!bookmarkBtn) return;
    bookmarkBtn.setAttribute('aria-pressed', bookmarked ? 'true' : 'false');
    bookmarkBtn.classList.toggle('is-saved', bookmarked);
  }

  if (bookmarkBtn) {
    bookmarkBtn.addEventListener('click', function () {
      bookmarked = !bookmarked;
      renderBookmark();
      persist();
      showToast(bookmarked ? 'Campaign saved to your bookmarks' : 'Bookmark removed');
    });
  }

  /* ---------- pledge panel / tiers ---------- */

  function selectedTier() {
    for (var i = 0; i < tierInputs.length; i++) {
      if (tierInputs[i].checked) {
        return {
          name: tierInputs[i].getAttribute('data-name') || 'Reward',
          amount: parseInt(tierInputs[i].value, 10) || 0
        };
      }
    }
    return null;
  }

  function parseCustomAmount() {
    if (!customAmount) return 0;
    var v = parseFloat(customAmount.value);
    if (!isFinite(v) || v < 1) return 0;
    return Math.floor(v);
  }

  function refreshTierCards() {
    var tier = selectedTier();
    tierCards.forEach(function (card) {
      var input = card.querySelector('.tier-input');
      var label = card.querySelector('[data-select-label]');
      var isSel = !!(input && input.checked && !parseCustomAmount());
      card.classList.toggle('is-selected', isSel);
      if (label) label.textContent = isSel ? 'Selected' : 'Select';
    });
    return tier;
  }

  function currentSelection() {
    var custom = parseCustomAmount();
    if (custom > 0) {
      return { name: 'Custom pledge', amount: custom, custom: true };
    }
    var tier = selectedTier();
    if (tier && tier.amount > 0) {
      return { name: tier.name, amount: tier.amount, custom: false };
    }
    return null;
  }

  function refreshPledgePanel() {
    var sel = currentSelection();
    if (!pledgeSummary || !pledgeTierName || !pledgeAmountDisplay || !confirmBtn) return;
    if (sel) {
      pledgeSummary.textContent = sel.custom
        ? 'You are pledging a custom €' + group(sel.amount) + ' to back B.PLAY.'
        : 'You selected the ' + sel.name + ' reward at ' + formatMoney(sel.amount) + '.';
      pledgeTierName.textContent = sel.name;
      pledgeAmountDisplay.textContent = formatMoney(sel.amount);
      confirmBtn.disabled = false;
    } else {
      pledgeSummary.textContent = 'Select a reward tier or enter a custom amount to continue.';
      pledgeTierName.textContent = 'No tier selected';
      pledgeAmountDisplay.textContent = '€0';
      confirmBtn.disabled = true;
    }
  }

  function revealPanel(focusPanel) {
    if (!pledgePanel) return;
    var wasHidden = pledgePanel.hidden;
    pledgePanel.hidden = false;
    // Restart the entrance animation when re-revealing.
    pledgePanel.classList.remove('is-open');
    void pledgePanel.offsetWidth;
    pledgePanel.classList.add('is-open');
    refreshPledgePanel();
    if (focusPanel) {
      pledgePanel.scrollIntoView({
        behavior: REDUCED_MOTION ? 'auto' : 'smooth',
        block: 'center'
      });
      window.setTimeout(function () {
        try {
          pledgePanel.focus({ preventScroll: true });
        } catch (e) {
          pledgePanel.focus();
        }
      }, REDUCED_MOTION ? 0 : 350);
    }
    return wasHidden;
  }

  tierInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      if (customAmount) customAmount.value = '';
      refreshTierCards();
      revealPanel(false);
      refreshPledgePanel();
    });
  });

  if (customAmount) {
    customAmount.addEventListener('input', function () {
      var custom = parseCustomAmount();
      if (custom > 0) {
        tierInputs.forEach(function (input) {
          input.checked = false;
        });
        revealPanel(false);
      } else if (pledgePanel && !pledgePanel.hidden) {
        refreshPledgePanel();
      }
      refreshTierCards();
      refreshPledgePanel();
    });
    customAmount.addEventListener('focus', function () {
      revealPanel(false);
    });
  }

  if (backBtn) {
    backBtn.addEventListener('click', function () {
      revealPanel(true);
    });
  }

  if (confirmBtn) {
    confirmBtn.addEventListener('click', function () {
      var sel = currentSelection();
      if (!sel || sel.amount < 1) {
        showToast('Choose a reward tier or enter an amount of at least €1');
        if (customAmount) customAmount.focus();
        return;
      }

      var before = { pledged: currentPledged(), backers: currentBackers() };
      extraAmount += sel.amount;
      extraBackers += 1;
      persist();
      cancelAnimations();
      renderTotals(before);
      showToast("Thank you — you're backing B.PLAY at " + formatMoney(sel.amount));

      // Reset selection controls, keep the panel open with the new totals visible.
      if (customAmount) customAmount.value = '';
      tierInputs.forEach(function (input) {
        input.checked = false;
      });
      refreshTierCards();
      refreshPledgePanel();
      if (pledgeSummary) {
        pledgeSummary.textContent =
          'Latest pledge confirmed: ' + sel.name + ' at ' + formatMoney(sel.amount) + '. Thank you for backing B.PLAY.';
      }
      if (pledgeTierName) pledgeTierName.textContent = sel.name;
      if (pledgeAmountDisplay) pledgeAmountDisplay.textContent = formatMoney(sel.amount);
      confirmBtn.disabled = true;
    });
  }

  /* ---------- share ---------- */

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var url = window.location.href;
      function done(ok) {
        showToast(ok ? 'Campaign link copied' : 'Copy this link: ' + url);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          function () { done(true); },
          function () { done(fallbackCopy(url)); }
        );
      } else {
        done(fallbackCopy(url));
      }
    });
  }

  /* ---------- header buttons ---------- */

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      showToast('Menu — browse the campaign details below');
    });
  }
  if (userBtn) {
    userBtn.addEventListener('click', function () {
      showToast('Signed in as Kate B.');
    });
  }

  /* ---------- init ---------- */

  loadPersisted();
  renderBookmark();
  refreshTierCards();

  if (REDUCED_MOTION) {
    renderTotals(null);
  } else {
    // Count up from 0 on load, and animate the progress bar to its capped width.
    if (progressFill) progressFill.style.width = '0%';
    if (pledgeAmountEl) pledgeAmountEl.textContent = formatMoney(0);
    if (statPledged) statPledged.textContent = formatMoney(0);
    if (statFunded) statFunded.textContent = formatPercent(0);
    if (statBackers) statBackers.textContent = formatCount(0);
    if (fundedLabel) fundedLabel.textContent = '0% funded — goal exceeded';
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        renderTotals({ pledged: 0, backers: 0 });
      });
    });
  }
})();
