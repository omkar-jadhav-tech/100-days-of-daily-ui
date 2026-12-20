/* =========================================================
   VisioCreate. — Headphone Store
   Daily UI Challenge — Day 012
   Vanilla JavaScript (no frameworks, no libraries)
   ========================================================= */

(function () {
  'use strict';

  /* ---------- Product catalogue ---------- */
  const PRODUCTS = [
    // New Arrivals
    {
      id: 'p1', list: 'arrivals', badge: 'NEW', cat: 'headphones',
      name: 'Skullcandy - Crusher anc 2 wireless headphones', price: 299.99, img: 'images/product-1.png',
      desc: 'Immersive sound with personal sound adjustment and active noise cancellation. Designed for comfortable, all-day listening.'
    },
    {
      id: 'p2', list: 'arrivals', badge: 'NEW', cat: 'headphones',
      name: 'Beats Studio Pro', price: 349.99, img: 'images/product-2.png',
      desc: 'Rich, immersive sound with active noise cancellation and up to 40 hours of battery life for uninterrupted listening.'
    },
    {
      id: 'p3', list: 'arrivals', badge: 'NEW', cat: 'headphones',
      name: 'Sony - WH-CH720N Wireless Noise Canceling', price: 149.99, img: 'images/product-3.png',
      desc: 'Lightweight wireless headphones with noise cancelling technology and a long-lasting battery for life on the move.'
    },
    {
      id: 'p4', list: 'arrivals', badge: 'NEW', cat: 'earbuds',
      name: 'Skullcandy - Rail True Wireless Earbuds', price: 79.99, img: 'images/product-4.png',
      desc: 'True wireless earbuds with a secure fit, punchy bass and a pocket-sized charging case for music anywhere.'
    },
    {
      id: 'p5', list: 'arrivals', badge: 'NEW', cat: 'earbuds',
      name: 'Beats Studio Pro', price: 224.99, img: 'images/product-5.png',
      desc: 'Compact wireless earbuds with signature Beats sound, comfortably fitted for everyday listening.'
    },
    // Best Seller
    {
      id: 'p6', list: 'best', badge: 'HOT', cat: 'headphones',
      name: 'Sony - WH-1000XM5 Wireless Noise Canceling', price: 299.99, img: 'images/product-6.png',
      desc: 'Award-winning noise cancellation, exceptional sound quality and all-day comfort in a sleek, modern design.'
    },
    {
      id: 'p7', list: 'best', badge: 'HOT', cat: 'headphones',
      name: 'Beats Studio Pro', price: 349.99, img: 'images/product-7.png',
      desc: 'Studio-quality sound with personalised spatial audio, adaptive noise control and up to 40 hours of listening.'
    },
    {
      id: 'p8', list: 'best', badge: 'HOT', cat: 'headphones',
      name: 'Sony - WH-CH720N Wireless Noise Canceling', price: 149.99, img: 'images/product-8.png',
      desc: 'Featherlight comfort meets noise cancelling sound, with quick charging for when you are short on time.'
    },
    {
      id: 'p9', list: 'best', badge: 'HOT', cat: 'earbuds',
      name: 'Skullcandy - Rail True Wireless Earbuds', price: 79.99, img: 'images/product-9.png',
      desc: 'True wireless freedom with an ergonomic fit and a durable charging case that keeps the music going.'
    },
    {
      id: 'p10', list: 'best', badge: 'HOT', cat: 'earbuds',
      name: 'Beats Studio Pro', price: 249.99, img: 'images/product-10.png',
      desc: 'Bold Beats sound in a compact in-ear design with multiple ear tip sizes for a personalised fit.'
    },
    {
      id: 'p11', list: 'best', badge: 'HOT', cat: 'earbuds',
      name: 'JBL Reflect Flow Pro+ Bluetooth Truly Wireless Sports', price: 179.95, img: 'images/product-11.png',
      desc: 'Sweat-proof sports earbuds with adaptive noise cancellation and a secure, stay-put fit for every workout.'
    },
    {
      id: 'p12', list: 'best', badge: 'HOT', cat: 'headphones',
      name: 'Bose QuietComfort Headphones', price: 349.00, img: 'images/product-12.png',
      desc: 'Legendary Bose comfort with customisable noise cancellation and balanced, lifelike audio.'
    },
    {
      id: 'p13', list: 'best', badge: 'HOT', cat: 'headphones',
      name: 'AKG Y600NC Wireless', price: 349.99, img: 'images/product-13.png',
      desc: 'Wireless over-ear headphones with active noise cancellation and the renowned AKG studio sound.'
    }
  ];

  const BY_ID = Object.fromEntries(PRODUCTS.map(function (p) { return [p.id, p]; }));

  const WISH_KEY = 'vicreate_wishlist';
  const CART_KEY = 'vicreate_cart';

  const money = function (n) { return '$' + Number(n).toFixed(2); };
  const pad = function (n) { return String(n).padStart(2, '0'); };
  const $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  const $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  const STAR = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.8 6.1 20.4l1.2-6.7L2.4 9l6.7-.9z"/></svg>';

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }

  let wishlist = new Set(safeParse(WISH_KEY, []).filter(function (id) { return !!BY_ID[id]; }));
  let cart = safeParse(CART_KEY, null);

  /* ---------- DOM references ---------- */
  const dom = {};
  let activeOverlay = null;   // { name, el, backdrop, trigger }
  let modalQty = 1;
  let modalProduct = null;
  let checkoutComplete = false;

  /* =========================================================
     RENDER PRODUCT CARDS
     ========================================================= */
  function cardHTML(p) {
    return [
      '<article class="product-card" role="listitem" data-id="', p.id, '" data-category="', p.cat, '" data-name="', p.name.toLowerCase(), '">',
        '<div class="product-media">',
          '<span class="badge">', p.badge, '</span>',
          '<button class="wish-btn" type="button" data-wish="', p.id, '" aria-label="Add ', p.name, ' to wishlist" aria-pressed="false">',
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
          '</button>',
          '<button class="product-image-btn" type="button" data-view="', p.id, '" aria-label="Quick view: ', p.name, '">',
            '<img src="', p.img, '" alt="', p.name, '" loading="lazy">',
          '</button>',
          '<button class="add-to-cart" type="button" data-add="', p.id, '">Add to cart</button>',
        '</div>',
        '<div class="product-info">',
          '<div class="stars" role="img" aria-label="Rated 5 out of 5 stars">', STAR.repeat(5), '</div>',
          '<button class="product-title" type="button" data-view="', p.id, '">', p.name, '</button>',
          '<span class="price">', money(p.price), '</span>',
        '</div>',
      '</article>'
    ].join('');
  }

  function renderProducts() {
    const arrivals = PRODUCTS.filter(function (p) { return p.list === 'arrivals'; });
    const best = PRODUCTS.filter(function (p) { return p.list === 'best'; });
    dom.arrivals.innerHTML = arrivals.map(cardHTML).join('');
    dom.bestGrid.innerHTML = best.map(cardHTML).join('');
  }

  /* =========================================================
     WISHLIST
     ========================================================= */
  function syncWishlistButtons() {
    $$('[data-wish]').forEach(function (btn) {
      const id = btn.getAttribute('data-wish');
      const on = wishlist.has(id);
      const p = BY_ID[id];
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + p.name + (on ? ' from' : ' to') + ' wishlist');
    });
  }

  function toggleWish(id) {
    if (wishlist.has(id)) wishlist.delete(id); else wishlist.add(id);
    safeSet(WISH_KEY, Array.from(wishlist));
    syncWishlistButtons();
  }

  /* =========================================================
     CART
     ========================================================= */
  function seedCart() {
    if (cart === null || !Array.isArray(cart)) {
      cart = [{ id: 'p1', qty: 1 }, { id: 'p6', qty: 1 }];
      safeSet(CART_KEY, cart);
    }
    cart = cart.filter(function (i) { return BY_ID[i.id] && Number(i.qty) > 0; });
  }

  function saveCart() { safeSet(CART_KEY, cart); }

  function cartCount() {
    return cart.reduce(function (sum, i) { return sum + i.qty; }, 0);
  }

  function cartSubtotal() {
    return cart.reduce(function (sum, i) { return sum + BY_ID[i.id].price * i.qty; }, 0);
  }

  function addToCart(id, qty) {
    const amount = Number(qty) || 1;
    const item = cart.find(function (i) { return i.id === id; });
    if (item) item.qty += amount;
    else cart.push({ id: id, qty: amount });
    saveCart();
    renderCart();
    pulseBadge();
  }

  function changeQty(id, delta) {
    const item = cart.find(function (i) { return i.id === id; });
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(function (i) { return i.id !== id; });
    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(function (i) { return i.id !== id; });
    saveCart();
    renderCart();
  }

  function pulseBadge() {
    const badge = dom.badge;
    badge.classList.remove('pulse');
    void badge.offsetWidth;
    badge.classList.add('pulse');
  }

  function emptyCartHTML() {
    return [
      '<div class="cart-empty">',
        '<span class="icon-btn" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l1 12H4L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg></span>',
        '<h3>Your bag is empty</h3>',
        '<p>Add something you love to get started.</p>',
        '<button class="btn btn-primary" type="button" id="emptyShopBtn">Continue shopping</button>',
      '</div>'
    ].join('');
  }

  function confirmHTML() {
    return [
      '<div class="cart-confirm">',
        '<span class="confirm-icon" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg></span>',
        '<h3>Order placed!</h3>',
        '<p>Thank you for shopping with VisioCreate. Your order is on its way — a confirmation has been sent to your email.</p>',
        '<button class="btn btn-primary" type="button" id="confirmDoneBtn">Continue shopping</button>',
      '</div>'
    ].join('');
  }

  function renderCart() {
    const count = cartCount();
    dom.badge.textContent = String(count);
    dom.headCount.textContent = '(' + count + ')';
    dom.cartOpen.setAttribute('aria-label', 'Open shopping bag, ' + count + ' item' + (count === 1 ? '' : 's'));

    if (checkoutComplete) {
      dom.cartBody.innerHTML = confirmHTML();
      dom.cartFoot.hidden = true;
      return;
    }

    if (cart.length === 0) {
      dom.cartBody.innerHTML = emptyCartHTML();
      dom.cartFoot.hidden = true;
      return;
    }

    dom.cartFoot.hidden = false;
    dom.cartBody.innerHTML = cart.map(function (item) {
      const p = BY_ID[item.id];
      return [
        '<div class="cart-item" data-item="', p.id, '">',
          '<img class="cart-item-img" src="', p.img, '" alt="', p.name, '">',
          '<div class="cart-item-info">',
            '<p class="cart-item-name">', p.name, '</p>',
            '<span class="cart-item-price">', money(p.price), '</span>',
            '<div class="cart-item-controls">',
              '<span class="qty-small" role="group" aria-label="Quantity for ', p.name, '">',
                '<button type="button" data-cart-qty="', p.id, '" data-delta="-1" aria-label="Decrease quantity of ', p.name, '">&minus;</button>',
                '<span>', item.qty, '</span>',
                '<button type="button" data-cart-qty="', p.id, '" data-delta="1" aria-label="Increase quantity of ', p.name, '">+</button>',
              '</span>',
              '<button class="remove-btn" type="button" data-cart-remove="', p.id, '" aria-label="Remove ', p.name, ' from bag">Remove</button>',
            '</div>',
          '</div>',
        '</div>'
      ].join('');
    }).join('');

    dom.subtotal.textContent = money(cartSubtotal());
  }

  /* =========================================================
     OVERLAY MANAGEMENT (drawers + modal)
     ========================================================= */
  function openOverlay(name, el, backdrop, trigger) {
    if (activeOverlay) closeOverlay();
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    if (backdrop) backdrop.classList.add('is-open');
    activeOverlay = {
      name: name,
      el: el,
      backdrop: backdrop,
      trigger: trigger || document.activeElement
    };
    window.requestAnimationFrame(function () {
      const first = el.querySelector('button, a[href], input');
      if (first) first.focus();
    });
  }

  function closeOverlay() {
    if (!activeOverlay) return;
    const o = activeOverlay;
    o.el.classList.remove('is-open');
    o.el.setAttribute('aria-hidden', 'true');
    if (o.backdrop) o.backdrop.classList.remove('is-open');
    activeOverlay = null;
    if (o.trigger && document.contains(o.trigger)) o.trigger.focus();
  }

  function trapFocus(e, el) {
    if (e.key !== 'Tab') return;
    const nodes = $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', el)
      .filter(function (n) { return !!(n.offsetWidth || n.offsetHeight || n.getClientRects().length); });
    if (!nodes.length) return;
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- Quick View modal ---------- */
  function openModal(id, trigger) {
    const p = BY_ID[id];
    if (!p) return;
    modalProduct = p;
    modalQty = 1;
    dom.modalImg.src = p.img;
    dom.modalImg.alt = p.name;
    dom.modalBadge.textContent = p.badge;
    dom.modalTitle.textContent = p.name;
    dom.modalPrice.textContent = money(p.price);
    dom.modalDesc.textContent = p.desc;
    dom.modalStars.innerHTML = STAR.repeat(5);
    dom.modalStars.setAttribute('aria-label', 'Rated 5 out of 5 stars');
    dom.modalQtyValue.textContent = '1';
    openOverlay('modal', dom.modalWrap, dom.modalBackdrop, trigger);
  }

  function closeModal() { closeOverlay(); }

  /* ---------- Cart drawer ---------- */
  function openCart(trigger) {
    checkoutComplete = false;
    renderCart();
    openOverlay('cart', dom.cartDrawer, dom.cartBackdrop, trigger);
  }

  /* ---------- Nav drawer ---------- */
  function openNav(trigger) {
    openOverlay('nav', dom.navDrawer, dom.navBackdrop, trigger);
  }

  /* =========================================================
     FILTERS + SEARCH
     ========================================================= */
  let currentFilter = 'all';

  function applyFilters() {
    const q = dom.searchInput.value.trim().toLowerCase();
    $$('.product-card').forEach(function (card) {
      const byCat = currentFilter === 'all' || card.getAttribute('data-category') === currentFilter;
      const byName = !q || card.getAttribute('data-name').indexOf(q) !== -1;
      card.hidden = !(byCat && byName);
    });
  }

  function openSearch() {
    dom.searchPanel.hidden = false;
    dom.searchOpen.setAttribute('aria-expanded', 'true');
    window.requestAnimationFrame(function () { dom.searchInput.focus(); });
  }

  function closeSearch() {
    dom.searchPanel.hidden = true;
    dom.searchOpen.setAttribute('aria-expanded', 'false');
    dom.searchOpen.focus();
  }

  /* =========================================================
     COUNTDOWN
     ========================================================= */
  function initCountdown() {
    const durationMs = ((2 * 24 + 12) * 60 + 45) * 60 * 1000 + 5000; // 02d 12h 45m 05s
    const target = Date.now() + durationMs;
    function tick() {
      let diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000); diff %= 86400000;
      const h = Math.floor(diff / 3600000);   diff %= 3600000;
      const m = Math.floor(diff / 60000);     diff %= 60000;
      const s = Math.floor(diff / 1000);
      dom.countDays.textContent = pad(d);
      dom.countHours.textContent = pad(h);
      dom.countMinutes.textContent = pad(m);
      dom.countSeconds.textContent = pad(s);
    }
    tick();
    window.setInterval(tick, 1000);
  }

  /* =========================================================
     EVENT BINDING
     ========================================================= */
  function bindEvents() {
    // Delegated clicks on product cards
    document.addEventListener('click', function (e) {
      const wishBtn = e.target.closest('[data-wish]');
      if (wishBtn) { e.preventDefault(); toggleWish(wishBtn.getAttribute('data-wish')); return; }

      const viewBtn = e.target.closest('[data-view]');
      if (viewBtn) { e.preventDefault(); openModal(viewBtn.getAttribute('data-view'), viewBtn); return; }

      const addBtn = e.target.closest('[data-add]');
      if (addBtn) {
        e.preventDefault();
        addToCart(addBtn.getAttribute('data-add'), 1);
        const label = addBtn.textContent;
        addBtn.textContent = 'Added ✓';
        window.setTimeout(function () { addBtn.textContent = label; }, 1200);
        return;
      }

      const cartQty = e.target.closest('[data-cart-qty]');
      if (cartQty) {
        e.preventDefault();
        changeQty(cartQty.getAttribute('data-cart-qty'), Number(cartQty.getAttribute('data-delta')));
        return;
      }

      const cartRemove = e.target.closest('[data-cart-remove]');
      if (cartRemove) { e.preventDefault(); removeFromCart(cartRemove.getAttribute('data-cart-remove')); return; }

      if (e.target.closest('#emptyShopBtn') || e.target.closest('#confirmDoneBtn')) {
        closeOverlay();
        return;
      }

      // Close a drawer when a navigation link inside it is used
      const drawerLink = e.target.closest('.nav-drawer a');
      if (drawerLink) {
        dom.navOpen.setAttribute('aria-expanded', 'false');
        window.setTimeout(closeOverlay, 60);
      }
    });

    // Category filters
    $$('.filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentFilter = btn.getAttribute('data-filter');
        $$('.filter-btn').forEach(function (b) {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        applyFilters();
      });
    });

    // Search
    dom.searchOpen.addEventListener('click', function () {
      if (dom.searchPanel.hidden) openSearch(); else closeSearch();
    });
    dom.searchClose.addEventListener('click', closeSearch);
    dom.searchClear.addEventListener('click', function () {
      dom.searchInput.value = '';
      applyFilters();
      dom.searchInput.focus();
    });
    dom.searchInput.addEventListener('input', applyFilters);

    // Cart / nav / modal triggers
    dom.cartOpen.addEventListener('click', function () { openCart(dom.cartOpen); });
    dom.navOpen.addEventListener('click', function () {
      dom.navOpen.setAttribute('aria-expanded', 'true');
      openNav(dom.navOpen);
    });
    dom.navClose.addEventListener('click', function () {
      dom.navOpen.setAttribute('aria-expanded', 'false');
      closeOverlay();
    });
    dom.cartClose.addEventListener('click', closeOverlay);
    dom.modalClose.addEventListener('click', closeModal);

    dom.navBackdrop.addEventListener('click', function () {
      dom.navOpen.setAttribute('aria-expanded', 'false');
      closeOverlay();
    });
    dom.cartBackdrop.addEventListener('click', closeOverlay);
    dom.modalBackdrop.addEventListener('click', closeModal);

    // Modal quantity
    dom.modalQtyMinus.addEventListener('click', function () {
      modalQty = Math.max(1, modalQty - 1);
      dom.modalQtyValue.textContent = String(modalQty);
    });
    dom.modalQtyPlus.addEventListener('click', function () {
      modalQty = Math.min(99, modalQty + 1);
      dom.modalQtyValue.textContent = String(modalQty);
    });
    dom.modalAdd.addEventListener('click', function () {
      if (!modalProduct) return;
      addToCart(modalProduct.id, modalQty);
      closeModal();
    });

    // Checkout
    dom.checkoutBtn.addEventListener('click', function () {
      if (cart.length === 0) return;
      cart = [];
      saveCart();
      checkoutComplete = true;
      renderCart();
      dom.cartBody.scrollTop = 0;
    });

    // Newsletter
    dom.newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const value = dom.newsletterEmail.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      dom.newsletterMessage.textContent = valid
        ? 'Thanks for subscribing! Check your inbox soon.'
        : 'Please enter a valid email address.';
      dom.newsletterMessage.className = 'form-message ' + (valid ? 'is-success' : 'is-error');
      if (valid) dom.newsletterEmail.value = '';
    });
    dom.newsletterEmail.addEventListener('input', function () {
      dom.newsletterMessage.textContent = '';
      dom.newsletterMessage.className = 'form-message';
    });

    // Announcement dismiss
    dom.announcementClose.addEventListener('click', function () {
      dom.announcement.hidden = true;
    });

    // Global keyboard: Escape + focus trap
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (activeOverlay) {
          if (activeOverlay.name === 'nav') dom.navOpen.setAttribute('aria-expanded', 'false');
          closeOverlay();
        } else if (!dom.searchPanel.hidden) {
          closeSearch();
        }
        return;
      }
      if (activeOverlay) trapFocus(e, activeOverlay.el);
    });
  }

  /* =========================================================
     INIT
     ========================================================= */
  document.addEventListener('DOMContentLoaded', function () {
    dom.arrivals = $('#newArrivalsTrack');
    dom.bestGrid = $('#bestSellerGrid');
    dom.badge = $('#cartBadge');
    dom.headCount = $('#cartHeadCount');
    dom.cartOpen = $('#cartOpen');
    dom.subtotal = $('#cartSubtotal');
    dom.cartBody = $('#cartBody');
    dom.cartFoot = $('#cartFoot');
    dom.checkoutBtn = $('#checkoutBtn');
    dom.announcement = $('#announcement');
    dom.announcementClose = $('#announcementClose');
    dom.navOpen = $('#navOpen');
    dom.navClose = $('#navClose');
    dom.navDrawer = $('#navDrawer');
    dom.navBackdrop = $('#navBackdrop');
    dom.cartClose = $('#cartClose');
    dom.cartDrawer = $('#cartDrawer');
    dom.cartBackdrop = $('#cartBackdrop');
    dom.modalWrap = $('#modalWrap');
    dom.modalBackdrop = $('#modalBackdrop');
    dom.modalClose = $('#modalClose');
    dom.modalImg = $('#modalImg');
    dom.modalBadge = $('#modalBadge');
    dom.modalTitle = $('#modalTitle');
    dom.modalPrice = $('#modalPrice');
    dom.modalDesc = $('#modalDesc');
    dom.modalStars = $('#modalStars');
    dom.modalQtyValue = $('#modalQtyValue');
    dom.modalQtyMinus = $('#modalQtyMinus');
    dom.modalQtyPlus = $('#modalQtyPlus');
    dom.modalAdd = $('#modalAdd');
    dom.searchOpen = $('#searchOpen');
    dom.searchClose = $('#searchClose');
    dom.searchClear = $('#searchClear');
    dom.searchInput = $('#searchInput');
    dom.searchPanel = $('#searchPanel');
    dom.newsletterForm = $('#newsletterForm');
    dom.newsletterEmail = $('#newsletterEmail');
    dom.newsletterMessage = $('#newsletterMessage');
    dom.countDays = $('#countDays');
    dom.countHours = $('#countHours');
    dom.countMinutes = $('#countMinutes');
    dom.countSeconds = $('#countSeconds');

    // Overlays are hidden with visibility classes after init (the HTML
    // `hidden` attribute is only a no-JavaScript fallback).
    ['navBackdrop', 'cartBackdrop', 'modalBackdrop', 'navDrawer', 'cartDrawer', 'modalWrap'].forEach(function (key) {
      const el = dom[key];
      if (el) el.hidden = false;
    });

    renderProducts();
    syncWishlistButtons();
    seedCart();
    renderCart();
    applyFilters();
    initCountdown();
    bindEvents();
  });
})();
