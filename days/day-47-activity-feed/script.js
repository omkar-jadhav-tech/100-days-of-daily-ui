'use strict';

var STORAGE_KEY = 'dailyui_day47_activity_v1';
var SVG_NS = 'http://www.w3.org/2000/svg';

/* ---------- Static activity data (relative times are fixed strings) ---------- */
var ACTIVITY = [
  { id: 'riya-v24', group: 'today', category: 'release', name: 'Riya Nair', avatar: './images/avatar-riya.jpg',
    summary: 'shipped v2.4 Design Tokens', time: '12m ago', chip: 'v2.4.0 release', unread: true,
    reactions: { clap: 2, fire: 1, heart: 0 }, replies: [] },
  { id: 'arjun-mention-feed', group: 'today', category: 'mention', name: 'Arjun Shah', avatar: './images/avatar-arjun.jpg',
    summary: 'mentioned you in “Feed redesign”', time: '38m ago', chip: 'Figma frame · Home / Empty State', unread: true,
    reactions: { clap: 1, fire: 0, heart: 2 },
    replies: [{ author: 'Arjun Shah', text: 'Left notes on the empty state — take a look when ready.', time: '38m ago' }] },
  { id: 'meera-comment-checkout', group: 'today', category: 'comment', name: 'Meera Iyer', avatar: './images/avatar-meera.jpg',
    summary: 'commented on Checkout Flow', time: '1h ago', chip: 'PR #148', unread: true,
    reactions: { clap: 3, fire: 1, heart: 1 }, replies: [] },
  { id: 'sana-comment-onboarding', group: 'today', category: 'comment', name: 'Sana Khan', avatar: './images/avatar-sana.jpg',
    summary: 'commented on Onboarding steps', time: '2h ago', chip: 'Figma · Onboarding / Step 3', unread: false,
    reactions: { clap: 0, fire: 2, heart: 1 }, replies: [] },

  { id: 'kabir-v231', group: 'yesterday', category: 'release', name: 'Kabir Rao', avatar: './images/avatar-kabir.jpg',
    summary: 'published v2.3.1 Hotfix', time: '1d ago', chip: 'v2.3.1 release', unread: false,
    reactions: { clap: 4, fire: 2, heart: 0 }, replies: [] },
  { id: 'riya-mention-sprint', group: 'yesterday', category: 'mention', name: 'Riya Nair', avatar: './images/avatar-riya.jpg',
    summary: 'mentioned you in Sprint Planning', time: '1d ago', chip: 'Sprint Planning', unread: false,
    reactions: { clap: 1, fire: 0, heart: 0 },
    replies: [{ author: 'Riya Nair', text: 'Added the token cleanup to Friday’s plan.', time: '1d ago' }] },
  { id: 'arjun-comment-results', group: 'yesterday', category: 'comment', name: 'Arjun Shah', avatar: './images/avatar-arjun.jpg',
    summary: 'replied to your comment on Results', time: '1d ago', chip: 'Results · All filters', unread: false,
    reactions: { clap: 2, fire: 0, heart: 1 }, replies: [] },

  { id: 'meera-v23', group: 'earlier', category: 'release', name: 'Meera Iyer', avatar: './images/avatar-meera.jpg',
    summary: 'released Marketing pages v2.3', time: '3d ago', chip: 'v2.3.0 release', unread: false,
    reactions: { clap: 5, fire: 3, heart: 1 }, replies: [] },
  { id: 'sana-mention-launch', group: 'earlier', category: 'mention', name: 'Sana Khan', avatar: './images/avatar-sana.jpg',
    summary: 'mentioned you in Launch checklist', time: '4d ago', chip: 'Launch checklist', unread: false,
    reactions: { clap: 0, fire: 1, heart: 2 },
    replies: [{ author: 'Sana Khan', text: 'Can you confirm the final screenshots before Friday?', time: '4d ago' }] },
  { id: 'kabir-comment-a11y', group: 'earlier', category: 'comment', name: 'Kabir Rao', avatar: './images/avatar-kabir.jpg',
    summary: 'commented on Accessibility audit', time: '5d ago', chip: 'PR #142', unread: false,
    reactions: { clap: 1, fire: 1, heart: 0 }, replies: [] }
];

var REACTION_DEFS = [
  { key: 'clap', emoji: '👏', label: 'Clap' },
  { key: 'fire', emoji: '🔥', label: 'Fire' },
  { key: 'heart', emoji: '❤️', label: 'Heart' }
];

var GROUP_IDS = ['today', 'yesterday', 'earlier'];
var FILTER_VALUES = ['all', 'mention', 'release', 'comment'];

/* ---------- Defensive storage ---------- */
function storageLoad() {
  try {
    var raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.items || typeof parsed.items !== 'object') return null;
    return parsed;
  } catch (err) {
    return null;
  }
}

function storageSave(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    /* storage unavailable — demo still works in-memory */
  }
}

function safeCount(value) {
  var n = Number(value);
  if (!isFinite(n) || n < 0) return 0;
  return Math.floor(n);
}

function restoreState() {
  ACTIVITY.forEach(function (item) {
    item.mine = { clap: false, fire: false, heart: false };
  });
  var saved = storageLoad();
  if (!saved) return;
  ACTIVITY.forEach(function (item) {
    var s = saved.items[item.id];
    if (!s || typeof s !== 'object') return;
    if (typeof s.unread === 'boolean') item.unread = s.unread;
    if (s.reactions && typeof s.reactions === 'object') {
      REACTION_DEFS.forEach(function (def) {
        if (Object.prototype.hasOwnProperty.call(s.reactions, def.key)) {
          item.reactions[def.key] = safeCount(s.reactions[def.key]);
        }
      });
    }
    if (s.mine && typeof s.mine === 'object') {
      REACTION_DEFS.forEach(function (def) {
        item.mine[def.key] = s.mine[def.key] === true;
      });
    }
    if (Array.isArray(s.replies)) {
      var clean = [];
      s.replies.forEach(function (r) {
        if (r && typeof r.author === 'string' && typeof r.text === 'string' && r.text.trim()) {
          clean.push({
            author: r.author.slice(0, 80),
            text: r.text.slice(0, 300),
            time: typeof r.time === 'string' && r.time ? r.time.slice(0, 24) : 'now'
          });
        }
      });
      if (clean.length) item.replies = clean;
    }
  });
}

function persistState() {
  var items = {};
  ACTIVITY.forEach(function (item) {
    items[item.id] = {
      unread: item.unread,
      reactions: { clap: item.reactions.clap, fire: item.reactions.fire, heart: item.reactions.heart },
      mine: { clap: item.mine.clap, fire: item.mine.fire, heart: item.mine.heart },
      replies: item.replies.map(function (r) {
        return { author: r.author, text: r.text, time: r.time };
      })
    };
  });
  storageSave({ version: 1, items: items });
}

/* ---------- DOM helpers (safe: textContent / createElement only) ---------- */
function byId(id) { return document.getElementById(id); }

function makeEl(tag, className, text) {
  var el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === 'string') el.textContent = text;
  return el;
}

function makeSvgEl(tag, attrs) {
  var el = document.createElementNS(SVG_NS, tag);
  Object.keys(attrs).forEach(function (key) { el.setAttribute(key, attrs[key]); });
  return el;
}

/* Lucide icons, drawn at 24x24 with stroke 1.8 */
function makeTypeIcon(category) {
  var svg = makeSvgEl('svg', {
    width: '24', height: '24', viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', 'stroke-width': '1.8',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    'aria-hidden': 'true', focusable: 'false'
  });
  if (category === 'release') {
    /* rocket */
    [
      'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z',
      'M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z',
      'M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0',
      'M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5'
    ].forEach(function (d) { svg.appendChild(makeSvgEl('path', { d: d })); });
  } else if (category === 'mention') {
    /* at-sign */
    svg.appendChild(makeSvgEl('circle', { cx: '12', cy: '12', r: '4' }));
    svg.appendChild(makeSvgEl('path', { d: 'M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94' }));
  } else {
    /* message-circle */
    svg.appendChild(makeSvgEl('path', { d: 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z' }));
  }
  return svg;
}

function makeReplyNode(reply) {
  var li = makeEl('li', 'reply-item');
  li.appendChild(makeEl('span', 'reply-author', reply.author));
  li.appendChild(makeEl('span', 'reply-time', reply.time));
  li.appendChild(document.createTextNode(' ' + reply.text));
  return li;
}

/* ---------- Rendering ---------- */
var itemEls = {};           /* id -> article element */
var dotEls = {};            /* id -> unread dot */
var currentFilter = 'all';

function unreadCount() {
  return ACTIVITY.filter(function (item) { return item.unread; }).length;
}

function refreshUnreadUI() {
  var n = unreadCount();
  byId('unreadPill').textContent = n + ' unread';
  byId('markAllBtn').classList.toggle('is-zero', n === 0);
  ACTIVITY.forEach(function (item) {
    var article = itemEls[item.id];
    if (!article) return;
    article.classList.toggle('is-unread', item.unread);
    article.setAttribute('data-unread', item.unread ? 'true' : 'false');
    article.setAttribute('aria-label', item.name + ' ' + item.summary + (item.unread ? ', unread' : ', read'));
    if (dotEls[item.id]) dotEls[item.id].hidden = !item.unread;
  });
}

function markItemRead(item) {
  if (!item.unread) return;
  item.unread = false;
  refreshUnreadUI();
  persistState();
}

function renderItem(item) {
  var article = makeEl('article', 'activity-item');
  article.setAttribute('data-id', item.id);
  article.setAttribute('data-category', item.category);
  article.setAttribute('data-unread', item.unread ? 'true' : 'false');

  var img = makeEl('img', 'avatar');
  img.src = item.avatar;
  img.alt = item.name;
  img.width = 44;
  img.height = 44;
  img.loading = 'lazy';
  img.decoding = 'async';

  var main = makeEl('div', 'item-main');

  var head = makeEl('div', 'item-head');
  var badge = makeEl('span', 'type-badge badge-' + item.category);
  badge.setAttribute('aria-hidden', 'true');
  badge.appendChild(makeTypeIcon(item.category));
  var summary = makeEl('p', 'summary');
  summary.appendChild(makeEl('strong', null, item.name));
  summary.appendChild(document.createTextNode(' ' + item.summary));
  var dot = makeEl('span', 'unread-dot');
  dot.setAttribute('aria-hidden', 'true');
  dot.hidden = !item.unread;
  head.appendChild(badge);
  head.appendChild(summary);
  head.appendChild(dot);

  var meta = makeEl('div', 'item-meta');
  meta.appendChild(makeEl('span', 'item-time', item.time));
  if (item.chip) meta.appendChild(makeEl('span', 'preview-chip', item.chip));

  var interactions = makeEl('div', 'item-interactions');
  REACTION_DEFS.forEach(function (def) {
    var btn = makeEl('button', 'reaction' + (item.mine[def.key] ? ' is-active' : ''));
    btn.type = 'button';
    btn.setAttribute('data-reaction', def.key);
    btn.setAttribute('aria-pressed', item.mine[def.key] ? 'true' : 'false');
    btn.setAttribute('aria-label', def.label + ' reaction for ' + item.name);
    btn.appendChild(makeEl('span', 'reaction-emoji', def.emoji));
    var emojiSpan = btn.firstChild;
    emojiSpan.setAttribute('aria-hidden', 'true');
    var count = makeEl('span', 'reaction-count', String(item.reactions[def.key]));
    count.setAttribute('data-count', '');
    btn.appendChild(count);
    btn.addEventListener('click', function () {
      if (item.mine[def.key]) {
        item.mine[def.key] = false;
        item.reactions[def.key] = Math.max(0, item.reactions[def.key] - 1);
      } else {
        item.mine[def.key] = true;
        item.reactions[def.key] = item.reactions[def.key] + 1;
      }
      btn.classList.toggle('is-active', item.mine[def.key]);
      btn.setAttribute('aria-pressed', item.mine[def.key] ? 'true' : 'false');
      count.textContent = String(item.reactions[def.key]);
      persistState();
    });
    interactions.appendChild(btn);
  });

  main.appendChild(head);
  main.appendChild(meta);

  var replyable = item.category === 'comment' || item.category === 'mention';
  var thread = null;
  var replyList = null;
  var replyForm = null;
  var replyInput = null;
  var replyToggle = null;

  if (replyable) {
    replyToggle = makeEl('button', 'reply-toggle', 'Reply');
    replyToggle.type = 'button';
    replyToggle.setAttribute('aria-expanded', 'false');
    replyToggle.setAttribute('aria-label', 'Reply to ' + item.name);
    interactions.appendChild(replyToggle);
  }
  main.appendChild(interactions);

  if (replyable) {
    thread = makeEl('div', 'thread');
    replyList = makeEl('ul', 'reply-list');
    item.replies.forEach(function (reply) { replyList.appendChild(makeReplyNode(reply)); });
    thread.appendChild(replyList);
    thread.hidden = item.replies.length === 0;
    main.appendChild(thread);

    replyForm = makeEl('form', 'reply-form');
    replyForm.hidden = true;
    replyForm.setAttribute('aria-label', 'Quick reply to ' + item.name);
    replyInput = makeEl('input', 'reply-input');
    replyInput.type = 'text';
    replyInput.placeholder = 'Write a reply…';
    replyInput.setAttribute('aria-label', 'Reply to ' + item.name);
    replyInput.maxLength = 240;
    replyInput.autocomplete = 'off';
    var sendBtn = makeEl('button', 'reply-submit', 'Send');
    sendBtn.type = 'submit';
    replyForm.appendChild(replyInput);
    replyForm.appendChild(sendBtn);
    main.appendChild(replyForm);

    replyToggle.addEventListener('click', function () {
      var open = replyForm.hidden;
      replyForm.hidden = !open;
      replyToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && replyInput) replyInput.focus();
    });

    replyForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = replyInput.value.trim();
      if (!value) return;
      var reply = { author: 'You', text: value, time: 'now' };
      item.replies.push(reply);
      replyList.appendChild(makeReplyNode(reply));
      thread.hidden = false;
      replyInput.value = '';
      replyForm.hidden = true;
      replyToggle.setAttribute('aria-expanded', 'false');
      persistState();
    });
  }

  article.appendChild(img);
  article.appendChild(main);

  article.addEventListener('click', function () { markItemRead(item); });

  itemEls[item.id] = article;
  dotEls[item.id] = dot;
  return article;
}

function renderAll() {
  GROUP_IDS.forEach(function (groupId) {
    var list = document.querySelector('[data-group-list="' + groupId + '"]');
    if (!list) return;
    list.textContent = '';
    ACTIVITY.filter(function (item) { return item.group === groupId; })
      .forEach(function (item) { list.appendChild(renderItem(item)); });
  });
}

/* ---------- Filtering ---------- */
function applyFilter(filter) {
  currentFilter = FILTER_VALUES.indexOf(filter) >= 0 ? filter : 'all';
  var pills = document.querySelectorAll('.filter-pill');
  pills.forEach(function (pill) {
    var active = pill.getAttribute('data-filter') === currentFilter;
    pill.classList.toggle('is-active', active);
    pill.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  ACTIVITY.forEach(function (item) {
    var article = itemEls[item.id];
    if (article) article.hidden = currentFilter !== 'all' && item.category !== currentFilter;
  });
  document.querySelectorAll('.timeline-group').forEach(function (section) {
    var anyVisible = false;
    section.querySelectorAll('.activity-item').forEach(function (article) {
      if (!article.hidden) anyVisible = true;
    });
    section.hidden = !anyVisible;
  });
}

/* ---------- Wiring ---------- */
function init() {
  restoreState();
  renderAll();
  refreshUnreadUI();
  applyFilter('all');

  document.querySelectorAll('.filter-pill').forEach(function (pill) {
    pill.addEventListener('click', function () {
      applyFilter(pill.getAttribute('data-filter'));
    });
  });

  byId('markAllBtn').addEventListener('click', function () {
    var changed = false;
    ACTIVITY.forEach(function (item) {
      if (item.unread) { item.unread = false; changed = true; }
    });
    refreshUnreadUI();
    if (changed) persistState();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
