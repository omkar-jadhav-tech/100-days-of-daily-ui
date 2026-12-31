(function () {
  "use strict";

  var STORAGE_KEY = "dailyui_day54_confirmation_v1";
  var BOOKING_REF = "SR-2027-4819";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var checkBadge = document.getElementById("checkBadge");
  var calendarBtn = document.getElementById("calendarBtn");
  var calendarLabel = document.getElementById("calendarLabel");
  var copyBtn = document.getElementById("copyBtn");
  var copyLabel = document.getElementById("copyLabel");
  var itineraryBtn = document.getElementById("itineraryBtn");
  var backdrop = document.getElementById("sheetBackdrop");
  var sheetClose = document.getElementById("sheetClose");
  var sheetDone = document.getElementById("sheetDone");
  var toast = document.getElementById("toast");
  var toastText = document.getElementById("toastText");

  /* ---------- Storage (defensive) ---------- */
  function readState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { calendarAdded: false };
      var parsed = JSON.parse(raw);
      return {
        calendarAdded: Boolean(parsed && parsed.calendarAdded)
      };
    } catch (err) {
      return { calendarAdded: false };
    }
  }

  function writeState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* storage unavailable (private mode / quota) — session state still works */
    }
  }

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 2600);
  }

  /* ---------- Checkmark animation (replay on tap) ---------- */
  function playCheck() {
    if (!checkBadge) return;
    if (reducedMotion.matches) {
      checkBadge.classList.remove("play");
      return;
    }
    checkBadge.classList.remove("play");
    void checkBadge.offsetWidth; /* restart CSS stroke-draw animations */
    checkBadge.classList.add("play");
  }

  if (checkBadge) {
    checkBadge.addEventListener("click", playCheck);
    /* draw on load */
    if (!reducedMotion.matches) {
      checkBadge.classList.add("play");
    }
  }

  /* ---------- Add to Calendar (persisted, no duplicates) ---------- */
  var state = readState();

  function applyCalendarAdded() {
    if (calendarBtn) {
      calendarBtn.classList.add("is-added");
      calendarBtn.setAttribute("aria-pressed", "true");
    }
    if (calendarLabel) {
      calendarLabel.textContent = "Added to Calendar ✓";
    }
  }

  if (state.calendarAdded) {
    applyCalendarAdded();
  }

  if (calendarBtn) {
    calendarBtn.addEventListener("click", function () {
      if (state.calendarAdded) {
        showToast("Already added to your calendar.");
        return;
      }
      state.calendarAdded = true;
      writeState({ calendarAdded: true, bookingRef: BOOKING_REF });
      applyCalendarAdded();
      showToast("Added to Calendar ✓");
    });
  }

  /* ---------- Copy Booking ID (Clipboard API + fallback) ---------- */
  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  var copyTimer = null;
  function showCopied() {
    if (copyBtn) copyBtn.classList.add("is-copied");
    if (copyLabel) copyLabel.textContent = "Copied!";
    showToast("Copied! " + BOOKING_REF);
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(function () {
      if (copyBtn) copyBtn.classList.remove("is-copied");
      if (copyLabel) copyLabel.textContent = "Copy Booking ID";
    }, 2100);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var done = function (ok) {
        if (ok) {
          showCopied();
        } else {
          showToast("Booking ID: " + BOOKING_REF);
        }
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(BOOKING_REF).then(
          function () { done(true); },
          function () { done(fallbackCopy(BOOKING_REF)); }
        );
      } else {
        done(fallbackCopy(BOOKING_REF));
      }
    });
  }

  /* ---------- Full Itinerary sheet ---------- */
  var lastFocus = null;

  function focusableInSheet() {
    if (!backdrop) return [];
    return Array.prototype.slice.call(
      backdrop.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) {
      return !el.disabled && el.offsetParent !== null;
    });
  }

  function openSheet() {
    if (!backdrop) return;
    lastFocus = document.activeElement;
    backdrop.hidden = false;
    document.body.classList.add("sheet-open");
    if (sheetClose) sheetClose.focus();
  }

  function closeSheet() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.classList.remove("sheet-open");
    var target = lastFocus && document.contains(lastFocus) ? lastFocus : itineraryBtn;
    if (target && typeof target.focus === "function") target.focus();
  }

  if (itineraryBtn) itineraryBtn.addEventListener("click", openSheet);
  if (sheetClose) sheetClose.addEventListener("click", closeSheet);
  if (sheetDone) sheetDone.addEventListener("click", closeSheet);

  if (backdrop) {
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) closeSheet();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!backdrop || backdrop.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeSheet();
      return;
    }
    if (event.key === "Tab") {
      var items = focusableInSheet();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
})();
