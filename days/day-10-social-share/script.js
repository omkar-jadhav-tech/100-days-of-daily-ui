/* Day 010 — Social Share · vanilla JS: sheet, segmented modes, real share intents, copy + toast, localStorage metrics */
(function () {
  'use strict';

  var ARTICLE_URL = 'https://omkar-jadhav-tech.github.io/100-days-of-daily-ui/days/day-10-social-share/';
  var ARTICLE_TITLE = 'Why Quiet Interfaces Feel Effortless';
  var ARTICLE_EXCERPT = 'Good design removes friction until only the action remains. When technology speaks in a whisper, users don\u2019t have to strain to hear.';
  var QUOTE = 'Great design removes every ounce of friction until only the action remains.';

  var LS_LIKED = 'day10-liked';
  var LS_BOOKMARKED = 'day10-bookmarked';
  var LS_SHARES = 'day10-share-count';
  var DEFAULT_SHARES = 128;

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* storage unavailable (private mode) — in-memory state still applies */ }
  }

  /* ---------- Elements ---------- */
  var stage = document.querySelector('.stage');
  var likeBtn = document.getElementById('likeBtn');
  var bookmarkBtn = document.getElementById('bookmarkBtn');
  var shareCountEl = document.getElementById('shareCount');
  var openShareBtn = document.getElementById('openShareBtn');
  var quoteSnippetBtn = document.getElementById('quoteSnippetBtn');
  var backdrop = document.getElementById('shareBackdrop');
  var closeBtn = document.getElementById('closeShareBtn');
  var segmented = document.getElementById('modeSegmented');
  var segButtons = Array.prototype.slice.call(segmented.querySelectorAll('.seg-btn'));
  var previewLink = document.getElementById('previewLink');
  var previewQuote = document.getElementById('previewQuote');
  var previewMeta = document.getElementById('previewMeta');
  var copyInput = document.getElementById('copyInput');
  var copyLabel = document.getElementById('copyLabel');
  var copyDesc = document.getElementById('copyDesc');
  var copyBtn = document.getElementById('copyBtn');
  var copyBtnLabel = document.getElementById('copyBtnLabel');
  var nativeShareBtn = document.getElementById('nativeShareBtn');
  var toast = document.getElementById('toast');
  var toastText = document.getElementById('toastText');

  var mode = 'link'; // 'link' | 'quote'
  var sheetOpen = false;
  var lastFocused = null;
  var toastTimer = null;
  var copyTimer = null;
  var closeTimer = null;
  var openRaf = [];
  var copyPending = false;
  var countedThisGesture = false; // one share-count increment per sheet session / mode

  /* ---------- In-memory state (storage is best-effort persistence) ---------- */
  var likedState = lsGet(LS_LIKED) === 'true';
  var bookmarkedState = lsGet(LS_BOOKMARKED) === 'true';
  var shareCountState = (function () {
    var n = parseInt(lsGet(LS_SHARES), 10);
    return (isNaN(n) || n < DEFAULT_SHARES) ? DEFAULT_SHARES : n;
  })();

  function renderShareCount() {
    shareCountEl.textContent = shareCountState + ' shares';
  }
  function incrementSharesOnce() {
    if (countedThisGesture) return;
    countedThisGesture = true;
    shareCountState += 1;
    lsSet(LS_SHARES, String(shareCountState));
    renderShareCount();
  }

  /* ---------- Like / Bookmark ---------- */
  function applyToggle(btn, on) {
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  applyToggle(likeBtn, likedState);
  applyToggle(bookmarkBtn, bookmarkedState);
  renderShareCount();

  likeBtn.addEventListener('click', function () {
    likedState = !likedState;
    lsSet(LS_LIKED, likedState ? 'true' : 'false');
    applyToggle(likeBtn, likedState);
  });

  bookmarkBtn.addEventListener('click', function () {
    bookmarkedState = !bookmarkedState;
    lsSet(LS_BOOKMARKED, bookmarkedState ? 'true' : 'false');
    applyToggle(bookmarkBtn, bookmarkedState);
    showToast(bookmarkedState ? 'Saved to bookmarks' : 'Removed from bookmarks');
  });

  /* ---------- Toast ---------- */
  function showToast(message) {
    toastText.textContent = message;
    toast.classList.add('is-show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-show');
    }, 2600);
  }

  /* ---------- Mode-dependent share payloads ---------- */
  function shareText() {
    return mode === 'quote'
      ? '"' + QUOTE + '" — ' + ARTICLE_TITLE
      : ARTICLE_TITLE + ' — ' + ARTICLE_EXCERPT;
  }
  function copyText() {
    return mode === 'quote' ? '"' + QUOTE + '" ' + ARTICLE_URL : ARTICLE_URL;
  }

  function refreshDestinations() {
    var text = encodeURIComponent(shareText());
    var url = encodeURIComponent(ARTICLE_URL);
    var subject = encodeURIComponent(ARTICLE_TITLE);
    var body = encodeURIComponent((mode === 'quote' ? '"' + QUOTE + '"\n\n' : ARTICLE_EXCERPT + '\n\n') + ARTICLE_URL);
    var hrefs = {
      whatsapp: 'https://wa.me/?text=' + text + '%20' + url,
      x: 'https://twitter.com/intent/tweet?text=' + text + '&url=' + url,
      linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + url,
      telegram: 'https://t.me/share/url?url=' + url + '&text=' + text,
      email: 'mailto:?subject=' + subject + '&body=' + body
    };
    Object.keys(hrefs).forEach(function (key) {
      var el = backdrop.querySelector('[data-dest="' + key + '"]');
      if (el) el.setAttribute('href', hrefs[key]);
    });
  }

  // A destination click counts as a share intent (external intents open in a new tab).
  backdrop.querySelectorAll('a.dest').forEach(function (el) {
    el.addEventListener('click', function () { incrementSharesOnce(); });
  });

  function setMode(next) {
    mode = next === 'quote' ? 'quote' : 'link';
    countedThisGesture = false;
    segmented.setAttribute('data-mode', mode);
    segButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-mode') === mode;
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
      btn.tabIndex = active ? 0 : -1; // roving tabindex
    });
    var isLink = mode === 'link';
    previewLink.hidden = !isLink;
    previewQuote.hidden = isLink;
    previewMeta.textContent = isLink ? 'Link & Photo · with cover image' : 'Quote Snippet · formatted text + link';
    copyLabel.textContent = isLink ? 'Link to copy' : 'Quote and link to copy';
    copyDesc.textContent = isLink ? 'Copies the article link with its cover photo' : 'Copies the quote snippet plus the article link';
    copyInput.value = copyText();
    resetCopyButton();
    refreshDestinations();
  }

  segButtons.forEach(function (btn, index) {
    btn.addEventListener('click', function () { setMode(btn.getAttribute('data-mode')); });
    btn.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        var dir = ev.key === 'ArrowRight' ? 1 : -1;
        var next = segButtons[(index + dir + segButtons.length) % segButtons.length];
        setMode(next.getAttribute('data-mode'));
        next.focus();
      }
    });
  });

  /* ---------- Copy (clipboard API + fallback) ---------- */
  function resetCopyButton() {
    copyBtn.classList.remove('is-copied');
    copyBtnLabel.textContent = 'Copy';
    if (copyTimer) { window.clearTimeout(copyTimer); copyTimer = null; }
  }

  function fallbackCopy(text) {
    var previouslyFocused = document.activeElement;
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (previouslyFocused && document.contains(previouslyFocused) && typeof previouslyFocused.focus === 'function') {
      try { previouslyFocused.focus(); } catch (e) { /* element became inert/unfocusable */ }
    }
    return ok;
  }

  function doCopy(text, successMessage) {
    if (copyPending) return;
    var modeAtStart = mode;
    copyPending = true;

    function clearPending() { copyPending = false; }
    function onOk() {
      clearPending();
      // Ignore stale completions if the user switched modes meanwhile.
      if (mode !== modeAtStart) return;
      incrementSharesOnce();
      copyBtn.classList.add('is-copied');
      copyBtnLabel.textContent = 'Copied!';
      if (copyTimer) window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(resetCopyButton, 2200);
      showToast(successMessage);
    }
    function onFail() {
      clearPending();
      if (mode !== modeAtStart) return;
      copyInput.focus();
      copyInput.select();
      showToast('Select the text above to copy it');
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onOk, function () {
        if (fallbackCopy(text)) onOk(); else onFail();
      });
    } else if (fallbackCopy(text)) {
      onOk();
    } else {
      onFail();
    }
  }

  copyBtn.addEventListener('click', function () {
    doCopy(copyText(), mode === 'quote' ? 'Quote copied to clipboard' : 'Link copied to clipboard');
  });

  /* ---------- Native share / More ---------- */
  nativeShareBtn.addEventListener('click', function () {
    var modeAtStart = mode;
    var payload = { title: ARTICLE_TITLE, text: shareText(), url: ARTICLE_URL };
    if (navigator.share) {
      navigator.share(payload).then(function () {
        incrementSharesOnce();
        if (mode === modeAtStart) showToast('Shared — thank you');
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return; // user dismissed the sheet
        doCopy(copyText(), modeAtStart === 'quote' ? 'Quote copied to clipboard' : 'Link copied to clipboard');
      });
    } else {
      doCopy(copyText(), 'Share unavailable — link copied');
    }
  });

  /* ---------- Open / close sheet (focus-trapped modal) ---------- */
  function sheetFocusables() {
    var nodes = backdrop.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])');
    return Array.prototype.filter.call(nodes, function (el) {
      return el.tabIndex >= 0 && el.getClientRects().length > 0;
    });
  }

  function cancelOpenFrames() {
    openRaf.forEach(function (id) { window.cancelAnimationFrame(id); });
    openRaf = [];
  }

  function openSheet(sourceEl) {
    if (sheetOpen) return;
    sheetOpen = true;
    countedThisGesture = false;
    if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
    var active = document.activeElement;
    lastFocused = (sourceEl && document.contains(sourceEl) && !backdrop.contains(sourceEl))
      ? sourceEl
      : (active && active !== document.body && document.contains(active) && !backdrop.contains(active)) ? active : openShareBtn;
    backdrop.hidden = false;
    try { backdrop.inert = false; } catch (e) { /* inert unsupported */ }
    try { stage.inert = true; } catch (e) { /* inert unsupported */ }
    document.body.style.overflow = 'hidden';
    // Next frames so the transition runs from the closed state.
    var raf1 = window.requestAnimationFrame(function () {
      var raf2 = window.requestAnimationFrame(function () {
        openRaf = [];
        if (!sheetOpen) return;
        backdrop.classList.add('is-open');
        closeBtn.focus();
      });
      openRaf = [raf2];
    });
    openRaf = [raf1];
  }

  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    cancelOpenFrames();
    backdrop.classList.remove('is-open');
    try { backdrop.inert = true; } catch (e) { /* inert unsupported */ }
    document.body.style.overflow = '';
    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(function () {
      closeTimer = null;
      if (sheetOpen) return; // reopened meanwhile — stale timer must not hide it
      backdrop.hidden = true;
      try { stage.inert = false; } catch (e) { /* inert unsupported */ }
      var target = (lastFocused && document.contains(lastFocused) && !backdrop.contains(lastFocused)) ? lastFocused : openShareBtn;
      try { target.focus(); } catch (e) { openShareBtn.focus(); }
    }, 340);
  }

  openShareBtn.addEventListener('click', function () { setMode('link'); openSheet(openShareBtn); });
  quoteSnippetBtn.addEventListener('click', function () {
    setMode('quote');
    openSheet(quoteSnippetBtn);
  });
  closeBtn.addEventListener('click', closeSheet);
  backdrop.addEventListener('click', function (ev) {
    if (ev.target === backdrop) closeSheet();
  });
  document.addEventListener('keydown', function (ev) {
    if (!sheetOpen) return;
    if (ev.key === 'Escape') {
      closeSheet();
      return;
    }
    if (ev.key === 'Tab') {
      var focusables = sheetFocusables();
      if (focusables.length === 0) { ev.preventDefault(); return; }
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (ev.shiftKey) {
        if (document.activeElement === first || !backdrop.contains(document.activeElement)) {
          ev.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- Init ---------- */
  setMode('link');
})();
