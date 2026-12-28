(() => {
  'use strict';

  const STORAGE_KEY = 'dailyui_day28_contact_hub_v1';

  // --- Tab & Panel Metadata ---
  const TAB_META = {
    support: {
      index: 0,
      title: 'Technical Support Request',
      subtitle: 'Share your hardware or software details and a specialist will diagnose with you right away.',
      submitText: 'Send Support Request',
      confirmEyebrow: 'Support Ticket Logged',
      confirmTitle: 'We’re on it.',
      confirmSubtitle: 'A senior Apple support engineer has received your diagnostic details and will reply shortly.'
    },
    sales: {
      index: 1,
      title: 'Enterprise Sales Inquiry',
      subtitle: 'Connect with a dedicated studio advisor on fleet sizing, licensing, and custom hardware rollouts.',
      submitText: 'Request Sales Proposal',
      confirmEyebrow: 'Sales Advisory Assigned',
      confirmTitle: 'Advisor assigned.',
      confirmSubtitle: 'An Apple Enterprise & Studio advisor is reviewing your rollout scope and will follow up shortly.'
    },
    booking: {
      index: 2,
      title: 'Book a Studio Session',
      subtitle: 'Reserve a private 30-minute consultation at Cupertino, SoHo New York, or over live video.',
      submitText: 'Confirm Studio Booking',
      confirmEyebrow: 'Studio Session Confirmed',
      confirmTitle: 'You’re booked.',
      confirmSubtitle: 'Your 30-minute studio consultation is reserved. Add the invite directly to your calendar below.'
    }
  };

  // --- DOM References ---
  const formPanel = document.querySelector('.form-panel');
  const formView = document.getElementById('form-view');
  const confirmationView = document.getElementById('confirmation-view');

  const segmentedControl = document.getElementById('inquiry-tabs');
  const tabButtons = Array.from(document.querySelectorAll('.segment-tab'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));
  const panelTitle = document.getElementById('panel-title');
  const panelSubtitle = document.getElementById('panel-subtitle');

  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const submitText = document.getElementById('submit-text');

  // Shared Fields
  const fullNameInput = document.getElementById('full-name');
  const emailInput = document.getElementById('email-address');
  const nameGroup = document.getElementById('group-name');
  const emailGroup = document.getElementById('group-email');
  const nameError = document.getElementById('error-name');
  const emailError = document.getElementById('error-email');

  // Support Fields
  const deviceInput = document.getElementById('support-device');
  const deviceGroup = document.getElementById('group-device');
  const deviceError = document.getElementById('error-device');
  const serialInput = document.getElementById('support-serial');
  const supportMessageInput = document.getElementById('support-message');
  const supportMessageGroup = document.getElementById('group-support-message');
  const supportMessageError = document.getElementById('error-support-message');
  const supportCounter = document.getElementById('support-counter');
  const quickDevicePills = Array.from(document.querySelectorAll('.pill-choice'));

  // Sales Fields
  const companyInput = document.getElementById('sales-company');
  const companyGroup = document.getElementById('group-company');
  const companyError = document.getElementById('error-company');
  const salesInterestSelect = document.getElementById('sales-interest');
  const salesMessageInput = document.getElementById('sales-message');
  const salesMessageGroup = document.getElementById('group-sales-message');
  const salesMessageError = document.getElementById('error-sales-message');
  const salesCounter = document.getElementById('sales-counter');

  // Booking Fields
  const bookingDateInput = document.getElementById('booking-date');
  const bookingDateGroup = document.getElementById('group-booking-date');
  const bookingDateError = document.getElementById('error-booking-date');
  const quickDateLinks = Array.from(document.querySelectorAll('.link-chip[data-date-offset]'));
  const slotGroup = document.getElementById('group-booking-slot');
  const slotButtons = Array.from(document.querySelectorAll('.slot-btn'));
  const slotHint = document.getElementById('selected-slot-hint');
  const slotError = document.getElementById('error-booking-slot');
  const bookingNotesInput = document.getElementById('booking-notes');

  // Confirmation Elements
  const confirmEyebrow = document.getElementById('confirm-eyebrow');
  const confirmTitle = document.getElementById('confirm-title');
  const confirmSubtitle = document.getElementById('confirm-subtitle');
  const confirmSummary = document.getElementById('confirm-summary');
  const copyCaseBtn = document.getElementById('copy-case-btn');
  const copyCaseLabel = document.getElementById('copy-case-label');
  const downloadIcsBtn = document.getElementById('download-ics-btn');
  const resetFormBtn = document.getElementById('reset-form-btn');

  // Left Rail & Toast
  const copyButtons = Array.from(document.querySelectorAll('.copy-btn[data-copy]'));
  const cupertinoTimeEl = document.getElementById('cupertino-time');
  const toastPill = document.getElementById('toast-pill');
  const toastMessage = document.getElementById('toast-message');

  // --- State ---
  let activeTab = 'support';
  let radioSelections = {
    priority: 'Standard',
    teamSize: '1–10 seats',
    studioLocation: 'Cupertino Studio'
  };
  let selectedSlot = '';
  let lastSubmission = null;
  let toastTimer = null;
  let isSubmitting = false;

  // --- Helpers ---
  function formatDateISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(dt);
  }

  function getOffsetDateISO(days) {
    const dt = new Date();
    dt.setDate(dt.getDate() + days);
    return formatDateISO(dt);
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

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function saveDraft() {
    try {
      const payload = {
        activeTab,
        fullName: fullNameInput.value,
        email: emailInput.value,
        supportDevice: deviceInput.value,
        supportSerial: serialInput.value,
        supportMessage: supportMessageInput.value,
        salesCompany: companyInput.value,
        salesInterest: salesInterestSelect.value,
        salesMessage: salesMessageInput.value,
        bookingDate: bookingDateInput.value,
        bookingNotes: bookingNotesInput.value,
        selectedSlot,
        radioSelections
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage failures
    }
  }

  function restoreDraft() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;

      if (typeof saved.fullName === 'string') fullNameInput.value = saved.fullName;
      if (typeof saved.email === 'string') emailInput.value = saved.email;
      if (typeof saved.supportDevice === 'string') deviceInput.value = saved.supportDevice;
      if (typeof saved.supportSerial === 'string') serialInput.value = saved.supportSerial;
      if (typeof saved.supportMessage === 'string') supportMessageInput.value = saved.supportMessage;
      if (typeof saved.salesCompany === 'string') companyInput.value = saved.salesCompany;
      if (typeof saved.salesInterest === 'string') salesInterestSelect.value = saved.salesInterest;
      if (typeof saved.salesMessage === 'string') salesMessageInput.value = saved.salesMessage;
      if (typeof saved.bookingDate === 'string' && saved.bookingDate >= getOffsetDateISO(0)) {
        bookingDateInput.value = saved.bookingDate;
      }
      if (typeof saved.bookingNotes === 'string') bookingNotesInput.value = saved.bookingNotes;

      if (saved.radioSelections && typeof saved.radioSelections === 'object') {
        Object.keys(radioSelections).forEach((key) => {
          if (typeof saved.radioSelections[key] === 'string') {
            setRadioGroupValue(key, saved.radioSelections[key]);
          }
        });
      }

      if (typeof saved.selectedSlot === 'string' && saved.selectedSlot) {
        setSelectedSlot(saved.selectedSlot);
      }

      if (typeof saved.activeTab === 'string' && TAB_META[saved.activeTab]) {
        activeTab = saved.activeTab;
      }
    } catch {
      // Ignore corrupt storage
    }
  }

  // --- Cupertino Time ---
  function updateCupertinoTime() {
    if (!cupertinoTimeEl) return;
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(now);
    cupertinoTimeEl.textContent = `${formatted} PT`;
  }

  // --- Tab Switching ---
  function switchTab(tabId) {
    if (!TAB_META[tabId]) return;
    activeTab = tabId;
    const meta = TAB_META[tabId];

    segmentedControl.style.setProperty('--active-index', String(meta.index));

    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === tabId;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    tabPanels.forEach((panel) => {
      const isCurrent = panel.id === `panel-${tabId}`;
      panel.hidden = !isCurrent;
      panel.classList.toggle('is-active', isCurrent);
    });

    panelTitle.textContent = meta.title;
    panelSubtitle.textContent = meta.subtitle;
    submitText.textContent = meta.submitText;

    saveDraft();
  }

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));

    btn.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabButtons.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabButtons.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        const nextBtn = tabButtons[nextIdx];
        switchTab(nextBtn.dataset.tab);
        nextBtn.focus();
      }
    });
  });

  // --- Radio Pill Groups ---
  function setRadioGroupValue(groupName, value) {
    const container = document.querySelector(`[data-radio-group="${groupName}"]`);
    if (!container) return;
    const pills = Array.from(container.querySelectorAll('.option-pill'));
    const match = pills.some((pill) => pill.dataset.value === value);
    if (!match) return;

    radioSelections[groupName] = value;
    pills.forEach((pill) => {
      const selected = pill.dataset.value === value;
      pill.classList.toggle('is-selected', selected);
      pill.setAttribute('aria-checked', selected ? 'true' : 'false');
    });
  }

  document.querySelectorAll('[data-radio-group]').forEach((group) => {
    const groupName = group.dataset.radioGroup;
    const pills = Array.from(group.querySelectorAll('.option-pill'));

    pills.forEach((pill, idx) => {
      pill.addEventListener('click', () => {
        setRadioGroupValue(groupName, pill.dataset.value);
        saveDraft();
      });

      pill.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const next = pills[(idx + dir + pills.length) % pills.length];
          setRadioGroupValue(groupName, next.dataset.value);
          next.focus();
          saveDraft();
        }
      });
    });
  });

  // --- Quick Device Pills ---
  function syncQuickDevicePills() {
    const current = deviceInput.value.trim();
    quickDevicePills.forEach((pill) => {
      pill.classList.toggle('is-selected', pill.dataset.value === current);
    });
  }

  quickDevicePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      deviceInput.value = pill.dataset.value;
      syncQuickDevicePills();
      validateDevice(true);
      saveDraft();
    });
  });

  // --- Character Counters ---
  function updateCounter(input, counterEl, max) {
    const len = input.value.length;
    counterEl.textContent = `${len} / ${max}`;
    counterEl.classList.toggle('is-near-limit', len >= max * 0.85);
  }

  // --- Booking Date & Slots ---
  function syncDatePresetChips() {
    const val = bookingDateInput.value;
    quickDateLinks.forEach((chip) => {
      const offset = Number(chip.dataset.dateOffset);
      chip.classList.toggle('is-selected', val === getOffsetDateISO(offset));
    });
  }

  quickDateLinks.forEach((chip) => {
    chip.addEventListener('click', () => {
      const offset = Number(chip.dataset.dateOffset);
      bookingDateInput.value = getOffsetDateISO(offset);
      syncDatePresetChips();
      validateBookingDate(true);
      saveDraft();
    });
  });

  function setSelectedSlot(slot) {
    selectedSlot = slot;
    slotButtons.forEach((btn) => {
      const active = btn.dataset.slot === slot;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });
    slotHint.textContent = slot ? `${slot} PT` : 'Select a time';
  }

  slotButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      setSelectedSlot(btn.dataset.slot);
      validateBookingSlot(true);
      saveDraft();
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const next = slotButtons[(idx + dir + slotButtons.length) % slotButtons.length];
        setSelectedSlot(next.dataset.slot);
        next.focus();
        validateBookingSlot(true);
        saveDraft();
      }
    });
  });

  // --- Validation Helpers ---
  function setFieldState(group, input, errorEl, errorMessage, isValid) {
    if (errorMessage) {
      group.classList.add('has-error');
      group.classList.remove('is-valid');
      if (input) input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = errorMessage;
      errorEl.hidden = false;
      return false;
    }

    group.classList.remove('has-error');
    if (input) input.setAttribute('aria-invalid', 'false');
    errorEl.textContent = '';
    errorEl.hidden = true;
    group.classList.toggle('is-valid', Boolean(isValid));
    return true;
  }

  function validateName(showError = true) {
    const val = fullNameInput.value.trim();
    if (!val) {
      return showError
        ? setFieldState(nameGroup, fullNameInput, nameError, 'Please enter your full name.', false)
        : false;
    }
    if (val.length < 2) {
      return showError
        ? setFieldState(nameGroup, fullNameInput, nameError, 'Name must be at least 2 characters.', false)
        : false;
    }
    return setFieldState(nameGroup, fullNameInput, nameError, '', true);
  }

  function validateEmail(showError = true) {
    const val = emailInput.value.trim();
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!val) {
      return showError
        ? setFieldState(emailGroup, emailInput, emailError, 'Please enter your email address.', false)
        : false;
    }
    if (!pattern.test(val)) {
      return showError
        ? setFieldState(emailGroup, emailInput, emailError, 'Enter a valid email (e.g. alex@studio.com).', false)
        : false;
    }
    return setFieldState(emailGroup, emailInput, emailError, '', true);
  }

  function validateDevice(showError = true) {
    const val = deviceInput.value.trim();
    if (!val) {
      return showError
        ? setFieldState(deviceGroup, deviceInput, deviceError, 'Select or type the product you need help with.', false)
        : false;
    }
    return setFieldState(deviceGroup, deviceInput, deviceError, '', true);
  }

  function validateSupportMessage(showError = true) {
    const val = supportMessageInput.value.trim();
    if (!val) {
      return showError
        ? setFieldState(supportMessageGroup, supportMessageInput, supportMessageError, 'Briefly describe the issue you are experiencing.', false)
        : false;
    }
    if (val.length < 10) {
      return showError
        ? setFieldState(supportMessageGroup, supportMessageInput, supportMessageError, 'Please add at least 10 characters so a specialist can prepare.', false)
        : false;
    }
    return setFieldState(supportMessageGroup, supportMessageInput, supportMessageError, '', true);
  }

  function validateCompany(showError = true) {
    const val = companyInput.value.trim();
    if (!val) {
      return showError
        ? setFieldState(companyGroup, companyInput, companyError, 'Please enter your company or studio name.', false)
        : false;
    }
    return setFieldState(companyGroup, companyInput, companyError, '', true);
  }

  function validateSalesMessage(showError = true) {
    const val = salesMessageInput.value.trim();
    if (!val) {
      return showError
        ? setFieldState(salesMessageGroup, salesMessageInput, salesMessageError, 'Tell us briefly about your project goals or timeline.', false)
        : false;
    }
    if (val.length < 10) {
      return showError
        ? setFieldState(salesMessageGroup, salesMessageInput, salesMessageError, 'Please include at least 10 characters of context.', false)
        : false;
    }
    return setFieldState(salesMessageGroup, salesMessageInput, salesMessageError, '', true);
  }

  function validateBookingDate(showError = true) {
    const val = bookingDateInput.value;
    const today = getOffsetDateISO(0);
    if (!val) {
      return showError
        ? setFieldState(bookingDateGroup, bookingDateInput, bookingDateError, 'Choose a preferred date for your session.', false)
        : false;
    }
    if (val < today) {
      return showError
        ? setFieldState(bookingDateGroup, bookingDateInput, bookingDateError, 'Please choose today or a future date.', false)
        : false;
    }
    return setFieldState(bookingDateGroup, bookingDateInput, bookingDateError, '', true);
  }

  function validateBookingSlot(showError = true) {
    if (!selectedSlot) {
      return showError
        ? setFieldState(slotGroup, null, slotError, 'Select an available 30-minute time slot.', false)
        : false;
    }
    return setFieldState(slotGroup, null, slotError, '', true);
  }

  // Live Input Listeners
  function attachLiveValidation(input, group, validator) {
    input.addEventListener('blur', () => {
      if (input.value.trim().length > 0 || group.classList.contains('has-error')) {
        validator(true);
      }
    });

    input.addEventListener('input', () => {
      if (group.classList.contains('has-error')) {
        validator(true);
      } else {
        validator(false);
      }
      saveDraft();
    });
  }

  attachLiveValidation(fullNameInput, nameGroup, validateName);
  attachLiveValidation(emailInput, emailGroup, validateEmail);
  attachLiveValidation(deviceInput, deviceGroup, validateDevice);
  deviceInput.addEventListener('input', syncQuickDevicePills);
  attachLiveValidation(supportMessageInput, supportMessageGroup, validateSupportMessage);
  supportMessageInput.addEventListener('input', () => {
    updateCounter(supportMessageInput, supportCounter, 500);
  });

  attachLiveValidation(companyInput, companyGroup, validateCompany);
  attachLiveValidation(salesMessageInput, salesMessageGroup, validateSalesMessage);
  salesMessageInput.addEventListener('input', () => {
    updateCounter(salesMessageInput, salesCounter, 500);
  });
  salesInterestSelect.addEventListener('change', saveDraft);
  serialInput.addEventListener('input', saveDraft);
  bookingNotesInput.addEventListener('input', saveDraft);

  bookingDateInput.addEventListener('change', () => {
    syncDatePresetChips();
    validateBookingDate(true);
    saveDraft();
  });

  function triggerShake() {
    formPanel.classList.remove('is-shaking');
    void formPanel.offsetWidth;
    formPanel.classList.add('is-shaking');
  }

  // --- Summary Builder & Confirmation ---
  function generateReferenceId(tab) {
    const prefix = tab === 'support' ? 'SUP' : tab === 'sales' ? 'SLS' : 'STD';
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    return `APL-${prefix}-${randomNum}`;
  }

  function createSummaryRow(term, value, subText, fullWidth = false) {
    const row = document.createElement('div');
    row.className = fullWidth ? 'summary-row summary-row--full' : 'summary-row';

    const dt = document.createElement('dt');
    dt.className = 'summary-term';
    dt.textContent = term;

    const dd = document.createElement('dd');
    dd.className = 'summary-value';
    dd.textContent = value;

    if (subText) {
      const sub = document.createElement('span');
      sub.className = 'summary-sub';
      sub.textContent = subText;
      dd.appendChild(sub);
    }

    row.append(dt, dd);
    return row;
  }

  function renderConfirmation(submission) {
    const meta = TAB_META[submission.tab];
    confirmEyebrow.textContent = meta.confirmEyebrow;
    confirmTitle.textContent = meta.confirmTitle;
    confirmSubtitle.textContent = meta.confirmSubtitle;

    confirmSummary.replaceChildren();
    confirmSummary.appendChild(createSummaryRow('Reference ID', submission.refId, null));
    confirmSummary.appendChild(createSummaryRow('Contact', submission.fullName, submission.email));

    if (submission.tab === 'support') {
      confirmSummary.appendChild(createSummaryRow('Product', submission.device, submission.serial ? `Serial: ${submission.serial}` : null));
      confirmSummary.appendChild(createSummaryRow('Priority Level', submission.priority, 'Avg. reply under 4 min'));
      confirmSummary.appendChild(createSummaryRow('Issue Summary', submission.message, null, true));
      downloadIcsBtn.hidden = true;
    } else if (submission.tab === 'sales') {
      confirmSummary.appendChild(createSummaryRow('Organization', submission.company, submission.teamSize));
      confirmSummary.appendChild(createSummaryRow('Solution Area', submission.interest, 'Dedicated advisor assigned'));
      confirmSummary.appendChild(createSummaryRow('Project Scope', submission.message, null, true));
      downloadIcsBtn.hidden = true;
    } else {
      confirmSummary.appendChild(createSummaryRow('Location / Format', submission.location, '30-minute private session'));
      confirmSummary.appendChild(createSummaryRow('Date & Time', formatDisplayDate(submission.date), `${submission.slot} Pacific Time`));
      if (submission.notes) {
        confirmSummary.appendChild(createSummaryRow('Agenda Notes', submission.notes, null, true));
      }
      downloadIcsBtn.hidden = false;
    }

    copyCaseLabel.textContent = 'Copy Reference ID';
  }

  function showConfirmationView() {
    formView.classList.remove('is-active');
    formView.hidden = true;
    confirmationView.hidden = false;
    requestAnimationFrame(() => {
      confirmationView.classList.add('is-active');
      copyCaseBtn.focus();
    });
  }

  function showFormView() {
    confirmationView.classList.remove('is-active');
    confirmationView.hidden = true;
    formView.hidden = false;
    requestAnimationFrame(() => {
      formView.classList.add('is-active');
      fullNameInput.focus();
    });
  }

  // --- Form Submission ---
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const checks = [
      { ok: validateName(true), target: fullNameInput },
      { ok: validateEmail(true), target: emailInput }
    ];

    if (activeTab === 'support') {
      checks.push(
        { ok: validateDevice(true), target: deviceInput },
        { ok: validateSupportMessage(true), target: supportMessageInput }
      );
    } else if (activeTab === 'sales') {
      checks.push(
        { ok: validateCompany(true), target: companyInput },
        { ok: validateSalesMessage(true), target: salesMessageInput }
      );
    } else if (activeTab === 'booking') {
      checks.push(
        { ok: validateBookingDate(true), target: bookingDateInput },
        { ok: validateBookingSlot(true), target: slotButtons[0] }
      );
    }

    const firstInvalid = checks.find((item) => !item.ok);
    if (firstInvalid) {
      triggerShake();
      firstInvalid.target.focus();
      return;
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');

    const refId = generateReferenceId(activeTab);
    lastSubmission = {
      tab: activeTab,
      refId,
      fullName: fullNameInput.value.trim(),
      email: emailInput.value.trim(),
      device: deviceInput.value.trim(),
      serial: serialInput.value.trim().toUpperCase(),
      priority: radioSelections.priority,
      message: activeTab === 'support' ? supportMessageInput.value.trim() : salesMessageInput.value.trim(),
      company: companyInput.value.trim(),
      interest: salesInterestSelect.value,
      teamSize: radioSelections.teamSize,
      location: radioSelections.studioLocation,
      date: bookingDateInput.value,
      slot: selectedSlot,
      notes: bookingNotesInput.value.trim()
    };

    window.setTimeout(() => {
      isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-loading');
      renderConfirmation(lastSubmission);
      showConfirmationView();
      showToast(`Request logged · ${refId}`);
    }, 360);
  });

  // --- Confirmation Actions ---
  copyCaseBtn.addEventListener('click', async () => {
    if (!lastSubmission) return;
    const ok = await copyText(lastSubmission.refId);
    if (ok) {
      copyCaseLabel.textContent = 'Copied ID';
      showToast(`Copied ${lastSubmission.refId}`);
      window.setTimeout(() => {
        copyCaseLabel.textContent = 'Copy Reference ID';
      }, 2000);
    }
  });

  downloadIcsBtn.addEventListener('click', () => {
    if (!lastSubmission || lastSubmission.tab !== 'booking') return;

    const [year, month, day] = lastSubmission.date.split('-').map(Number);
    const [timePart, ampm] = lastSubmission.slot.split(' ');
    let [hours, minutes] = timePart.split(':').map(Number);
    if (ampm === 'PM' && hours !== 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;

    const pad = (n) => String(n).padStart(2, '0');
    const startStr = `${year}${pad(month)}${pad(day)}T${pad(hours)}${pad(minutes)}00`;

    let endMinutes = minutes + 30;
    let endHours = hours;
    if (endMinutes >= 60) {
      endMinutes -= 60;
      endHours += 1;
    }
    const endStr = `${year}${pad(month)}${pad(day)}T${pad(endHours)}${pad(endMinutes)}00`;

    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Apple Studio Hub//Contact Booking//EN',
      'BEGIN:VEVENT',
      `UID:${lastSubmission.refId}@studio.apple.com`,
      `DTSTART:${startStr}`,
      `DTEND:${endStr}`,
      `SUMMARY:Apple Studio Consultation (${lastSubmission.location})`,
      `LOCATION:${lastSubmission.location}`,
      `DESCRIPTION:Reference ${lastSubmission.refId}${lastSubmission.notes ? ` - ${lastSubmission.notes}` : ''}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `apple-studio-session-${lastSubmission.date}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Calendar invite (.ics) downloaded');
  });

  resetFormBtn.addEventListener('click', () => {
    contactForm.reset();

    // Clear all validation markers
    [
      { g: nameGroup, i: fullNameInput, e: nameError },
      { g: emailGroup, i: emailInput, e: emailError },
      { g: deviceGroup, i: deviceInput, e: deviceError },
      { g: supportMessageGroup, i: supportMessageInput, e: supportMessageError },
      { g: companyGroup, i: companyInput, e: companyError },
      { g: salesMessageGroup, i: salesMessageInput, e: salesMessageError },
      { g: bookingDateGroup, i: bookingDateInput, e: bookingDateError },
      { g: slotGroup, i: null, e: slotError }
    ].forEach(({ g, i, e }) => setFieldState(g, i, e, '', false));

    setRadioGroupValue('priority', 'Standard');
    setRadioGroupValue('teamSize', '1–10 seats');
    setRadioGroupValue('studioLocation', 'Cupertino Studio');
    setSelectedSlot('');
    bookingDateInput.value = getOffsetDateISO(1);
    syncDatePresetChips();
    syncQuickDevicePills();
    updateCounter(supportMessageInput, supportCounter, 500);
    updateCounter(salesMessageInput, salesCounter, 500);

    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }

    showFormView();
  });

  // --- Left Rail Copy Buttons ---
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      const ok = await copyText(value);
      if (!ok) return;

      const labelEl = btn.querySelector('.copy-label');
      btn.classList.add('is-copied');
      if (labelEl) labelEl.textContent = 'Copied';
      showToast(`Copied "${value}"`);

      window.setTimeout(() => {
        btn.classList.remove('is-copied');
        if (labelEl) labelEl.textContent = 'Copy';
      }, 1800);
    });
  });

  // --- Initialization ---
  bookingDateInput.min = getOffsetDateISO(0);
  bookingDateInput.value = getOffsetDateISO(1);

  restoreDraft();
  syncDatePresetChips();
  syncQuickDevicePills();
  updateCounter(supportMessageInput, supportCounter, 500);
  updateCounter(salesMessageInput, salesCounter, 500);
  updateCupertinoTime();
  window.setInterval(updateCupertinoTime, 30000);
  switchTab(activeTab);
})();
