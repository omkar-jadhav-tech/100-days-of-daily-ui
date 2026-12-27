(function () {
  "use strict";

  var STORAGE_KEY = "dailyui-day16-plan-v1";

  var PLANS = {
    monthly: {
      id: "monthly",
      name: "Monthly",
      priceLine: "\u20B9199/month, billed monthly. Cancel anytime.",
      short: "\u20B9199/month",
      summary: "Monthly plan \u00B7 \u20B9199/month after your free trial. Cancel anytime."
    },
    yearly: {
      id: "yearly",
      name: "Yearly",
      priceLine: "\u20B91,799/year \u00B7 Save 25%, billed yearly. Cancel anytime.",
      short: "\u20B91,799/year",
      summary: "Yearly plan \u00B7 \u20B91,799/year after your free trial. Cancel anytime."
    }
  };

  var overlay = document.getElementById("overlay");
  var backdrop = document.getElementById("backdrop");
  var modal = document.getElementById("modal");
  var closeBtn = document.getElementById("closeBtn");
  var formView = document.getElementById("formView");
  var successView = document.getElementById("successView");
  var segmented = document.querySelector(".segmented");
  var thumbBtnMonthly = document.getElementById("planMonthly");
  var thumbBtnYearly = document.getElementById("planYearly");
  var priceLine = document.getElementById("priceLine");
  var form = document.getElementById("signupForm");
  var fieldWrap = document.getElementById("fieldWrap");
  var emailInput = document.getElementById("emailInput");
  var emailError = document.getElementById("emailError");
  var successPlan = document.getElementById("successPlan");
  var successEmail = document.getElementById("successEmail");
  var successTitle = document.getElementById("successTitle");
  var startReadingBtn = document.getElementById("startReadingBtn");
  var toast = document.getElementById("toast");
  var toastText = document.getElementById("toastText");
  var triggers = Array.prototype.slice.call(document.querySelectorAll(".js-open"));

  var currentPlan = "monthly";
  var lastTrigger = null;
  var toastTimer = null;
  var subscribed = false;

  /* Restore a previously chosen plan (toggle position only).
     Decision: reopening always returns to the form view, even after a
     successful signup — the stored plan simply pre-selects the toggle. */
  try {
    var stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      var parsed = JSON.parse(stored);
      if (parsed && PLANS[parsed.plan]) currentPlan = parsed.plan;
    }
  } catch (e) { /* storage unavailable — default to monthly */ }

  var EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
  function isValidEmail(value) {
    var v = value.trim();
    if (!v || v.length > 254 || !EMAIL_RE.test(v)) return false;
    var parts = v.split("@");
    if (parts.length !== 2) return false;
    var local = parts[0], domain = parts[1];
    if (local.length > 64 || local.charAt(0) === "." || local.charAt(local.length - 1) === ".") return false;
    var tld = domain.slice(domain.lastIndexOf(".") + 1);
    return tld.length >= 2 && /^[A-Za-z]{2,}$/.test(tld);
  }

  function setPlan(planId, animate) {
    if (!PLANS[planId]) return;
    currentPlan = planId;
    var isYearly = planId === "yearly";

    thumbBtnMonthly.classList.toggle("is-selected", !isYearly);
    thumbBtnYearly.classList.toggle("is-selected", isYearly);
    thumbBtnMonthly.setAttribute("aria-checked", String(!isYearly));
    thumbBtnYearly.setAttribute("aria-checked", String(isYearly));
    thumbBtnMonthly.tabIndex = !isYearly ? 0 : -1;
    thumbBtnYearly.tabIndex = isYearly ? 0 : -1;
    segmented.setAttribute("data-active", planId);

    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      priceLine.classList.add("is-swapping");
      window.setTimeout(function () {
        priceLine.textContent = PLANS[planId].priceLine;
        priceLine.classList.remove("is-swapping");
      }, 160);
    } else {
      priceLine.textContent = PLANS[planId].priceLine;
    }
  }

  thumbBtnMonthly.addEventListener("click", function () { setPlan("monthly", true); });
  thumbBtnYearly.addEventListener("click", function () { setPlan("yearly", true); });
  segmented.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setPlan(currentPlan === "monthly" ? "yearly" : "monthly", true);
      (currentPlan === "yearly" ? thumbBtnYearly : thumbBtnMonthly).focus();
    }
  });

  function clearError() {
    emailInput.setAttribute("aria-invalid", "false");
    emailError.hidden = true;
    emailError.textContent = "";
  }

  function showError(message) {
    emailInput.setAttribute("aria-invalid", "true");
    emailError.textContent = message;
    emailError.hidden = false;
    fieldWrap.classList.remove("shake");
    void fieldWrap.offsetWidth; // restart animation
    fieldWrap.classList.add("shake");
  }

  emailInput.addEventListener("input", function () {
    if (emailInput.getAttribute("aria-invalid") === "true") clearError();
  });

  function resetToFormView() {
    successView.hidden = true;
    successView.classList.remove("animate");
    formView.hidden = false;
    clearError();
    form.reset();
    // Re-select the plan (persisted choice if any, else monthly).
    try {
      var s = window.localStorage.getItem(STORAGE_KEY);
      var p = s ? JSON.parse(s).plan : null;
      setPlan(PLANS[p] ? p : "monthly", false);
    } catch (e) {
      setPlan("monthly", false);
    }
  }

  function focusables() {
    var els = modal.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
    );
    return Array.prototype.filter.call(els, function (el) {
      return el.offsetParent !== null || el === document.activeElement;
    });
  }

  function openOverlay(trigger) {
    lastTrigger = trigger || null;
    resetToFormView(); // reopening always shows the form (documented decision above)
    overlay.hidden = false;
    overlay.classList.remove("closing");
    document.body.classList.add("no-scroll");
    // Focus the email field once the entrance starts.
    window.setTimeout(function () { emailInput.focus({ preventScroll: true }); }, 60);
  }

  function closeOverlay() {
    if (overlay.hidden) return;
    overlay.classList.add("closing");
    document.body.classList.remove("no-scroll");
    window.setTimeout(function () {
      overlay.hidden = true;
      overlay.classList.remove("closing");
      var target = lastTrigger && document.contains(lastTrigger) ? lastTrigger : triggers[1];
      if (target) target.focus({ preventScroll: true });
    }, 280);
  }

  triggers.forEach(function (btn) {
    btn.addEventListener("click", function (e) { e.preventDefault(); openOverlay(btn); });
  });

  closeBtn.addEventListener("click", closeOverlay);
  backdrop.addEventListener("click", closeOverlay);

  document.addEventListener("keydown", function (e) {
    if (overlay.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeOverlay();
      return;
    }
    if (e.key === "Tab") {
      // Focus trap-lite: keep Tab cycling inside the modal.
      var items = focusables();
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });

  function showToast(message) {
    toastText.textContent = message;
    toast.hidden = false;
    // Force reflow so the transition runs from the hidden state.
    void toast.offsetWidth;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
      window.setTimeout(function () { toast.hidden = true; }, 350);
    }, 4200);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var value = emailInput.value;
    if (!value.trim()) {
      showError("Please enter your email address to start your free trial.");
      emailInput.focus();
      return;
    }
    if (!isValidEmail(value)) {
      showError("That email doesn't look quite right — check for typos and try again.");
      emailInput.focus();
      return;
    }
    clearError();
    subscribed = true;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        plan: currentPlan,
        email: value.trim(),
        ts: Date.now()
      }));
    } catch (err) { /* storage unavailable — signup still succeeds in-session */ }

    successPlan.textContent = PLANS[currentPlan].summary;
    successEmail.textContent = value.trim();
    formView.hidden = true;
    successView.hidden = false;
    successView.classList.remove("animate");
    void successView.offsetWidth;
    successView.classList.add("animate");
    successTitle.focus({ preventScroll: true });
  });

  startReadingBtn.addEventListener("click", function () {
    closeOverlay();
    showToast("Welcome aboard — your " + PLANS[currentPlan].name.toLowerCase() +
      " membership is active. Happy reading.");
  });

  // Initial state + open on load.
  setPlan(currentPlan, false);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { openOverlay(null); });
  } else {
    openOverlay(null);
  }
})();
