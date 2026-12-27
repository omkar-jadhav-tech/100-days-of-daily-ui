(() => {
  'use strict';

  const STORAGE_KEY = 'day22-spotlight-recent-v1';
  const DEFAULT_RECENT = ['Figma', 'Design Tokens', 'Focus Mode'];
  const MAX_RECENT = 6;

  const CATEGORY_META = {
    apps: { label: 'Apps', singular: 'Application', tone: 'tone-blue', actionVerb: 'Open App' },
    files: { label: 'Files', singular: 'File', tone: 'tone-indigo', actionVerb: 'Open in Finder' },
    actions: { label: 'Actions', singular: 'Action', tone: 'tone-green', actionVerb: 'Run Action' },
    docs: { label: 'Docs', singular: 'Documentation', tone: 'tone-amber', actionVerb: 'Open Docs' }
  };

  const ICON_PATHS = {
    safari: [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } },
      { tag: 'polygon', attrs: { points: '15.8,8.2 13.5,13.5 8.2,15.8 10.5,10.5' } }
    ],
    code: [
      { tag: 'polyline', attrs: { points: '8 8 3 12 8 16' } },
      { tag: 'polyline', attrs: { points: '16 8 21 12 16 16' } },
      { tag: 'line', attrs: { x1: '14', y1: '5', x2: '10', y2: '19' } }
    ],
    layers: [
      { tag: 'polygon', attrs: { points: '12 3 3 8 12 13 21 8 12 3' } },
      { tag: 'polyline', attrs: { points: '3 13 12 18 21 13' } },
      { tag: 'polyline', attrs: { points: '3 17.5 12 22.5 21 17.5' } }
    ],
    sliders: [
      { tag: 'line', attrs: { x1: '4', y1: '7', x2: '20', y2: '7' } },
      { tag: 'circle', attrs: { cx: '9', cy: '7', r: '2.2', fill: 'currentColor' } },
      { tag: 'line', attrs: { x1: '4', y1: '17', x2: '20', y2: '17' } },
      { tag: 'circle', attrs: { cx: '15', cy: '17', r: '2.2', fill: 'currentColor' } }
    ],
    note: [
      { tag: 'path', attrs: { d: 'M6 4h9l5 5v11a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V5.5A1.5 1.5 0 0 1 6 4z' } },
      { tag: 'polyline', attrs: { points: '15 4 15 9 20 9' } },
      { tag: 'line', attrs: { x1: '8.5', y1: '13.5', x2: '15.5', y2: '13.5' } },
      { tag: 'line', attrs: { x1: '8.5', y1: '17', x2: '13', y2: '17' } }
    ],
    deck: [
      { tag: 'rect', attrs: { x: '3.5', y: '5', width: '17', height: '12', rx: '2.2' } },
      { tag: 'line', attrs: { x1: '8', y1: '20', x2: '16', y2: '20' } },
      { tag: 'line', attrs: { x1: '12', y1: '17', x2: '12', y2: '20' } }
    ],
    braces: [
      { tag: 'path', attrs: { d: 'M8 4.5C6.5 4.5 6 5.5 6 7v3.2c0 1.1-.8 1.8-1.8 1.8 1 0 1.8.7 1.8 1.8V17c0 1.5.5 2.5 2 2.5' } },
      { tag: 'path', attrs: { d: 'M16 4.5c1.5 0 2 1 2 2.5v3.2c0 1.1.8 1.8 1.8 1.8-1 0-1.8.7-1.8 1.8V17c0 1.5-.5 2.5-2 2.5' } }
    ],
    file: [
      { tag: 'path', attrs: { d: 'M6.5 3.5h8l4.5 4.5v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V5a1.5 1.5 0 0 1 1.5-1.5z' } },
      { tag: 'polyline', attrs: { points: '14.5 3.5 14.5 8 19 8' } }
    ],
    moon: [
      { tag: 'path', attrs: { d: 'M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z' } }
    ],
    spark: [
      { tag: 'path', attrs: { d: 'M12 3v4M12 17v4M3 12h4M17 12h4M5.8 5.8l2.8 2.8M15.4 15.4l2.8 2.8M18.2 5.8l-2.8 2.8M8.6 15.4l-2.8 2.8' } }
    ],
    share: [
      { tag: 'path', attrs: { d: 'M12 15V4' } },
      { tag: 'polyline', attrs: { points: '7.5 8.5 12 4 16.5 8.5' } },
      { tag: 'path', attrs: { d: 'M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4' } }
    ],
    lock: [
      { tag: 'rect', attrs: { x: '5', y: '11', width: '14', height: '9.5', rx: '2.2' } },
      { tag: 'path', attrs: { d: 'M8 11V7.5a4 4 0 0 1 8 0V11' } }
    ],
    book: [
      { tag: 'path', attrs: { d: 'M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16.5H7a2.5 2.5 0 0 0-2.5 2.5V5.5z' } },
      { tag: 'path', attrs: { d: 'M4.5 19.5A2.5 2.5 0 0 1 7 17h12.5' } }
    ]
  };

  const DATASET = [
    {
      id: 'app-safari',
      category: 'apps',
      title: 'Safari',
      subtitle: 'Web Browser · Tab Groups & Passkeys',
      path: '/Applications/Safari.app',
      badge: 'App',
      icon: 'safari',
      description: 'Fast, energy-efficient browser with intelligent tracking prevention, Profiles, and iCloud Tabs.',
      meta: [
        { label: 'Version', value: '18.2 (20620)' },
        { label: 'Size', value: '42.8 MB' },
        { label: 'Last Used', value: 'Today, 10:14' },
        { label: 'Kind', value: 'Universal App' }
      ],
      tags: ['Browser', 'WebKit', 'iCloud', 'Passkeys']
    },
    {
      id: 'app-xcode',
      category: 'apps',
      title: 'Xcode',
      subtitle: 'Developer IDE · Swift 6 & Previews',
      path: '/Applications/Xcode.app',
      badge: 'App',
      icon: 'code',
      description: 'Build, test, and profile macOS, iOS, and visionOS apps with live SwiftUI canvas previews.',
      meta: [
        { label: 'Version', value: '16.2 (16C5032a)' },
        { label: 'Size', value: '11.4 GB' },
        { label: 'Last Used', value: 'Today, 09:05' },
        { label: 'SDK', value: 'macOS 15.2' }
      ],
      tags: ['Swift', 'SwiftUI', 'Instruments', 'Simulator']
    },
    {
      id: 'app-figma',
      category: 'apps',
      title: 'Figma',
      subtitle: 'Interface Design & Prototyping',
      path: '/Applications/Figma.app',
      badge: 'App',
      icon: 'layers',
      description: 'Multiplayer UI design tool with variables, auto layout, Dev Mode inspection, and shared libraries.',
      meta: [
        { label: 'Version', value: '124.7.2' },
        { label: 'Size', value: '318 MB' },
        { label: 'Last Used', value: 'Just now' },
        { label: 'Workspace', value: 'Daily UI 013–027' }
      ],
      tags: ['Design', 'Components', 'Tokens', 'UI Kit']
    },
    {
      id: 'app-settings',
      category: 'apps',
      title: 'System Settings',
      subtitle: 'Preferences · Displays, Focus & Security',
      path: '/System/Applications/System Settings.app',
      badge: 'System',
      icon: 'sliders',
      description: 'Manage Wi-Fi, Bluetooth accessories, Appearance, Apple Intelligence, and Touch ID preferences.',
      meta: [
        { label: 'Version', value: '15.3' },
        { label: 'Size', value: '24.1 MB' },
        { label: 'Last Used', value: 'Yesterday' },
        { label: 'Kind', value: 'System App' }
      ],
      tags: ['Preferences', 'Privacy', 'Displays', 'Network']
    },
    {
      id: 'app-notes',
      category: 'apps',
      title: 'Notes',
      subtitle: 'Quick Notes, Checklists & Scans',
      path: '/System/Applications/Notes.app',
      badge: 'App',
      icon: 'note',
      description: 'Capture ideas with math notes, collapsible headings, document scanning, and instant Spotlight lookup.',
      meta: [
        { label: 'Version', value: '4.11' },
        { label: 'Size', value: '19.4 MB' },
        { label: 'Notes', value: '142 synced' },
        { label: 'Shortcut', value: 'Fn + Q' }
      ],
      tags: ['Writing', 'Checklist', 'iCloud', 'Quick Note']
    },
    {
      id: 'file-roadmap',
      category: 'files',
      title: 'Q4 Product Roadmap.key',
      subtitle: 'Keynote Deck · ~/Documents/Strategy',
      path: '~/Documents/Strategy/Q4 Product Roadmap.key',
      badge: '14.8 MB',
      icon: 'deck',
      previewImage: 'images/roadmap-preview.svg',
      previewAlt: 'Preview slide of Q4 Product Roadmap timeline bars',
      description: 'Executive milestone presentation covering Q4 release phases, Spotlight search latency goals, and design QA.',
      meta: [
        { label: 'Format', value: 'Keynote (.key)' },
        { label: 'Size', value: '14.8 MB' },
        { label: 'Modified', value: 'Today, 09:42' },
        { label: 'Slides', value: '28 slides' }
      ],
      tags: ['Roadmap', 'Strategy', 'Keynote', 'Q4']
    },
    {
      id: 'file-tokens',
      category: 'files',
      title: 'Design Tokens.json',
      subtitle: 'Token Manifest · ~/Projects/DesignSystem',
      path: '~/Projects/DesignSystem/Design Tokens.json',
      badge: '48 KB',
      icon: 'braces',
      previewImage: 'images/tokens-preview.svg',
      previewAlt: 'Preview swatch sheet for Apple Light color and typography tokens',
      description: 'Canonical Apple Light palette (#F5F5F7, #0071E3, #1D1D1F), frosted glass blur radii, and spacing scale.',
      meta: [
        { label: 'Format', value: 'JSON Tokens' },
        { label: 'Size', value: '48 KB' },
        { label: 'Modified', value: 'Yesterday, 18:15' },
        { label: 'Tokens', value: '124 variables' }
      ],
      tags: ['Design Tokens', 'Color', 'Typography', 'JSON']
    },
    {
      id: 'file-uikit',
      category: 'files',
      title: 'iOS 26 UI Kit.fig',
      subtitle: 'Figma Archive · ~/Design/Libraries',
      path: '~/Design/Libraries/iOS 26 UI Kit.fig',
      badge: '62.4 MB',
      icon: 'file',
      previewImage: 'images/file-icon.svg',
      previewAlt: 'Document preview thumbnail for iOS 26 UI Kit',
      description: 'Production-ready sheets, search bars, tab bars, and SF Symbols component variants for light surfaces.',
      meta: [
        { label: 'Format', value: 'Figma (.fig)' },
        { label: 'Size', value: '62.4 MB' },
        { label: 'Modified', value: 'Dec 24, 15:20' },
        { label: 'Components', value: '310 variants' }
      ],
      tags: ['UI Kit', 'Figma', 'Components', 'iOS']
    },
    {
      id: 'file-checklist',
      category: 'files',
      title: 'Release Checklist.md',
      subtitle: 'Markdown Spec · ~/Engineering/Specs',
      path: '~/Engineering/Specs/Release Checklist.md',
      badge: '12 KB',
      icon: 'file',
      previewImage: 'images/file-icon.svg',
      previewAlt: 'Document preview thumbnail for Release Checklist markdown file',
      description: 'Pre-flight verification steps covering 320px/390px/1440px responsive QA, keyboard flow, and reduced motion.',
      meta: [
        { label: 'Format', value: 'Markdown (.md)' },
        { label: 'Size', value: '12 KB' },
        { label: 'Modified', value: 'Dec 22, 11:08' },
        { label: 'Checks', value: '18 items' }
      ],
      tags: ['Release', 'QA', 'Accessibility', 'Markdown']
    },
    {
      id: 'action-focus',
      category: 'actions',
      title: 'Toggle Focus Mode',
      subtitle: 'System Shortcut · Silence non-urgent alerts',
      path: 'Shortcuts › System › Focus Mode',
      badge: 'Shortcut',
      icon: 'moon',
      actionType: 'toggle-focus',
      description: 'Immediately switches Do Not Disturb / Work Focus state and updates the Spotlight status indicator.',
      meta: [
        { label: 'Trigger', value: 'Shortcuts App' },
        { label: 'Scope', value: 'All Devices' },
        { label: 'Duration', value: 'Until turned off' },
        { label: 'Latency', value: 'Instant' }
      ],
      tags: ['Focus', 'Do Not Disturb', 'Productivity', 'Shortcut']
    },
    {
      id: 'action-new-note',
      category: 'actions',
      title: 'Create New Note',
      subtitle: 'Quick Action · Opens a blank note in iCloud',
      path: 'Notes › Quick Action › New Note',
      badge: '⌘N',
      icon: 'spark',
      actionType: 'new-note',
      description: 'Creates an untitled note in your default iCloud folder ready for keyboard capture.',
      meta: [
        { label: 'App', value: 'Apple Notes' },
        { label: 'Shortcut', value: '⌘N' },
        { label: 'Folder', value: 'iCloud · Notes' },
        { label: 'Sync', value: 'Enabled' }
      ],
      tags: ['Note', 'Capture', 'Create', 'Quick Action']
    },
    {
      id: 'action-airdrop',
      category: 'actions',
      title: 'AirDrop File',
      subtitle: 'Instant Share · Send to nearby Apple devices',
      path: 'Finder › AirDrop › Nearby',
      badge: '⇧⌘R',
      icon: 'share',
      actionType: 'airdrop',
      description: 'Opens AirDrop discovery sheet to transfer selected assets over peer-to-peer Wi-Fi & Bluetooth.',
      meta: [
        { label: 'Receiving', value: 'Contacts Only' },
        { label: 'Shortcut', value: '⇧⌘R' },
        { label: 'Transport', value: 'AWDL High-Speed' },
        { label: 'Status', value: 'Ready' }
      ],
      tags: ['AirDrop', 'Share', 'Finder', 'Wireless']
    },
    {
      id: 'action-lock',
      category: 'actions',
      title: 'Lock Screen',
      subtitle: 'Security Action · Require Touch ID to resume',
      path: 'Control Center › Lock Screen',
      badge: '⌃⌘Q',
      icon: 'lock',
      actionType: 'lock-screen',
      description: 'Locks the current macOS session immediately while preserving background Spotlight indexing.',
      meta: [
        { label: 'Shortcut', value: '⌃⌘Q' },
        { label: 'Unlock', value: 'Touch ID / Watch' },
        { label: 'Security', value: 'FileVault Active' },
        { label: 'Trigger', value: 'Immediate' }
      ],
      tags: ['Security', 'Lock', 'Touch ID', 'Privacy']
    },
    {
      id: 'doc-hig-type',
      category: 'docs',
      title: 'Apple HIG Typography Docs',
      subtitle: 'Human Interface Guidelines · SF Pro & Scale',
      path: 'developer.apple.com/design/hig/typography',
      badge: 'HIG',
      icon: 'book',
      description: 'Guidance on weight hierarchy, Dynamic Type sizing, tabular numbers, and contrast ratios on light glass.',
      meta: [
        { label: 'Source', value: 'Apple HIG' },
        { label: 'Topic', value: 'Typography' },
        { label: 'Updated', value: '2026 Edition' },
        { label: 'Read Time', value: '6 min' }
      ],
      tags: ['HIG', 'Typography', 'SF Pro', 'Design']
    },
    {
      id: 'doc-swiftui-layout',
      category: 'docs',
      title: 'SwiftUI Layout Guide',
      subtitle: 'Developer Docs · Adaptive Stacks & Grids',
      path: 'developer.apple.com/documentation/swiftui/layout',
      badge: 'Guide',
      icon: 'book',
      description: 'Best practices for container-relative sizing, safe areas, and fluid desktop-to-mobile breakpoints.',
      meta: [
        { label: 'Framework', value: 'SwiftUI 6' },
        { label: 'Topic', value: 'Layout System' },
        { label: 'Updated', value: 'Dec 2026' },
        { label: 'Read Time', value: '9 min' }
      ],
      tags: ['SwiftUI', 'Layout', 'Responsive', 'Grid']
    },
    {
      id: 'doc-spotlight-index',
      category: 'docs',
      title: 'Spotlight Indexing Guide',
      subtitle: 'Core Spotlight · Ranking & Searchable Items',
      path: 'developer.apple.com/documentation/corespotlight',
      badge: 'API',
      icon: 'book',
      description: 'Structuring CSSearchableItem attributes, semantic keywords, and prefix matching for sub-16ms search.',
      meta: [
        { label: 'Framework', value: 'CoreSpotlight' },
        { label: 'Topic', value: 'Indexing API' },
        { label: 'Updated', value: 'Nov 2026' },
        { label: 'Read Time', value: '7 min' }
      ],
      tags: ['Spotlight', 'Search', 'Indexing', 'API']
    }
  ];

  // State
  const state = {
    query: '',
    filter: 'all',
    selectedId: DATASET[0].id,
    focusModeOn: false,
    recent: loadRecentSearches()
  };

  // DOM References
  const searchInput = document.getElementById('search-input');
  const clearBtn = document.getElementById('clear-btn');
  const shortcutBtn = document.getElementById('shortcut-btn');
  const shortcutMod = document.getElementById('shortcut-mod');
  const filterTabs = Array.from(document.querySelectorAll('.filter-pill'));
  const recentBar = document.getElementById('recent-bar');
  const recentChipsEl = document.getElementById('recent-chips');
  const recentClearBtn = document.getElementById('recent-clear-btn');
  const resultsList = document.getElementById('results-list');
  const emptyState = document.getElementById('empty-state');
  const emptyTitle = document.getElementById('empty-title');
  const emptyCopy = document.getElementById('empty-copy');
  const emptyResetBtn = document.getElementById('empty-reset-btn');
  const previewPane = document.getElementById('preview-pane');
  const resultSummary = document.getElementById('result-summary');
  const focusBadge = document.getElementById('focus-badge');
  const srAnnouncer = document.getElementById('sr-announcer');
  const toastEl = document.getElementById('toast');
  const toastIconEl = document.getElementById('toast-icon');
  const toastMessageEl = document.getElementById('toast-message');

  let toastTimer = null;

  // Platform shortcut badge label
  const isApplePlatform = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  if (!isApplePlatform && shortcutMod) {
    shortcutMod.textContent = 'Ctrl ';
  }

  function loadRecentSearches() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        return [...DEFAULT_RECENT];
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => typeof item === 'string' && item.trim().length > 0).slice(0, MAX_RECENT);
      }
    } catch (_err) {
      // Safe fallback when storage is unavailable
    }
    return [...DEFAULT_RECENT];
  }

  function saveRecentSearches(items) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_err) {
      // Ignore storage quota or private mode failures
    }
  }

  function addRecentSearch(term) {
    const clean = term.trim();
    if (!clean) return;
    const deduped = state.recent.filter((entry) => entry.toLowerCase() !== clean.toLowerCase());
    state.recent = [clean, ...deduped].slice(0, MAX_RECENT);
    saveRecentSearches(state.recent);
    renderRecentBar();
  }

  function removeRecentSearch(term) {
    state.recent = state.recent.filter((entry) => entry !== term);
    saveRecentSearches(state.recent);
    renderRecentBar();
  }

  function clearRecentSearches() {
    state.recent = [];
    saveRecentSearches(state.recent);
    renderRecentBar();
    showToast('Recent searches cleared', 'spark');
  }

  // Safe SVG Element Builder (only uses static ICON_PATHS)
  function createSvgIcon(iconName, size = 18) {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const shapes = ICON_PATHS[iconName] || ICON_PATHS.file;
    shapes.forEach((shape) => {
      const node = document.createElementNS(SVG_NS, shape.tag);
      Object.entries(shape.attrs).forEach(([key, val]) => {
        node.setAttribute(key, val);
      });
      svg.appendChild(node);
    });

    return svg;
  }

  // Safe text highlighter using TextNodes and <mark>
  function appendHighlightedText(container, text, query) {
    const trimmed = query.trim();
    if (!trimmed) {
      container.appendChild(document.createTextNode(text));
      return;
    }

    const lowerText = text.toLowerCase();
    const lowerQuery = trimmed.toLowerCase();
    let cursor = 0;
    let matchIndex = lowerText.indexOf(lowerQuery, cursor);

    if (matchIndex === -1) {
      container.appendChild(document.createTextNode(text));
      return;
    }

    while (matchIndex !== -1) {
      if (matchIndex > cursor) {
        container.appendChild(document.createTextNode(text.slice(cursor, matchIndex)));
      }
      const mark = document.createElement('mark');
      mark.className = 'search-mark';
      mark.textContent = text.slice(matchIndex, matchIndex + trimmed.length);
      container.appendChild(mark);

      cursor = matchIndex + trimmed.length;
      matchIndex = lowerText.indexOf(lowerQuery, cursor);
    }

    if (cursor < text.length) {
      container.appendChild(document.createTextNode(text.slice(cursor)));
    }
  }

  function matchesQuery(item, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      item.title,
      item.subtitle,
      item.path,
      item.description,
      CATEGORY_META[item.category].label,
      ...item.tags
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  }

  function scoreMatch(item, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return 0;
    const title = item.title.toLowerCase();
    if (title === q) return 4;
    if (title.startsWith(q)) return 3;
    if (title.includes(q)) return 2;
    return 1;
  }

  function getFilteredItems(categoryOverride = state.filter) {
    const matched = DATASET.filter((item) => {
      const catOk = categoryOverride === 'all' || item.category === categoryOverride;
      return catOk && matchesQuery(item, state.query);
    });

    if (state.query.trim()) {
      matched.sort((a, b) => scoreMatch(b, state.query) - scoreMatch(a, state.query));
    }
    return matched;
  }

  function updateCategoryCounts() {
    const counts = { all: 0, apps: 0, files: 0, actions: 0, docs: 0 };
    DATASET.forEach((item) => {
      if (matchesQuery(item, state.query)) {
        counts.all += 1;
        counts[item.category] += 1;
      }
    });

    filterTabs.forEach((tab) => {
      const filter = tab.dataset.filter;
      const countEl = tab.querySelector('.pill-count');
      if (countEl && Object.prototype.hasOwnProperty.call(counts, filter)) {
        countEl.textContent = String(counts[filter]);
      }
      const isActive = filter === state.filter;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });
  }

  function renderRecentBar() {
    recentChipsEl.replaceChildren();
    if (state.recent.length === 0) {
      recentBar.hidden = true;
      return;
    }

    recentBar.hidden = false;
    state.recent.forEach((term) => {
      const chip = document.createElement('div');
      chip.className = 'recent-chip';

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'recent-chip-trigger';
      trigger.textContent = term;
      trigger.addEventListener('click', () => {
        state.query = term;
        searchInput.value = term;
        updateView();
        searchInput.focus();
      });

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'recent-chip-remove';
      removeBtn.setAttribute('aria-label', `Remove ${term} from recent searches`);
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        removeRecentSearch(term);
      });

      chip.appendChild(trigger);
      chip.appendChild(removeBtn);
      recentChipsEl.appendChild(chip);
    });
  }

  function renderResults(items) {
    resultsList.replaceChildren();

    if (items.length === 0) {
      resultsList.hidden = true;
      emptyState.hidden = false;
      searchInput.setAttribute('aria-activedescendant', '');

      const queryText = state.query.trim();
      if (queryText) {
        emptyTitle.textContent = `No results for “${queryText}”`;
        emptyCopy.textContent = 'Try another keyword or clear your active category filter.';
      } else {
        emptyTitle.textContent = 'No items in this category';
        emptyCopy.textContent = 'Switch back to All to inspect every app, file, action, and doc.';
      }
      return;
    }

    resultsList.hidden = false;
    emptyState.hidden = true;

    const ensureSelected = items.some((item) => item.id === state.selectedId);
    if (!ensureSelected) {
      state.selectedId = items[0].id;
    }

    const showGroups = state.filter === 'all' && !state.query.trim();
    let lastCategory = null;

    items.forEach((item) => {
      if (showGroups && item.category !== lastCategory) {
        lastCategory = item.category;
        const groupLabel = document.createElement('div');
        groupLabel.className = 'results-group-label';
        groupLabel.textContent = CATEGORY_META[item.category].label;
        resultsList.appendChild(groupLabel);
      }

      const isSelected = item.id === state.selectedId;
      const catMeta = CATEGORY_META[item.category];

      const row = document.createElement('button');
      row.type = 'button';
      row.id = `result-${item.id}`;
      row.className = `result-item${isSelected ? ' is-selected' : ''}`;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(isSelected));
      row.dataset.id = item.id;

      const iconWrap = document.createElement('span');
      iconWrap.className = `result-icon-badge ${catMeta.tone}`;
      iconWrap.appendChild(createSvgIcon(item.icon, 18));

      const textWrap = document.createElement('span');
      textWrap.className = 'result-text';

      const titleEl = document.createElement('span');
      titleEl.className = 'result-title';
      appendHighlightedText(titleEl, item.title, state.query);

      const subtitleEl = document.createElement('span');
      subtitleEl.className = 'result-subtitle';
      appendHighlightedText(subtitleEl, item.subtitle, state.query);

      textWrap.appendChild(titleEl);
      textWrap.appendChild(subtitleEl);

      const badgeEl = document.createElement('span');
      badgeEl.className = 'result-meta-badge num';
      badgeEl.textContent = item.badge;

      row.appendChild(iconWrap);
      row.appendChild(textWrap);
      row.appendChild(badgeEl);

      row.addEventListener('click', () => {
        if (state.selectedId === item.id) {
          executeItem(item);
        } else {
          selectItem(item.id, false);
        }
      });

      row.addEventListener('dblclick', () => {
        executeItem(item);
      });

      resultsList.appendChild(row);
    });

    searchInput.setAttribute('aria-activedescendant', `result-${state.selectedId}`);
  }

  function renderPreview(items) {
    previewPane.replaceChildren();
    const item = items.find((entry) => entry.id === state.selectedId);

    if (!item) {
      const emptyPreview = document.createElement('div');
      emptyPreview.className = 'preview-empty';
      emptyPreview.textContent = 'Select a search result to inspect details and quick actions.';
      previewPane.appendChild(emptyPreview);
      return;
    }

    const catMeta = CATEGORY_META[item.category];
    const card = document.createElement('div');
    card.className = 'preview-card';

    // Hero block
    const hero = document.createElement('div');
    hero.className = 'preview-hero';

    if (item.previewImage) {
      const img = document.createElement('img');
      img.className = 'preview-thumb-img';
      img.src = item.previewImage;
      img.alt = item.previewAlt || item.title;
      img.width = 240;
      img.height = 140;
      hero.appendChild(img);
    } else {
      const largeIcon = document.createElement('div');
      largeIcon.className = `preview-large-icon ${catMeta.tone}`;
      largeIcon.appendChild(createSvgIcon(item.icon, 30));
      hero.appendChild(largeIcon);
    }

    const catChip = document.createElement('span');
    catChip.className = `preview-category-chip ${catMeta.tone}`;
    catChip.textContent = catMeta.singular;

    const title = document.createElement('h2');
    title.className = 'preview-title';
    title.textContent = item.title;

    const path = document.createElement('p');
    path.className = 'preview-path';
    path.textContent = item.path;

    hero.appendChild(catChip);
    hero.appendChild(title);
    hero.appendChild(path);

    // Description
    const desc = document.createElement('p');
    desc.className = 'preview-description';
    desc.textContent = item.description;

    // Metadata grid
    const metaGrid = document.createElement('div');
    metaGrid.className = 'preview-meta-grid';
    item.meta.forEach((entry) => {
      const cell = document.createElement('div');
      cell.className = 'meta-cell';

      const label = document.createElement('span');
      label.className = 'meta-label';
      label.textContent = entry.label;

      const value = document.createElement('span');
      value.className = 'meta-value';
      value.textContent = entry.value;

      cell.appendChild(label);
      cell.appendChild(value);
      metaGrid.appendChild(cell);
    });

    // Tags
    const tagsWrap = document.createElement('div');
    tagsWrap.className = 'preview-tags';
    item.tags.forEach((tag) => {
      const tagEl = document.createElement('span');
      tagEl.className = 'preview-tag';
      tagEl.textContent = tag;
      tagsWrap.appendChild(tagEl);
    });

    // Actions row
    const actionsRow = document.createElement('div');
    actionsRow.className = 'preview-actions';

    const primaryBtn = document.createElement('button');
    primaryBtn.type = 'button';
    primaryBtn.className = 'primary-action-btn';

    const primaryLabel = document.createElement('span');
    if (item.actionType === 'toggle-focus') {
      primaryLabel.textContent = state.focusModeOn ? 'Turn Focus Off' : 'Turn Focus On';
    } else {
      primaryLabel.textContent = catMeta.actionVerb;
    }

    const kbdHint = document.createElement('kbd');
    kbdHint.className = 'action-kbd';
    kbdHint.textContent = '⏎';

    primaryBtn.appendChild(primaryLabel);
    primaryBtn.appendChild(kbdHint);
    primaryBtn.addEventListener('click', () => executeItem(item));

    const secondaryBtn = document.createElement('button');
    secondaryBtn.type = 'button';
    secondaryBtn.className = 'secondary-action-btn';
    secondaryBtn.textContent = 'Copy Path';
    secondaryBtn.addEventListener('click', () => copyItemPath(item));

    actionsRow.appendChild(primaryBtn);
    actionsRow.appendChild(secondaryBtn);

    card.appendChild(hero);
    card.appendChild(desc);
    card.appendChild(metaGrid);
    card.appendChild(tagsWrap);
    card.appendChild(actionsRow);
    previewPane.appendChild(card);
  }

  function selectItem(id, shouldScroll = true) {
    state.selectedId = id;
    const rows = Array.from(resultsList.querySelectorAll('.result-item'));
    let activeRow = null;

    rows.forEach((row) => {
      const selected = row.dataset.id === id;
      row.classList.toggle('is-selected', selected);
      row.setAttribute('aria-selected', String(selected));
      if (selected) activeRow = row;
    });

    if (activeRow) {
      searchInput.setAttribute('aria-activedescendant', activeRow.id);
      if (shouldScroll) {
        activeRow.scrollIntoView({ block: 'nearest' });
      }
    }

    const currentItems = getFilteredItems();
    renderPreview(currentItems);
  }

  function executeItem(item) {
    const queryToSave = state.query.trim() || item.title;
    addRecentSearch(queryToSave);

    if (item.actionType === 'toggle-focus') {
      state.focusModeOn = !state.focusModeOn;
      focusBadge.hidden = !state.focusModeOn;
      renderPreview(getFilteredItems());
      showToast(
        state.focusModeOn ? 'Focus Mode enabled — alerts silenced' : 'Focus Mode turned off',
        'moon'
      );
      return;
    }

    if (item.actionType === 'new-note') {
      showToast('Created new iCloud Note', 'note');
      return;
    }

    if (item.actionType === 'airdrop') {
      showToast('AirDrop scanning for nearby Apple devices…', 'share');
      return;
    }

    if (item.actionType === 'lock-screen') {
      showToast('Lock Screen triggered · Touch ID required', 'lock');
      return;
    }

    if (item.category === 'apps') {
      showToast(`Launching ${item.title}…`, item.icon);
    } else if (item.category === 'files') {
      showToast(`Opening ${item.title}`, item.icon);
    } else {
      showToast(`Opening ${item.title}`, 'book');
    }
  }

  function copyItemPath(item) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(item.path).then(
        () => showToast(`Copied ${item.path}`, 'file'),
        () => showToast(`Path ready: ${item.path}`, 'file')
      );
    } else {
      showToast(`Path: ${item.path}`, 'file');
    }
  }

  function showToast(message, iconName = 'spark') {
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }

    toastIconEl.replaceChildren(createSvgIcon(iconName, 16));
    toastMessageEl.textContent = message;
    toastEl.hidden = false;

    // Restart entry animation cleanly
    toastEl.style.animation = 'none';
    void toastEl.offsetWidth;
    toastEl.style.animation = '';

    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  function updateView() {
    const hasQuery = state.query.length > 0;
    clearBtn.hidden = !hasQuery;

    updateCategoryCounts();
    const items = getFilteredItems();
    renderResults(items);
    renderPreview(items);

    const countText = items.length === 1 ? '1 result' : `${items.length} results`;
    resultSummary.textContent = countText;
    srAnnouncer.textContent = `${countText} shown${state.filter !== 'all' ? ` in ${CATEGORY_META[state.filter].label}` : ''}.`;
  }

  function moveSelection(delta) {
    const items = getFilteredItems();
    if (items.length === 0) return;

    const currentIndex = items.findIndex((item) => item.id === state.selectedId);
    const nextIndex = currentIndex === -1
      ? 0
      : (currentIndex + delta + items.length) % items.length;

    selectItem(items[nextIndex].id, true);
  }

  function resetSearchAndFilters() {
    state.query = '';
    state.filter = 'all';
    searchInput.value = '';
    updateView();
    searchInput.focus();
  }

  // Event Listeners
  searchInput.addEventListener('input', (event) => {
    state.query = event.target.value;
    updateView();
  });

  clearBtn.addEventListener('click', () => {
    state.query = '';
    searchInput.value = '';
    updateView();
    searchInput.focus();
  });

  shortcutBtn.addEventListener('click', () => {
    searchInput.focus();
    searchInput.select();
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const nextFilter = tab.dataset.filter;
      if (!nextFilter || nextFilter === state.filter) return;
      state.filter = nextFilter;
      updateView();
    });
  });

  recentClearBtn.addEventListener('click', clearRecentSearches);
  emptyResetBtn.addEventListener('click', resetSearchAndFilters);

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      searchInput.focus();
      searchInput.select();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveSelection(1);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveSelection(-1);
      return;
    }

    if (event.key === 'Escape') {
      if (state.query.length > 0) {
        event.preventDefault();
        state.query = '';
        searchInput.value = '';
        updateView();
        searchInput.focus();
      } else if (state.filter !== 'all') {
        event.preventDefault();
        state.filter = 'all';
        updateView();
      }
      return;
    }

    if (event.key === 'Enter' && document.activeElement === searchInput) {
      const items = getFilteredItems();
      const activeItem = items.find((entry) => entry.id === state.selectedId);
      if (activeItem) {
        event.preventDefault();
        executeItem(activeItem);
      }
    }
  });

  // Initial Render
  renderRecentBar();
  updateView();
})();
