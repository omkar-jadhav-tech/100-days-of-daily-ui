(() => {
  'use strict';

  const STORAGE_KEY = 'dailyui_day27_dropdown_v1';

  const CATALOG = [
    { id: 'design-system', group: 'Labels', name: 'Design System', meta: 'Tokens & UI Kit', color: '#0071E3' },
    { id: 'frontend-core', group: 'Labels', name: 'Frontend Core', meta: 'Web platform', color: '#5856D6' },
    { id: 'qa-release', group: 'Labels', name: 'QA & Release', meta: 'Verification gate', color: '#34C759' },
    { id: 'accessibility', group: 'Labels', name: 'Accessibility', meta: 'WCAG AA audit', color: '#FF9500' },
    { id: 'maya-chen', group: 'Team', name: 'Maya Chen', meta: 'Staff Product Designer', color: '#AF52DE' },
    { id: 'liam-patel', group: 'Team', name: 'Liam Patel', meta: 'Design Engineer', color: '#007AFF' },
    { id: 'sofia-rossi', group: 'Team', name: 'Sofia Rossi', meta: 'UX Researcher', color: '#FF2D55' }
  ];

  const DEFAULT_SELECTED = ['design-system', 'maya-chen'];

  const labelsDropdown = document.getElementById('labelsDropdown');
  const labelsTrigger = document.getElementById('labelsTrigger');
  const labelsPopover = document.getElementById('labelsPopover');
  const selectedChipsEl = document.getElementById('selectedChips');
  const countBadge = document.getElementById('countBadge');
  const labelSearch = document.getElementById('labelSearch');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const labelList = document.getElementById('labelList');
  const emptySearchState = document.getElementById('emptySearchState');
  const selectAllBtn = document.getElementById('selectAll');
  const clearAllBtn = document.getElementById('clearAll');

  const actionsDropdown = document.getElementById('actionsDropdown');
  const actionsTrigger = document.getElementById('actionsTrigger');
  const actionsPopover = document.getElementById('actionsPopover');
  const actionItems = Array.from(document.querySelectorAll('.action-item'));

  const workspaceStateBadge = document.getElementById('workspaceStateBadge');
  const statusToast = document.getElementById('statusToast');
  const statusMessage = document.getElementById('statusMessage');
  const statusShortcut = document.getElementById('statusShortcut');

  let selectedIds = [...DEFAULT_SELECTED];
  let archived = false;
  let searchQuery = '';
  let activeOptionIndex = -1;
  let toastTimer = null;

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

  function safeWriteStorage() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        selectedIds,
        archived
      }));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function updatePopoverPlacement(triggerEl, popoverEl) {
    popoverEl.classList.remove('flip-up');
    const triggerRect = triggerEl.getBoundingClientRect();
    const estimatedHeight = popoverEl.offsetHeight || 280;
    const spaceBelow = window.innerHeight - triggerRect.bottom;
    const spaceAbove = triggerRect.top;

    if (spaceBelow < estimatedHeight + 16 && spaceAbove > spaceBelow) {
      popoverEl.classList.add('flip-up');
    }
  }

  function closePopover(triggerEl, popoverEl) {
    popoverEl.classList.remove('open');
    popoverEl.setAttribute('aria-hidden', 'true');
    triggerEl.setAttribute('aria-expanded', 'false');
    if (popoverEl === labelsPopover) {
      activeOptionIndex = -1;
      syncActiveOptionHighlight();
    }
  }

  function openPopover(triggerEl, popoverEl) {
    if (popoverEl === labelsPopover) {
      closePopover(actionsTrigger, actionsPopover);
    } else {
      closePopover(labelsTrigger, labelsPopover);
    }
    updatePopoverPlacement(triggerEl, popoverEl);
    popoverEl.classList.add('open');
    popoverEl.setAttribute('aria-hidden', 'false');
    triggerEl.setAttribute('aria-expanded', 'true');
  }

  function togglePopover(triggerEl, popoverEl) {
    const isOpen = popoverEl.classList.contains('open');
    if (isOpen) {
      closePopover(triggerEl, popoverEl);
    } else {
      openPopover(triggerEl, popoverEl);
      if (popoverEl === labelsPopover) {
        requestAnimationFrame(() => labelSearch.focus());
      } else {
        requestAnimationFrame(() => actionItems[0]?.focus());
      }
    }
  }

  function closeAllPopovers() {
    closePopover(labelsTrigger, labelsPopover);
    closePopover(actionsTrigger, actionsPopover);
  }

  function createRemoveIconSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '10');
    svg.setAttribute('height', '10');
    svg.setAttribute('viewBox', '0 0 12 12');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M3 3L9 9M9 3L3 9');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.9');
    path.setAttribute('stroke-linecap', 'round');
    svg.appendChild(path);
    return svg;
  }

  function createCheckSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'check-svg');
    svg.setAttribute('width', '12');
    svg.setAttribute('height', '12');
    svg.setAttribute('viewBox', '0 0 14 14');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'check-path');
    path.setAttribute('d', 'M3 7.2L5.8 10L11 4.2');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    return svg;
  }

  function renderSelectedChips() {
    selectedChipsEl.replaceChildren();

    const selectedItems = CATALOG.filter((item) => selectedIds.includes(item.id));
    countBadge.textContent = String(selectedItems.length);
    countBadge.classList.toggle('is-zero', selectedItems.length === 0);

    if (selectedItems.length === 0) {
      const placeholder = document.createElement('span');
      placeholder.className = 'placeholder-text';
      placeholder.textContent = 'Select labels or teammates…';
      selectedChipsEl.appendChild(placeholder);
      return;
    }

    selectedItems.forEach((item) => {
      const chip = document.createElement('span');
      chip.className = 'chip';

      const dot = document.createElement('span');
      dot.className = 'chip-dot';
      dot.style.backgroundColor = item.color;

      const label = document.createElement('span');
      label.className = 'chip-label';
      label.textContent = item.name;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'chip-remove';
      removeBtn.setAttribute('aria-label', `Remove ${item.name}`);
      removeBtn.appendChild(createRemoveIconSvg());

      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleItemSelection(item.id);
      });

      chip.append(dot, label, removeBtn);
      selectedChipsEl.appendChild(chip);
    });
  }

  function getFilteredItems() {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CATALOG;
    return CATALOG.filter((item) =>
      item.name.toLowerCase().includes(q) ||
      item.meta.toLowerCase().includes(q) ||
      item.group.toLowerCase().includes(q)
    );
  }

  function syncActiveOptionHighlight() {
    const optionEls = Array.from(labelList.querySelectorAll('.label-item'));
    optionEls.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === activeOptionIndex);
    });
    if (activeOptionIndex >= 0 && optionEls[activeOptionIndex]) {
      optionEls[activeOptionIndex].scrollIntoView({ block: 'nearest' });
    }
  }

  function renderOptionsList() {
    labelList.replaceChildren();
    const filtered = getFilteredItems();

    emptySearchState.classList.toggle('hidden', filtered.length > 0);
    labelList.classList.toggle('hidden', filtered.length === 0);

    if (filtered.length === 0) {
      activeOptionIndex = -1;
      return;
    }

    const groups = ['Labels', 'Team'];
    groups.forEach((groupName) => {
      const groupItems = filtered.filter((item) => item.group === groupName);
      if (groupItems.length === 0) return;

      const heading = document.createElement('li');
      heading.className = 'group-heading';
      heading.setAttribute('role', 'presentation');
      heading.textContent = groupName;
      labelList.appendChild(heading);

      groupItems.forEach((item) => {
        const isSelected = selectedIds.includes(item.id);
        const li = document.createElement('li');
        li.className = isSelected ? 'label-item is-selected' : 'label-item';
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        li.dataset.id = item.id;

        const main = document.createElement('div');
        main.className = 'label-item-main';

        const swatch = document.createElement('span');
        swatch.className = 'item-swatch';
        swatch.style.backgroundColor = item.color;

        const textWrap = document.createElement('div');
        textWrap.className = 'item-text-wrap';

        const nameEl = document.createElement('span');
        nameEl.className = 'item-name';
        nameEl.textContent = item.name;

        const metaEl = document.createElement('span');
        metaEl.className = 'item-meta';
        metaEl.textContent = item.meta;

        textWrap.append(nameEl, metaEl);
        main.append(swatch, textWrap);

        const checkIndicator = document.createElement('span');
        checkIndicator.className = 'check-indicator';
        checkIndicator.setAttribute('aria-hidden', 'true');
        checkIndicator.appendChild(createCheckSvg());

        li.append(main, checkIndicator);

        li.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleItemSelection(item.id);
        });

        labelList.appendChild(li);
      });
    });

    const optionCount = labelList.querySelectorAll('.label-item').length;
    if (activeOptionIndex >= optionCount) {
      activeOptionIndex = optionCount - 1;
    }
    syncActiveOptionHighlight();
  }

  function toggleItemSelection(id) {
    if (selectedIds.includes(id)) {
      selectedIds = selectedIds.filter((itemId) => itemId !== id);
    } else {
      selectedIds = [...selectedIds, id];
    }
    safeWriteStorage();
    renderSelectedChips();
    renderOptionsList();
  }

  function syncWorkspaceBadge() {
    workspaceStateBadge.textContent = archived ? 'Archived' : 'Active';
    workspaceStateBadge.classList.toggle('is-archived', archived);
  }

  function showToast(message, shortcutText = '', isDestructive = false) {
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    statusToast.classList.remove('hidden', 'is-destructive');
    if (isDestructive) {
      statusToast.classList.add('is-destructive');
    }
    statusMessage.textContent = message;

    if (shortcutText) {
      statusShortcut.textContent = shortcutText;
      statusShortcut.classList.remove('hidden');
    } else {
      statusShortcut.textContent = '';
      statusShortcut.classList.add('hidden');
    }

    toastTimer = setTimeout(() => {
      statusToast.classList.add('hidden');
    }, 3200);
  }

  function executeAction(action, shortcut = '') {
    switch (action) {
      case 'duplicate':
        showToast('Duplicated Project Catalyst snapshot', shortcut, false);
        break;
      case 'share':
        showToast('Share link copied to clipboard', shortcut, false);
        break;
      case 'export':
        showToast('Exported design spec (JSON & tokens)', shortcut, false);
        break;
      case 'archive':
        archived = !archived;
        safeWriteStorage();
        syncWorkspaceBadge();
        showToast(
          archived ? 'Project Catalyst moved to Archive' : 'Project Catalyst restored to Active',
          shortcut,
          archived
        );
        break;
      default:
        break;
    }
    closePopover(actionsTrigger, actionsPopover);
  }

  // Trigger 1 interactions
  labelsTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (actionsPopover.classList.contains('open')) {
      closePopover(actionsTrigger, actionsPopover);
    }
    togglePopover(labelsTrigger, labelsPopover);
  });

  labelsTrigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (!labelsPopover.classList.contains('open')) {
        openPopover(labelsTrigger, labelsPopover);
        requestAnimationFrame(() => labelSearch.focus());
      }
    }
  });

  labelsPopover.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  labelSearch.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.classList.toggle('hidden', searchQuery.length === 0);
    activeOptionIndex = searchQuery ? 0 : -1;
    renderOptionsList();
  });

  labelSearch.addEventListener('keydown', (e) => {
    const optionEls = Array.from(labelList.querySelectorAll('.label-item'));
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (optionEls.length === 0) return;
      activeOptionIndex = (activeOptionIndex + 1) % optionEls.length;
      syncActiveOptionHighlight();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (optionEls.length === 0) return;
      activeOptionIndex = activeOptionIndex <= 0 ? optionEls.length - 1 : activeOptionIndex - 1;
      syncActiveOptionHighlight();
    } else if (e.key === 'Enter') {
      if (activeOptionIndex >= 0 && optionEls[activeOptionIndex]) {
        e.preventDefault();
        const id = optionEls[activeOptionIndex].dataset.id;
        if (id) toggleItemSelection(id);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePopover(labelsTrigger, labelsPopover);
      labelsTrigger.focus();
    }
  });

  clearSearchBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    searchQuery = '';
    labelSearch.value = '';
    clearSearchBtn.classList.add('hidden');
    activeOptionIndex = -1;
    renderOptionsList();
    labelSearch.focus();
  });

  selectAllBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const visible = getFilteredItems();
    const nextSet = new Set(selectedIds);
    visible.forEach((item) => nextSet.add(item.id));
    selectedIds = CATALOG.filter((item) => nextSet.has(item.id)).map((item) => item.id);
    safeWriteStorage();
    renderSelectedChips();
    renderOptionsList();
  });

  clearAllBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectedIds = [];
    safeWriteStorage();
    renderSelectedChips();
    renderOptionsList();
  });

  // Trigger 2 interactions
  actionsTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (labelsPopover.classList.contains('open')) {
      closePopover(labelsTrigger, labelsPopover);
    }
    togglePopover(actionsTrigger, actionsPopover);
  });

  actionsPopover.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  actionItems.forEach((item, idx) => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      executeAction(item.dataset.action, item.dataset.shortcut || '');
      actionsTrigger.focus();
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        actionItems[(idx + 1) % actionItems.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        actionItems[(idx - 1 + actionItems.length) % actionItems.length].focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closePopover(actionsTrigger, actionsPopover);
        actionsTrigger.focus();
      }
    });
  });

  // Global dismissal & resize handling
  document.addEventListener('click', (e) => {
    if (!labelsDropdown.contains(e.target)) {
      closePopover(labelsTrigger, labelsPopover);
    }
    if (!actionsDropdown.contains(e.target)) {
      closePopover(actionsTrigger, actionsPopover);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const wasLabelsOpen = labelsPopover.classList.contains('open');
      const wasActionsOpen = actionsPopover.classList.contains('open');
      closeAllPopovers();
      if (wasLabelsOpen) labelsTrigger.focus();
      else if (wasActionsOpen) actionsTrigger.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (labelsPopover.classList.contains('open')) {
      updatePopoverPlacement(labelsTrigger, labelsPopover);
    }
    if (actionsPopover.classList.contains('open')) {
      updatePopoverPlacement(actionsTrigger, actionsPopover);
    }
  });

  // Hydrate initial state
  const saved = safeReadStorage();
  if (saved) {
    if (Array.isArray(saved.selectedIds)) {
      const allowed = new Set(CATALOG.map((item) => item.id));
      selectedIds = saved.selectedIds.filter((id) => allowed.has(id));
    }
    if (typeof saved.archived === 'boolean') {
      archived = saved.archived;
    }
  }

  syncWorkspaceBadge();
  renderSelectedChips();
  renderOptionsList();
})();
