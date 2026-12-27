(() => {
  'use strict';

  const STORAGE_KEY = 'dailyui_day25_mylist_v1';

  const SHOWS = [
    {
      id: 'true-detective',
      title: 'True Detective',
      eyebrow: 'NEW SEASON',
      season: 'Season 1 · TV-14',
      genre: 'Drama, Action & Adventure, Suspense',
      category: 'drama',
      match: '86% match',
      synopsis:
        'A 17-year hunt for a serial killer in Louisiana begins with Detectives Rust Cohle (Matthew McConaughey) and Martin Hart (Woody Harrelson) joining the search in this eight-episode anthology series.',
      poster: 'images/poster-true-detective.png',
      backdrop: 'images/bg-true-detective.png',
      cardImage: 'images/poster-true-detective.png',
      previews: ['images/preview-1.png', 'images/preview-2.png', 'images/preview-3.png'],
      inNewReleases: false
    },
    {
      id: 'oitnb',
      title: 'Orange Is New Black',
      eyebrow: 'FINAL SEASON',
      season: 'Season 7 · TV-MA',
      genre: 'Drama, Comedy-Drama',
      category: 'drama',
      match: '94% match',
      synopsis:
        'Piper Chapman adjusts to life beyond Litchfield while the women she left behind navigate shifting alliances, friendship, and resilience inside maximum security.',
      poster: 'images/card-oitnb.png',
      backdrop: 'images/card-oitnb.png',
      cardImage: 'images/card-oitnb.png',
      previews: ['images/card-oitnb.png', 'images/preview-1.png', 'images/preview-2.png'],
      inNewReleases: true
    },
    {
      id: 'stranger-things',
      title: 'Strange Things',
      eyebrow: 'TOP PICK FOR YOU',
      season: 'Season 3 · TV-14',
      genre: 'Sci-Fi, Mystery, Thriller',
      category: 'scifi',
      match: '98% match',
      synopsis:
        'As summer heats up in Hawkins, a new shopping mall conceals a secret underground lab and a familiar shadow from the Upside Down threatens the town once again.',
      poster: 'images/card-stranger-things.png',
      backdrop: 'images/card-stranger-things.png',
      cardImage: 'images/card-stranger-things.png',
      previews: ['images/card-stranger-things.png', 'images/preview-2.png', 'images/preview-3.png'],
      inNewReleases: true
    },
    {
      id: 'chernobyl',
      title: 'Chernobyl',
      eyebrow: 'LIMITED SERIES',
      season: 'Season 1 · TV-MA',
      genre: 'Historical Drama, Suspense',
      category: 'drama',
      match: '99% match',
      synopsis:
        'In April 1986, an explosion at the Chernobyl nuclear power plant becomes one of the world’s worst human-made catastrophes as scientists and first responders race to contain it.',
      poster: 'images/card-chernobyl.png',
      backdrop: 'images/card-chernobyl.png',
      cardImage: 'images/card-chernobyl.png',
      previews: ['images/card-chernobyl.png', 'images/preview-1.png', 'images/preview-3.png'],
      inNewReleases: true
    },
    {
      id: 'what-if',
      title: 'What/If',
      eyebrow: 'NEW SERIES',
      season: 'Season 1 · TV-MA',
      genre: 'Neo-Noir, Thriller, Mystery',
      category: 'scifi',
      match: '82% match',
      synopsis:
        'A cash-strapped San Francisco biotech founder and her husband accept an ethically perilous proposition from a mysterious venture capitalist with hidden motives.',
      poster: 'images/card-what-if.png',
      backdrop: 'images/card-what-if.png',
      cardImage: 'images/card-what-if.png',
      previews: ['images/card-what-if.png', 'images/preview-2.png', 'images/preview-1.png'],
      inNewReleases: true
    }
  ];

  // Safe localStorage helpers
  function readMyList() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }

  function writeMyList(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota/security failures gracefully
    }
  }

  // Application State
  const state = {
    currentShowId: 'true-detective',
    myList: readMyList(),
    filter: 'all',
    searchQuery: '',
    isPlaying: true,
    progressPct: 24,
    playerTimer: null,
    toastTimer: null,
    lastFocusedBeforeModal: null
  };

  // DOM References
  const dom = {
    brandHomeBtn: document.getElementById('brandHomeBtn'),
    browseBtn: document.getElementById('browseBtn'),
    browseLabel: document.getElementById('browseLabel'),
    browseMenu: document.getElementById('browseMenu'),
    myListCount: document.getElementById('myListCount'),
    searchInput: document.getElementById('searchInput'),
    searchToggleBtn: document.getElementById('searchToggleBtn'),
    profileBtn: document.getElementById('profileBtn'),
    heroBackdrop: document.getElementById('heroBackdrop'),
    heroPoster: document.getElementById('heroPoster'),
    heroEyebrow: document.getElementById('heroEyebrow'),
    heroTitle: document.getElementById('heroTitle'),
    heroSeason: document.getElementById('heroSeason'),
    heroGenre: document.getElementById('heroGenre'),
    heroMatch: document.getElementById('heroMatch'),
    heroSynopsis: document.getElementById('heroSynopsis'),
    watchBtn: document.getElementById('watchBtn'),
    myListBtn: document.getElementById('myListBtn'),
    myListIcon: document.getElementById('myListIcon'),
    myListText: document.getElementById('myListText'),
    previewsRow: document.getElementById('previewsRow'),
    releasesHeading: document.getElementById('releasesHeading'),
    releasesTrack: document.getElementById('releasesTrack'),
    tvToast: document.getElementById('tvToast'),
    playerModal: document.getElementById('playerModal'),
    playerBackdrop: document.getElementById('playerBackdrop'),
    playerKicker: document.getElementById('playerKicker'),
    playerTitle: document.getElementById('playerTitle'),
    closePlayerBtn: document.getElementById('closePlayerBtn'),
    playPauseBtn: document.getElementById('playPauseBtn'),
    playerProgressFill: document.getElementById('playerProgressFill'),
    playerElapsed: document.getElementById('playerElapsed')
  };

  function getCurrentShow() {
    return SHOWS.find((s) => s.id === state.currentShowId) || SHOWS[0];
  }

  function showToast(message) {
    if (!dom.tvToast) return;
    dom.tvToast.textContent = message;
    dom.tvToast.hidden = false;
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      dom.tvToast.hidden = true;
    }, 2400);
  }

  function updateMyListButton() {
    const show = getCurrentShow();
    const saved = state.myList.includes(show.id);
    dom.myListBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    dom.myListText.textContent = saved ? 'In My List' : 'Add to My List';
    dom.myListIcon.hidden = saved;
    dom.myListCount.textContent = String(state.myList.length);
  }

  function renderHero() {
    const show = getCurrentShow();
    dom.heroBackdrop.src = show.backdrop;
    dom.heroPoster.src = show.poster;
    dom.heroPoster.alt = `${show.title} Poster`;
    dom.heroEyebrow.textContent = show.eyebrow;
    dom.heroTitle.textContent = show.title;
    dom.heroSeason.textContent = show.season;
    dom.heroGenre.textContent = show.genre;
    dom.heroMatch.textContent = show.match;
    dom.heroSynopsis.textContent = show.synopsis;

    const previewButtons = dom.previewsRow.querySelectorAll('.preview-btn');
    previewButtons.forEach((btn, idx) => {
      const img = btn.querySelector('img');
      if (img && show.previews[idx]) {
        img.src = show.previews[idx];
        img.alt = `${show.title} scene preview ${idx + 1}`;
      }
      btn.setAttribute('aria-label', `Play ${show.title} Clip ${idx + 1}`);
    });

    updateMyListButton();
  }

  function getFilteredShows() {
    const q = state.searchQuery.trim().toLowerCase();
    return SHOWS.filter((show) => {
      if (state.filter === 'mylist') {
        if (!state.myList.includes(show.id)) return false;
      } else if (state.filter === 'drama' || state.filter === 'scifi') {
        if (show.category !== state.filter) return false;
      } else if (!q) {
        if (!show.inNewReleases) return false;
      }

      if (q) {
        const haystack = `${show.title} ${show.genre} ${show.synopsis}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function renderReleases() {
    const items = getFilteredShows();
    dom.releasesTrack.replaceChildren();

    const headingMap = {
      all: state.searchQuery.trim() ? 'Search Results' : 'New Releases',
      drama: 'Drama & Suspense',
      scifi: 'Sci-Fi & Mystery',
      mylist: 'My List'
    };
    dom.releasesHeading.textContent = headingMap[state.filter] || 'New Releases';

    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'releases-empty';
      empty.textContent =
        state.filter === 'mylist'
          ? 'Your list is empty. Select "Add to My List" on any title.'
          : 'No matching shows found.';
      dom.releasesTrack.appendChild(empty);
      return;
    }

    items.forEach((show) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'release-card tv-focusable';
      card.setAttribute('role', 'listitem');
      card.dataset.showId = show.id;
      if (show.id === state.currentShowId) {
        card.classList.add('is-selected');
      }

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'release-thumb-wrap';

      const img = document.createElement('img');
      img.className = 'release-thumb';
      img.src = show.cardImage;
      img.alt = show.title;
      img.width = 352;
      img.height = 216;
      thumbWrap.appendChild(img);

      const title = document.createElement('span');
      title.className = 'release-title';
      title.textContent = show.title;

      card.appendChild(thumbWrap);
      card.appendChild(title);

      card.addEventListener('click', () => {
        state.currentShowId = show.id;
        renderHero();
        renderReleases();
        dom.watchBtn.focus();
        showToast(`Selected ${show.title}`);
      });

      dom.releasesTrack.appendChild(card);
    });
  }

  function toggleMyList() {
    const show = getCurrentShow();
    const exists = state.myList.includes(show.id);
    if (exists) {
      state.myList = state.myList.filter((id) => id !== show.id);
      showToast(`Removed ${show.title} from My List`);
    } else {
      state.myList = [...state.myList, show.id];
      showToast(`Added ${show.title} to My List`);
    }
    writeMyList(state.myList);
    updateMyListButton();
    if (state.filter === 'mylist') {
      renderReleases();
    }
  }

  // Player Modal
  function updatePlayerTime() {
    const totalSecs = 58 * 60 + 20;
    const currentSecs = Math.round((state.progressPct / 100) * totalSecs);
    const mins = String(Math.floor(currentSecs / 60)).padStart(2, '0');
    const secs = String(currentSecs % 60).padStart(2, '0');
    dom.playerElapsed.textContent = `${mins}:${secs}`;
    dom.playerProgressFill.style.width = `${state.progressPct}%`;
  }

  function openPlayer(clipLabel) {
    const show = getCurrentShow();
    state.lastFocusedBeforeModal = document.activeElement;
    state.isPlaying = true;
    state.progressPct = clipLabel ? 8 : 24;
    dom.playerBackdrop.src = show.backdrop;
    dom.playerTitle.textContent = show.title;
    dom.playerKicker.textContent = clipLabel
      ? `PREVIEW CLIP · ${clipLabel}`
      : `NOW PLAYING · ${show.season.split('·')[0].trim().toUpperCase()}`;
    dom.playPauseBtn.textContent = 'Pause';
    updatePlayerTime();

    dom.playerModal.hidden = false;
    window.clearInterval(state.playerTimer);
    state.playerTimer = window.setInterval(() => {
      if (!state.isPlaying) return;
      state.progressPct = state.progressPct >= 99 ? 0 : state.progressPct + 0.5;
      updatePlayerTime();
    }, 1000);

    dom.closePlayerBtn.focus();
  }

  function closePlayer() {
    if (dom.playerModal.hidden) return;
    dom.playerModal.hidden = true;
    window.clearInterval(state.playerTimer);
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === 'function') {
      state.lastFocusedBeforeModal.focus();
    }
  }

  // Browse Menu
  function setBrowseMenuOpen(open) {
    dom.browseBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    dom.browseMenu.hidden = !open;
  }

  dom.browseBtn.addEventListener('click', () => {
    const isOpen = !dom.browseMenu.hidden;
    setBrowseMenuOpen(!isOpen);
  });

  dom.browseMenu.addEventListener('click', (e) => {
    const btn = e.target.closest('.browse-item');
    if (!btn) return;
    state.filter = btn.dataset.filter || 'all';
    dom.browseMenu.querySelectorAll('.browse-item').forEach((item) => {
      item.classList.toggle('is-active', item === btn);
    });
    const labelMap = {
      all: 'Browse',
      drama: 'Drama',
      scifi: 'Sci-Fi',
      mylist: 'My List'
    };
    dom.browseLabel.textContent = labelMap[state.filter] || 'Browse';
    setBrowseMenuOpen(false);
    renderReleases();
  });

  // Search Toggle
  dom.searchToggleBtn.addEventListener('click', () => {
    const willOpen = dom.searchInput.hidden;
    dom.searchInput.hidden = !willOpen;
    dom.searchToggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    if (willOpen) {
      dom.searchInput.focus();
    } else if (dom.searchInput.value) {
      dom.searchInput.value = '';
      state.searchQuery = '';
      renderReleases();
    }
  });

  dom.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderReleases();
  });

  // Header Home & Profile
  dom.brandHomeBtn.addEventListener('click', () => {
    state.currentShowId = 'true-detective';
    state.filter = 'all';
    state.searchQuery = '';
    dom.searchInput.value = '';
    dom.searchInput.hidden = true;
    dom.browseLabel.textContent = 'Browse';
    dom.browseMenu.querySelectorAll('.browse-item').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.filter === 'all');
    });
    renderHero();
    renderReleases();
    showToast('Returned to CouchTV Featured');
  });

  dom.profileBtn.addEventListener('click', () => {
    showToast(`Signed in as Alex · ${state.myList.length} saved in My List`);
  });

  // Hero Controls
  dom.watchBtn.addEventListener('click', () => openPlayer(null));
  dom.myListBtn.addEventListener('click', toggleMyList);

  dom.previewsRow.addEventListener('click', (e) => {
    const btn = e.target.closest('.preview-btn');
    if (!btn) return;
    const idx = Number(btn.dataset.clip || 0) + 1;
    openPlayer(`Scene ${idx}`);
  });

  // Player Controls
  dom.closePlayerBtn.addEventListener('click', closePlayer);
  dom.playerModal.addEventListener('click', (e) => {
    if (e.target === dom.playerModal) closePlayer();
  });
  dom.playPauseBtn.addEventListener('click', () => {
    state.isPlaying = !state.isPlaying;
    dom.playPauseBtn.textContent = state.isPlaying ? 'Pause' : 'Play';
  });

  // Close Browse Menu on outside click
  document.addEventListener('click', (e) => {
    if (!dom.browseMenu.hidden && !e.target.closest('.browse-wrap')) {
      setBrowseMenuOpen(false);
    }
  });

  // TV Remote / D-Pad Keyboard Navigation
  function getVisibleFocusables() {
    if (!dom.playerModal.hidden) {
      return [dom.closePlayerBtn, dom.playPauseBtn];
    }
    return Array.from(document.querySelectorAll('.tv-focusable')).filter(
      (el) => !el.hidden && el.offsetParent !== null
    );
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!dom.playerModal.hidden) {
        e.preventDefault();
        closePlayer();
        return;
      }
      if (!dom.browseMenu.hidden) {
        e.preventDefault();
        setBrowseMenuOpen(false);
        dom.browseBtn.focus();
        return;
      }
      if (!dom.searchInput.hidden) {
        e.preventDefault();
        dom.searchInput.value = '';
        state.searchQuery = '';
        dom.searchInput.hidden = true;
        dom.searchToggleBtn.setAttribute('aria-expanded', 'false');
        renderReleases();
        dom.searchToggleBtn.focus();
        return;
      }
    }

    if (document.activeElement === dom.searchInput && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      return;
    }

    if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
      const items = getVisibleFocusables();
      if (!items.length) return;
      e.preventDefault();
      const idx = items.indexOf(document.activeElement);
      const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      const nextIdx = idx === -1 ? 0 : (idx + delta + items.length) % items.length;
      const target = items[nextIdx];
      target.focus({ preventScroll: false });
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  });

  // Initial Render
  renderHero();
  renderReleases();
})();
