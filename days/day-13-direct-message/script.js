/* =========================================================
   Messages — Direct Message
   Vanilla JS. Persisted per-conversation in localStorage.
   ========================================================= */
(function () {
  'use strict';

  var STORAGE_KEY = 'dailyui-day13-messages-v1';
  var PHOTO_SRC = 'images/shared-photo.svg';

  var CONVERSATIONS = [
    { id: 'maya',  name: 'Maya Chen',   initials: 'MC', online: true,  statusText: 'Active now',     detailMeta: 'iPhone · Shared photo attached below' },
    { id: 'jonah', name: 'Jonah Park',  initials: 'JP', online: true,  statusText: 'Active now',     detailMeta: 'Away from desk · Usually replies within an hour' },
    { id: 'priya', name: 'Priya Nair',  initials: 'PN', online: false, statusText: 'Away · Last seen 20m ago', detailMeta: 'Newsletter · Draft shared by email' },
    { id: 'sofia', name: 'Sofia Reyes', initials: 'SR', online: true,  statusText: 'Active now',     detailMeta: 'Book club · Thursday 7pm' }
  ];
  var byId = {};
  CONVERSATIONS.forEach(function (c) { byId[c.id] = c; });

  function seedMessages() {
    return {
      maya: [
        { dir: 'in',  text: 'Hey! Did you see the sunset photos from Saturday?', time: '9:38 AM' },
        { dir: 'out', text: 'Yes — that one over the pier came out amazing.', time: '9:39 AM', status: 'Read' },
        { dir: 'in',  type: 'photo', caption: 'This is the edit I liked best.', sub: 'Golden hour at the pier · Saturday, 6:42 PM', time: '9:40 AM' },
        { dir: 'in',  text: 'Should we print one for the hallway?', time: '9:41 AM' },
        { dir: 'out', text: 'Love that idea. The colours are perfect at that size.', time: '9:42 AM', status: 'Read' }
      ],
      jonah: [
        { dir: 'in',  text: 'Flight lands at 4:20 — can you still grab coffee after?', time: '8:02 AM' },
        { dir: 'out', text: 'Absolutely. Terminal 2 arrivals?', time: '8:09 AM', status: 'Read' },
        { dir: 'in',  text: 'Perfect. See you by the blue sign after baggage claim.', time: '8:15 AM' }
      ],
      priya: [
        { dir: 'in',  text: 'Newsletter draft is in your inbox — headline options inside.', time: 'Yesterday' },
        { dir: 'in',  text: 'Option B feels punchier, right?', time: 'Yesterday' },
        { dir: 'out', text: 'Reading now. B is great — tightening the intro.', time: 'Yesterday', status: 'Delivered' },
        { dir: 'in',  text: 'Great — send notes whenever you are ready, no rush.', time: 'Yesterday' }
      ],
      sofia: [
        { dir: 'in',  text: 'Book club moved to Thursday at 7pm. Bring the chapter notes?', time: 'Mon' },
        { dir: 'out', text: 'Got it — finishing chapter nine tonight.', time: 'Mon', status: 'Read' },
        { dir: 'in',  text: 'You are the best. Snacks are on me this time.', time: 'Mon' }
      ]
    };
  }

  var FALLBACK_REPLIES = {
    maya: [
      'That sounds perfect — tell me more when you are free.',
      'Exactly. Send me the link and I will look tonight.',
      'Love it. Let’s lock that in for this weekend.'
    ],
    jonah: [
      'Sounds good — see you then.',
      'Perfect, that works for me.',
      'Great, I will head over right after landing.'
    ],
    priya: [
      'Thanks — I will fold that into the next draft.',
      'Noted, appreciate the quick turnaround.',
      'Lovely, talk soon once you have had a read.'
    ],
    sofia: [
      'Perfect, see you Thursday.',
      'Ha, deal. I will bring the notes.',
      'Wonderful — thanks for confirming.'
    ]
  };

  var state = loadState();

  function cloneSeed() {
    return {
      activeId: 'maya',
      order: CONVERSATIONS.map(function (c) { return c.id; }),
      unread: { maya: 2, jonah: 0, priya: 1, sofia: 0 },
      messages: seedMessages()
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneSeed();
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.messages || !parsed.unread) return cloneSeed();
      var ok = CONVERSATIONS.every(function (c) {
        return Array.isArray(parsed.messages[c.id]);
      });
      if (!ok) return cloneSeed();
      parsed.order = (parsed.order || []).filter(function (id) { return byId[id]; });
      CONVERSATIONS.forEach(function (c) {
        if (parsed.order.indexOf(c.id) === -1) parsed.order.push(c.id);
        if (typeof parsed.unread[c.id] !== 'number') parsed.unread[c.id] = 0;
      });
      if (!byId[parsed.activeId]) parsed.activeId = 'maya';
      return parsed;
    } catch (e) {
      return cloneSeed();
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* private mode: keep in-memory */ }
  }

  function nowTime() {
    var d = new Date();
    var h = d.getHours();
    var suffix = h >= 12 ? 'PM' : 'AM';
    var hour = h % 12 || 12;
    var min = ('0' + d.getMinutes()).slice(-2);
    return hour + ':' + min + ' ' + suffix;
  }

  function lastMessage(id) {
    var list = state.messages[id] || [];
    return list[list.length - 1] || null;
  }

  function previewFor(id) {
    var last = lastMessage(id);
    if (!last) return 'Start a conversation';
    if (last.type === 'photo') return 'Photo · ' + (last.caption || last.text || 'Shared photo');
    var prefix = last.dir === 'out' ? 'You: ' : '';
    return prefix + (last.text || '');
  }

  function timeFor(id) {
    var last = lastMessage(id);
    return last ? last.time : '';
  }

  function moveToFront(id) {
    state.order = [id].concat(state.order.filter(function (x) { return x !== id; }));
  }

  /* ---------- DOM refs ---------- */
  var app = document.getElementById('app');
  var convList = document.getElementById('convList');
  var emptyResults = document.getElementById('emptyResults');
  var searchForm = document.getElementById('searchForm');
  var searchInput = document.getElementById('searchInput');
  var searchClear = document.getElementById('searchClear');
  var stream = document.getElementById('messageStream');
  var streamWrap = document.querySelector('.stream-wrap');
  var typingRow = document.getElementById('typingRow');
  var typingAvatar = document.getElementById('typingAvatar');
  var chatAvatar = document.getElementById('chatAvatar');
  var chatName = document.getElementById('chatName');
  var chatStatus = document.getElementById('chatStatus');
  var detailAvatar = document.getElementById('detailAvatar');
  var detailName = document.getElementById('detailName');
  var detailMeta = document.getElementById('detailMeta');
  var detailThumb = document.getElementById('detailThumb');
  var infoBtn = document.getElementById('infoBtn');
  var contactDetails = document.getElementById('contactDetails');
  var composerForm = document.getElementById('composerForm');
  var composerInput = document.getElementById('composerInput');
  var sendBtn = document.getElementById('sendBtn');
  var attachBtn = document.getElementById('attachBtn');
  var backBtn = document.getElementById('backBtn');
  var composeBtn = document.getElementById('composeBtn');
  var callBtn = document.getElementById('callBtn');
  var videoBtn = document.getElementById('videoBtn');
  var toast = document.getElementById('toast');

  var toastTimer = null;
  var replyTimers = {};
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showToast(text) {
    toast.textContent = text;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 2200);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function setAvatar(node, conv, withDot) {
    node.setAttribute('data-color', conv.id);
    node.textContent = conv.initials;
    if (withDot) {
      var dot = el('span', conv.online ? 'dot' : 'dot offline');
      dot.setAttribute('aria-hidden', 'true');
      node.appendChild(dot);
    }
  }

  /* ---------- Conversation list ---------- */
  function renderList() {
    var query = searchInput.value.trim().toLowerCase();
    convList.textContent = '';
    var visible = 0;

    state.order.forEach(function (id) {
      var conv = byId[id];
      var preview = previewFor(id);
      if (query) {
        var hay = (conv.name + ' ' + preview).toLowerCase();
        if (hay.indexOf(query) === -1) return;
      }
      visible++;

      var li = el('li', 'conv-item');
      var btn = el('button', 'conv-btn' + (state.unread[id] > 0 ? ' has-unread' : ''));
      btn.type = 'button';
      btn.dataset.convId = id;
      if (id === state.activeId) btn.setAttribute('aria-current', 'true');
      btn.setAttribute('aria-label',
        conv.name + (state.unread[id] > 0 ? ', ' + state.unread[id] + ' unread messages' : '') + '. ' + preview);

      var avatar = el('span', 'avatar');
      avatar.setAttribute('aria-hidden', 'true');
      setAvatar(avatar, conv, true);
      btn.appendChild(avatar);

      var textWrap = el('span', 'conv-text');
      var nameRow = el('span', 'conv-name-row');
      nameRow.appendChild(el('span', 'conv-name', conv.name));
      nameRow.appendChild(el('span', 'conv-time', timeFor(id)));
      textWrap.appendChild(nameRow);
      textWrap.appendChild(el('span', 'conv-preview', preview));
      btn.appendChild(textWrap);

      if (state.unread[id] > 0) {
        var badge = el('span', 'unread-badge', String(state.unread[id]));
        badge.setAttribute('aria-hidden', 'true');
        badge.dataset.badgeFor = id;
        btn.appendChild(badge);
      }

      btn.addEventListener('click', function () { openConversation(id, true); });
      li.appendChild(btn);
      convList.appendChild(li);
    });

    emptyResults.hidden = visible !== 0;
    searchClear.hidden = !searchInput.value;
  }

  /* ---------- Chat header / details ---------- */
  function renderHeader() {
    var conv = byId[state.activeId];
    setAvatar(chatAvatar, conv, true);
    chatName.textContent = conv.name;
    chatStatus.textContent = '';
    var dot = el('span', 'status-dot' + (conv.online ? '' : ' off'));
    dot.setAttribute('aria-hidden', 'true');
    chatStatus.appendChild(dot);
    chatStatus.appendChild(el('span', null, conv.statusText));

    setAvatar(detailAvatar, conv, false);
    detailName.textContent = conv.name;
    detailMeta.textContent = conv.detailMeta;
    detailThumb.hidden = conv.id !== 'maya';
    typingAvatar.setAttribute('data-color', conv.id);
    typingAvatar.textContent = conv.initials;

    callBtn.setAttribute('aria-label', 'Call ' + conv.name);
    videoBtn.setAttribute('aria-label', 'Video call ' + conv.name);
    composerInput.setAttribute('aria-label', 'Message ' + conv.name);
  }

  /* ---------- Messages ---------- */
  function renderMessages(animateLast) {
    var id = state.activeId;
    var conv = byId[id];
    var list = state.messages[id] || [];
    stream.textContent = '';

    var separator = el('div', 'day-separator', 'Today');
    stream.appendChild(separator);

    // Last outgoing message gets a Delivered / Read status line.
    var lastOutIndex = -1;
    list.forEach(function (m, i) { if (m.dir === 'out') lastOutIndex = i; });

    list.forEach(function (msg, i) {
      var prev = list[i - 1];
      var next = list[i + 1];
      var grouped = prev && prev.dir === msg.dir;
      var isLastOfGroup = !next || next.dir !== msg.dir;

      var row = el('div', 'msg-row ' + (msg.dir === 'out' ? 'out' : 'in') + (grouped ? ' grouped' : ''));
      if (animateLast && i === list.length - 1) row.classList.add('new');

      if (msg.dir === 'in') {
        if (isLastOfGroup) {
          var av = el('span', 'avatar avatar-sm');
          av.setAttribute('aria-hidden', 'true');
          setAvatar(av, conv, false);
          row.appendChild(av);
        } else {
          row.appendChild(el('span', 'msg-spacer'));
        }
      }

      var main = el('div', 'msg-main');
      var bubble = el('div', 'bubble');

      if (msg.type === 'photo') {
        bubble.classList.add('photo-bubble');
        var figure = document.createElement('figure');
        var img = document.createElement('img');
        img.className = 'shared-photo-card';
        img.src = msg.src || PHOTO_SRC;
        img.width = 340;
        img.height = 213;
        img.alt = 'Shared photo: golden hour over a pier, with the sun low over calm water';
        img.loading = 'lazy';
        figure.appendChild(img);
        if (msg.caption) figure.appendChild(el('figcaption', 'photo-caption', msg.caption));
        if (msg.sub) figure.appendChild(el('p', 'photo-sub', msg.sub));
        bubble.appendChild(figure);
      } else {
        bubble.textContent = msg.text || '';
      }
      main.appendChild(bubble);

      if (isLastOfGroup) {
        var metaText = msg.time || '';
        if (i === lastOutIndex && msg.status) metaText = msg.status + ' · ' + metaText;
        if (metaText) main.appendChild(el('div', 'msg-meta', metaText));
      }

      row.appendChild(main);
      stream.appendChild(row);
    });

    scrollToBottom(false);
  }

  function scrollToBottom(smooth) {
    if (smooth && !reducedMotion.matches) {
      streamWrap.scrollTop = streamWrap.scrollHeight;
    } else {
      streamWrap.scrollTop = streamWrap.scrollHeight;
    }
  }

  function openConversation(id, fromTap) {
    var wasUnread = state.unread[id] > 0;
    state.activeId = id;
    if (window.innerWidth < 768) app.classList.add('chat-open');

    // Smoothly clear the unread badge, then re-render without it.
    var badge = convList.querySelector('[data-badge-for="' + id + '"]');
    if (wasUnread && badge) {
      state.unread[id] = 0;
      badge.classList.add('clearing');
      renderHeader();
      renderMessages(false);
      setTimeout(renderList, 260);
    } else {
      state.unread[id] = 0;
      renderHeader();
      renderMessages(false);
      renderList();
    }
    saveState();

    if (window.innerWidth < 768) {
      app.classList.add('chat-open');
      if (replyTimers[id]) { /* keep pending reply; it will land in this chat */ }
    } else if (fromTap) {
      composerInput.focus({ preventScroll: true });
    }
    ensureTypingForActive();
  }

  /* ---------- Replies ---------- */
  function pickReply(convId, userText) {
    var t = (userText || '').toLowerCase();
    function has() {
      for (var i = 0; i < arguments.length; i++) {
        if (t.indexOf(arguments[i]) !== -1) return true;
      }
      return false;
    }
    if (has('photo', 'picture', 'print', 'sunset', 'pier')) {
      return convId === 'maya'
        ? 'Let’s do the large matte print — it will suit the hallway perfectly.'
        : 'Oh lovely, send it over — I would love to see it.';
    }
    if (has('coffee', 'meet', 'lunch', 'dinner')) {
      return 'Perfect, coffee sounds great. Same time tomorrow?';
    }
    if (has('hello', 'hi', 'hey')) {
      return 'Hey! Good to hear from you — how’s your day going?';
    }
    if (has('thank', 'thanks')) {
      return 'Anytime — happy to help.';
    }
    if (has('book', 'chapter', 'club', 'read')) {
      return 'Brilliant — bring your notes Thursday and we will compare highlights.';
    }
    if (has('deadline', 'draft', 'newsletter', 'headline', 'work', 'send')) {
      return 'Sounds good, I will send my notes over this evening.';
    }
    if (has('tomorrow', 'when', 'time', 'today', 'tonight', 'weekend')) {
      return 'Tomorrow afternoon works best for me — shall we say around three?';
    }
    if (has('yes', 'sure', 'ok', 'okay', 'great', 'perfect', 'love')) {
      return 'Wonderful — glad we’re on the same page.';
    }
    if (t.indexOf('?') !== -1) {
      return 'Good question — let me check and I’ll confirm in a bit.';
    }
    var pool = FALLBACK_REPLIES[convId] || FALLBACK_REPLIES.maya;
    var outCount = 0;
    (state.messages[convId] || []).forEach(function (m) { if (m.dir === 'out') outCount++; });
    return pool[outCount % pool.length];
  }

  function ensureTypingForActive() {
    var pending = replyTimers[state.activeId];
    typingRow.hidden = !pending;
    if (pending) scrollToBottom(true);
  }

  function scheduleReply(convId, userText) {
    if (replyTimers[convId]) clearTimeout(replyTimers[convId]);
    var delayTyping = 650;
    var delayReply = 650 + 1100 + Math.floor(Math.random() * 500);

    replyTimers[convId] = setTimeout(function () {
      if (state.activeId === convId) {
        typingRow.hidden = false;
        scrollToBottom(true);
      }
    }, delayTyping);

    // Chain: typing timeout replaced by reply timeout once typing shows.
    setTimeout(function () {
      replyTimers[convId] = setTimeout(function () {
        delete replyTimers[convId];
        typingRow.hidden = true;

        var list = state.messages[convId];
        // Mark the latest outgoing message as Read now that they replied.
        for (var i = list.length - 1; i >= 0; i--) {
          if (list[i].dir === 'out') { list[i].status = 'Read'; break; }
        }
        list.push({ dir: 'in', text: pickReply(convId, userText), time: nowTime() });
        moveToFront(convId);

        var isActive = state.activeId === convId;
        if (!isActive) state.unread[convId] = (state.unread[convId] || 0) + 1;

        saveState();
        renderList();
        if (isActive) {
          renderMessages(true);
          scrollToBottom(true);
        } else {
          showToast('New message from ' + byId[convId].name);
        }
      }, delayReply - delayTyping);
    }, delayTyping + 40);
  }

  function pushOutgoing(convId, msg, replyPromptText) {
    state.messages[convId].push(msg);
    moveToFront(convId);
    saveState();
    renderList();
    if (state.activeId === convId) {
      renderMessages(true);
      scrollToBottom(true);
    }
    scheduleReply(convId, replyPromptText || msg.text || 'photo');
  }

  /* ---------- Composer ---------- */
  function updateSendState() {
    sendBtn.disabled = composerInput.value.trim().length === 0;
  }

  composerInput.addEventListener('input', updateSendState);

  composerForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = composerInput.value.trim();
    if (!text) return;
    composerInput.value = '';
    updateSendState();
    pushOutgoing(state.activeId, { dir: 'out', text: text, time: nowTime(), status: 'Delivered' }, text);
    composerInput.focus({ preventScroll: true });
  });

  attachBtn.addEventListener('click', function () {
    pushOutgoing(state.activeId, {
      dir: 'out',
      type: 'photo',
      src: PHOTO_SRC,
      caption: 'Sharing that golden-hour photo again.',
      sub: 'Golden hour at the pier · Saturday, 6:42 PM',
      time: nowTime(),
      status: 'Delivered'
    }, 'photo');
    showToast('Photo attached');
  });

  /* ---------- Search ---------- */
  searchInput.addEventListener('input', renderList);
  searchForm.addEventListener('submit', function (e) { e.preventDefault(); });
  searchClear.addEventListener('click', function () {
    searchInput.value = '';
    renderList();
    searchInput.focus();
  });

  /* ---------- Chrome actions ---------- */
  backBtn.addEventListener('click', function () {
    app.classList.remove('chat-open');
    var activeBtn = convList.querySelector('[data-conv-id="' + state.activeId + '"]');
    if (activeBtn) activeBtn.focus({ preventScroll: true });
  });

  composeBtn.addEventListener('click', function () {
    if (window.innerWidth < 768) app.classList.remove('chat-open');
    searchInput.focus();
  });

  callBtn.addEventListener('click', function () {
    showToast('Calling ' + byId[state.activeId].name + '…');
  });
  videoBtn.addEventListener('click', function () {
    showToast('Starting video call with ' + byId[state.activeId].name + '…');
  });

  infoBtn.addEventListener('click', function () {
    var expanded = infoBtn.getAttribute('aria-expanded') === 'true';
    infoBtn.setAttribute('aria-expanded', String(!expanded));
    infoBtn.setAttribute('aria-label', expanded ? 'Show contact details' : 'Hide contact details');
    contactDetails.hidden = expanded;
  });

  /* ---------- Init ---------- */
  saveState();
  renderHeader();
  renderList();
  renderMessages(false);
  updateSendState();
  // Desktop shows the active chat; mobile starts on the list (no .chat-open).
  scrollToBottom(false);
})();
