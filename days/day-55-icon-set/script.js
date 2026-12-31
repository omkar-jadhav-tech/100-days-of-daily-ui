(function () {
  "use strict";

  var STORAGE_KEY = "dailyui_day55_icons_v1";
  var VALID_STROKES = ["1.5", "1.8", "2.2"];

  var ICONS = [
    {
      id: "cart", name: "Cart",
      svg: '<g class="cart-main part"><path class="accent" d="M6.1 6.4h13l-1.6 7H7.9z"/><path d="M2.5 3h1.9l2.3 11.3a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L21.2 7H5.4"/><circle cx="9" cy="20" r="1.4"/><circle cx="17.5" cy="20" r="1.4"/></g>'
    },
    {
      id: "box", name: "Shipping Box",
      svg: '<g class="box-main part"><path class="accent" d="M12 21.7a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7z"/><path d="M12 22V12"/><g class="box-flap part"><path d="m3.6 7.4 8.4 4.6 8.4-4.6"/><path d="m7.5 4.7 9 5"/></g></g>'
    },
    {
      id: "truck", name: "Delivery Truck",
      svg: '<g class="truck-main part"><path class="accent" d="M4 5h8v12H4z"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2"/><path d="M15 8h4l3 5v4a1 1 0 0 0 1 1h2"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></g>'
    },
    {
      id: "tag", name: "Price Tag",
      svg: '<g class="tag-main part"><path class="accent" d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none"/></g>'
    },
    {
      id: "wallet", name: "Wallet",
      svg: '<g class="wallet-main part"><rect class="wallet-card accent part" x="6" y="6.5" width="13" height="9" rx="1.5"/><path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-6"/><path d="M16 13h5v4h-5a2 2 0 0 1 0-4z"/></g>'
    },
    {
      id: "ruler", name: "Size Ruler",
      svg: '<g class="ruler-main part"><path class="accent" d="M21.3 8.7 8.7 21.3a1 1 0 0 1-1.4 0L2.7 16.7a1 1 0 0 1 0-1.4L15.3 2.7a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4z"/><path d="m7.5 10.5 2 2"/><path d="m10.5 7.5 2 2"/><path d="m13.5 4.5 2 2"/></g>'
    },
    {
      id: "return", name: "Easy Return",
      svg: '<g class="return-main part"><path class="accent" d="M3 12a9 9 0 1 0 9-9 9.7 9.7 0 0 0-6.7 2.7L3 8"/><path d="M3 3v5h5"/></g>'
    },
    {
      id: "heart", name: "Wishlist Heart",
      svg: '<g class="heart-main part"><path class="accent" d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/></g>'
    },
    {
      id: "bell", name: "Order Bell",
      svg: '<g class="bell-main part"><path class="accent" d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/></g>'
    },
    {
      id: "shield", name: "Verified Shield",
      svg: '<g class="shield-main part"><path class="accent" d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path class="shield-check accent part" d="m9 11.5 2.2 2.2L15.5 9.5"/></g>'
    },
    {
      id: "bolt", name: "Express Bolt",
      svg: '<g class="bolt-main part"><path class="accent" d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></g>'
    },
    {
      id: "gift", name: "Gift Box",
      svg: '<g class="gift-main part"><path class="accent" d="M5 12h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M12 12v9"/><g class="gift-lid part"><rect class="accent" x="3" y="8" width="18" height="4" rx="1"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/><path d="M12 8v4"/></g></g>'
    },
    {
      id: "barcode", name: "Barcode Scan",
      svg: '<g class="barcode-main part"><path d="M4 7V5a2 2 0 0 1 2-2h2"/><path d="M16 3h2a2 2 0 0 1 2 2v2"/><path d="M20 17v2a2 2 0 0 1-2 2h-2"/><path d="M8 21H6a2 2 0 0 1-2-2v-2"/><path class="accent" d="M7 8v8"/><path d="M9.8 8v8"/><path class="accent" d="M12.5 8v8"/><path d="M15.5 8v8"/><path d="M18 8v8"/><path class="scan-line accent part" d="M3.5 12h17"/></g>'
    },
    {
      id: "pin", name: "Track Pin",
      svg: '<g class="pin-main part"><path class="accent" d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0z"/><circle class="accent" cx="12" cy="10" r="3"/></g>'
    },
    {
      id: "coupon", name: "Promo Coupon",
      svg: '<g class="coupon-main part"><path class="accent" d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/><path d="M14 5v2M14 11v2M14 17v2"/><circle cx="8" cy="9.5" r="1.3"/><circle cx="11" cy="14.5" r="1.3"/><path d="M11.5 8.5l-5 7"/></g>'
    },
    {
      id: "support", name: "Order Support",
      svg: '<g class="support-main part"><path class="accent" d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><circle class="dot dot1" cx="8" cy="10" r="1.1" fill="currentColor" stroke="none"/><circle class="dot dot2" cx="12" cy="10" r="1.1" fill="currentColor" stroke="none"/><circle class="dot dot3" cx="16" cy="10" r="1.1" fill="currentColor" stroke="none"/></g>'
    }
  ];

  function loadState() {
    var fallback = { stroke: "1.8", style: "outline" };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (parsed && VALID_STROKES.indexOf(String(parsed.stroke)) !== -1 &&
          (parsed.style === "outline" || parsed.style === "duotone")) {
        return { stroke: String(parsed.stroke), style: parsed.style };
      }
    } catch (e) { /* defensive: fall through to defaults */ }
    return fallback;
  }

  var state = loadState();
  var currentIcon = ICONS[0];
  var lastFocusedTile = null;
  var replayTimer = null;
  var toastTimer = null;

  var gridEl = document.getElementById("iconGrid");
  var backdrop = document.getElementById("modalBackdrop");
  var stage = document.getElementById("stage");
  var stageHolder = document.getElementById("stageIconHolder");
  var gridOverlay = document.getElementById("gridOverlay");
  var gridToggle = document.getElementById("gridToggle");
  var toast = document.getElementById("toast");

  function buildSvg(icon, size) {
    var duotoneClass = state.style === "duotone" ? " duotone" : "";
    return '<svg class="icon-svg' + duotoneClass + '" data-icon="' + icon.id + '" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + state.stroke +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + icon.svg + "</svg>";
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ stroke: state.stroke, style: state.style }));
    } catch (e) { /* storage unavailable; controls still work in-memory */ }
  }

  function updateMeta() {
    document.getElementById("metaName").textContent = currentIcon.name;
    document.getElementById("metaViewBox").textContent = "0 0 24 24";
    document.getElementById("metaStroke").textContent = state.stroke;
    document.getElementById("metaStyle").textContent = state.style === "duotone" ? "Duotone" : "Outline";
    document.getElementById("metaSize").textContent = "24 × 24 · display 96 × 96";
    document.getElementById("inspectorTitle").textContent = currentIcon.name;
  }

  function applyState(save) {
    document.documentElement.style.setProperty("--sw", state.stroke);

    var svgs = document.querySelectorAll(".icon-svg");
    for (var i = 0; i < svgs.length; i++) {
      svgs[i].setAttribute("stroke-width", state.stroke);
      svgs[i].style.strokeWidth = state.stroke;
      if (state.style === "duotone") svgs[i].classList.add("duotone");
      else svgs[i].classList.remove("duotone");
    }

    var strokeBtns = document.querySelectorAll("#strokeGroup .seg-btn");
    for (var s = 0; s < strokeBtns.length; s++) {
      strokeBtns[s].setAttribute("aria-pressed", strokeBtns[s].getAttribute("data-stroke") === state.stroke ? "true" : "false");
    }
    var styleBtns = document.querySelectorAll("#styleGroup .seg-btn");
    for (var t = 0; t < styleBtns.length; t++) {
      styleBtns[t].setAttribute("aria-pressed", styleBtns[t].getAttribute("data-style") === state.style ? "true" : "false");
    }

    if (!backdrop.hidden) {
      stageHolder.innerHTML = buildSvg(currentIcon, 96);
      restartReplayClass();
    }
    updateMeta();
    if (save) saveState();
  }

  function restartReplayClass() {
    if (replayTimer) { clearTimeout(replayTimer); replayTimer = null; }
    stage.classList.remove("playing", "replaying");
    void stage.offsetWidth;
    stage.classList.add("playing", "replaying");
    replayTimer = setTimeout(function () {
      stage.classList.remove("playing", "replaying");
      replayTimer = null;
    }, 1400);
  }

  /* Build tiles */
  ICONS.forEach(function (icon) {
    var tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.setAttribute("data-icon", icon.id);
    tile.setAttribute("aria-label", icon.name + " icon — open inspector");

    var holder = document.createElement("span");
    holder.className = "icon-holder";
    holder.innerHTML = buildSvg(icon, 44);

    var label = document.createElement("span");
    label.className = "label";
    label.textContent = icon.name;

    tile.appendChild(holder);
    tile.appendChild(label);
    tile.addEventListener("click", function () { openInspector(icon, tile); });
    gridEl.appendChild(tile);
  });

  /* Segmented controls */
  document.getElementById("strokeGroup").addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-stroke]") : null;
    if (!btn) return;
    state.stroke = btn.getAttribute("data-stroke");
    applyState(true);
  });
  document.getElementById("styleGroup").addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-style]") : null;
    if (!btn) return;
    state.style = btn.getAttribute("data-style");
    applyState(true);
  });

  /* Inspector */
  function setGridVisible(visible) {
    gridOverlay.hidden = !visible;
    gridToggle.setAttribute("aria-pressed", visible ? "true" : "false");
  }

  function openInspector(icon, tile) {
    currentIcon = icon;
    lastFocusedTile = tile || null;
    stage.setAttribute("data-icon", icon.id);
    stageHolder.innerHTML = buildSvg(icon, 96);
    setGridVisible(false);
    updateMeta();
    backdrop.hidden = false;
    document.getElementById("closeBtn").focus();
    restartReplayClass();
  }

  function closeInspector() {
    backdrop.hidden = true;
    if (replayTimer) { clearTimeout(replayTimer); replayTimer = null; }
    stage.classList.remove("playing", "replaying");
    if (lastFocusedTile && typeof lastFocusedTile.focus === "function") lastFocusedTile.focus();
  }

  document.getElementById("closeBtn").addEventListener("click", closeInspector);
  backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeInspector(); });

  document.addEventListener("keydown", function (e) {
    if (backdrop.hidden) return;
    if (e.key === "Escape") { closeInspector(); return; }
    if (e.key === "Tab") {
      var focusables = backdrop.querySelectorAll("button");
      var list = [];
      for (var i = 0; i < focusables.length; i++) if (!focusables[i].hidden) list.push(focusables[i]);
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  gridToggle.addEventListener("click", function () {
    setGridVisible(gridOverlay.hidden);
  });

  document.getElementById("replayBtn").addEventListener("click", function () {
    restartReplayClass();
  });

  /* Copy SVG */
  function standaloneSvg() {
    var wrap = document.createElement("div");
    wrap.innerHTML = buildSvg(currentIcon, 24);
    var svg = wrap.firstElementChild;
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("stroke-width", state.stroke);
    if (state.style === "duotone") {
      svg.classList.add("duotone");
      var accents = svg.querySelectorAll(".accent");
      for (var i = 0; i < accents.length; i++) {
        accents[i].setAttribute("fill", "rgba(0,113,227,0.18)");
        accents[i].setAttribute("stroke", "#0071E3");
      }
    }
    return new XMLSerializer().serializeToString(svg);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 1900);
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  document.getElementById("copyBtn").addEventListener("click", function () {
    var markup = standaloneSvg();
    function done(ok) { showToast(ok ? "Copied!" : "Copy failed"); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(markup).then(
        function () { done(true); },
        function () { done(fallbackCopy(markup)); }
      );
    } else {
      done(fallbackCopy(markup));
    }
  });

  applyState(false);
})();
