(function () {
  'use strict';

  var STORAGE_KEYS = {
    CUSTOM_REVIEWS: 'day39_custom_reviews_v1',
    UPVOTED_IDS: 'day39_upvoted_ids_v1'
  };

  var SVG_NS = 'http://www.w3.org/2000/svg';

  var RATING_LABELS = {
    1: '1 / 5 — Needs work',
    2: '2 / 5 — Fair',
    3: '3 / 5 — Solid',
    4: '4 / 5 — Very good',
    5: '5 / 5 — Exceptional'
  };

  var SPOTLIGHTS = [
    {
      id: 'spot-1',
      quote:
        'We replaced four disconnected review tools in a single afternoon. Design critiques, token audits, and release sign-offs now live in one calm, verifiable flow.',
      name: 'Sora Takahashi',
      role: 'Design Systems Lead',
      company: 'Kinetix Studio',
      portrait: './images/portrait-1.jpg',
      outcome: '3.1x faster design-to-code handoff'
    },
    {
      id: 'spot-2',
      quote:
        'Every pull request carries clear visual telemetry before it ever hits staging. Our frontend squad ships weekly releases without the Friday anxiety.',
      name: 'Mateo Alvarez',
      role: 'Staff Frontend Engineer',
      company: 'Chronicle Labs',
      portrait: './images/portrait-2.jpg',
      outcome: '42% faster release cycles'
    },
    {
      id: 'spot-3',
      quote:
        'Customers notice when a product feels cohesive. Adopting this workflow elevated our onboarding polish and cut enterprise security review time in half.',
      name: 'Julian Mercer',
      role: 'Founder & CEO',
      company: 'Northstar Cloud',
      portrait: './images/portrait-6.jpg',
      outcome: '-64% onboarding friction'
    },
    {
      id: 'spot-4',
      quote:
        'Our product designers and engineers finally speak the exact same language. Components behave identically in Figma previews and production builds.',
      name: 'Clara Lindholm',
      role: 'Head of Product Design',
      company: 'Framehouse',
      portrait: './images/portrait-3.jpg',
      outcome: '99.98% UI parity score'
    }
  ];

  var DEFAULT_REVIEWS = [
    {
      id: 'rev-1',
      name: 'Sora Takahashi',
      role: 'Designers',
      roleTitle: 'Design Systems Lead',
      company: 'Kinetix Studio',
      rating: 5,
      headline: 'Zero drift between Figma tokens and production CSS',
      text: 'Before switching, our design system drifted every sprint. Now typography scales, surface elevation, and interactive states stay locked in sync across twelve product squads.',
      relativeDate: '2 days ago',
      portrait: './images/portrait-1.jpg',
      helpfulCount: 48,
      verified: true
    },
    {
      id: 'rev-2',
      name: 'Mateo Alvarez',
      role: 'Engineers',
      roleTitle: 'Staff Frontend Engineer',
      company: 'Chronicle Labs',
      rating: 5,
      headline: 'Cut UI regression triage by more than half',
      text: 'The clarity of component contracts means our engineers spend time building real product craft instead of chasing padding mismatches across viewports.',
      relativeDate: '5 days ago',
      portrait: './images/portrait-2.jpg',
      helpfulCount: 37,
      verified: true
    },
    {
      id: 'rev-3',
      name: 'Julian Mercer',
      role: 'Founders',
      roleTitle: 'Founder & CEO',
      company: 'Northstar Cloud',
      rating: 5,
      headline: 'Enterprise buyers immediately notice the level of polish',
      text: 'When you sell infrastructure software, trust is won in the first thirty seconds. The consistency we achieved helped close three Fortune 500 pilots this quarter.',
      relativeDate: '1 week ago',
      portrait: './images/portrait-6.jpg',
      helpfulCount: 62,
      verified: true
    },
    {
      id: 'rev-4',
      name: 'Clara Lindholm',
      role: 'Designers',
      roleTitle: 'Head of Product Design',
      company: 'Framehouse',
      rating: 5,
      headline: 'Review cycles went from days of Slack threads to minutes',
      text: 'Stakeholders can inspect live states with zero friction. Our critiques are sharper, calmer, and focused on customer outcomes rather than pixel nitpicks.',
      relativeDate: '2 weeks ago',
      portrait: './images/portrait-3.jpg',
      helpfulCount: 29,
      verified: true
    },
    {
      id: 'rev-5',
      name: 'Hannah Byrne',
      role: 'Engineers',
      roleTitle: 'Principal Infrastructure Engineer',
      company: 'Vespera',
      rating: 4,
      headline: 'Fast, lightweight, and refreshingly predictable',
      text: 'No bloated runtime dependencies and rock-solid accessibility defaults out of the box. Keyboard navigation and focus management passed our audit on the first pass.',
      relativeDate: '3 weeks ago',
      portrait: './images/portrait-5.jpg',
      helpfulCount: 21,
      verified: true
    },
    {
      id: 'rev-6',
      name: 'Daniel Park',
      role: 'Founders',
      roleTitle: 'Co-founder & CTO',
      company: 'Signalway',
      rating: 5,
      headline: 'A small team shipping with the rigor of a hundred-person org',
      text: 'As an eight-person seed team, we could not afford a dedicated QA department. This workflow gave us quiet confidence before every customer demo.',
      relativeDate: '1 month ago',
      portrait: './images/portrait-4.jpg',
      helpfulCount: 44,
      verified: true
    }
  ];

  var state = {
    spotlightIndex: 0,
    activeRole: 'All',
    customReviews: [],
    upvotedIds: {},
    selectedRating: 5,
    lastFocusedElement: null,
    toastTimer: null
  };

  function safeReadJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function sanitizeText(value, maxLen) {
    if (typeof value !== 'string') return '';
    return value.trim().slice(0, maxLen || 500);
  }

  function normalizeRole(role) {
    if (role === 'Designers' || role === 'Engineers' || role === 'Founders') {
      return role;
    }
    return 'Designers';
  }

  function roleSingularLabel(role) {
    if (role === 'Designers') return 'Designer';
    if (role === 'Engineers') return 'Engineer';
    if (role === 'Founders') return 'Founder';
    return 'Member';
  }

  function loadInitialState() {
    var storedReviews = safeReadJSON(STORAGE_KEYS.CUSTOM_REVIEWS, []);
    if (Array.isArray(storedReviews)) {
      state.customReviews = storedReviews
        .filter(function (item) {
          return item && typeof item === 'object' && typeof item.name === 'string' && typeof item.text === 'string';
        })
        .map(function (item) {
          var numericRating = Number(item.rating);
          var clampedRating = Number.isFinite(numericRating) ? Math.min(5, Math.max(1, Math.round(numericRating))) : 5;
          return {
            id: sanitizeText(item.id, 64) || 'custom-' + Date.now(),
            name: sanitizeText(item.name, 60),
            role: normalizeRole(item.role),
            roleTitle: roleSingularLabel(normalizeRole(item.role)),
            company: sanitizeText(item.company, 60) || 'Independent',
            rating: clampedRating,
            headline: sanitizeText(item.headline, 90) || 'Customer Review',
            text: sanitizeText(item.text, 500),
            relativeDate: sanitizeText(item.relativeDate, 32) || 'Just now',
            portrait: '',
            helpfulCount: Number.isFinite(Number(item.helpfulCount)) ? Math.max(0, Number(item.helpfulCount)) : 0,
            verified: true,
            isUserSubmitted: true
          };
        });
    }

    var storedUpvotes = safeReadJSON(STORAGE_KEYS.UPVOTED_IDS, {});
    if (storedUpvotes && typeof storedUpvotes === 'object' && !Array.isArray(storedUpvotes)) {
      state.upvotedIds = storedUpvotes;
    }
  }

  function getAllReviews() {
    return state.customReviews.concat(DEFAULT_REVIEWS);
  }

  function getInitials(name) {
    var parts = sanitizeText(name, 60).split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CU';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function createSvgElement(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (key) {
      el.setAttribute(key, attrs[key]);
    });
    return el;
  }

  function createStarIcon(filled) {
    var svg = createSvgElement('svg', {
      class: filled ? 'icon icon--star icon--filled' : 'icon icon--star',
      viewBox: '0 0 24 24',
      fill: filled ? 'currentColor' : 'none',
      stroke: 'currentColor',
      'stroke-width': '1.75',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true'
    });
    svg.appendChild(
      createSvgElement('polygon', {
        points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'
      })
    );
    return svg;
  }

  function createVerifiedIcon() {
    var svg = createSvgElement('svg', {
      class: 'icon icon--xs icon--verified',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.25',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true'
    });
    svg.appendChild(
      createSvgElement('path', {
        d: 'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z'
      })
    );
    svg.appendChild(createSvgElement('path', { d: 'm9 12 2 2 4-4' }));
    return svg;
  }

  function createThumbsUpIcon() {
    var svg = createSvgElement('svg', {
      class: 'icon icon--xs',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true'
    });
    svg.appendChild(createSvgElement('path', { d: 'M7 10v12' }));
    svg.appendChild(
      createSvgElement('path', {
        d: 'M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z'
      })
    );
    return svg;
  }

  function renderSpotlight(animate) {
    var item = SPOTLIGHTS[state.spotlightIndex];
    if (!item) return;

    var body = document.getElementById('spotlightBody');
    var outcomeText = document.getElementById('spotlightOutcomeText');
    var counter = document.getElementById('spotlightCounter');
    var quoteEl = document.getElementById('spotlightQuote');
    var portraitEl = document.getElementById('spotlightPortrait');
    var nameEl = document.getElementById('spotlightName');
    var roleEl = document.getElementById('spotlightRole');
    var companyEl = document.getElementById('spotlightCompany');

    if (!body || !quoteEl || !portraitEl) return;

    var applyContent = function () {
      if (outcomeText) outcomeText.textContent = item.outcome;
      if (counter) {
        counter.textContent =
          String(state.spotlightIndex + 1).padStart(2, '0') +
          ' / ' +
          String(SPOTLIGHTS.length).padStart(2, '0');
      }
      quoteEl.textContent = '\u201C' + item.quote + '\u201D';
      portraitEl.src = item.portrait;
      portraitEl.alt = item.name + ', ' + item.role + ' at ' + item.company;
      if (nameEl) nameEl.textContent = item.name;
      if (roleEl) roleEl.textContent = item.role;
      if (companyEl) companyEl.textContent = item.company;
    };

    if (animate) {
      body.classList.add('is-transitioning');
      window.setTimeout(function () {
        applyContent();
        body.classList.remove('is-transitioning');
      }, 140);
    } else {
      applyContent();
    }
  }

  function stepSpotlight(delta) {
    var total = SPOTLIGHTS.length;
    state.spotlightIndex = (state.spotlightIndex + delta + total) % total;
    renderSpotlight(true);
  }

  function updateCountsAndSummary(filteredCount, allReviews) {
    var counts = {
      All: allReviews.length,
      Designers: 0,
      Engineers: 0,
      Founders: 0
    };

    allReviews.forEach(function (rev) {
      if (Object.prototype.hasOwnProperty.call(counts, rev.role)) {
        counts[rev.role] += 1;
      }
    });

    Object.keys(counts).forEach(function (roleKey) {
      var badge = document.querySelector('[data-count-for="' + roleKey + '"]');
      if (badge) {
        badge.textContent = String(counts[roleKey]);
      }
    });

    var summaryEl = document.getElementById('resultsSummary');
    if (summaryEl) {
      var label = filteredCount === 1 ? 'review' : 'reviews';
      summaryEl.textContent =
        state.activeRole === 'All'
          ? 'Showing ' + filteredCount + ' verified ' + label
          : 'Showing ' + filteredCount + ' ' + state.activeRole.toLowerCase() + ' ' + label;
    }

    var verifiedCountEl = document.getElementById('verifiedCountLabel');
    if (verifiedCountEl) {
      verifiedCountEl.textContent = allReviews.length + ' verified reviews';
    }
  }

  function buildReviewCard(review, isNewlyAdded) {
    var card = document.createElement('article');
    card.className = isNewlyAdded ? 'review-card is-new' : 'review-card';
    card.setAttribute('data-review-id', review.id);

    var topRow = document.createElement('div');
    topRow.className = 'review-card__top';

    var starRow = document.createElement('div');
    starRow.className = 'star-row';
    starRow.setAttribute('aria-label', review.rating + ' out of 5 stars');
    for (var i = 1; i <= 5; i += 1) {
      starRow.appendChild(createStarIcon(i <= review.rating));
    }

    var dateSpan = document.createElement('span');
    dateSpan.className = 'review-card__date';
    dateSpan.textContent = review.relativeDate;

    topRow.appendChild(starRow);
    topRow.appendChild(dateSpan);

    var headline = document.createElement('h3');
    headline.className = 'review-card__headline';
    headline.textContent = review.headline;

    var bodyText = document.createElement('p');
    bodyText.className = 'review-card__text';
    bodyText.textContent = review.text;

    var authorRow = document.createElement('div');
    authorRow.className = 'review-card__author';

    var avatarWrap = document.createElement('div');
    avatarWrap.className = 'review-avatar';

    var renderInitials = function () {
      avatarWrap.textContent = '';
      var initialsSpan = document.createElement('span');
      initialsSpan.className = 'review-avatar__initials';
      initialsSpan.textContent = getInitials(review.name);
      avatarWrap.appendChild(initialsSpan);
    };

    if (review.portrait) {
      var img = document.createElement('img');
      img.className = 'review-avatar__img';
      img.src = review.portrait;
      img.alt = review.name;
      img.width = 44;
      img.height = 44;
      img.addEventListener('error', renderInitials);
      avatarWrap.appendChild(img);
    } else {
      renderInitials();
    }

    var authorInfo = document.createElement('div');
    authorInfo.className = 'review-author-info';

    var nameLine = document.createElement('div');
    nameLine.className = 'review-author-name-line';

    var nameSpan = document.createElement('span');
    nameSpan.className = 'review-author-name';
    nameSpan.textContent = review.name;
    nameLine.appendChild(nameSpan);

    if (review.verified) {
      var verifiedWrap = document.createElement('span');
      verifiedWrap.title = 'Verified customer';
      verifiedWrap.appendChild(createVerifiedIcon());
      nameLine.appendChild(verifiedWrap);
    }

    var metaLine = document.createElement('div');
    metaLine.className = 'review-author-meta';
    metaLine.textContent = (review.roleTitle || roleSingularLabel(review.role)) + ' · ' + review.company;

    authorInfo.appendChild(nameLine);
    authorInfo.appendChild(metaLine);

    authorRow.appendChild(avatarWrap);
    authorRow.appendChild(authorInfo);

    var footer = document.createElement('div');
    footer.className = 'review-card__footer';

    var rolePill = document.createElement('span');
    rolePill.className = 'role-pill';
    rolePill.textContent = roleSingularLabel(review.role);

    var isUpvoted = Boolean(state.upvotedIds[review.id]);
    var displayCount = review.helpfulCount + (isUpvoted ? 1 : 0);

    var helpfulBtn = document.createElement('button');
    helpfulBtn.type = 'button';
    helpfulBtn.className = isUpvoted ? 'helpful-btn is-upvoted' : 'helpful-btn';
    helpfulBtn.setAttribute('aria-pressed', isUpvoted ? 'true' : 'false');
    helpfulBtn.setAttribute('data-upvote-id', review.id);
    helpfulBtn.appendChild(createThumbsUpIcon());

    var helpfulLabel = document.createElement('span');
    helpfulLabel.textContent = 'Helpful · ' + displayCount;
    helpfulBtn.appendChild(helpfulLabel);

    helpfulBtn.addEventListener('click', function () {
      toggleHelpful(review.id);
    });

    footer.appendChild(rolePill);
    footer.appendChild(helpfulBtn);

    card.appendChild(topRow);
    card.appendChild(headline);
    card.appendChild(bodyText);
    card.appendChild(authorRow);
    card.appendChild(footer);

    return card;
  }

  function renderReviewsGrid(newlyAddedId) {
    var grid = document.getElementById('reviewsGrid');
    if (!grid) return;

    var allReviews = getAllReviews();
    var filtered =
      state.activeRole === 'All'
        ? allReviews
        : allReviews.filter(function (rev) {
            return rev.role === state.activeRole;
          });

    updateCountsAndSummary(filtered.length, allReviews);

    grid.textContent = '';

    if (filtered.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';
      var title = document.createElement('h3');
      title.className = 'empty-state__title';
      title.textContent = 'No reviews in this category yet';
      var sub = document.createElement('p');
      sub.className = 'empty-state__text';
      sub.textContent = 'Be the first to share your team\u2019s experience.';
      empty.appendChild(title);
      empty.appendChild(sub);
      grid.appendChild(empty);
      return;
    }

    var fragment = document.createDocumentFragment();
    filtered.forEach(function (rev) {
      fragment.appendChild(buildReviewCard(rev, rev.id === newlyAddedId));
    });
    grid.appendChild(fragment);
  }

  function toggleHelpful(reviewId) {
    if (!reviewId) return;
    if (state.upvotedIds[reviewId]) {
      delete state.upvotedIds[reviewId];
    } else {
      state.upvotedIds[reviewId] = true;
    }
    safeWriteJSON(STORAGE_KEYS.UPVOTED_IDS, state.upvotedIds);
    renderReviewsGrid();
  }

  function setActiveRole(role) {
    state.activeRole = role;
    var tabs = document.querySelectorAll('.role-tab');
    tabs.forEach(function (tab) {
      var isMatch = tab.getAttribute('data-role') === role;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
    renderReviewsGrid();
  }

  function updateStarPickerUI(rating, previewRating) {
    var displayValue = previewRating || rating;
    var buttons = document.querySelectorAll('.star-picker__btn');
    buttons.forEach(function (btn) {
      var val = Number(btn.getAttribute('data-value'));
      btn.classList.toggle('is-active', val <= displayValue);
      btn.setAttribute('aria-checked', val === rating ? 'true' : 'false');
    });

    var label = document.getElementById('starPickerLabel');
    if (label) {
      label.textContent = RATING_LABELS[displayValue] || '5 / 5 — Exceptional';
    }

    var hiddenInput = document.getElementById('reviewerRating');
    if (hiddenInput) {
      hiddenInput.value = String(rating);
    }
  }

  function showToast(message) {
    var toast = document.getElementById('toast');
    var toastMsg = document.getElementById('toastMessage');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.hidden = false;

    if (state.toastTimer) {
      window.clearTimeout(state.toastTimer);
    }
    state.toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 3200);
  }

  function clearFormErrors() {
    var errorIds = ['errorName', 'errorCompany', 'errorHeadline', 'errorText'];
    errorIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = '';
    });

    var inputs = ['reviewerName', 'reviewerCompany', 'reviewerHeadline', 'reviewerText'];
    inputs.forEach(function (id) {
      var input = document.getElementById(id);
      if (input) input.classList.remove('has-error');
    });
  }

  function setFieldError(inputId, errorId, message) {
    var input = document.getElementById(inputId);
    var err = document.getElementById(errorId);
    if (input) input.classList.add('has-error');
    if (err) err.textContent = message;
  }

  function openReviewModal() {
    var backdrop = document.getElementById('reviewModalBackdrop');
    var nameInput = document.getElementById('reviewerName');
    if (!backdrop) return;

    state.lastFocusedElement = document.activeElement;
    clearFormErrors();
    backdrop.hidden = false;
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    window.requestAnimationFrame(function () {
      if (nameInput) nameInput.focus();
    });
  }

  function closeReviewModal() {
    var backdrop = document.getElementById('reviewModalBackdrop');
    if (!backdrop || backdrop.hidden) return;

    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function handleModalKeydown(event) {
    var backdrop = document.getElementById('reviewModalBackdrop');
    var dialog = document.getElementById('reviewModalDialog');
    if (!backdrop || backdrop.hidden || !dialog) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeReviewModal();
      return;
    }

    if (event.key === 'Tab') {
      var focusable = dialog.querySelectorAll(
        'button:not([disabled]), input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function handleReviewSubmit(event) {
    event.preventDefault();
    clearFormErrors();

    var nameInput = document.getElementById('reviewerName');
    var companyInput = document.getElementById('reviewerCompany');
    var headlineInput = document.getElementById('reviewerHeadline');
    var textInput = document.getElementById('reviewerText');
    var roleChecked = document.querySelector('input[name="role"]:checked');

    var name = nameInput ? sanitizeText(nameInput.value, 60) : '';
    var company = companyInput ? sanitizeText(companyInput.value, 60) : '';
    var headline = headlineInput ? sanitizeText(headlineInput.value, 90) : '';
    var text = textInput ? sanitizeText(textInput.value, 500) : '';
    var role = normalizeRole(roleChecked ? roleChecked.value : 'Designers');
    var rating = state.selectedRating;

    var hasError = false;
    if (name.length < 2) {
      setFieldError('reviewerName', 'errorName', 'Please enter your name.');
      hasError = true;
    }
    if (company.length < 2) {
      setFieldError('reviewerCompany', 'errorCompany', 'Please enter your company or team.');
      hasError = true;
    }
    if (headline.length < 4) {
      setFieldError('reviewerHeadline', 'errorHeadline', 'Add a concise headline (at least 4 characters).');
      hasError = true;
    }
    if (text.length < 12) {
      setFieldError('reviewerText', 'errorText', 'Share at least a short sentence (12+ characters).');
      hasError = true;
    }

    if (hasError) return;

    var newReview = {
      id: 'custom-' + Date.now(),
      name: name,
      role: role,
      roleTitle: roleSingularLabel(role),
      company: company,
      rating: rating,
      headline: headline,
      text: text,
      relativeDate: 'Just now',
      portrait: '',
      helpfulCount: 0,
      verified: true,
      isUserSubmitted: true
    };

    state.customReviews.unshift(newReview);
    safeWriteJSON(STORAGE_KEYS.CUSTOM_REVIEWS, state.customReviews);

    if (state.activeRole !== 'All' && state.activeRole !== role) {
      setActiveRole('All');
    } else {
      renderReviewsGrid(newReview.id);
    }

    var form = document.getElementById('reviewForm');
    if (form) form.reset();
    state.selectedRating = 5;
    updateStarPickerUI(5);
    var charCount = document.getElementById('charCount');
    if (charCount) charCount.textContent = '0 / 500';

    closeReviewModal();
    showToast('Review published to the feed');
  }

  function bindEvents() {
    var prevBtn = document.getElementById('spotlightPrevBtn');
    var nextBtn = document.getElementById('spotlightNextBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        stepSpotlight(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        stepSpotlight(1);
      });
    }

    var roleTabs = document.querySelectorAll('.role-tab');
    roleTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var role = tab.getAttribute('data-role') || 'All';
        setActiveRole(role);
      });
    });

    var openBtn = document.getElementById('openReviewModalBtn');
    var closeBtn = document.getElementById('closeReviewModalBtn');
    var cancelBtn = document.getElementById('cancelReviewModalBtn');
    var backdrop = document.getElementById('reviewModalBackdrop');

    if (openBtn) openBtn.addEventListener('click', openReviewModal);
    if (closeBtn) closeBtn.addEventListener('click', closeReviewModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeReviewModal);
    if (backdrop) {
      backdrop.addEventListener('click', function (event) {
        if (event.target === backdrop) {
          closeReviewModal();
        }
      });
    }

    document.addEventListener('keydown', handleModalKeydown);

    var starPicker = document.getElementById('starPicker');
    if (starPicker) {
      var starBtns = starPicker.querySelectorAll('.star-picker__btn');
      starBtns.forEach(function (btn) {
        var val = Number(btn.getAttribute('data-value'));
        btn.addEventListener('click', function () {
          state.selectedRating = val;
          updateStarPickerUI(state.selectedRating);
        });
        btn.addEventListener('mouseenter', function () {
          updateStarPickerUI(state.selectedRating, val);
        });
        btn.addEventListener('keydown', function (event) {
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault();
            state.selectedRating = Math.min(5, state.selectedRating + 1);
            updateStarPickerUI(state.selectedRating);
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault();
            state.selectedRating = Math.max(1, state.selectedRating - 1);
            updateStarPickerUI(state.selectedRating);
          }
        });
      });

      starPicker.addEventListener('mouseleave', function () {
        updateStarPickerUI(state.selectedRating);
      });
    }

    var textArea = document.getElementById('reviewerText');
    var charCount = document.getElementById('charCount');
    if (textArea && charCount) {
      textArea.addEventListener('input', function () {
        charCount.textContent = textArea.value.length + ' / 500';
      });
    }

    var form = document.getElementById('reviewForm');
    if (form) {
      form.addEventListener('submit', handleReviewSubmit);
    }
  }

  function init() {
    loadInitialState();
    renderSpotlight(false);
    updateStarPickerUI(state.selectedRating);
    renderReviewsGrid();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
