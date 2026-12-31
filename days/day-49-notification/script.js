'use strict';

var STORAGE_KEY = 'dailyui_day49_notifications_v1';
var SVG_NS = 'http://www.w3.org/2000/svg';

var ICONS = {
  heart: [['path', { d: 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z' }]],
  message: [['path', { d: 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z' }]],
  download: [
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ['path', { d: 'm7 10 5 5 5-5' }],
    ['path', { d: 'M12 15V3' }]
  ],
  calendar: [
    ['path', { d: 'M8 2v4' }],
    ['path', { d: 'M16 2v4' }],
    ['rect', { x: '3', y: '4', width: '18', height: '18', rx: '2' }],
    ['path', { d: 'M3 10h18' }]
  ],
  check: [['path', { d: 'M20 6 9 17l-5-5' }]],
  clock: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['path', { d: 'M12 6v6l4 2' }]
  ],
  send: [
    ['path', { d: 'm22 2-7 20-4-9-9-4Z' }],
    ['path', { d: 'M22 2 11 13' }]
  ],
  video: [
    ['path', { d: 'm22 8-6 4 6 4V8Z' }],
    ['rect', { x: '2', y: '6', width: '14', height: '12', rx: '2' }]
  ],
  reply: [['path', { d: 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z' }]]
};

function icon(name, size) {
  var svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size || 24));
  svg.setAttribute('height', String(size || 24));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  var parts = ICONS[name] || [];
  for (var i = 0; i < parts.length; i++) {
    var node = document.createElementNS(SVG_NS, parts[i][0]);
    var attrs = parts[i][1];
    for (var key in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, key)) {
        node.setAttribute(key, attrs[key]);
      }
    }
    svg.appendChild(node);
  }
  return svg;
}

function el(tag, className, text) {
  var node = document.createElement(tag);
  if (className) node.className = className;
  if (typeof text === 'string') node.textContent = text;
  return node;
}

function cloneItem(item) {
  return JSON.parse(JSON.stringify(item));
}

function defaultState() {
  return {
    version: 1,
    muted: false,
    seq: 0,
    counters: { message: 0, health: 0, system: 0 },
    items: [
      {
        id: 'health-1', kind: 'health', app: 'Health',
        title: 'Health Reminder',
        body: 'Take Vitamin D3 & Omega-3 · 9:00 AM',
        timeLabel: '9:00 AM',
        unread: true, status: 'pending', progress: 0, replied: false, replyText: ''
      },
      {
        id: 'message-1', kind: 'message', app: 'Messages',
        sender: 'Ananya Deshmukh', avatar: 'images/avatar-ananya.jpg',
        title: 'Ananya Deshmukh',
        body: 'Pushed the updated prototype link — ready for review?',
        timeLabel: 'Now',
        unread: true, status: 'new', progress: 0, replied: false, replyText: ''
      },
      {
        id: 'update-1', kind: 'system', app: 'System',
        title: 'Studio OS 3.2 Update Ready',
        body: 'Improved spring physics & battery efficiency · 184 MB',
        timeLabel: 'Update',
        unread: true, status: 'ready', progress: 0, replied: false, replyText: ''
      },
      {
        id: 'critique-1', kind: 'calendar', app: 'Calendar',
        title: 'Design Critique in 10 min',
        body: 'Room 3 · Bring the final screens and last week\u2019s notes',
        timeLabel: '10 min',
        unread: true, status: 'upcoming', progress: 0, replied: false, replyText: ''
      }
    ]
  };
}

var MESSAGE_POOL = [
  { sender: 'Rahul Mehta', avatar: 'images/avatar-rahul.jpg', body: 'Shipped the fix \u2014 can you check the build when you\u2019re free?' },
  { sender: 'Ananya Deshmukh', avatar: 'images/avatar-ananya.jpg', body: 'New mockups are in the shared folder, take a look when ready.' },
  { sender: 'Rahul Mehta', avatar: 'images/avatar-rahul.jpg', body: 'Stand-up moved to 11:30 \u2014 I\u2019ve updated the invite.' }
];

var REMINDER_POOL = [
  { body: 'Stand up and stretch for 2 minutes \u00B7 11:00 AM', timeLabel: '11:00 AM' },
  { body: 'Drink a full glass of water \u00B7 12:30 PM', timeLabel: '12:30 PM' },
  { body: 'Take Vitamin B12 with lunch \u00B7 1:00 PM', timeLabel: '1:00 PM' }
];

var UPDATE_POOL = [
  { title: 'Photos 5.1 Update Ready', body: 'Faster search & smarter albums \u00B7 212 MB' },
  { title: 'Studio OS 3.3 Update Ready', body: 'Smoother spring animations & stability fixes \u00B7 196 MB' },
  { title: 'Notes 7.2 Update Ready', body: 'Handwriting recognition improvements \u00B7 88 MB' }
];

function loadState() {
  try {
    var raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    var parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return defaultState();
    if (typeof parsed.muted !== 'boolean') parsed.muted = false;
    if (typeof parsed.seq !== 'number') parsed.seq = 0;
    if (!parsed.counters || typeof parsed.counters !== 'object') {
      parsed.counters = { message: 0, health: 0, system: 0 };
    }
    // A reload mid-install should fall back to a ready update.
    parsed.items.forEach(function (item) {
      if (item && item.status === 'installing') {
        item.status = 'ready';
        item.progress = 0;
      }
    });
    return parsed;
  } catch (err) {
    return defaultState();
  }
}

var state = loadState();
var openReplyIds = new Set();
var installingTimers = {};
var enteringIds = new Set();

var stackEl = document.getElementById('stack');
var emptyEl = document.getElementById('emptyState');
var unreadPill = document.getElementById('unreadPill');
var muteSwitch = document.getElementById('muteSwitch');
var muteIndicator = document.getElementById('muteIndicator');
var stateLine = document.querySelector('.state-line');
var liveRegion = document.getElementById('liveRegion');
var toastEl = document.getElementById('toast');
var toastMsg = document.getElementById('toastMsg');
var toastUndo = document.getElementById('toastUndo');
var toastClose = document.getElementById('toastClose');
var toastTimer = null;
var pendingUndoItems = null;

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    /* storage unavailable: keep the in-memory session working */
  }
}

function announce(text) {
  liveRegion.textContent = text;
}

function unreadCount() {
  var count = 0;
  state.items.forEach(function (item) { if (item.unread) count += 1; });
  return count;
}

function badgeFor(item) {
  if (item.kind === 'health') {
    if (item.status === 'taken') return { text: 'Taken', cls: 'badge badge-health badge-done' };
    if (item.status === 'snoozed') return { text: 'Snoozed \u00B7 15m', cls: 'badge badge-health badge-snoozed' };
    return { text: item.timeLabel || '9:00 AM', cls: 'badge badge-health' };
  }
  if (item.kind === 'message') {
    if (item.replied) return { text: 'Replied', cls: 'badge badge-message badge-done' };
    return { text: 'Messages', cls: 'badge badge-message' };
  }
  if (item.kind === 'system') {
    if (item.status === 'updated') return { text: 'Updated', cls: 'badge badge-system badge-done' };
    if (item.status === 'installing') return { text: 'Installing\u2026', cls: 'badge badge-system' };
    return { text: 'Update', cls: 'badge badge-system' };
  }
  return { text: item.timeLabel || 'Calendar', cls: 'badge badge-calendar' };
}

function makeButton(className, iconName, label) {
  var btn = el('button', 'btn ' + className, null);
  btn.type = 'button';
  if (iconName) btn.appendChild(icon(iconName, 18));
  var span = el('span', null, label);
  btn.appendChild(span);
  return { btn: btn, label: span };
}

function dismissItem(item, silent) {
  var snapshot = [cloneItem(item)];
  state.items = state.items.filter(function (entry) { return entry.id !== item.id; });
  openReplyIds.delete(item.id);
  persist();
  render();
  if (!silent) {
    showToast('Notification dismissed', snapshot, 5000);
  }
  announce('Notification dismissed');
}

function buildHealthActions(item, actionsEl) {
  var taken = item.status === 'taken';
  var snoozed = item.status === 'snoozed';

  var mark = makeButton(taken ? 'btn-done' : 'btn-primary-health', taken ? 'check' : 'check', taken ? 'Taken' : 'Mark Taken');
  mark.btn.disabled = taken;
  mark.btn.setAttribute('aria-label', taken ? 'Vitamins marked as taken' : 'Mark vitamins as taken');
  mark.btn.addEventListener('click', function () {
    item.status = 'taken';
    persist();
    render();
    showToast('Marked as taken. Nice work.', null, 3500);
    announce('Health reminder marked as taken');
  });
  actionsEl.appendChild(mark.btn);

  var snooze = makeButton('btn-secondary', 'clock', 'Snooze 15m');
  snooze.btn.disabled = taken;
  snooze.btn.setAttribute('aria-label', 'Snooze reminder for 15 minutes');
  snooze.btn.addEventListener('click', function () {
    item.status = 'snoozed';
    persist();
    render();
    showToast('Snoozed for 15 minutes', null, 3500);
    announce('Reminder snoozed for 15 minutes');
  });
  actionsEl.appendChild(snooze.btn);

  var dismiss = makeButton('btn-ghost', null, 'Dismiss');
  dismiss.btn.addEventListener('click', function () { dismissItem(item, false); });
  actionsEl.appendChild(dismiss.btn);
}

function buildMessageActions(item, actionsEl, cardEl) {
  if (item.replied) {
    var status = el('p', 'status-line status-replied', null);
    status.appendChild(icon('check', 16));
    status.appendChild(el('span', null, 'Replied \u00B7 Just now'));
    cardEl.appendChild(status);
    if (item.replyText) {
      cardEl.appendChild(el('p', 'reply-bubble', item.replyText));
    }
    var dismissWrap = el('div', 'actions', null);
    var dismissOnly = makeButton('btn-ghost', null, 'Dismiss');
    dismissOnly.btn.addEventListener('click', function () { dismissItem(item, false); });
    dismissWrap.appendChild(dismissOnly.btn);
    cardEl.appendChild(dismissWrap);
    return;
  }

  var replyBtn = makeButton('btn-primary-message', 'reply', 'Quick Reply');
  replyBtn.btn.setAttribute('aria-expanded', openReplyIds.has(item.id) ? 'true' : 'false');
  replyBtn.btn.setAttribute('aria-label', 'Reply to ' + item.sender);
  replyBtn.btn.addEventListener('click', function () {
    if (openReplyIds.has(item.id)) openReplyIds.delete(item.id);
    else openReplyIds.add(item.id);
    render();
    if (openReplyIds.has(item.id)) {
      var input = cardEl.querySelector('.reply-input');
      if (input) input.focus();
    }
  });
  actionsEl.appendChild(replyBtn.btn);

  var dismiss = makeButton('btn-ghost', null, 'Dismiss');
  dismiss.btn.addEventListener('click', function () { dismissItem(item, false); });
  actionsEl.appendChild(dismiss.btn);

  if (openReplyIds.has(item.id)) {
    var form = el('form', 'reply-form', null);
    var input = el('input', 'reply-input', null);
    input.type = 'text';
    input.placeholder = 'Reply to ' + item.sender.split(' ')[0] + '\u2026';
    input.setAttribute('aria-label', 'Quick reply to ' + item.sender);
    input.maxLength = 240;
    input.autocomplete = 'off';
    form.appendChild(input);

    var sendBtn = el('button', 'btn btn-send', null);
    sendBtn.type = 'submit';
    sendBtn.appendChild(icon('send', 18));
    sendBtn.appendChild(el('span', null, 'Send'));
    form.appendChild(sendBtn);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = input.value.trim();
      if (!value) { input.focus(); return; }
      item.replied = true;
      item.replyText = value;
      openReplyIds.delete(item.id);
      persist();
      render();
      showToast('Reply sent to ' + item.sender, null, 3500);
      announce('Reply sent to ' + item.sender);
    });

    cardEl.appendChild(form);
  }
}

function updateProgressDom(item) {
  var pct = Math.round(item.progress);
  var fill = stackEl.querySelector('[data-progress-fill="' + item.id + '"]');
  var pctEl = stackEl.querySelector('[data-progress-pct="' + item.id + '"]');
  var track = stackEl.querySelector('[data-progress-track="' + item.id + '"]');
  var label = stackEl.querySelector('[data-install-label="' + item.id + '"]');
  if (fill) fill.style.width = pct + '%';
  if (pctEl) pctEl.textContent = pct + '%';
  if (track) track.setAttribute('aria-valuenow', String(pct));
  if (label) label.textContent = 'Installing\u2026 ' + pct + '%';
}

function startInstall(item) {
  if (installingTimers[item.id]) return;
  item.status = 'installing';
  item.progress = Math.max(0, Math.min(100, item.progress || 0));
  persist();
  render();

  installingTimers[item.id] = setInterval(function () {
    item.progress += 4 + Math.random() * 6;
    if (item.progress >= 100) {
      item.progress = 100;
      item.status = 'updated';
      clearInterval(installingTimers[item.id]);
      delete installingTimers[item.id];
      persist();
      render();
      showToast(item.title.replace(' Ready', '') + ' updated', null, 4000);
      announce(item.title + ' installed');
      return;
    }
    updateProgressDom(item);
  }, 30);
}

function buildSystemActions(item, actionsEl) {
  var installing = item.status === 'installing';
  var updated = item.status === 'updated';
  var btn = makeButton(
    updated ? 'btn-done' : 'btn-primary-system',
    updated ? 'check' : 'download',
    updated ? 'Updated' : (installing ? 'Installing\u2026 0%' : 'Install Now')
  );
  btn.label.setAttribute('data-install-label', item.id);
  btn.btn.disabled = installing || updated;
  btn.btn.setAttribute('aria-label', updated ? 'Update installed' : 'Install update now');
  btn.btn.addEventListener('click', function () { startInstall(item); });
  actionsEl.appendChild(btn.btn);

  var dismiss = makeButton('btn-ghost', null, 'Dismiss');
  dismiss.btn.addEventListener('click', function () {
    if (installingTimers[item.id]) {
      clearInterval(installingTimers[item.id]);
      delete installingTimers[item.id];
    }
    dismissItem(item, false);
  });
  actionsEl.appendChild(dismiss.btn);
}

function buildCalendarActions(item, actionsEl) {
  var join = makeButton('btn-primary-calendar', 'video', 'Join Link');
  join.btn.setAttribute('aria-label', 'Copy meeting join link');
  join.btn.addEventListener('click', function () {
    showToast('Meeting link copied \u2014 starts in 10 minutes', null, 4000);
    announce('Meeting link copied');
  });
  actionsEl.appendChild(join.btn);

  var dismiss = makeButton('btn-secondary', null, 'Dismiss');
  dismiss.btn.addEventListener('click', function () { dismissItem(item, false); });
  actionsEl.appendChild(dismiss.btn);
}

function buildCard(item) {
  var li = el('li', 'notif-card', null);
  if (enteringIds.has(item.id)) li.className += ' entering';

  var head = el('div', 'card-head', null);

  if (item.kind === 'message' && item.avatar) {
    var img = el('img', 'avatar', null);
    img.src = item.avatar;
    img.alt = item.sender || '';
    img.width = 44;
    img.height = 44;
    head.appendChild(img);
  } else {
    var chipIcon = 'heart';
    if (item.kind === 'message') chipIcon = 'message';
    if (item.kind === 'system') chipIcon = 'download';
    if (item.kind === 'calendar') chipIcon = 'calendar';
    var chip = el('span', 'chip chip-' + item.kind, null);
    chip.appendChild(icon(chipIcon, 21));
    head.appendChild(chip);
  }

  var textWrap = el('div', 'card-text', null);
  var title = el('h2', 'card-title', item.title);
  textWrap.appendChild(title);
  textWrap.appendChild(el('p', 'card-app', item.app));
  head.appendChild(textWrap);

  var badgeInfo = badgeFor(item);
  var badge = el('span', badgeInfo.cls, badgeInfo.text);
  head.appendChild(badge);
  li.appendChild(head);

  li.appendChild(el('p', 'card-body', item.body));

  if (item.kind === 'health' && item.status === 'taken') {
    var takenLine = el('p', 'status-line status-taken', null);
    takenLine.appendChild(icon('check', 16));
    takenLine.appendChild(el('span', null, 'Taken \u00B7 Just now'));
    li.appendChild(takenLine);
  }
  if (item.kind === 'health' && item.status === 'snoozed') {
    var snoozeLine = el('p', 'status-line status-snoozed', null);
    snoozeLine.appendChild(icon('clock', 16));
    snoozeLine.appendChild(el('span', null, 'Snoozed \u00B7 15m \u2014 we\u2019ll remind you again'));
    li.appendChild(snoozeLine);
  }

  if (item.kind === 'system' && (item.status === 'installing' || item.status === 'updated')) {
    var row = el('div', 'progress-row', null);
    var track = el('div', 'progress-track', null);
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', 'Install progress');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-valuenow', String(Math.round(item.progress || 0)));
    track.setAttribute('data-progress-track', item.id);
    var fill = el('div', 'progress-fill', null);
    fill.setAttribute('data-progress-fill', item.id);
    fill.style.width = Math.round(item.progress || 0) + '%';
    track.appendChild(fill);
    row.appendChild(track);
    var pct = el('span', 'progress-pct tabular', Math.round(item.progress || 0) + '%');
    pct.setAttribute('data-progress-pct', item.id);
    row.appendChild(pct);
    li.appendChild(row);
  }

  var actions = el('div', 'actions', null);
  li.appendChild(actions);

  if (item.kind === 'health') buildHealthActions(item, actions);
  else if (item.kind === 'message') buildMessageActions(item, actions, li);
  else if (item.kind === 'system') buildSystemActions(item, actions);
  else buildCalendarActions(item, actions);

  return li;
}

function renderMute() {
  muteSwitch.setAttribute('aria-checked', state.muted ? 'true' : 'false');
  muteSwitch.setAttribute('aria-label', state.muted ? 'Focus mode on, unmute notifications' : 'Focus mode off, mute notifications');
  muteIndicator.textContent = state.muted ? 'Muted \u00B7 Focus on' : 'Live \u2014 sounds on';
  if (state.muted) stateLine.classList.add('is-muted');
  else stateLine.classList.remove('is-muted');
}

function render() {
  while (stackEl.firstChild) stackEl.removeChild(stackEl.firstChild);

  state.items.forEach(function (item) {
    stackEl.appendChild(buildCard(item));
  });

  var count = unreadCount();
  unreadPill.textContent = String(count);
  unreadPill.setAttribute('aria-label', count + (count === 1 ? ' unread notification' : ' unread notifications'));
  emptyEl.hidden = state.items.length > 0;
  renderMute();
}

function showToast(message, undoItems, duration) {
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  pendingUndoItems = undoItems;
  toastMsg.textContent = message;
  toastUndo.hidden = !undoItems;
  toastEl.hidden = false;
  toastTimer = setTimeout(hideToast, duration || 4000);
}

function hideToast() {
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  pendingUndoItems = null;
  toastEl.hidden = true;
}

toastClose.addEventListener('click', hideToast);

toastUndo.addEventListener('click', function () {
  if (!pendingUndoItems || !pendingUndoItems.length) { hideToast(); return; }
  var restoredIds = {};
  pendingUndoItems.forEach(function (restored) { restoredIds[restored.id] = true; });
  var current = state.items.filter(function (item) { return !restoredIds[item.id]; });
  var restored = pendingUndoItems.map(function (entry) {
    var copy = cloneItem(entry);
    if (copy.status === 'installing') { copy.status = 'ready'; copy.progress = 0; }
    return copy;
  });
  state.items = restored.concat(current);
  persist();
  hideToast();
  render();
  announce('Notifications restored');
});

muteSwitch.addEventListener('click', function () {
  state.muted = !state.muted;
  persist();
  renderMute();
  announce(state.muted ? 'Notifications muted. Focus mode on.' : 'Notifications live. Sounds on.');
});

document.getElementById('clearAllBtn').addEventListener('click', function () {
  if (!state.items.length) {
    showToast('Nothing to clear', null, 3000);
    return;
  }
  var snapshot = state.items.map(cloneItem);
  Object.keys(installingTimers).forEach(function (id) {
    clearInterval(installingTimers[id]);
    delete installingTimers[id];
  });
  state.items = [];
  openReplyIds.clear();
  persist();
  render();
  showToast('All notifications cleared', snapshot, 5000);
  announce('All notifications cleared. Undo available for 5 seconds.');
});

function nextId(prefix) {
  state.seq += 1;
  return prefix + '-' + Date.now() + '-' + state.seq;
}

function triggerMessage() {
  var index = state.counters.message % MESSAGE_POOL.length;
  state.counters.message += 1;
  var spec = MESSAGE_POOL[index];
  var item = {
    id: nextId('msg'), kind: 'message', app: 'Messages',
    sender: spec.sender, avatar: spec.avatar, title: spec.sender,
    body: spec.body, timeLabel: 'Now',
    unread: true, status: 'new', progress: 0, replied: false, replyText: ''
  };
  enteringIds = new Set([item.id]);
  state.items.unshift(item);
  persist();
  render();
  announce('New message from ' + spec.sender);
}

function triggerReminder() {
  var index = state.counters.health % REMINDER_POOL.length;
  state.counters.health += 1;
  var spec = REMINDER_POOL[index];
  var item = {
    id: nextId('rem'), kind: 'health', app: 'Health',
    title: 'Health Reminder', body: spec.body, timeLabel: spec.timeLabel,
    unread: true, status: 'pending', progress: 0, replied: false, replyText: ''
  };
  enteringIds = new Set([item.id]);
  state.items.unshift(item);
  persist();
  render();
  announce('New health reminder');
}

function triggerUpdate() {
  var index = state.counters.system % UPDATE_POOL.length;
  state.counters.system += 1;
  var spec = UPDATE_POOL[index];
  var item = {
    id: nextId('upd'), kind: 'system', app: 'System',
    title: spec.title, body: spec.body, timeLabel: 'Update',
    unread: true, status: 'ready', progress: 0, replied: false, replyText: ''
  };
  enteringIds = new Set([item.id]);
  state.items.unshift(item);
  persist();
  render();
  announce(spec.title);
}

document.getElementById('triggerMessage').addEventListener('click', triggerMessage);
document.getElementById('triggerReminder').addEventListener('click', triggerReminder);
document.getElementById('triggerUpdate').addEventListener('click', triggerUpdate);

render();
