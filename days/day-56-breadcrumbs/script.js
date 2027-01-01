/* LUMINA — Breadcrumbs showcase */
(function () {
  "use strict";

  var STORAGE_KEY = "lumina_day56_fresh_v3";
  var BAG_KEY = "lumina_day56_fresh_v3_bag";
  var MOBILE_BP = 768;
  var SVG_NS = "http://www.w3.org/2000/svg";

  function chevronRight() {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "14");
    svg.setAttribute("height", "14");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("d", "m9 18 6-6-6-6");
    svg.appendChild(p);
    return svg;
  }

  function chevronDown() {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "12");
    svg.setAttribute("height", "12");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("d", "m6 9 6 6 6-6");
    svg.appendChild(p);
    return svg;
  }

  var FINISHES = [
    { name: "Silver Titanium", color: "#E3E4E6" },
    { name: "Graphite", color: "#3A3A3C" },
    { name: "Sandstone", color: "#C2B299" }
  ];

  var TREE = {
    store: {
      id: "store", name: "Store",
      blurb: "Flagship audio, wearables, and desk essentials — engineered in aluminium and glass.",
      specs: ["Free delivery", "30-day returns", "2-year warranty"],
      price: null, photo: "images/headphones-pro.jpg",
      children: ["audio", "wearables", "desk"]
    },
    audio: {
      id: "audio", name: "Audio",
      blurb: "Precision sound, machined to disappear. Studio headphones and room-filling speakers.",
      specs: ["Hi-Res certified", "Spatial audio", "USB-C lossless"],
      price: null, photo: "images/headphones-pro.jpg",
      children: ["headphones", "speakers"], parent: "store"
    },
    headphones: {
      id: "headphones", name: "Headphones",
      blurb: "Over-ear reference listening with adaptive cancellation and plush memory-foam cushions.",
      specs: ["42h battery", "Spatial ANC", "Titanium frame"],
      price: null, photo: "images/headphones-pro.jpg",
      children: ["studio-pro", "air-lite"], parent: "audio"
    },
    speakers: {
      id: "speakers", name: "Speakers",
      blurb: "Room-filling sound from a minimal footprint — bookshelf pair tuned in an anechoic chamber.",
      specs: ["60 W RMS", "IPX4 splash proof", "Stereo pair"],
      price: null, photo: "images/speaker-orbit.jpg",
      children: ["orbit-mini", "pulse-mini", "bass-brick"], parent: "audio"
    },
    wearables: {
      id: "wearables", name: "Wearables",
      blurb: "Quiet intelligence on your wrist — health sensing with an always-on Retina display.",
      specs: ["Always-on Retina", "ECG + sleep stages", "36h battery"],
      price: null, photo: "images/watch-pulse.jpg",
      children: ["watch-pulse"], parent: "store"
    },
    desk: {
      id: "desk", name: "Desk",
      blurb: "Calm aluminium essentials for deep work — sculpted light and wireless charging.",
      specs: ["Machined aluminium", "Wireless charging", "Braided cables"],
      price: null, photo: "images/desk-dock.jpg",
      children: ["halo-dock"], parent: "store"
    },
    "studio-pro": {
      id: "studio-pro", name: "Studio Pro",
      blurb: "Studio-grade sound with adaptive noise cancellation and a sculpted titanium frame.",
      specs: ["42h Battery", "Spatial ANC", "Titanium"],
      price: 24900, photo: "images/headphones-pro.jpg",
      children: [], parent: "headphones", finishes: FINISHES
    },
    "air-lite": {
      id: "air-lite", name: "Air Lite",
      blurb: "Feather-light open-back comfort for long sessions, with multipoint Bluetooth.",
      specs: ["30h Battery", "Multipoint", "Feather-light 214g"],
      price: 18900, photo: "images/headphones-pro.jpg",
      children: [], parent: "headphones", finishes: FINISHES
    },
    "orbit-mini": {
      id: "orbit-mini", name: "Orbit Mini",
      blurb: "Compact bookshelf speaker pair with a front-ported bass reflex cabinet.",
      specs: ["60 W RMS", "IPX4 splash proof", "Stereo pair"],
      price: 12500, photo: "images/speaker-orbit.jpg",
      children: [], parent: "speakers", finishes: FINISHES
    },
    "pulse-mini": {
      id: "pulse-mini", name: "Pulse Mini",
      blurb: "Portable Bluetooth speaker with deep bass and a fabric-wrapped aluminium body.",
      specs: ["30 W RMS", "IPX5 water resistant", "14h playback"],
      price: 8900, photo: "images/speaker-orbit.jpg",
      children: [], parent: "speakers", finishes: FINISHES
    },
    "bass-brick": {
      id: "bass-brick", name: "Bass Brick",
      blurb: "Powerful wireless party speaker with stereo pairing and a carry handle.",
      specs: ["80 W RMS", "Stereo pairing", "Handle design"],
      price: 14900, photo: "images/speaker-orbit.jpg",
      children: [], parent: "speakers", finishes: FINISHES
    },
    "watch-pulse": {
      id: "watch-pulse", name: "Pulse Watch",
      blurb: "Titanium case, always-on display, and clinical-grade sleep tracking.",
      specs: ["Always-on Retina", "ECG + sleep stages", "36h battery"],
      price: 29900, photo: "images/watch-pulse.jpg",
      children: [], parent: "wearables", finishes: FINISHES
    },
    "halo-dock": {
      id: "halo-dock", name: "Halo Dock",
      blurb: "Sculpted aluminium desk light with a wireless charging base for phone and buds.",
      specs: ["Machined aluminium", "15W wireless charge", "Warm-to-cool light"],
      price: 9900, photo: "images/desk-dock.jpg",
      children: [], parent: "desk", finishes: FINISHES
    }
  };

  function getNode(id) { return TREE[id] || TREE.store; }
  function getPath(id) {
    var out = [], cur = id;
    while (cur) { out.unshift(cur); cur = getNode(cur).parent; }
    return out;
  }
  function siblingsOf(nodeId) {
    var node = getNode(nodeId);
    if (!node.parent) return [nodeId];
    return getNode(node.parent).children.slice();
  }
  function formatINR(amount) {
    if (amount == null) return "";
    return "\u20B9" + String(amount).replace(/\d(?=(\d{3})+(?!\d))/g, "$&,");
  }
  function isMobile() { return window.innerWidth < MOBILE_BP; }

  var trailEl = document.getElementById("trail");
  var navEl = document.getElementById("breadcrumbNav");
  var homeBtn = document.getElementById("homeBtn");
  var stagePhoto = document.getElementById("stagePhoto");
  var stageChip = document.getElementById("stageChip");
  var stageName = document.getElementById("stageName");
  var stageBlurb = document.getElementById("stageBlurb");
  var stageSpecs = document.getElementById("stageSpecs");
  var stagePrice = document.getElementById("stagePrice");
  var finishBlock = document.getElementById("finishBlock");
  var finishName = document.getElementById("finishName");
  var stageSwatches = document.getElementById("stageSwatches");
  var addToBagBtn = document.getElementById("addToBagBtn");
  var stageChildren = document.getElementById("stageChildren");
  var bagBtn = document.getElementById("bagBtn");
  var bagCount = document.getElementById("bagCount");
  var toast = document.getElementById("toast");
  var relatedTitle = document.getElementById("relatedTitle");
  var relatedGrid = document.getElementById("relatedGrid");

  var currentPath = ["store", "audio", "headphones", "studio-pro"];
  var bag = 0;
  var activeFinish = FINISHES[0].name;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw && raw.indexOf("&v;") === -1) {
        var p = JSON.parse(raw).path;
        if (Array.isArray(p) && p.length && TREE[p[0]]) currentPath = p;
      }
      var b = localStorage.getItem(BAG_KEY);
      if (b) bag = parseInt(b, 10) || 0;
    } catch (e) { /* ignore */ }
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ path: currentPath }));
      localStorage.setItem(BAG_KEY, String(bag));
    } catch (e) { /* ignore */ }
  }
  function updateBagUI() {
    bagCount.textContent = String(bag);
    bagBtn.setAttribute("aria-label", "Bag, " + bag + (bag === 1 ? " item" : " items"));
  }

  function closePopovers() {
    document.querySelectorAll(".crumb-btn").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    document.querySelectorAll(".popover").forEach(function (p) { p.remove(); });
  }

  function makePopoverItem(nodeId, currentId, onPick) {
    var node = getNode(nodeId);
    var item = document.createElement("button");
    item.type = "button";
    item.className = "popover-item" + (nodeId === currentId ? " current" : "");
    var label = document.createElement("span");
    label.textContent = node.name;
    item.appendChild(label);
    if (nodeId === currentId) {
      var tick = document.createElement("span");
      tick.className = "tick";
      tick.textContent = "\u2713";
      tick.setAttribute("aria-hidden", "true");
      item.appendChild(tick);
    }
    item.addEventListener("click", function (e) { e.stopPropagation(); closePopovers(); onPick(nodeId); });
    return item;
  }

  function toggleDropdown(nodeId, btn) {
    var wasOpen = btn.getAttribute("aria-expanded") === "true";
    closePopovers();
    if (wasOpen) return;
    btn.setAttribute("aria-expanded", "true");
    var pop = document.createElement("div");
    pop.className = "popover";
    pop.setAttribute("role", "menu");
    var sibs = siblingsOf(nodeId);
    sibs.forEach(function (sid) { pop.appendChild(makePopoverItem(sid, nodeId, navigateTo)); });
    var rect = btn.getBoundingClientRect();
    pop.style.left = Math.max(8, rect.left) + "px";
    pop.style.top = (rect.bottom + window.scrollY + 6) + "px";
    pop.style.minWidth = Math.max(rect.width, 190) + "px";
    document.body.appendChild(pop);
    var onOutside = function (e) {
      if (!pop.contains(e.target) && e.target !== btn) { closePopovers(); document.removeEventListener("click", onOutside); }
    };
    setTimeout(function () { document.addEventListener("click", onOutside); }, 50);
    var first = pop.querySelector(".popover-item");
    if (first) first.focus();
  }

  function toggleAncestorPopover() {
    var existing = navEl.querySelector(".ancestor-popover");
    closePopovers();
    if (existing) return;
    var ancestors = currentPath.slice(1, currentPath.length - 1);
    var pop = document.createElement("div");
    pop.className = "popover ancestor-popover";
    pop.setAttribute("role", "menu");
    ancestors.forEach(function (nid) { pop.appendChild(makePopoverItem(nid, null, navigateTo)); });
    navEl.appendChild(pop);
    var first = pop.querySelector(".popover-item");
    if (first) first.focus();
  }

  function renderTrail() {
    var mobile = isMobile();
    var lastIdx = currentPath.length - 1;
    trailEl.innerHTML = "";
    closePopovers();

    currentPath.forEach(function (nodeId, i) {
      var node = getNode(nodeId);
      var isLast = i === lastIdx;
      if (mobile && i > 0 && i < lastIdx) return;

      var li = document.createElement("li");
      var crumb = document.createElement("span");
      crumb.className = "crumb" + (isLast ? " current" : "");
      crumb.setAttribute("role", "menuitem");
      crumb.setAttribute("aria-current", isLast ? "true" : "false");
      crumb.tabIndex = 0;
      crumb.addEventListener("click", function () { navigateTo(nodeId); });
      var label = document.createElement("span");
      label.className = "label";
      label.textContent = node.name;
      crumb.appendChild(label);
      li.appendChild(crumb);

      if (!mobile && nodeId !== "store") {
        var sibs = siblingsOf(nodeId);
        if (sibs.length > 1) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "crumb-btn";
          btn.setAttribute("aria-haspopup", "true");
          btn.setAttribute("aria-expanded", "false");
          btn.setAttribute("data-dropdown-node", nodeId);
          btn.setAttribute("aria-label", "Choose sibling of " + node.name);
          btn.appendChild(chevronDown());
          (function (nid, b) {
            b.addEventListener("click", function (e) { e.stopPropagation(); toggleDropdown(nid, b); });
          })(nodeId, btn);
          li.appendChild(btn);
        }
      }
      trailEl.appendChild(li);

      if (mobile && i === 0 && lastIdx > 1) {
        var sepDots = document.createElement("span");
        sepDots.setAttribute("aria-hidden", "true");
        sepDots.appendChild(chevronRight());
        trailEl.appendChild(sepDots);
        var dotsLi = document.createElement("li");
        var dots = document.createElement("button");
        dots.type = "button";
        dots.className = "dots-btn";
        dots.setAttribute("aria-label", "Show hidden levels");
        dots.textContent = "\u2026";
        dots.addEventListener("click", function (e) { e.stopPropagation(); toggleAncestorPopover(); });
        dotsLi.appendChild(dots);
        trailEl.appendChild(dotsLi);
      }

      if (!isLast) {
        var sep = document.createElement("span");
        sep.setAttribute("aria-hidden", "true");
        sep.appendChild(chevronRight());
        trailEl.appendChild(sep);
      }
    });
  }

  function renderStage(node) {
    stageChip.textContent = node.parent ? getNode(node.parent).name : "Store";
    stageName.textContent = node.name;
    stageBlurb.textContent = node.blurb;

    stageSpecs.innerHTML = "";
    (node.specs || []).forEach(function (s) {
      var sp = document.createElement("span");
      sp.className = "spec";
      sp.textContent = s;
      stageSpecs.appendChild(sp);
    });

    stagePrice.innerHTML = "";
    if (node.price != null) {
      var num = document.createElement("span");
      num.className = "num";
      num.textContent = formatINR(node.price);
      stagePrice.appendChild(num);
    }

    var finishes = node.finishes && node.finishes.length ? node.finishes : FINISHES;
    if (!finishes.some(function (f) { return f.name === activeFinish; })) activeFinish = finishes[0].name;
    finishName.textContent = activeFinish;
    stageSwatches.innerHTML = "";
    finishes.forEach(function (f) {
      var sw = document.createElement("button");
      sw.type = "button";
      sw.className = "swatch" + (f.name === activeFinish ? " active" : "");
      sw.setAttribute("aria-label", "Finish " + f.name);
      sw.setAttribute("aria-pressed", f.name === activeFinish ? "true" : "false");
      var dot = document.createElement("i");
      dot.style.backgroundColor = f.color;
      sw.appendChild(dot);
      sw.addEventListener("click", function () {
        activeFinish = f.name;
        finishName.textContent = f.name;
        stageSwatches.querySelectorAll(".swatch").forEach(function (s) { s.classList.remove("active"); s.setAttribute("aria-pressed", "false"); });
        sw.classList.add("active");
        sw.setAttribute("aria-pressed", "true");
      });
      stageSwatches.appendChild(sw);
    });
    finishBlock.style.display = node.price != null ? "block" : "none";
    addToBagBtn.style.display = node.price != null ? "inline-block" : "none";
    addToBagBtn.textContent = node.price != null ? "Add to Bag" : "";

    stagePhoto.src = node.photo;
    stagePhoto.alt = node.name + (node.price != null ? " product photo" : " category photo");

    stageChildren.innerHTML = "";
    if (node.children && node.children.length) {
      var b = document.createElement("b");
      b.textContent = "Explore";
      stageChildren.appendChild(b);
      node.children.forEach(function (cid) {
        var cnode = getNode(cid);
        var cb = document.createElement("button");
        cb.type = "button";
        cb.className = "child-btn";
        cb.textContent = cnode.name + (cnode.price != null ? " \u00b7 " + formatINR(cnode.price) : "");
        cb.addEventListener("click", function () { navigateTo(cid); });
        stageChildren.appendChild(cb);
      });
    }
  }

  function cardFor(nodeId) {
    var node = getNode(nodeId);
    var card = document.createElement("button");
    card.type = "button";
    card.className = "related-card";
    card.setAttribute("data-node", nodeId);
    var photo = document.createElement("div");
    photo.className = "card-photo";
    var img = document.createElement("img");
    img.src = node.photo;
    img.alt = node.name;
    img.loading = "lazy";
    photo.appendChild(img);
    card.appendChild(photo);
    var body = document.createElement("div");
    body.className = "card-body";
    var name = document.createElement("h4");
    name.className = "card-name";
    name.textContent = node.name;
    body.appendChild(name);
    var spec = document.createElement("p");
    spec.className = "card-spec";
    spec.textContent = (node.specs && node.specs[0]) || node.blurb;
    body.appendChild(spec);
    var price = document.createElement("p");
    if (node.price != null) {
      price.className = "card-price num";
      price.textContent = formatINR(node.price);
    } else {
      price.className = "card-price category";
      price.textContent = "Shop category";
    }
    body.appendChild(price);
    card.appendChild(body);
    card.addEventListener("click", function () { navigateTo(nodeId); });
    return card;
  }

  function renderRelated(node) {
    var ids = [];
    var heading = "";
    if (node.children && node.children.length) {
      ids = node.children.slice();
      heading = (node.id === "store" || node.id === "audio" ? "Browse " : "Explore ") + node.name;
    } else if (node.parent) {
      var parent = getNode(node.parent);
      heading = "Explore " + parent.name;
      ids = parent.children.filter(function (cid) { return cid !== node.id; });
      if (ids.length < 2) ids.push(parent.id);
    } else {
      heading = "Explore Store";
    }
    relatedTitle.textContent = heading;
    relatedGrid.innerHTML = "";
    ids.forEach(function (cid) { relatedGrid.appendChild(cardFor(cid)); });
  }

  function render() {
    renderTrail();
    var node = getNode(currentPath[currentPath.length - 1]);
    renderStage(node);
    renderRelated(node);
  }

  function navigateTo(nodeId) {
    closePopovers();
    currentPath = getPath(nodeId);
    saveState();
    render();
  }

  function addToBag() {
    bag += 1;
    updateBagUI();
    saveState();
    toast.textContent = "Added to bag";
    toast.removeAttribute("hidden");
    toast.classList.add("show");
    setTimeout(function () {
      toast.classList.remove("show");
      toast.setAttribute("hidden", "");
    }, 1500);
  }

  homeBtn.addEventListener("click", function () { navigateTo("store"); });
  addToBagBtn.addEventListener("click", addToBag);
  bagBtn.addEventListener("click", function () { updateBagUI(); });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePopovers();
  });
  window.addEventListener("resize", function () { render(); });

  loadState();
  saveState();
  updateBagUI();
  render();
})();
