(function () {
  'use strict';

  /* ---------- Countdown ---------- */
  var DAY_MS = 24 * 60 * 60 * 1000;
  var target = Date.now() + 45 * DAY_MS;

  var elDays = document.getElementById('cd-days');
  var elHours = document.getElementById('cd-hours');
  var elMinutes = document.getElementById('cd-minutes');
  var elSeconds = document.getElementById('cd-seconds');

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function tickCountdown() {
    var remaining = target - Date.now();
    if (remaining < 0) remaining = 0;
    var totalSeconds = Math.floor(remaining / 1000);
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;
    elDays.textContent = pad(days);
    elHours.textContent = pad(hours);
    elMinutes.textContent = pad(minutes);
    elSeconds.textContent = pad(seconds);
  }

  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ---------- Feature explorer ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panels = tabs.map(function (tab) {
    return document.getElementById(tab.getAttribute('data-panel'));
  });

  function selectFeature(index, focusTab) {
    tabs.forEach(function (tab, i) {
      var active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach(function (panel, i) {
      if (!panel) return;
      var active = i === index;
      panel.hidden = !active;
      if (active) {
        panel.classList.remove('is-entering');
        void panel.offsetWidth;
        panel.classList.add('is-entering');
      }
    });
    if (focusTab) tabs[index].focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      selectFeature(i, false);
    });
    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      if (next !== null) {
        event.preventDefault();
        selectFeature(next, true);
      }
    });
  });

  /* ---------- Waitlist ---------- */
  var STORAGE_KEY = 'dailyui_day48_waitlist_v1';
  var DEFAULT_SPOT = 1429;

  var form = document.getElementById('waitlist-form');
  var formWrap = document.getElementById('form-wrap');
  var emailInput = document.getElementById('email');
  var errorEl = document.getElementById('form-error');
  var confirmation = document.getElementById('confirmation');
  var confirmSpot = document.getElementById('confirm-spot');
  var confirmEmail = document.getElementById('confirm-email');
  var copyBtn = document.getElementById('copy-invite');
  var anotherBtn = document.getElementById('use-another');
  var toast = document.getElementById('toast');
  var toastTimer = null;
  var currentSpot = DEFAULT_SPOT;

  function loadSaved() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (data && typeof data.email === 'string' && data.email.indexOf('@') !== -1) {
        return data;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function saveEntry(email, spot) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ email: email, spot: spot }));
    } catch (e) {
      /* storage unavailable — confirmation still shows for this visit */
    }
  }

  function clearSaved() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* ignore */
    }
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    emailInput.setAttribute('aria-invalid', 'true');
  }

  function clearError() {
    errorEl.textContent = '';
    errorEl.hidden = true;
    emailInput.removeAttribute('aria-invalid');
  }

  function showConfirmation(email, spot) {
    currentSpot = typeof spot === 'number' && spot > 0 ? spot : DEFAULT_SPOT;
    confirmSpot.textContent = "You're #" + currentSpot.toLocaleString('en-US') + ' in line';
    confirmEmail.textContent = email;
    formWrap.hidden = true;
    confirmation.hidden = false;
  }

  function showForm() {
    confirmation.hidden = true;
    formWrap.hidden = false;
    clearError();
    emailInput.value = '';
    emailInput.focus();
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var email = emailInput.value.trim();
    if (!email) {
      showError('Please enter your email address.');
      emailInput.focus();
      return;
    }
    if (!isValidEmail(email)) {
      showError('That email doesn\u2019t look quite right \u2014 check it and try again.');
      emailInput.focus();
      return;
    }
    clearError();
    saveEntry(email, DEFAULT_SPOT);
    showConfirmation(email, DEFAULT_SPOT);
  });

  emailInput.addEventListener('input', function () {
    if (!errorEl.hidden) clearError();
  });

  anotherBtn.addEventListener('click', function () {
    clearSaved();
    showForm();
  });

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  function inviteLink() {
    var base = window.location.href.split('#')[0];
    return base + '#invite-' + currentSpot;
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) {
      /* clipboard unavailable — toast still confirms the action */
    }
    document.body.removeChild(ta);
  }

  copyBtn.addEventListener('click', function () {
    var link = inviteLink();
    function done() {
      showToast('Invite link copied to clipboard');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(done, function () {
        fallbackCopy(link);
        done();
      });
    } else {
      fallbackCopy(link);
      done();
    }
  });

  var saved = loadSaved();
  if (saved) {
    showConfirmation(saved.email, saved.spot);
  }
})();
