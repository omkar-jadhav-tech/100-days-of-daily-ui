(() => {
  'use strict';

  const STORAGE_KEY = 'dailyui_day26_subscribe_v1';

  const formView = document.getElementById('form-view');
  const successView = document.getElementById('success-view');
  const glassCard = document.querySelector('.glass-card');
  const form = document.getElementById('subscribe-form');

  const fullNameInput = document.getElementById('full-name');
  const emailInput = document.getElementById('email-address');
  const nameGroup = document.getElementById('name-group');
  const emailGroup = document.getElementById('email-group');
  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');

  const frequencyControl = document.getElementById('frequency-control');
  const segmentButtons = Array.from(document.querySelectorAll('.segment-btn'));
  const topicChips = Array.from(document.querySelectorAll('.topic-chip'));
  const topicCounter = document.getElementById('topic-counter');

  const summaryList = document.getElementById('summary-list');
  const manageBtn = document.getElementById('manage-btn');

  let state = {
    fullName: '',
    email: '',
    frequency: 'Weekly Digest',
    topics: ['Design Systems', 'Product Craft'],
    subscribed: false
  };

  function safeReadStorage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  function safeWriteStorage(nextState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }

  function setFrequency(value) {
    const valid = segmentButtons.some((btn) => btn.dataset.frequency === value);
    const target = valid ? value : 'Weekly Digest';
    state.frequency = target;

    const index = segmentButtons.findIndex((btn) => btn.dataset.frequency === target);
    frequencyControl.classList.toggle('is-second', index === 1);

    segmentButtons.forEach((btn) => {
      const selected = btn.dataset.frequency === target;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', selected ? 'true' : 'false');
    });
  }

  function syncTopicChips() {
    topicChips.forEach((chip) => {
      const topic = chip.dataset.topic;
      const isSelected = state.topics.includes(topic);
      chip.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
    const count = state.topics.length;
    topicCounter.textContent = `${count} of ${topicChips.length} selected`;
  }

  function setFieldError(group, input, errorEl, message) {
    if (message) {
      group.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      group.classList.remove('has-error');
      input.setAttribute('aria-invalid', 'false');
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function validateName(showError = true) {
    const value = fullNameInput.value.trim();
    if (!value) {
      if (showError) setFieldError(nameGroup, fullNameInput, nameError, 'Please enter your full name.');
      return false;
    }
    if (value.length < 2) {
      if (showError) setFieldError(nameGroup, fullNameInput, nameError, 'Name must be at least 2 characters.');
      return false;
    }
    setFieldError(nameGroup, fullNameInput, nameError, '');
    return true;
  }

  function validateEmail(showError = true) {
    const value = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!value) {
      if (showError) setFieldError(emailGroup, emailInput, emailError, 'Please enter your email address.');
      return false;
    }
    if (!emailPattern.test(value)) {
      if (showError) setFieldError(emailGroup, emailInput, emailError, 'Enter a valid email address (e.g. alex@studio.com).');
      return false;
    }
    setFieldError(emailGroup, emailInput, emailError, '');
    return true;
  }

  function triggerShake() {
    glassCard.classList.remove('is-shaking');
    void glassCard.offsetWidth;
    glassCard.classList.add('is-shaking');
  }

  function buildSummaryRow(termText, valueContent) {
    const row = document.createElement('div');
    row.className = 'summary-row';

    const dt = document.createElement('dt');
    dt.className = 'summary-term';
    dt.textContent = termText;

    const dd = document.createElement('dd');
    dd.className = 'summary-value';
    if (typeof valueContent === 'string') {
      dd.textContent = valueContent;
    } else {
      dd.appendChild(valueContent);
    }

    row.append(dt, dd);
    return row;
  }

  function renderSummary() {
    summaryList.replaceChildren();

    const recipientFrag = document.createDocumentFragment();
    const nameNode = document.createTextNode(state.fullName);
    const emailSub = document.createElement('span');
    emailSub.className = 'summary-sub';
    emailSub.textContent = state.email;
    recipientFrag.append(nameNode, emailSub);
    summaryList.appendChild(buildSummaryRow('Subscriber', recipientFrag));

    summaryList.appendChild(buildSummaryRow('Delivery Cadence', state.frequency));

    const topicsWrap = document.createElement('div');
    topicsWrap.className = 'summary-pills';
    const selectedTopics = state.topics.length > 0 ? state.topics : ['All Dispatches'];
    selectedTopics.forEach((topic) => {
      const pill = document.createElement('span');
      pill.className = 'summary-pill';
      pill.textContent = topic;
      topicsWrap.appendChild(pill);
    });
    summaryList.appendChild(buildSummaryRow('Topics', topicsWrap));
  }

  function showSuccessView() {
    renderSummary();
    formView.classList.remove('is-active');
    formView.hidden = true;
    successView.hidden = false;
    requestAnimationFrame(() => {
      successView.classList.add('is-active');
    });
  }

  function showFormView() {
    successView.classList.remove('is-active');
    successView.hidden = true;
    formView.hidden = false;
    requestAnimationFrame(() => {
      formView.classList.add('is-active');
      fullNameInput.focus();
    });
  }

  // Segmented control click & keyboard arrow support
  segmentButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      setFrequency(btn.dataset.frequency);
      safeWriteStorage(state);
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + segmentButtons.length) % segmentButtons.length;
        const nextBtn = segmentButtons[nextIdx];
        setFrequency(nextBtn.dataset.frequency);
        nextBtn.focus();
        safeWriteStorage(state);
      }
    });
  });

  // Topic chip toggling
  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const topic = chip.dataset.topic;
      if (state.topics.includes(topic)) {
        state.topics = state.topics.filter((t) => t !== topic);
      } else {
        state.topics = [...state.topics, topic];
      }
      syncTopicChips();
      safeWriteStorage(state);
    });
  });

  fullNameInput.addEventListener('input', () => {
    state.fullName = fullNameInput.value;
    if (nameGroup.classList.contains('has-error')) {
      validateName(true);
    }
    safeWriteStorage(state);
  });

  emailInput.addEventListener('input', () => {
    state.email = emailInput.value;
    if (emailGroup.classList.contains('has-error')) {
      validateEmail(true);
    }
    safeWriteStorage(state);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const isNameOk = validateName(true);
    const isEmailOk = validateEmail(true);

    if (!isNameOk || !isEmailOk) {
      triggerShake();
      if (!isNameOk) {
        fullNameInput.focus();
      } else {
        emailInput.focus();
      }
      return;
    }

    state.fullName = fullNameInput.value.trim();
    state.email = emailInput.value.trim();
    state.subscribed = true;
    safeWriteStorage(state);
    showSuccessView();
  });

  manageBtn.addEventListener('click', () => {
    state.subscribed = false;
    safeWriteStorage(state);
    showFormView();
  });

  // Initialize from saved state
  const saved = safeReadStorage();
  if (saved) {
    if (typeof saved.fullName === 'string') {
      state.fullName = saved.fullName;
      fullNameInput.value = saved.fullName;
    }
    if (typeof saved.email === 'string') {
      state.email = saved.email;
      emailInput.value = saved.email;
    }
    if (typeof saved.frequency === 'string') {
      state.frequency = saved.frequency;
    }
    if (Array.isArray(saved.topics)) {
      const allowed = new Set(topicChips.map((c) => c.dataset.topic));
      state.topics = saved.topics.filter((t) => allowed.has(t));
    }
    state.subscribed = Boolean(saved.subscribed && state.fullName && state.email);
  }

  setFrequency(state.frequency);
  syncTopicChips();
  if (state.subscribed) {
    showSuccessView();
  }
})();
