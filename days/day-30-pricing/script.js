(() => {
  'use strict';

  const STORAGE_KEY = 'dailyui_day30_pricing_v1';
  const CURRENT_PLAN_KEY = 'dailyui_day30_current_plan';
  const MIN_SEATS = 3;
  const MAX_SEATS = 20;
  const PRO_MONTHLY_RATE = 30;
  const PRO_YEARLY_RATE = 24;

  // --- DOM References ---
  const billingToggle = document.getElementById('billing-toggle');
  const labelMonthly = document.getElementById('label-monthly');
  const labelYearly = document.getElementById('label-yearly');

  const proPriceEl = document.getElementById('pro-price');
  const proSavingsPill = document.getElementById('pro-savings-pill');
  const proSubtextEl = document.getElementById('pro-subtext');
  const proCtaText = document.getElementById('pro-cta-text');

  const teamPriceEl = document.getElementById('team-price');
  const teamSavingsPill = document.getElementById('team-savings-pill');
  const teamSubtextEl = document.getElementById('team-subtext');
  const teamCtaText = document.getElementById('team-cta-text');

  const seatInput = document.getElementById('team-seat-count');
  const seatDecBtn = document.getElementById('team-seat-dec');
  const seatIncBtn = document.getElementById('team-seat-inc');
  const seatTotalNote = document.getElementById('team-seat-total-note');
  const seatPresetBtns = Array.from(document.querySelectorAll('.seat-preset[data-seats]'));
  const matrixProSeats = document.getElementById('matrix-pro-seats');

  const matrixTrigger = document.getElementById('matrix-trigger');
  const triggerText = document.getElementById('trigger-text');
  const matrixCollapse = document.getElementById('matrix-collapse');

  const tierButtons = Array.from(document.querySelectorAll('.tier-btn[data-plan]'));
  const planModal = document.getElementById('plan-modal');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalCancelBtn = document.getElementById('modal-cancel');
  const modalConfirmBtn = document.getElementById('modal-confirm');
  const modalConfirmText = document.getElementById('modal-confirm-text');
  const modalBadge = document.getElementById('modal-badge');
  const modalTitle = document.getElementById('modal-title');
  const modalSubtitle = document.getElementById('modal-subtitle');
  const modalSummary = document.getElementById('modal-summary');

  const toastPill = document.getElementById('toast-pill');
  const toastMessage = document.getElementById('toast-message');

  // --- State ---
  let isYearly = false;
  let seatCount = 5;
  let isMatrixOpen = false;
  let activeModalPlan = null;
  let lastTriggerEl = null;
  let toastTimer = null;

  // --- Helpers ---
  function formatINR(amount) {
    const rounded = Math.round(amount * 100) / 100;
    return Number.isInteger(rounded) ? `₹${rounded}` : `₹${rounded.toFixed(2)}`;
  }

  function clampSeats(value) {
    const parsed = parseInt(value, 10);
    if (Number.isNaN(parsed)) return seatCount;
    return Math.min(MAX_SEATS, Math.max(MIN_SEATS, parsed));
  }

  function showToast(message) {
    if (!toastPill || !toastMessage) return;
    toastMessage.textContent = message;
    toastPill.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastPill.hidden = true;
    }, 2400);
  }

  function triggerPricePop() {
    if (!proPriceEl) return;
    proPriceEl.classList.remove('is-popping');
    void proPriceEl.offsetWidth;
    proPriceEl.classList.add('is-popping');
  }

  function saveState() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ isYearly, seatCount, isMatrixOpen })
      );
    } catch {
      // Ignore storage restrictions
    }
  }

  function restoreState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;
      if (typeof saved.isYearly === 'boolean') isYearly = saved.isYearly;
      if (typeof saved.seatCount === 'number') seatCount = clampSeats(saved.seatCount);
      if (typeof saved.isMatrixOpen === 'boolean') isMatrixOpen = saved.isMatrixOpen;
    } catch {
      // Ignore malformed storage
    }
  }

  // --- Render Pricing & Steppers ---
  function renderPricing(animatePrice = false) {
    const rate = isYearly ? PRO_YEARLY_RATE : PRO_MONTHLY_RATE;
    const monthlyTotal = rate * seatCount;
    const annualTotal = monthlyTotal * 12;
    const annualSavings = (PRO_MONTHLY_RATE - PRO_YEARLY_RATE) * seatCount * 12;
    const seatLabel = seatCount === 1 ? '1 seat' : `${seatCount} seats`;

    // Toggle UI
    billingToggle.setAttribute('aria-checked', String(isYearly));
    labelMonthly.classList.toggle('is-active', !isYearly);
    labelMonthly.setAttribute('aria-pressed', String(!isYearly));
    labelYearly.classList.toggle('is-active', isYearly);
    labelYearly.setAttribute('aria-pressed', String(isYearly));

    // Pro price & animation
    proPriceEl.textContent = String(rate);
    if (animatePrice) triggerPricePop();

    proSavingsPill.hidden = !isYearly;

    if (isYearly) {
      proSubtextEl.innerHTML = `Billed annually (₹${annualTotal}/yr) · saves <strong>₹${annualSavings}/yr</strong>`;
      seatTotalNote.textContent = `₹${monthlyTotal}/mo · ${seatLabel}`;
    } else {
      proSubtextEl.innerHTML = `Billed monthly · <strong>₹${monthlyTotal}/mo</strong> for ${seatLabel}`;
      seatTotalNote.textContent = `₹${monthlyTotal} / month`;
    }

    proCtaText.textContent = `Upgrade to Pro · ₹${monthlyTotal}/mo`;

    // Team tier price (same rate as Pro)
    if (teamPriceEl) {
      teamPriceEl.textContent = String(rate);
      if (animatePrice) {
        teamPriceEl.classList.remove('is-popping');
        void teamPriceEl.offsetWidth;
        teamPriceEl.classList.add('is-popping');
      }
    }
    if (teamSavingsPill) teamSavingsPill.hidden = !isYearly;
    if (teamSubtextEl) {
      if (isYearly) {
        teamSubtextEl.innerHTML = `Billed annually (₹${annualTotal}/yr) · saves <strong>₹${annualSavings}/yr</strong>`;
      } else {
        teamSubtextEl.innerHTML = `Billed monthly · <strong>₹${monthlyTotal}/mo</strong> for ${seatLabel}`;
      }
    }
    if (teamCtaText) teamCtaText.textContent = `Upgrade to Team · ₹${monthlyTotal}/mo`;

    // Stepper Controls
    seatInput.value = String(seatCount);
    seatDecBtn.disabled = seatCount <= MIN_SEATS;
    seatIncBtn.disabled = seatCount >= MAX_SEATS;

    seatPresetBtns.forEach((btn) => {
      const preset = Number(btn.dataset.seats);
      btn.classList.toggle('is-active', preset === seatCount);
    });

    if (matrixProSeats) {
      matrixProSeats.textContent = `${seatLabel} selected (3–20)`;
    }
  }

  function setBillingCycle(yearly) {
    if (isYearly === yearly) return;
    isYearly = yearly;
    renderPricing(true);
    saveState();
    showToast(isYearly ? 'Annual billing · 20% savings applied' : 'Monthly billing selected');
  }

  function setSeats(nextSeats) {
    const clamped = clampSeats(nextSeats);
    if (clamped === seatCount && Number(seatInput.value) === clamped) return;
    seatCount = clamped;
    renderPricing(false);
    saveState();
  }

  // --- Comparison Matrix Toggle ---
  function renderMatrixState() {
    matrixTrigger.setAttribute('aria-expanded', String(isMatrixOpen));
    matrixCollapse.classList.toggle('is-open', isMatrixOpen);
    matrixCollapse.setAttribute('aria-hidden', String(!isMatrixOpen));
    triggerText.textContent = isMatrixOpen ? 'Hide full comparison' : 'Show full comparison';
  }

  function toggleMatrix() {
    isMatrixOpen = !isMatrixOpen;
    renderMatrixState();
    saveState();
  }

  // --- Plan Modal ---
  function buildSummaryLine(label, value, isTotal = false) {
    const row = document.createElement('div');
    row.className = isTotal ? 'summary-line is-total' : 'summary-line';

    const dt = document.createElement('dt');
    dt.textContent = label;

    const dd = document.createElement('dd');
    dd.className = 'tabular-num';
    dd.textContent = value;

    row.append(dt, dd);
    return row;
  }

  function openPlanModal(planId, triggerEl) {
    activeModalPlan = planId;
    lastTriggerEl = triggerEl || null;
    modalSummary.replaceChildren();

    const rate = isYearly ? PRO_YEARLY_RATE : PRO_MONTHLY_RATE;
    const monthlyTotal = rate * seatCount;
    const annualTotal = monthlyTotal * 12;
    const annualSavings = (PRO_MONTHLY_RATE - PRO_YEARLY_RATE) * seatCount * 12;
    const seatLabel = seatCount === 1 ? '1 seat' : `${seatCount} seats`;

    if (planId === 'starter') {
      modalBadge.textContent = 'Starter Plan';
      modalTitle.textContent = 'Start free with iCloud+';
      modalSubtitle.textContent = 'Create up to 3 personal workspaces with 25 GB encrypted storage.';
      modalSummary.append(
        buildSummaryLine('Plan Tier', 'Starter'),
        buildSummaryLine('Included Seats', '1 personal seat'),
        buildSummaryLine('Cloud Storage', '25 GB encrypted'),
        buildSummaryLine('Subtotal', '₹0 / month'),
        buildSummaryLine('GST (18%)', '₹0 / month'),
        buildSummaryLine('Total including GST', '₹0 / month', true)
      );
      modalConfirmText.textContent = 'Create Free Workspace';
    } else if (planId === 'pro') {
      modalBadge.textContent = 'Pro Plan · 14-Day Trial';
      modalTitle.textContent = 'Upgrade your team to Pro';
      modalSubtitle.textContent = 'Includes unlimited workspaces, 2 TB pooled storage, and priority support.';
      const subtotal = isYearly ? annualTotal : monthlyTotal;
      const gst = subtotal * 0.18;
      const total = subtotal + gst;
      const period = isYearly ? 'year' : 'month';

      modalSummary.append(
        buildSummaryLine('Plan Tier', 'Pro'),
        buildSummaryLine('Billing Cycle', isYearly ? 'Annual (Save 20%)' : 'Monthly'),
        buildSummaryLine('Team Seats', `${seatLabel} × ${formatINR(rate)}/mo`)
      );
      if (isYearly) {
        modalSummary.append(buildSummaryLine('Annual Savings', `${formatINR(annualSavings)} saved/yr`));
      }
      modalSummary.append(
        buildSummaryLine('Subtotal', `${formatINR(subtotal)} / ${period}`),
        buildSummaryLine('GST (18%)', `${formatINR(gst)} / ${period}`),
        buildSummaryLine('Total including GST', `${formatINR(total)} / ${period}`, true)
      );
      modalConfirmText.textContent = 'Start 14-Day Free Trial';
    } else if (planId === 'team') {
      modalBadge.textContent = 'Team Plan';
      modalTitle.textContent = 'Get started with Team';
      modalSubtitle.textContent = 'For growing teams needing shared storage and collaboration.';
      modalSummary.append(
        buildSummaryLine('Plan Tier', 'Team'),
        buildSummaryLine('Seat Volume', '3–20 seats'),
        buildSummaryLine('Storage', 'Shared pooled storage'),
        buildSummaryLine('Collaboration', 'Team libraries & workspaces'),
        buildSummaryLine('Estimated Quote', 'Custom tailored proposal', true)
      );
      modalConfirmText.textContent = 'Get Started';
    }

    planModal.hidden = false;
    modalConfirmBtn.focus();
  }

  function closePlanModal() {
    if (planModal.hidden) return;
    planModal.hidden = true;
    activeModalPlan = null;
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  // --- Event Listeners ---
  billingToggle.addEventListener('click', () => {
    setBillingCycle(!isYearly);
  });

  labelMonthly.addEventListener('click', () => setBillingCycle(false));
  labelYearly.addEventListener('click', () => setBillingCycle(true));

  seatDecBtn.addEventListener('click', () => setSeats(seatCount - 1));
  seatIncBtn.addEventListener('click', () => setSeats(seatCount + 1));

  seatInput.addEventListener('input', () => {
    if (seatInput.value === '') return;
    setSeats(seatInput.value);
  });

  seatInput.addEventListener('blur', () => {
    seatInput.value = String(seatCount);
  });

  seatPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setSeats(btn.dataset.seats);
    });
  });

  matrixTrigger.addEventListener('click', toggleMatrix);

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      openPlanModal(btn.dataset.plan, btn);
    });
  });

  modalCloseBtn.addEventListener('click', closePlanModal);
  modalCancelBtn.addEventListener('click', closePlanModal);

  planModal.addEventListener('click', (e) => {
    if (e.target === planModal) closePlanModal();
  });

  modalConfirmBtn.addEventListener('click', () => {
    const chosen = activeModalPlan;
    if (chosen) {
      try {
        window.localStorage.setItem(CURRENT_PLAN_KEY, chosen);
        markCurrentPlan(chosen);
      } catch {
        // Ignore storage restrictions
      }
    }
    closePlanModal();
    if (chosen === 'starter') {
      showToast('Starter workspace ready · Free forever');
    } else if (chosen === 'pro') {
      const seatLabel = seatCount === 1 ? '1 seat' : `${seatCount} seats`;
      showToast(`Pro 14-day trial activated · ${seatLabel}`);
    } else if (chosen === 'team') {
      showToast('Team plan initiated · Custom onboarding');
    }
  });

  function applySavedPlan() {
    try {
      const saved = window.localStorage.getItem(CURRENT_PLAN_KEY);
      if (!saved) return;
      markCurrentPlan(saved);
    } catch {
      // Ignore malformed storage
    }
  }

  function markCurrentPlan(planId) {
    document.querySelectorAll('.pricing-card.is-current-plan').forEach((card) => {
      card.classList.remove('is-current-plan');
      const existing = card.querySelector('.current-plan-badge');
      if (existing) existing.remove();
    });
    const card = document.getElementById(`tier-${planId}`);
    if (!card) return;
    card.classList.add('is-current-plan');
    const meta = card.querySelector('.tier-meta');
    if (!meta) return;
    const badge = document.createElement('span');
    badge.className = 'current-plan-badge';
    badge.textContent = 'Current plan';
    meta.appendChild(badge);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !planModal.hidden) {
      closePlanModal();
    }
  });

  // --- Initialize ---
  restoreState();
  applySavedPlan();
  renderPricing(false);
  renderMatrixState();
})();
