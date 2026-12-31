/* AURA STORE — Day 56 Breadcrumbs */
(function () {
  "use strict";

  const STORAGE_KEY = "dailyui_day56_breadcrumbs_v1";
  const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
  const MOBILE_BP = 768;

  const CHEVRON =
    '<svg class="chevron" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';

  const PHOTOS = {
    audio: "images/product-audio.jpg",
    wearables: "images/product-watch.jpg",
    desk: "images/product-desk.jpg"
  };

  const TREE = {
    store: {
      id: "store", name: "Store",
      blurb: "Minimalist tech for focused days.",
      specs: ["Apple Light studio", "Worldwide shipping", "2-year warranty"],
      price: null, photo: null,
      children: ["audio", "wearables", "desk"]
    },
    audio: {
      id: "audio", name: "Audio",
      blurb: "Precision sound, machined to disappear.",
      specs: ["Frequency 20 Hz–20 kHz", "Aluminum unibody", "Active noise cancelling"],
      price: null, photo: PHOTOS.audio,
      children: ["headphones", "speakers", "earbuds"], parent: "store"
    },
    headphones: {
      id: "headphones", name: "Headphones",
      blurb: "Over-ear reference monitoring.",
      specs: ["40 mm drivers", "40 h battery", "Bluetooth 5.3"],
      price: null, photo: PHOTOS.audio,
      children: ["studio-pro", "air-lite"], parent: "audio"
    },
    speakers: {
      id: "speakers", name: "Speakers",
      blurb: "Room-filling sound, minimal footprint.",
      specs: ["60 W RMS", "IPX4 splash proof", "Stereo pair"],
      price: null, photo: PHOTOS.audio,
      children: ["orbit-mini"], parent: "audio"
    },
    earbuds: {
      id: "earbuds", name: "Earbuds",
      blurb: "True wireless, all-day comfort.",
      specs: ["7 h playback", "Qi charging case", "IPX5"],
      price: null, photo: PHOTOS.audio,
      children: ["pulse-buds"], parent: "audio"
    },
    wearables: {
      id: "wearables", name: "Wearables",
      blurb: "Quiet intelligence on your wrist.",
      specs: ["Always-on Retina", "ECG & blood oxygen", "Swim-proof"],
      price: null, photo: PHOTOS.wearables,
      children: ["smartwatches"], parent: "store"
    },
    smartwatches: {
      id: "smartwatches", name: "Smartwatches",
      blurb: "The watch that knows when to step back.",
      specs: ["Always-on Retina", "ECG & blood oxygen", "Swim-proof"],
      price: null, photo: PHOTOS.wearables,
      children: ["watch-s", "watch-se"], parent: "wearables"
    },
    desk: {
      id: "desk", name: "Desk",
      blurb: "Calm surfaces for deep work.",
      specs: ["Solid oak", "Cable management", "Matched accessories"],
      price: null, photo: PHOTOS.desk,
      children: ["docks", "keyboards"], parent: "store"
    },
    docks: {
      id: "docks", name: "Docks & Stands",
      blurb: "One cable, every device.",
      specs: ["3× USB-C", "HDMI 2.1", "Aluminum base"],
      price: null, photo: PHOTOS.desk,
      children: ["pulse-dock"], parent: "desk"
    },
    keyboards: {
      id: "keyboards", name: "Keyboards",
      blurb: "Mechanical typing, silent switches.",
      specs: ["87 keys", "Aluminum frame", "QMK support"],
      price: null, photo: PHOTOS.desk,
      children: ["type-k87"], parent: "desk"
    },
    "studio-pro": {
      id: "studio-pro", name: "Studio Pro",
      blurb: "Reference headphones for the studio.",
      specs: ["40 mm drivers", "40 h battery", "Bluetooth 5.3"],
      price: "₹24,900", photo: PHOTOS.audio,
      children: [], parent: "headphones"
    },
    "air-lite": {
      id: "air-lite", name: "Air Lite",
      blurb: "Open-back comfort for long sessions.",
      specs: ["32 mm drivers", "24 h battery", "Multipoint"],
      price: "₹8,900", photo: PHOTOS.audio,
      children: [], parent: "headphones"
    },
    "orbit-mini": {
      id: "orbit-mini", name: "Orbit Mini",
      blurb: "Compact bookshelf speaker pair.",
      specs: ["60 W RMS", "IPX4 splash proof", "Stereo pair"],
      price: "₹12,500", photo: PHOTOS.audio,
      children: [], parent: "speakers"
    },
    "pulse-buds": {
      id: "pulse-buds", name: "Pulse Buds",
      blurb: "True wireless with ANC.",
      specs: ["7 h playback", "Qi charging case", "IPX5"],
      price: "₹6,400", photo: PHOTOS.audio,
      children: [], parent: "earbuds"
    },
    "watch-s": {
      id: "watch-s", name: "Aura Watch S",
      blurb: "Titanium case, always-on display.",
      specs: ["Always-on Retina", "ECG & blood oxygen", "Swim-proof"],
      price: "₹29,900", photo: PHOTOS.wearables,
      children: [], parent: "smartwatches"
    },
    "watch-se": {
      id: "watch-se", name: "Watch SE",
      blurb: "Essential health and fitness tracking.",
      specs: ["Retina display", "Heart rate", "Swim-proof"],
      price: "₹17,900", photo: PHOTOS.wearables,
      children: [], parent: "smartwatches"
    },
    "pulse-dock": {
      id: "pulse-dock", name: "Pulse Dock",
      blurb: "Charge phone, watch and buds at once.",
      specs: ["3× USB-C", "HDMI 2.1", "Aluminum base"],
      price: "₹4,900", photo: PHOTOS.desk,
      children: [], parent: "docks"
    },
    "type-k87": {
      id: "type-k87", name: "Type K87",
      blurb: "Mechanical keyboard, silent red switches.",
      specs: ["87 keys", "Aluminum frame", "QMK support"],
      price: "₹11,900", photo: PHOTOS.desk,
      children: [], parent: "keyboards"
    }
  };

  function getNode(id) { return TREE[id] || TREE.store; }
  function getPath(id) {
    const out = [];
    let cur = id;
    while (cur) { out.unshift(cur); cur = getNode(cur).parent; }
    return out;
  }

  const trailEl = document.getElementById("trail");
  const stageName = document.getElementById("stageName");
  const stageBlurb = document.getElementById("stageBlurb");
  const stageSpecs = document.getElementById("stageSpecs");
  const stagePrice = document.getElementById("stagePrice");
  const stagePriceNum = stagePrice.querySelector(".num");
  const stageChildren = document.getElementById("stageChildren");
  const stagePhoto = document.getElementById("stagePhoto");
  const stageFallback = document.getElementById("photoFallback");
  const backBtn = document.getElementById("backBtn");

  let currentPath = ["store", "audio", "headphones", "studio-pro"];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw).path;
        if (Array.isArray(p) && p.length && TREE[p[0]]) currentPath = p;
      }
    } catch (e) { /* ignore */ }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ path: currentPath })); } catch (e) { /* ignore */ }
  }

  function isMobile() { return window.innerWidth < MOBILE_BP; }

  function siblingsOf(nodeId) {
    const node = getNode(nodeId);
    if (!node.parent) return [nodeId];
    return getNode(node.parent).children.slice();
  }

  function closeDropdowns() {
    document.querySelectorAll(".crumb-btn").forEach((b) => b.setAttribute("aria-expanded", "false"));
    document.querySelectorAll(".popover").forEach((p) => p.classList.add("hidden"));
  }

  function renderTrail() {
    const path = currentPath;
    const mobile = isMobile();
    const lastIdx = path.length - 1;
    trailEl.innerHTML = "";
    closeDropdowns();

    path.forEach((nodeId, i) => {
      const node = getNode(nodeId);
      const isLast = i === lastIdx;
      if (mobile && i > 0 && i < lastIdx) return; // collapse intermediates on mobile

      const li = document.createElement("li");
      const crumb = document.createElement("span");
      crumb.className = "crumb" + (isLast ? " current" : "");
      crumb.setAttribute("role", "menuitem");
      crumb.setAttribute("aria-current", isLast ? "true" : "false");
      crumb.tabIndex = 0;
      crumb.addEventListener("click", () => navigateTo(nodeId));
      const label = document.createElement("span");
      label.className = "label";
      label.textContent = node.name;
      crumb.appendChild(label);

      // inline sibling dropdown (desktop only, non-root nodes with siblings)
      if (!mobile && nodeId !== "store") {
        const sibs = siblingsOf(nodeId);
        if (sibs.length > 1) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "crumb-btn";
          btn.setAttribute("aria-haspopup", "true");
          btn.setAttribute("aria-expanded", "false");
          btn.setAttribute("data-dropdown-node", nodeId);
          btn.setAttribute("aria-label", "Jump to sibling " + node.name);
          btn.innerHTML = '<span class="arrow">&v;</span>';
          btn.addEventListener("click", (e) => { e.stopPropagation(); toggleDropdown(nodeId, btn); });
          crumb.appendChild(btn);
        }
      }
      li.appendChild(crumb);
      trailEl.appendChild(li);

      if (!isLast) {
        const sep = document.createElement("span");
        sep.className = "chevron-wrap";
        sep.innerHTML = CHEVRON;
        sep.setAttribute("aria-hidden", "true");
        trailEl.appendChild(sep);

        if (mobile && i === 0) {
          const dots = document.createElement("button");
          dots.type = "button";
          dots.className = "dots-btn";
          dots.setAttribute("aria-label", "Show path");
          dots.textContent = "\u2026";
          dots.addEventListener("click", (e) => { e.stopPropagation(); toggleAncestorPopover(); });
          const dli = document.createElement("li");
          dli.appendChild(dots);
          trailEl.appendChild(dli);
          const sep2 = document.createElement("span");
          sep2.className = "chevron-wrap";
          sep2.innerHTML = CHEVRON;
          sep2.setAttribute("aria-hidden", "true");
          trailEl.appendChild(sep2);
        }
      }
    });

    renderStage(getNode(path[lastIdx]));
  }

  function toggleAncestorPopover() {
    closeDropdowns();
    const existing = document.getElementById("ancestorPopover");
    if (existing) { existing.remove(); return; }
    const path = currentPath;
    const ancestors = path.slice(1, path.length - 1);
    const pop = document.createElement("div");
    pop.id = "ancestorPopover";
    pop.className = "popover";
    pop.style.position = "static";
    pop.style.margin = "8px 0 0 0";
    pop.style.minWidth = "auto";
    pop.style.boxShadow = "none";
    pop.style.border = "1px solid rgba(29,29,31,.14)";
    if (!ancestors.length) { pop.textContent = "Direct path"; }
    ancestors.forEach((nid, i) => {
      const node = getNode(nid);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "popover-item";
      item.textContent = node.name;
      item.addEventListener("click", (e) => { e.stopPropagation(); navigateTo(nid); });
      pop.appendChild(item);
      if (i < ancestors.length - 1) {
        const d = document.createElement("div");
        d.className = "chevron-wrap";
        d.style.padding = "0 16px";
        d.innerHTML = CHEVRON;
        pop.appendChild(d);
      }
    });
    trailEl.parentNode.insertBefore(pop, trailEl.nextSibling);
    const first = pop.querySelector(".popover-item");
    if (first) first.focus();
  }

  function toggleDropdown(nodeId, btn) {
    const currentlyOpen = btn.getAttribute("aria-expanded") === "true";
    closeDropdowns();
    if (currentlyOpen) return;
    btn.setAttribute("aria-expanded", "true");
    const sibs = siblingsOf(nodeId);
    const pop = document.createElement("div");
    pop.id = "popover-" + nodeId;
    pop.className = "popover";
    const rect = btn.getBoundingClientRect();
    pop.style.position = "absolute";
    pop.style.left = rect.left + "px";
    pop.style.top = (rect.bottom + window.scrollY + 6) + "px";
    pop.style.minWidth = Math.max(rect.width, 170) + "px";
    sibs.forEach((sid) => {
      const snode = getNode(sid);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "popover-item" + (sid === nodeId ? " current" : "");
      item.textContent = snode.name;
      item.addEventListener("click", (e) => { e.stopPropagation(); navigateTo(sid); });
      pop.appendChild(item);
    });
    document.body.appendChild(pop);
    const onOutside = (e) => {
      if (!pop.contains(e.target) && e.target !== btn) { closeDropdowns(); document.removeEventListener("click", onOutside); }
    };
    setTimeout(() => document.addEventListener("click", onOutside), 100);
    const first = pop.querySelector(".popover-item");
    if (first) first.focus();
  }

  function navigateTo(nodeId) {
    closeDropdowns();
    currentPath = getPath(nodeId);
    saveState();
    renderTrail();
  }

  function backToStore() { navigateTo("store"); }

  function money(n) {
    if (!n) return "\u20B9\u200B0";
    return "\u20B9" + String(n).replace(/\d(?=(\d{3})+(?!\d))/g, "$&,");
  }

  function renderStage(node) {
    stageName.textContent = node.name;
    stageBlurb.textContent = node.blurb;
    stageSpecs.innerHTML = "";
    (node.specs || []).forEach((s) => {
      const sp = document.createElement("span");
      sp.className = "spec";
      sp.textContent = s;
      stageSpecs.appendChild(sp);
    });
    if (node.price) {
      stagePrice.classList.remove("hidden");
      stagePriceNum.textContent = money(node.price);
    } else {
      stagePrice.classList.add("hidden");
    }
    stageChildren.innerHTML = "";
    if (node.children && node.children.length) {
      const b = document.createElement("b");
      b.textContent = "Explore";
      stageChildren.appendChild(b);
      node.children.forEach((cid) => {
        const cnode = getNode(cid);
        const cb = document.createElement("button");
        cb.type = "button";
        cb.className = "child-btn";
        cb.textContent = cnode.name + (cnode.price ? " · " + money(cnode.price) : "");
        cb.addEventListener("click", (e) => { e.stopPropagation(); drill(cid); });
        stageChildren.appendChild(cb);
      });
    }
    if (node.photo) {
      stagePhoto.classList.remove("hidden");
      stageFallback.classList.add("hidden");
      stagePhoto.src = node.photo;
      stagePhoto.alt = node.name;
    } else {
      stagePhoto.classList.add("hidden");
      stageFallback.classList.remove("hidden");
    }
    backBtn.style.display = (currentPath.length > 2) ? "inline-block" : "none";
  }

  function drill(childId) { navigateTo(childId); }

  backBtn.addEventListener("click", () => { backToStore(); });

  loadState();
  saveState();
  renderTrail();

  window.addEventListener("resize", () => { renderTrail(); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDropdowns();
      const ap = document.getElementById("ancestorPopover");
      if (ap) ap.remove();
    }
  });
})();
