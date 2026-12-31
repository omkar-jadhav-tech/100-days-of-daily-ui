/* Day 53 — KOVA floating pill nav: sliding indicator, mega-popover, mobile sheet */
(() => {
  'use strict';

  var STORAGE_KEY = 'dailyui_day53_nav_v1';
  var VALID = ['devices', 'audio', 'studio', 'journal'];

  var shell = document.getElementById('navShell');
  var desktopNav = document.getElementById('desktopNav');
  var activePill = document.getElementById('activePill');
  var popover = document.getElementById('megaPopover');
  var popoverContent = document.getElementById('popoverContent');
  var hamburger = document.getElementById('hamburger');
  var mobileSheet = document.getElementById('mobileSheet');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var popoverTriggers = navLinks.filter(function (l) { return l.hasAttribute('data-popover'); });

  /* ---------- Safe icon construction (Lucide via createElementNS) ---------- */
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var ICON_PATHS = {
    headphones: [
      ['path', { d: 'M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 0 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z' }]
    ],
    speaker: [
      ['rect', { x: '4', y: '2', width: '16', height: '20', rx: '2' }],
      ['path', { d: 'M12 6h.01' }],
      ['circle', { cx: '12', cy: '14', r: '4' }],
      ['path', { d: 'M12 14h.01' }]
    ],
    audioLines: [
      ['path', { d: 'M2 10v4' }],
      ['path', { d: 'M6 7v10' }],
      ['path', { d: 'M10 4v16' }],
      ['path', { d: 'M14 7v10' }],
      ['path', { d: 'M18 10v4' }],
      ['path', { d: 'M22 12h.01' }]
    ],
    box: [
      ['path', { d: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z' }],
      ['path', { d: 'm3.3 7 8.7 5 8.7-5' }],
      ['path', { d: 'M12 22V12' }]
    ],
    arrowRight: [
      ['path', { d: 'M5 12h14' }],
      ['path', { d: 'm12 5 7 7-7 7' }]
    ]
  };

  function createIcon(name, size) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', String(size || 24));
    svg.setAttribute('height', String(size || 24));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var parts = ICON_PATHS[name] || ICON_PATHS.box;
    parts.forEach(function (part) {
      var el = document.createElementNS(SVG_NS, part[0]);
      Object.keys(part[1]).forEach(function (k) { el.setAttribute(k, part[1][k]); });
      svg.appendChild(el);
    });
    return svg;
  }

  /* ---------- Popover data ---------- */
  var POPOVER_DATA = {
    devices: {
      heading: 'Devices',
      foot: 'Free engraving and carbon-neutral delivery on every pre-order.',
      items: [
        { name: 'Kova One', sub: 'Over-ear headphones — Porcelain, Graphite, Stone', href: '#devices', nav: 'devices', img: 'images/kova-one-hero.jpg', alt: 'Kova One headphones, front view', icon: 'headphones' },
        { name: 'Kova Buds', sub: 'Wireless earbuds with the Kova chamber, pocket scale', href: '#audio', nav: 'audio', img: 'images/kova-detail.jpg', alt: 'Kova Buds charging cases', icon: 'audioLines' },
        { name: 'Kova Stand', sub: 'Machined aluminium desk stand, weighted base', href: '#studio', nav: 'studio', img: 'images/kova-detail.jpg', alt: 'Kova accessories in a minimal detail view', icon: 'box' }
      ]
    },
    audio: {
      heading: 'Audio',
      foot: 'Every driver measured at 24 positions and matched by hand.',
      items: [
        { name: 'Acoustic Precision', sub: '40 mm drivers, flat within ±1 dB to 20 kHz', href: '#audio', nav: 'audio', img: 'images/kova-detail.jpg', alt: 'Kova Buds cases showing the acoustic chamber detail', icon: 'audioLines' },
        { name: 'Signature Sound', sub: 'The Kova One tuning — measured, then listened to', href: '#devices', nav: 'devices', img: 'images/kova-one-hero.jpg', alt: 'Kova One headphones, side view', icon: 'headphones' },
        { name: 'Studio Monitoring', sub: 'For desks, mixing rooms and quiet evenings', href: '#studio', nav: 'studio', img: 'images/kova-one-hero.jpg', alt: 'Kova One headphones on a studio desk', icon: 'speaker' }
      ]
    }
  };

  function buildPopover(key) {
    var data = POPOVER_DATA[key];
    if (!data) return;
    while (popoverContent.firstChild) popoverContent.removeChild(popoverContent.firstChild);

    var heading = document.createElement('h2');
    heading.className = 'popover-title';
    heading.textContent = data.heading;
    popoverContent.appendChild(heading);

    var list = document.createElement('ul');
    list.className = 'popover-list';

    data.items.forEach(function (item) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.className = 'popover-item';
      a.href = item.href;
      a.setAttribute('data-nav', item.nav);

      var img = document.createElement('img');
      img.className = 'popover-thumb';
      img.src = item.img;
      img.alt = item.alt;
      img.width = 104;
      img.height = 72;
      a.appendChild(img);

      var chip = document.createElement('span');
      chip.className = 'popover-icon-chip';
      chip.appendChild(createIcon(item.icon, 22));
      a.appendChild(chip);

      var text = document.createElement('span');
      text.className = 'popover-text';
      var name = document.createElement('span');
      name.className = 'popover-name';
      name.textContent = item.name;
      var sub = document.createElement('span');
      sub.className = 'popover-sub';
      sub.textContent = item.sub;
      text.appendChild(name);
      text.appendChild(sub);
      a.appendChild(text);

      var arrow = document.createElement('span');
      arrow.className = 'popover-arrow';
      arrow.appendChild(createIcon('arrowRight', 20));
      a.appendChild(arrow);

      a.addEventListener('click', function () {
        setActive(item.nav, true);
        closePopover(false);
      });

      li.appendChild(a);
      list.appendChild(li);
    });
    popoverContent.appendChild(list);

    var foot = document.createElement('p');
    foot.className = 'popover-foot';
    foot.textContent = data.foot;
    popoverContent.appendChild(foot);
  }

  /* ---------- Active section + sliding indicator ---------- */
  var currentActive = null;

  function persist(id) {
    try { localStorage.setItem(STORAGE_KEY, id); } catch (e) { /* storage unavailable */ }
  }

  function moveIndicator() {
    if (!desktopNav || !activePill) return;
    var link = null;
    navLinks.forEach(function (l) { if (l.getAttribute('data-nav') === currentActive) link = l; });
    if (!link) return;
    /* Offset relative to the desktop-nav container (indicator's offset parent). */
    activePill.style.left = link.offsetLeft + 'px';
    activePill.style.width = link.offsetWidth + 'px';
  }

  function setActive(id, save) {
    if (VALID.indexOf(id) === -1) return;
    currentActive = id;
    navLinks.forEach(function (l) {
      var on = l.getAttribute('data-nav') === id;
      l.classList.toggle('is-active', on);
      if (on) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    });
    document.querySelectorAll('.sheet-link[data-nav], .sheet-sub a[data-nav]').forEach(function (el) {
      if (el.getAttribute('data-nav') === id) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });
    moveIndicator();
    if (save) persist(id);
  }

  /* Restore last active link (highlight only; observer corrects on scroll). */
  var restored = null;
  try {
    var stored = localStorage.getItem(STORAGE_KEY);
    if (stored && VALID.indexOf(stored) !== -1) restored = stored;
  } catch (e) { restored = null; }
  setActive(restored || 'devices', false);

  /* ---------- Mega-popover open/close ---------- */
  var currentPopover = null;
  var closeTimer = null;
  var suppressFocusOpen = false;
  /* After a click navigates (smooth scroll), the stationary cursor ends up
     outside the shell without the user moving it — hold the popover open
     until the next real mouse movement. */
  var holdPopover = false;

  function cancelClose() {
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
  }

  function openPopover(key, trigger) {
    if (!POPOVER_DATA[key]) return;
    buildPopover(key);
    popover.hidden = false;
    currentPopover = key;
    popoverTriggers.forEach(function (t) {
      var on = t.getAttribute('data-popover') === key;
      t.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    /* Restart the morph animation on each open. */
    popover.style.animation = 'none';
    void popover.offsetWidth;
    popover.style.animation = '';
  }

  function closePopover(restoreFocus) {
    if (popover.hidden && !currentPopover) return;
    holdPopover = false;
    popover.hidden = true;
    var key = currentPopover;
    currentPopover = null;
    popoverTriggers.forEach(function (t) { t.setAttribute('aria-expanded', 'false'); });
    if (restoreFocus && key) {
      popoverTriggers.forEach(function (t) {
        if (t.getAttribute('data-popover') === key) {
          suppressFocusOpen = true;
          t.focus();
          suppressFocusOpen = false;
        }
      });
    }
  }

  function scheduleClose() {
    cancelClose();
    closeTimer = setTimeout(function () { closePopover(false); }, 220);
  }

  popoverTriggers.forEach(function (trigger) {
    var key = trigger.getAttribute('data-popover');
    trigger.addEventListener('mouseenter', function () { cancelClose(); openPopover(key, trigger); });
    trigger.addEventListener('focus', function () {
      if (suppressFocusOpen) return;
      cancelClose(); openPopover(key, trigger);
    });
    trigger.addEventListener('click', function () {
      setActive(trigger.getAttribute('data-nav'), true);
      cancelClose();
      holdPopover = true;
      openPopover(key, trigger);
      /* Do not preventDefault: the anchor smooth-scrolls to the section. */
    });
  });

  shell.addEventListener('mouseenter', cancelClose);
  shell.addEventListener('mouseleave', function () { if (!holdPopover) scheduleClose(); });
  document.addEventListener('mousemove', function (e) {
    if (!holdPopover) return;
    holdPopover = false;
    if (!shell.contains(e.target)) scheduleClose();
  });
  shell.addEventListener('focusin', cancelClose);
  shell.addEventListener('focusout', function (e) {
    /* Anchor navigation moves focus to the target section — not a blur-out. */
    if (holdPopover) return;
    if (!shell.contains(e.relatedTarget)) closePopover(false);
  });

  /* Studio / Journal clicks close the popover; Devices/Audio handled above. */
  navLinks.forEach(function (link) {
    if (link.hasAttribute('data-popover')) return;
    link.addEventListener('click', function () {
      setActive(link.getAttribute('data-nav'), true);
      closePopover(false);
    });
  });
  document.querySelector('.wordmark').addEventListener('click', function () {
    setActive('devices', true);
    closePopover(false);
  });
  document.querySelector('.cta-pill').addEventListener('click', function () {
    setActive('devices', true);
    closePopover(false);
  });

  /* ---------- Mobile sheet ---------- */
  function setSheet(open) {
    mobileSheet.hidden = !open;
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  function sheetIsOpen() { return !mobileSheet.hidden; }

  hamburger.addEventListener('click', function () { setSheet(!sheetIsOpen()); });

  document.querySelectorAll('.sheet-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('data-submenu'));
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (panel) panel.hidden = open;
    });
  });

  mobileSheet.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('data-nav') || a.getAttribute('href').slice(1);
      setActive(id, true);
      setSheet(false);
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Escape handling + focus restore ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!popover.hidden) { cancelClose(); closePopover(true); e.preventDefault(); }
    else if (sheetIsOpen()) { setSheet(false); hamburger.focus(); e.preventDefault(); }
  });

  /* ---------- Scroll observation ---------- */
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id, true);
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    document.querySelectorAll('.section-anchor').forEach(function (s) { observer.observe(s); });
  }

  /* ---------- Keep indicator aligned ---------- */
  function refresh() {
    moveIndicator();
    if (window.innerWidth >= 1024 && sheetIsOpen()) setSheet(false);
    if (window.innerWidth < 1024 && !popover.hidden) closePopover(false);
  }
  window.addEventListener('resize', refresh);
  window.addEventListener('orientationchange', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
  window.addEventListener('load', moveIndicator);
  requestAnimationFrame(moveIndicator);
})();
