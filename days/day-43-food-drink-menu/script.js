'use strict';

/* ============ Data (all prices in whole rupees) ============ */
var PIZZA_SIZES = [
  { label: '9" Personal', delta: 0 },
  { label: '12" Artisan', delta: 180 },
  { label: '15" Share', delta: 340 }
];
var PIZZA_BASES = [
  { label: 'Sourdough Thin', delta: 0 },
  { label: 'Neapolitan Classic', delta: 0 },
  { label: 'Gluten-Free', delta: 90 }
];
var PIZZA_ADDONS = [
  { label: 'Extra Burrata', delta: 120 },
  { label: 'Roasted Garlic', delta: 50 },
  { label: 'Truffle Drizzle', delta: 90 },
  { label: 'Extra Basil', delta: 40 }
];
var DRINK_SIZES = [
  { label: 'Regular', delta: 0 },
  { label: 'Large', delta: 60 }
];
var DRINK_BASES = [
  { label: 'Whole Milk', delta: 0 },
  { label: 'Oat Milk', delta: 30 },
  { label: 'Almond Milk', delta: 40 }
];
var DRINK_ADDONS = [
  { label: 'Extra Espresso Shot', delta: 50 },
  { label: 'Vanilla Bean Syrup', delta: 40 },
  { label: 'Cream Top', delta: 60 }
];
var PLATE_SIZES = [
  { label: 'Regular Plate', delta: 0 },
  { label: 'Sharing Plate', delta: 140 }
];

var ITEMS = [
  {
    id: 'margherita', name: 'Truffle Burrata Margherita', cat: 'pizza', type: 'pizza',
    img: './images/pizza-margherita.jpg', alt: 'Wood-fired margherita pizza with burrata and basil',
    price: 549, desc: 'San Marzano tomato, creamy burrata, truffle oil and basil on blistered sourdough.',
    veg: true, spicy: false, best: true, chef: true, rating: 4.9,
    options: { sizeLabel: 'Size', sizes: PIZZA_SIZES, baseLabel: 'Crust', bases: PIZZA_BASES, addonsLabel: 'Extra toppings', addons: PIZZA_ADDONS }
  },
  {
    id: 'pepperoni', name: 'Hot Honey Pepperoni Pizza', cat: 'pizza', type: 'pizza',
    img: './images/pizza-pepperoni.jpg', alt: 'Pepperoni pizza with melted cheese and herbs',
    price: 629, desc: 'Double pepperoni, mozzarella, oregano and a hot-honey drizzle straight from the oven.',
    veg: false, spicy: true, best: true, chef: false, rating: 4.8,
    options: { sizeLabel: 'Size', sizes: PIZZA_SIZES, baseLabel: 'Crust', bases: PIZZA_BASES, addonsLabel: 'Extra toppings', addons: PIZZA_ADDONS }
  },
  {
    id: 'pesto-pizza', name: 'Charred Pesto & Roasted Pepper Pizza', cat: 'pizza', type: 'pizza',
    img: './images/pizza-slice.jpg', alt: 'Sliced wood-fired pizza with charred peppers',
    price: 589, desc: 'Basil pesto base, charred peppers, red onion and mozzarella, finished with basil oil.',
    veg: true, spicy: false, best: false, chef: true, rating: 4.7,
    options: { sizeLabel: 'Size', sizes: PIZZA_SIZES, baseLabel: 'Crust', bases: PIZZA_BASES, addonsLabel: 'Extra toppings', addons: PIZZA_ADDONS }
  },
  {
    id: 'iced-latte', name: 'Iced Madagascar Vanilla Oat Latte', cat: 'drinks', type: 'drink', defaultBase: 1,
    img: './images/iced-coffee.jpg', alt: 'Iced coffee in a tall glass',
    price: 249, desc: 'Madagascar vanilla, a double shot over ice and oat milk — pre-selected as oat, made your way below.',
    veg: true, spicy: false, best: true, chef: true, rating: 4.9,
    options: { sizeLabel: 'Size', sizes: DRINK_SIZES, baseLabel: 'Milk', bases: DRINK_BASES, addonsLabel: 'Add-ons', addons: DRINK_ADDONS }
  },
  {
    id: 'rose-latte', name: 'Cardamom Rose Latte', cat: 'drinks', type: 'drink',
    img: './images/latte-art.jpg', alt: 'Latte with rosetta latte art in a ceramic cup',
    price: 219, desc: 'Espresso under steamed milk with cardamom and a whisper of rose, poured with rosetta art.',
    veg: true, spicy: false, best: false, chef: false, rating: 4.7,
    options: { sizeLabel: 'Size', sizes: DRINK_SIZES, baseLabel: 'Milk', bases: DRINK_BASES, addonsLabel: 'Add-ons', addons: DRINK_ADDONS }
  },
  {
    id: 'cold-brew', name: 'Slow Cold Brew · Vanilla Cream', cat: 'drinks', type: 'drink',
    img: './images/coffee-cup.jpg', alt: 'Cup of slow-brewed coffee',
    price: 269, desc: '18-hour cold brew topped with vanilla cream. Smooth, dark and barely sweet.',
    veg: true, spicy: false, best: false, chef: true, rating: 4.6,
    options: { sizeLabel: 'Size', sizes: DRINK_SIZES, baseLabel: 'Milk', bases: DRINK_BASES, addonsLabel: 'Add-ons', addons: DRINK_ADDONS }
  },
  {
    id: 'pesto-pasta', name: 'Spicy Basil Pesto Trofie Pasta', cat: 'plates', type: 'plate',
    img: './images/pesto-pasta.jpg', alt: 'Trofie pasta with green pesto',
    price: 329, desc: 'Hand-rolled trofie folded through basil pesto with chilli, green beans and toasted pine nuts.',
    veg: true, spicy: true, best: false, chef: true, rating: 4.8,
    options: {
      sizeLabel: 'Plate', sizes: PLATE_SIZES, baseLabel: 'Finish',
      bases: [{ label: 'Basil Pesto', delta: 0 }, { label: 'Sun-Dried Tomato Pesto', delta: 40 }, { label: 'Vegan Basil Pesto', delta: 20 }],
      addonsLabel: 'Add-ons',
      addons: [{ label: 'Creamy Burrata', delta: 120 }, { label: 'Grilled Chicken', delta: 120 }, { label: 'Toasted Pine Nuts', delta: 50 }, { label: 'Chilli Oil Drizzle', delta: 30 }]
    }
  },
  {
    id: 'burrata-salad', name: 'Burrata & Heirloom Tomato Salad', cat: 'plates', type: 'plate',
    img: './images/burrata-salad.jpg', alt: 'Burrata salad bowl with tomatoes and basil',
    price: 379, desc: 'Creamy Puglian burrata over heirloom tomatoes, basil, olive oil and flaked salt.',
    veg: true, spicy: false, best: true, chef: true, rating: 4.8,
    options: {
      sizeLabel: 'Plate', sizes: PLATE_SIZES, baseLabel: 'Finish',
      bases: [{ label: 'Lemon-Herb Vinaigrette', delta: 0 }, { label: 'Aged Balsamic', delta: 30 }],
      addonsLabel: 'Add-ons',
      addons: [{ label: 'Extra Burrata', delta: 120 }, { label: 'Prosciutto', delta: 110 }, { label: 'Sourdough Crisp', delta: 40 }, { label: 'Basil Oil', delta: 30 }]
    }
  },
  {
    id: 'peach-bowl', name: 'Grilled Peach & Burrata Bowl', cat: 'plates', type: 'plate',
    img: './images/burrata-salad.jpg', imgPos: '72% center', alt: 'Burrata bowl with grilled fruit and herbs',
    price: 399, desc: 'Charred peach, burrata, honey-thyme dressing and a pistachio crunch.',
    veg: true, spicy: false, best: false, chef: false, rating: 4.6,
    options: {
      sizeLabel: 'Plate', sizes: PLATE_SIZES, baseLabel: 'Finish',
      bases: [{ label: 'Honey-Thyme', delta: 0 }, { label: 'Chilli Honey', delta: 30 }],
      addonsLabel: 'Add-ons',
      addons: [{ label: 'Prosciutto', delta: 110 }, { label: 'Pistachio Crush', delta: 50 }, { label: 'Extra Burrata', delta: 120 }]
    }
  },
  {
    id: 'tiramisu-sundae', name: 'Pistachio Tiramisu Sundae', cat: 'desserts', type: 'dessert',
    img: './images/tiramisu-dessert.jpg', alt: 'Tiramisu sundae with cream and cocoa',
    price: 299, desc: 'Espresso-soaked sponge layered with mascarpone, pistachio cream and a cocoa dusting.',
    veg: true, spicy: false, best: true, chef: true, rating: 4.9,
    options: {
      sizeLabel: 'Portion',
      sizes: [{ label: 'Single Scoop', delta: 0 }, { label: 'Sharing Sundae', delta: 110 }],
      baseLabel: 'Style',
      bases: [{ label: 'Classic Espresso', delta: 0 }, { label: 'Pistachio Cream', delta: 40 }],
      addonsLabel: 'Add-ons',
      addons: [{ label: 'Pistachio Crumb', delta: 60 }, { label: 'Extra Espresso Soak', delta: 40 }, { label: 'Fresh Berries', delta: 70 }, { label: 'Mascarpone Whip', delta: 60 }]
    }
  },
  {
    id: 'berry-cheesecake', name: 'Berry Basque Cheesecake', cat: 'desserts', type: 'dessert',
    img: './images/berry-dessert.jpg', alt: 'Slice of berry Basque cheesecake',
    price: 279, desc: 'Burnt-top Basque cheesecake with a glossy seasonal berry compote.',
    veg: true, spicy: false, best: true, chef: false, rating: 4.8,
    options: {
      sizeLabel: 'Portion',
      sizes: [{ label: 'Slice', delta: 0 }, { label: 'Sharing · 4 Slices', delta: 320 }],
      baseLabel: 'Style',
      bases: [{ label: 'Berry Compote', delta: 0 }, { label: 'Mascarpone Whip', delta: 40 }],
      addonsLabel: 'Add-ons',
      addons: [{ label: 'Fresh Berries', delta: 70 }, { label: 'Berry Coulis', delta: 40 }, { label: 'Pistachio Crumb', delta: 60 }]
    }
  },
  {
    id: 'espresso-tiramisu', name: 'Classic Espresso Tiramisu Cup', cat: 'desserts', type: 'dessert',
    img: './images/tiramisu-dessert.jpg', imgPos: '28% center', alt: 'Cup of classic espresso tiramisu',
    price: 259, desc: 'The original, in a cup: espresso fingers, mascarpone clouds, a little cocoa snow.',
    veg: true, spicy: false, best: false, chef: false, rating: 4.7,
    options: {
      sizeLabel: 'Portion',
      sizes: [{ label: 'Single Cup', delta: 0 }, { label: 'Sharing Tub', delta: 240 }],
      baseLabel: 'Style',
      bases: [{ label: 'Classic Espresso', delta: 0 }, { label: 'Almond Amaretto', delta: 50 }],
      addonsLabel: 'Add-ons',
      addons: [{ label: 'Mascarpone Whip', delta: 60 }, { label: 'Extra Espresso Soak', delta: 40 }, { label: 'Extra Cocoa Dust', delta: 20 }]
    }
  }
];

var CAT_LABELS = { pizza: 'Wood-Fired Pizza', drinks: 'Artisan Drink', plates: 'Small Plate', desserts: 'Dessert' };
var PICK_IDS = ['margherita', 'pesto-pizza', 'iced-latte', 'tiramisu-sundae'];
var STORAGE_KEY = 'dailyui_day43_menu_v1';
var GST_RATE = 0.05;

/* ============ Pure math (also used by node --check test) ============ */
function formatINR(amount) {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}
function deltaLabel(delta) {
  if (!delta) return 'Included';
  return '+' + formatINR(delta);
}
function computeUnitPrice(item, sizeIndex, baseIndex, addonIndices) {
  var opts = item.options;
  var size = opts.sizes[sizeIndex] || opts.sizes[0];
  var base = opts.bases[baseIndex] || opts.bases[0];
  var total = item.price + size.delta + base.delta;
  var seen = {};
  (addonIndices || []).forEach(function (i) {
    if (seen[i]) return;
    seen[i] = true;
    var addon = opts.addons[i];
    if (addon) total += addon.delta;
  });
  return total;
}
function cartTotals(bag) {
  var count = 0, subtotal = 0;
  (bag || []).forEach(function (line) {
    count += line.qty;
    subtotal += line.unitPrice * line.qty;
  });
  var gst = Math.round(subtotal * GST_RATE);
  return { count: count, subtotal: subtotal, gst: gst, grand: subtotal + gst };
}
function itemById(id) {
  for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
  return null;
}
function sanitizeBag(raw) {
  if (!raw || !Array.isArray(raw.bag)) return [];
  var clean = [];
  raw.bag.forEach(function (line) {
    if (!line || typeof line !== 'object') return;
    var item = itemById(line.itemId);
    if (!item) return;
    var qty = Math.floor(Number(line.qty));
    var unit = Math.floor(Number(line.unitPrice));
    if (!isFinite(qty) || qty < 1 || qty > 99) return;
    if (!isFinite(unit) || unit < 0) return;
    clean.push({
      key: String(line.key || (line.itemId + '-' + clean.length)),
      itemId: item.id,
      name: item.name,
      sizeLabel: String(line.sizeLabel || ''),
      baseLabel: String(line.baseLabel || ''),
      addonLabels: Array.isArray(line.addonLabels) ? line.addonLabels.map(String).slice(0, 8) : [],
      unitPrice: unit,
      qty: qty
    });
  });
  return clean;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ITEMS: ITEMS, formatINR: formatINR, computeUnitPrice: computeUnitPrice, cartTotals: cartTotals, sanitizeBag: sanitizeBag, PICK_IDS: PICK_IDS };
}
if (typeof document === 'undefined') {
  /* Node test context: data + math only. */
} else { init(); }

function init() {

/* ============ Icons (inline Lucide-style, stroke 1.8) ============ */
var ICON_PATHS = {
  flame: [['path', { d: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z' }]],
  star: [['polygon', { points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' }]],
  leaf: [['path', { d: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z' }], ['path', { d: 'M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12' }]],
  chef: [['path', { d: 'M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z' }], ['path', { d: 'M6 17h12' }]],
  award: [['circle', { cx: '12', cy: '8', r: '6' }], ['path', { d: 'M15.477 12.89 17 22l-5-3-5 3 1.523-9.11' }]],
  trash: [['path', { d: 'M3 6h18' }], ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' }], ['path', { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }], ['line', { x1: '10', y1: '11', x2: '10', y2: '17' }], ['line', { x1: '14', y1: '11', x2: '14', y2: '17' }]],
  minus: [['path', { d: 'M5 12h14' }]],
  plus: [['path', { d: 'M5 12h14' }], ['path', { d: 'M12 5v14' }]]
};
function svgIcon(name, filled) {
  var ns = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', filled ? 'currentColor' : 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  (ICON_PATHS[name] || []).forEach(function (pair) {
    var node = document.createElementNS(ns, pair[0]);
    Object.keys(pair[1]).forEach(function (k) { node.setAttribute(k, pair[1][k]); });
    svg.appendChild(node);
  });
  return svg;
}

/* ============ DOM helpers (no innerHTML) ============ */
function el(tag, cls, text) {
  var node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
function badgeNode(item) {
  var wrap = el('span', 'badge-row');
  var veg = el('span', 'badge ' + (item.veg ? 'badge-veg' : 'badge-nonveg'));
  var mark = el('span', 'veg-mark' + (item.veg ? '' : ' nonveg'));
  mark.setAttribute('aria-hidden', 'true');
  veg.appendChild(mark);
  veg.appendChild(el('span', '', item.veg ? 'Veg' : 'Non-veg'));
  wrap.appendChild(veg);
  if (item.best) {
    var best = el('span', 'badge badge-best');
    best.appendChild(svgIcon('award'));
    best.appendChild(el('span', '', 'Bestseller'));
    wrap.appendChild(best);
  }
  if (item.chef) {
    var chef = el('span', 'badge badge-chef');
    chef.appendChild(svgIcon('chef'));
    chef.appendChild(el('span', '', "Chef's Special"));
    wrap.appendChild(chef);
  }
  if (item.spicy) {
    var spicy = el('span', 'badge badge-spicy');
    spicy.appendChild(svgIcon('flame'));
    spicy.appendChild(el('span', '', 'Spicy'));
    wrap.appendChild(spicy);
  }
  return wrap;
}
function ratingNode(item) {
  var chip = el('span', 'rating-chip');
  chip.appendChild(svgIcon('star', true));
  chip.appendChild(el('span', '', item.rating.toFixed(1)));
  chip.setAttribute('aria-label', 'Rated ' + item.rating.toFixed(1) + ' out of 5');
  return chip;
}

/* ============ State & persistence ============ */
function loadBag() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitizeBag(JSON.parse(raw));
  } catch (e) { return []; }
}
function saveBag() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ bag: bag }));
  } catch (e) { /* storage unavailable — bag lives in memory */ }
}
var bag = loadBag();
var filters = { cat: 'all', chef: false, spicy: false, best: false };
var current = null; /* customize state */
var lastFocused = null;
var successPendingReset = false;

var pickTrack = document.getElementById('pickTrack');
var dotsWrap = document.getElementById('dotsWrap');
var menuGrid = document.getElementById('menuGrid');
var menuCount = document.getElementById('menuCount');
var emptyState = document.getElementById('emptyState');
var cartBtn = document.getElementById('cartBtn');
var cartCount = document.getElementById('cartCount');
var bagBar = document.getElementById('bagBar');
var bagBarText = document.getElementById('bagBarText');
var toastEl = document.getElementById('toast');
var toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2600);
}

/* ============ Cards ============ */
function photoNode(item, cls) {
  var img = el('img', cls);
  img.src = item.img;
  img.alt = item.alt;
  img.loading = 'lazy';
  if (item.imgPos) img.style.objectPosition = item.imgPos;
  return img;
}
function renderPicks() {
  pickTrack.replaceChildren();
  PICK_IDS.forEach(function (id, idx) {
    var item = itemById(id);
    if (!item) return;
    var card = el('article', 'pick-card');
    card.setAttribute('data-open-item', item.id);
    card.setAttribute('aria-label', item.name + ', ' + formatINR(item.price));
    card.appendChild(photoNode(item, 'pick-photo'));
    var body = el('div', 'card-body');
    body.appendChild(badgeNode(item));
    var top = el('div', 'card-top');
    top.appendChild(el('h3', 'card-title', item.name));
    top.appendChild(ratingNode(item));
    body.appendChild(top);
    body.appendChild(el('p', 'card-desc', item.desc));
    var meta = el('div', 'card-meta');
    meta.appendChild(el('span', 'price', formatINR(item.price)));
    meta.appendChild(el('span', 'card-cat', CAT_LABELS[item.cat]));
    body.appendChild(meta);
    var btn = el('button', 'btn btn-primary customize-btn', 'Customise · from ' + formatINR(item.price));
    btn.type = 'button';
    btn.setAttribute('data-open-item', item.id);
    body.appendChild(btn);
    card.appendChild(body);
    pickTrack.appendChild(card);
    void idx;
  });
  renderDots(0);
}
function renderDots(active) {
  dotsWrap.replaceChildren();
  PICK_IDS.forEach(function (id, i) {
    var item = itemById(id);
    var b = el('button', 'dot-btn');
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to ' + (item ? item.name : 'pick ' + (i + 1)));
    if (i === active) b.setAttribute('aria-current', 'true');
    var dot = el('span', 'dot');
    dot.setAttribute('aria-hidden', 'true');
    b.appendChild(dot);
    b.addEventListener('click', function () { scrollToPick(i); });
    dotsWrap.appendChild(b);
  });
}
function pickStep() {
  var card = pickTrack.querySelector('.pick-card');
  if (!card) return 320;
  var gap = parseFloat(getComputedStyle(pickTrack).columnGap || '16') || 16;
  return card.getBoundingClientRect().width + gap;
}
function activePickIndex() {
  var idx = Math.round(pickTrack.scrollLeft / Math.max(1, pickStep()));
  return Math.max(0, Math.min(PICK_IDS.length - 1, idx));
}
function scrollToPick(i) {
  pickTrack.scrollTo({ left: i * pickStep(), behavior: reducedMotion() ? 'auto' : 'smooth' });
}
function reducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
var dotRaf = false;
pickTrack.addEventListener('scroll', function () {
  if (dotRaf) return;
  dotRaf = requestAnimationFrame(function () {
    dotRaf = false;
    renderDots(activePickIndex());
  });
}, { passive: true });

function filteredItems() {
  return ITEMS.filter(function (item) {
    if (filters.cat !== 'all' && item.cat !== filters.cat) return false;
    if (filters.chef && !item.chef) return false;
    if (filters.spicy && !item.spicy) return false;
    if (filters.best && !item.best) return false;
    return true;
  });
}
function renderMenu() {
  var list = filteredItems();
  menuGrid.replaceChildren();
  list.forEach(function (item) {
    var card = el('article', 'menu-card');
    card.appendChild(photoNode(item, 'menu-photo'));
    var body = el('div', 'card-body');
    body.appendChild(badgeNode(item));
    var top = el('div', 'card-top');
    top.appendChild(el('h3', 'card-title', item.name));
    top.appendChild(ratingNode(item));
    body.appendChild(top);
    body.appendChild(el('p', 'card-desc', item.desc));
    var meta = el('div', 'card-meta');
    meta.appendChild(el('span', 'price', formatINR(item.price)));
    meta.appendChild(el('span', 'card-cat', CAT_LABELS[item.cat]));
    body.appendChild(meta);
    var btn = el('button', 'btn btn-primary customize-btn', 'Customise / Add · ' + formatINR(item.price));
    btn.type = 'button';
    btn.setAttribute('data-open-item', item.id);
    btn.setAttribute('aria-label', 'Customise and add ' + item.name + ', from ' + formatINR(item.price));
    body.appendChild(btn);
    card.appendChild(body);
    menuGrid.appendChild(card);
  });
  emptyState.hidden = list.length !== 0;
  menuCount.textContent = list.length === ITEMS.length
    ? ITEMS.length + ' dishes & drinks'
    : 'Showing ' + list.length + ' of ' + ITEMS.length;
}

/* Card clicks open the customize sheet (delegated, safe) */
document.addEventListener('click', function (e) {
  var trigger = e.target.closest ? e.target.closest('[data-open-item]') : null;
  if (!trigger) return;
  /* Carousel card itself is clickable too, but its button handles itself once. */
  var id = trigger.getAttribute('data-open-item');
  var item = itemById(id);
  if (item) openCustomize(item, trigger);
});

/* ============ Filters ============ */
var catPills = document.getElementById('catPills');
catPills.addEventListener('click', function (e) {
  var btn = e.target.closest ? e.target.closest('[data-cat]') : null;
  if (!btn) return;
  filters.cat = btn.getAttribute('data-cat');
  catPills.querySelectorAll('[data-cat]').forEach(function (p) {
    var active = p === btn;
    p.classList.toggle('is-active', active);
    p.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  renderMenu();
});
document.getElementById('fChef').addEventListener('change', function (e) { filters.chef = e.target.checked; renderMenu(); });
document.getElementById('fSpicy').addEventListener('change', function (e) { filters.spicy = e.target.checked; renderMenu(); });
document.getElementById('fBest').addEventListener('change', function (e) { filters.best = e.target.checked; renderMenu(); });
document.getElementById('clearFiltersBtn').addEventListener('click', function () {
  filters = { cat: 'all', chef: false, spicy: false, best: false };
  document.getElementById('fChef').checked = false;
  document.getElementById('fSpicy').checked = false;
  document.getElementById('fBest').checked = false;
  catPills.querySelectorAll('[data-cat]').forEach(function (p) {
    var active = p.getAttribute('data-cat') === 'all';
    p.classList.toggle('is-active', active);
    p.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  renderMenu();
});

/* Carousel arrows */
document.getElementById('prevBtn').addEventListener('click', function () {
  scrollToPick(Math.max(0, activePickIndex() - 1));
});
document.getElementById('nextBtn').addEventListener('click', function () {
  scrollToPick(Math.min(PICK_IDS.length - 1, activePickIndex() + 1));
});
document.getElementById('signBtn').addEventListener('click', function () {
  showToast('Accounts are coming soon — your bag is saved on this device.');
});

/* ============ Customize sheet ============ */
var customizeBackdrop = document.getElementById('customizeBackdrop');
var customizeDialog = document.getElementById('customizeDialog');
var customImg = document.getElementById('customImg');
var customTitle = document.getElementById('customTitle');
var customDesc = document.getElementById('customDesc');
var customBadges = document.getElementById('customBadges');
var customBasePrice = document.getElementById('customBasePrice');
var sizeLabel = document.getElementById('sizeLabel');
var baseLabel = document.getElementById('baseLabel');
var addonsLabel = document.getElementById('addonsLabel');
var sizeGroup = document.getElementById('sizeGroup');
var baseGroup = document.getElementById('baseGroup');
var addonsList = document.getElementById('addonsList');
var qtyValue = document.getElementById('qtyValue');
var qtyMinus = document.getElementById('qtyMinus');
var qtyPlus = document.getElementById('qtyPlus');
var customTotal = document.getElementById('customTotal');
var customUnit = document.getElementById('customUnit');
var customAddBtn = document.getElementById('customAddBtn');

function buildSegGroup(group, options, selectedIdx, onSelect) {
  group.replaceChildren();
  options.forEach(function (opt, i) {
    var btn = el('button', 'seg-btn');
    btn.type = 'button';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', i === selectedIdx ? 'true' : 'false');
    btn.appendChild(el('span', '', opt.label));
    btn.appendChild(el('span', 'delta', deltaLabel(opt.delta)));
    btn.addEventListener('click', function () { onSelect(i); });
    group.appendChild(btn);
  });
}
function buildAddons(addons, selectedSet, onToggle) {
  addonsList.replaceChildren();
  addons.forEach(function (addon, i) {
    var row = el('label', 'addon-row');
    var input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = selectedSet.has(i);
    input.setAttribute('aria-label', addon.label + ', ' + deltaLabel(addon.delta));
    input.addEventListener('change', function () { onToggle(i, input.checked); });
    row.appendChild(input);
    row.appendChild(el('span', 'addon-name', addon.label));
    row.appendChild(el('span', 'addon-price', '+' + formatINR(addon.delta)));
    addonsList.appendChild(row);
  });
}
function updateSegGroup(group, selectedIdx) {
  Array.prototype.forEach.call(group.children, function (btn, i) {
    btn.setAttribute('aria-checked', i === selectedIdx ? 'true' : 'false');
  });
}
function refreshCustomize() {
  if (!current) return;
  var item = current.item;
  var unit = computeUnitPrice(item, current.sizeIndex, current.baseIndex, Array.from(current.addonIndices));
  var total = unit * current.qty;
  qtyValue.textContent = String(current.qty);
  qtyMinus.disabled = current.qty <= 1;
  qtyPlus.disabled = current.qty >= 9;
  customTotal.textContent = formatINR(total);
  customUnit.textContent = formatINR(unit) + ' each';
  customAddBtn.textContent = 'Add to Order · ' + formatINR(total);
  updateSegGroup(sizeGroup, current.sizeIndex);
  updateSegGroup(baseGroup, current.baseIndex);
}
function openCustomize(item, trigger) {
  current = {
    item: item,
    sizeIndex: 0,
    baseIndex: typeof item.defaultBase === 'number' ? item.defaultBase : 0,
    addonIndices: new Set(),
    qty: 1
  };
  customImg.src = item.img;
  customImg.alt = item.alt;
  if (item.imgPos) customImg.style.objectPosition = item.imgPos; else customImg.style.objectPosition = '';
  customBadges.replaceChildren();
  customBadges.appendChild(badgeNode(item));
  customTitle.textContent = item.name;
  customDesc.textContent = item.desc;
  customBasePrice.textContent = 'From ' + formatINR(item.price);
  sizeLabel.textContent = item.options.sizeLabel;
  baseLabel.textContent = item.options.baseLabel;
  addonsLabel.textContent = item.options.addonsLabel;
  buildSegGroup(sizeGroup, item.options.sizes, current.sizeIndex, function (i) {
    current.sizeIndex = i; refreshCustomize();
  });
  buildSegGroup(baseGroup, item.options.bases, current.baseIndex, function (i) {
    current.baseIndex = i; refreshCustomize();
  });
  buildAddons(item.options.addons, current.addonIndices, function (i, checked) {
    if (checked) current.addonIndices.add(i); else current.addonIndices.delete(i);
    refreshCustomize();
  });
  refreshCustomize();
  lastFocused = trigger || document.activeElement;
  customizeBackdrop.hidden = false;
  document.body.classList.add('no-scroll');
  customizeDialog.scrollTop = 0;
  document.getElementById('customClose').focus();
}
function closeCustomize() {
  customizeBackdrop.hidden = true;
  document.body.classList.remove('no-scroll');
  if (lastFocused && lastFocused.focus) lastFocused.focus();
}
document.getElementById('customClose').addEventListener('click', closeCustomize);
customizeBackdrop.addEventListener('click', function (e) {
  if (e.target === customizeBackdrop) closeCustomize();
});
qtyMinus.addEventListener('click', function () {
  if (current && current.qty > 1) { current.qty -= 1; refreshCustomize(); }
});
qtyPlus.addEventListener('click', function () {
  if (current && current.qty < 9) { current.qty += 1; refreshCustomize(); }
});
customAddBtn.addEventListener('click', function () {
  if (!current) return;
  var item = current.item;
  var addonIdx = Array.from(current.addonIndices).sort(function (a, b) { return a - b; });
  var unit = computeUnitPrice(item, current.sizeIndex, current.baseIndex, addonIdx);
  var size = item.options.sizes[current.sizeIndex];
  var base = item.options.bases[current.baseIndex];
  var addonLabels = addonIdx.map(function (i) { return item.options.addons[i].label; });
  var key = [item.id, current.sizeIndex, current.baseIndex, addonIdx.join('-')].join('|');
  var existing = null;
  bag.forEach(function (line) { if (line.key === key) existing = line; });
  if (existing) {
    existing.qty = Math.min(99, existing.qty + current.qty);
  } else {
    bag.push({
      key: key, itemId: item.id, name: item.name,
      sizeLabel: size.label, baseLabel: base.label,
      addonLabels: addonLabels, unitPrice: unit, qty: current.qty
    });
  }
  saveBag();
  updateBagUI(true);
  showToast('Added ' + current.qty + ' × ' + item.name + ' to your bag.');
  closeCustomize();
});

/* ============ Bag / drawer ============ */
var drawerBackdrop = document.getElementById('drawerBackdrop');
var drawerDialog = document.getElementById('drawerDialog');
var drawerLines = document.getElementById('drawerLines');
var drawerEmpty = document.getElementById('drawerEmpty');
var drawerSummary = document.getElementById('drawerSummary');
var drawerBagView = document.getElementById('drawerBagView');
var drawerSuccessView = document.getElementById('drawerSuccessView');
var drawerSub = document.getElementById('drawerSub');
var placeBtn = document.getElementById('placeBtn');
var clearBagBtn = document.getElementById('clearBagBtn');

function updateBagUI(pulse) {
  var totals = cartTotals(bag);
  cartCount.hidden = totals.count === 0;
  cartCount.textContent = String(totals.count);
  cartBtn.setAttribute('aria-label', 'Order bag, ' + totals.count + (totals.count === 1 ? ' item' : ' items'));
  if (pulse && totals.count > 0) {
    cartCount.classList.remove('pulse');
    void cartCount.offsetWidth;
    cartCount.classList.add('pulse');
  }
  bagBar.hidden = totals.count === 0;
  if (totals.count > 0) {
    var noun = totals.count === 1 ? 'item' : 'items';
    bagBarText.textContent = totals.count + ' ' + noun + ' · ' + formatINR(totals.subtotal);
    bagBar.setAttribute('aria-label', 'View order bag, ' + totals.count + ' ' + noun + ', subtotal ' + formatINR(totals.subtotal));
  }
}
function refocusLineControl(idx, which) {
  var rows = drawerLines.children;
  var row = rows[Math.min(idx, rows.length - 1)];
  var btns = row ? row.querySelectorAll('.stepper-btn') : null;
  var target = btns && btns[which] ? btns[which] : document.getElementById('drawerClose');
  if (target && target.focus) target.focus();
}
function renderDrawer() {
  var totals = cartTotals(bag);
  drawerLines.replaceChildren();
  bag.forEach(function (line, idx) {
    var item = itemById(line.itemId);
    var row = el('div', 'drawer-line');
    var thumb = el('img', 'line-thumb');
    thumb.src = item ? item.img : '';
    thumb.alt = '';
    if (item && item.imgPos) thumb.style.objectPosition = item.imgPos;
    row.appendChild(thumb);

    var mid = el('div', '');
    mid.appendChild(el('div', 'line-name', line.name));
    var summaryParts = [];
    if (line.sizeLabel) summaryParts.push(line.sizeLabel);
    if (line.baseLabel) summaryParts.push(line.baseLabel);
    if (line.addonLabels && line.addonLabels.length) summaryParts.push(line.addonLabels.join(', '));
    if (summaryParts.length) mid.appendChild(el('div', 'line-options', summaryParts.join(' · ')));
    mid.appendChild(el('div', 'line-unit', formatINR(line.unitPrice) + ' each'));

    var controls = el('div', 'line-controls');
    var minus = el('button', 'icon-btn stepper-btn');
    minus.type = 'button';
    minus.setAttribute('aria-label', 'Decrease quantity of ' + line.name);
    minus.appendChild(svgIcon('minus'));
    minus.addEventListener('click', function () {
      if (line.qty <= 1) { bag.splice(idx, 1); }
      else { line.qty -= 1; }
      saveBag(); updateBagUI(false); renderDrawer();
      refocusLineControl(idx, 0);
    });
    var qty = el('span', 'qty-value', String(line.qty));
    var plus = el('button', 'icon-btn stepper-btn');
    plus.type = 'button';
    plus.setAttribute('aria-label', 'Increase quantity of ' + line.name);
    plus.appendChild(svgIcon('plus'));
    plus.addEventListener('click', function () {
      if (line.qty < 99) line.qty += 1;
      saveBag(); updateBagUI(false); renderDrawer();
      refocusLineControl(idx, 1);
    });
    controls.appendChild(minus);
    controls.appendChild(qty);
    controls.appendChild(plus);
    mid.appendChild(controls);
    row.appendChild(mid);

    var right = el('div', 'line-right');
    right.appendChild(el('span', 'line-total', formatINR(line.unitPrice * line.qty)));
    var remove = el('button', 'remove-btn');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remove ' + line.name + ' from bag');
    remove.appendChild(svgIcon('trash'));
    remove.addEventListener('click', function () {
      bag.splice(idx, 1);
      saveBag(); updateBagUI(false); renderDrawer();
      showToast('Removed ' + line.name + ' from your bag.');
    });
    right.appendChild(remove);
    row.appendChild(right);
    drawerLines.appendChild(row);
  });
  var hasItems = bag.length > 0;
  drawerEmpty.hidden = hasItems;
  drawerSummary.hidden = !hasItems;
  placeBtn.disabled = !hasItems;
  clearBagBtn.disabled = !hasItems;
  drawerSub.textContent = hasItems
    ? totals.count + (totals.count === 1 ? ' item' : ' items') + ' · saved on this device'
    : 'Your bag, saved on this device.';
  document.getElementById('subTotalEl').textContent = formatINR(totals.subtotal);
  document.getElementById('gstEl').textContent = formatINR(totals.gst);
  document.getElementById('grandEl').textContent = formatINR(totals.grand);
}
function openDrawer(trigger) {
  successPendingReset = false;
  drawerBagView.hidden = false;
  drawerSuccessView.hidden = true;
  renderDrawer();
  lastFocused = trigger || document.activeElement;
  drawerBackdrop.hidden = false;
  document.body.classList.add('no-scroll');
  drawerDialog.scrollTop = 0;
  document.getElementById('drawerClose').focus();
}
function closeDrawer() {
  drawerBackdrop.hidden = true;
  document.body.classList.remove('no-scroll');
  if (successPendingReset) {
    successPendingReset = false;
    drawerBagView.hidden = false;
    drawerSuccessView.hidden = true;
  }
  if (lastFocused && lastFocused.focus) lastFocused.focus();
}
document.getElementById('drawerClose').addEventListener('click', closeDrawer);
drawerBackdrop.addEventListener('click', function (e) {
  if (e.target === drawerBackdrop) closeDrawer();
});
cartBtn.addEventListener('click', function () { openDrawer(cartBtn); });
bagBar.addEventListener('click', function () { openDrawer(bagBar); });
clearBagBtn.addEventListener('click', function () {
  if (!bag.length) return;
  bag = [];
  saveBag(); updateBagUI(false); renderDrawer();
  showToast('Bag cleared.');
});
placeBtn.addEventListener('click', function () {
  if (!bag.length) return;
  var totals = cartTotals(bag);
  var orderId = 'FB-' + Date.now().toString(36).toUpperCase().slice(-6);
  document.getElementById('successOrderId').textContent = 'Order ' + orderId;
  document.getElementById('successTotal').textContent = 'Paid ' + formatINR(totals.grand) + ' (incl. GST ' + formatINR(totals.gst) + ')';
  bag = [];
  saveBag(); updateBagUI(false);
  drawerBagView.hidden = true;
  drawerSuccessView.hidden = false;
  successPendingReset = true;
  document.getElementById('successBackBtn').focus();
});
document.getElementById('successBackBtn').addEventListener('click', closeDrawer);

/* ============ Focus trap-ish + Escape (shared) ============ */
function trapFocus(container, e) {
  var focusable = Array.prototype.slice.call(
    container.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
  ).filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
  if (!focusable.length) return;
  var first = focusable[0];
  var last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
document.addEventListener('keydown', function (e) {
  var customOpen = !customizeBackdrop.hidden;
  var drawerOpen = !drawerBackdrop.hidden;
  if (e.key === 'Escape') {
    if (customOpen) { e.preventDefault(); closeCustomize(); }
    else if (drawerOpen) { e.preventDefault(); closeDrawer(); }
    return;
  }
  if (e.key !== 'Tab') return;
  if (customOpen) trapFocus(customizeDialog, e);
  else if (drawerOpen) trapFocus(drawerDialog, e);
});

/* ============ Boot ============ */
renderPicks();
renderMenu();
updateBagUI(false);

}
