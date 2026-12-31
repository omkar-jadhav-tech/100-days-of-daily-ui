(function () {
  "use strict";

  var STORAGE_KEY = "dailyui_day52_brand_v1";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var stage = document.getElementById("stage");
  var lockupEl = document.getElementById("lockup");
  var wordmark = document.getElementById("wordmark");
  var heroLogo = document.getElementById("heroLogo");
  var gridOverlay = document.getElementById("gridOverlay");
  var gridToggle = document.getElementById("gridToggle");
  var replayBtn = document.getElementById("replayBtn");
  var contrastText = document.getElementById("contrastText");
  var contrastDot = document.getElementById("contrastDot");
  var drawPaths = Array.prototype.slice.call(document.querySelectorAll(".draw-path"));

  var SURFACES = {
    porcelain: { label: "Porcelain Light", bg: "#F5F5F7", fg: "#111318" },
    cobalt:    { label: "Electric Cobalt", bg: "#0057FF", fg: "#FFFFFF" },
    slate:     { label: "Obsidian Slate",  bg: "#111318", fg: "#FFFFFF" }
  };

  /* ---------- WCAG contrast (real relative luminance) ---------- */
  function luminance(hex) {
    var c = hex.replace("#", "");
    function channel(i) {
      var v = parseInt(c.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  }
  function contrastRatio(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }
  function ratingFor(ratio) {
    if (ratio >= 7) return "AAA";
    if (ratio >= 4.5) return "AA";
    return "AA Large";
  }

  /* ---------- Persistence ---------- */
  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) { return {}; }
  }
  function saveState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  var state = { surface: "porcelain", lockup: "symbol", grid: false };
  var saved = loadState();
  if (SURFACES[saved.surface]) state.surface = saved.surface;
  if (["symbol", "horizontal", "stacked"].indexOf(saved.lockup) !== -1) state.lockup = saved.lockup;
  state.grid = saved.grid === true;

  function persist() { saveState({ surface: state.surface, lockup: state.lockup, grid: state.grid }); }

  /* ---------- Surface ---------- */
  function applySurface(key) {
    if (!SURFACES[key]) key = "porcelain";
    state.surface = key;
    stage.setAttribute("data-surface", key);
    document.querySelectorAll("[data-surface-btn]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-surface-btn") === key ? "true" : "false");
    });
    var cfg = SURFACES[key];
    var ratio = contrastRatio(cfg.fg, cfg.bg);
    contrastText.textContent = "WCAG " + ratio.toFixed(2) + " : 1 · " + ratingFor(ratio) + " — " + cfg.fg + " on " + cfg.bg;
    contrastDot.style.background = cfg.bg;
  }

  /* ---------- Lockup ---------- */
  function applyLockup(key) {
    if (["symbol", "horizontal", "stacked"].indexOf(key) === -1) key = "symbol";
    state.lockup = key;
    lockupEl.setAttribute("data-lockup", key);
    wordmark.hidden = key === "symbol";
    document.querySelectorAll("[data-lockup-btn]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lockup-btn") === key ? "true" : "false");
    });
  }

  /* ---------- Grid & clearspace ---------- */
  function applyGrid(on) {
    state.grid = !!on;
    gridOverlay.hidden = !state.grid; // SVG <g> does not reflect `hidden` in all browsers — set the attribute too
    if (state.grid) { gridOverlay.removeAttribute("hidden"); } else { gridOverlay.setAttribute("hidden", ""); }
    gridToggle.setAttribute("aria-pressed", state.grid ? "true" : "false");
  }

  /* ---------- Stroke-draw animation (WAAPI) ---------- */
  function replayAnimation() {
    // Cancel any in-flight animations so Replay is cleanly re-triggerable.
    drawPaths.forEach(function (p) {
      if (p.getAnimations) p.getAnimations().forEach(function (a) { a.cancel(); });
      p.style.strokeDasharray = "";
      p.style.strokeDashoffset = "";
    });
    if (heroLogo.getAnimations) heroLogo.getAnimations().forEach(function (a) { a.cancel(); });
    if (lockupEl.getAnimations) lockupEl.getAnimations().forEach(function (a) { a.cancel(); });

    if (reducedMotion.matches) return; // skip draw animation entirely

    drawPaths.forEach(function (path, i) {
      var len = path.getTotalLength();
      path.style.strokeDasharray = String(len);
      path.style.strokeDashoffset = String(len);
      var anim = path.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: 950, delay: i * 160, easing: "cubic-bezier(0.34,1.56,0.64,1)", fill: "backwards" }
      );
      anim.onfinish = function () {
        path.style.strokeDasharray = "";
        path.style.strokeDashoffset = "";
      };
    });

    // Spring entrance for the whole mark.
    heroLogo.animate(
      [
        { transform: "scale(0.9) translateY(10px)", opacity: 0.35 },
        { transform: "scale(1) translateY(0)", opacity: 1 }
      ],
      { duration: 750, easing: "cubic-bezier(0.34,1.56,0.64,1)", fill: "backwards" }
    );
  }

  /* ---------- Clipboard + toast ---------- */
  var toast = document.getElementById("toast");
  var toastText = document.getElementById("toastText");
  var toastTimer = null;
  function showToast(message) {
    toastText.textContent = message;
    toast.hidden = false;
    // Force reflow so the transition runs from the hidden state.
    void toast.offsetWidth;
    toast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () { toast.hidden = true; }, 320);
    }, 2300);
  }

  function copyText(text, message) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      showToast(message);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(message);
      }, fallback);
    } else {
      fallback();
    }
  }

  var LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="KINETA Kinetic Stride"><title>KINETA — Kinetic Stride</title><g fill="none" stroke="#111318" stroke-width="11" stroke-linecap="butt" stroke-linejoin="miter"><path d="M20 38 L48 60 L20 82"/><path d="M40 30 L72 60 L40 90"/><path d="M60 22 L96 60 L60 98"/></g></svg>';

  /* ---------- Wire up controls ---------- */
  document.querySelectorAll("[data-surface-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applySurface(btn.getAttribute("data-surface-btn"));
      persist();
    });
  });
  document.querySelectorAll("[data-lockup-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLockup(btn.getAttribute("data-lockup-btn"));
      persist();
    });
  });
  gridToggle.addEventListener("click", function () {
    applyGrid(!state.grid);
    persist();
  });
  replayBtn.addEventListener("click", replayAnimation);
  document.getElementById("copySvgBtn").addEventListener("click", function () {
    copyText(LOGO_SVG, "Copied! Logo SVG");
  });
  document.querySelectorAll(".swatch").forEach(function (sw) {
    sw.addEventListener("click", function () {
      var hex = sw.getAttribute("data-hex");
      copyText(hex, "Copied! " + hex);
    });
  });

  /* ---------- Restore + initial draw ---------- */
  applySurface(state.surface);
  applyLockup(state.lockup);
  applyGrid(state.grid);
  persist();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { requestAnimationFrame(replayAnimation); });
  } else {
    requestAnimationFrame(replayAnimation);
  }
})();
