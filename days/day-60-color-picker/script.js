/* CHROMA — Color Picker & WCAG Studio */
(function () {
  "use strict";

  var STORE_KEY = "chroma_day60_v1";

  var state = { h: 210, s: 100, l: 44.5, a: 1, saved: [] };

  var pad = document.getElementById("pad");
  var padHandle = document.getElementById("padHandle");
  var hueRange = document.getElementById("hueRange");
  var alphaRange = document.getElementById("alphaRange");
  var hueValue = document.getElementById("hueValue");
  var alphaValue = document.getElementById("alphaValue");
  var hexInput = document.getElementById("hexInput");
  var headerHex = document.getElementById("headerHex");
  var headerDot = document.getElementById("headerDot");
  var valHex = document.getElementById("valHex");
  var valRgb = document.getElementById("valRgb");
  var valHsl = document.getElementById("valHsl");
  var previewCard = document.getElementById("previewCard");
  var pvBadge = document.getElementById("pvBadge");
  var pvPrimary = document.getElementById("pvPrimary");
  var pvOutline = document.getElementById("pvOutline");
  var pvFill = document.getElementById("pvFill");
  var ratioWhite = document.getElementById("ratioWhite");
  var ratioInk = document.getElementById("ratioInk");
  var statusWhite = document.getElementById("statusWhite");
  var statusInk = document.getElementById("statusInk");
  var harmonyGrid = document.getElementById("harmonyGrid");
  var saveBtn = document.getElementById("saveBtn");
  var savedList = document.getElementById("savedList");
  var savedEmpty = document.getElementById("savedEmpty");
  var toast = document.getElementById("toast");

  var toastTimer = null;
  var draggingPad = false;

  function normHue(h) { return ((Math.round(h) % 360) + 360) % 360; }

  function hslToRgb(h, s, l) {
    h = normHue(h) / 360;
    s = Math.min(100, Math.max(0, s)) / 100;
    l = Math.min(100, Math.max(0, l)) / 100;
    var r, g, b;
    if (s === 0) { r = g = b = l; }
    else {
      function hue2rgb(p, q, t) {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      }
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }

  function rgbToHex(r, g, b) {
    function part(v) { var s = Math.round(v).toString(16); return s.length === 1 ? "0" + s : s; }
    return ("#" + part(r) + part(g) + part(b)).toUpperCase();
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var l = (max + min) / 2;
    var s = 0, h = 0;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
  }

  function hexToRgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function luminance(rgb) {
    function ch(v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * ch(rgb[0]) + 0.7152 * ch(rgb[1]) + 0.0722 * ch(rgb[2]);
  }

  function contrast(rgbA, rgbB) {
    var l1 = luminance(rgbA), l2 = luminance(rgbB);
    var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function statusFor(ratio) {
    if (ratio >= 7) return { label: "AAA", cls: "status-aaa" };
    if (ratio >= 4.5) return { label: "AA", cls: "status-aa" };
    return { label: "Fail", cls: "status-fail" };
  }

  function fmtRatio(r) { return r.toFixed(2) + " : 1"; }

  function currentRgb() { return hslToRgb(state.h, state.s, state.l); }
  function currentHex() { var c = currentRgb(); return rgbToHex(c[0], c[1], c[2]); }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (typeof s.h === "number") state.h = normHue(s.h);
      if (typeof s.s === "number") state.s = Math.min(100, Math.max(0, s.s));
      if (typeof s.l === "number") state.l = Math.min(100, Math.max(0, s.l));
      if (typeof s.a === "number") state.a = Math.min(1, Math.max(0.1, s.a));
      if (Array.isArray(s.saved)) state.saved = s.saved.filter(function (x) { return hexToRgb(x); }).slice(0, 8);
    } catch (e) { /* ignore */ }
  }
  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ h: state.h, s: state.s, l: state.l, a: state.a, saved: state.saved }));
    } catch (e) { /* ignore */ }
  }

  function harmony() {
    return [
      { key: "primary", label: "Primary", h: state.h, s: state.s, l: state.l },
      { key: "complementary", label: "Complementary", h: normHue(state.h + 180), s: state.s, l: state.l },
      { key: "analogous", label: "Analogous", h: normHue(state.h + 30), s: state.s, l: state.l },
      { key: "tint", label: "Soft Tint", h: state.h, s: Math.max(18, Math.round(state.s * 0.45)), l: 88 }
    ];
  }

  function renderHarmony() {
    harmonyGrid.innerHTML = "";
    harmony().forEach(function (item) {
      var rgb = hslToRgb(item.h, item.s, item.l);
      var hex = rgbToHex(rgb[0], rgb[1], rgb[2]);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "harmony-btn";
      b.setAttribute("data-hex", hex);
      b.setAttribute("aria-label", item.label + " " + hex);
      var sw = document.createElement("i");
      sw.style.backgroundColor = hex;
      b.appendChild(sw);
      var lb = document.createElement("span");
      lb.textContent = item.label;
      b.appendChild(lb);
      b.addEventListener("click", function () {
        state.h = item.h; state.s = item.s; state.l = item.l;
        saveState();
        render();
      });
      harmonyGrid.appendChild(b);
    });
  }

  function renderSaved() {
    savedList.innerHTML = "";
    savedEmpty.style.display = state.saved.length ? "none" : "";
    state.saved.forEach(function (hex) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "saved-chip";
      b.style.backgroundColor = hex;
      b.setAttribute("aria-label", "Load saved " + hex);
      b.title = hex;
      b.addEventListener("click", function () {
        var rgb = hexToRgb(hex);
        if (!rgb) return;
        var hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
        state.h = hsl[0]; state.s = hsl[1]; state.l = hsl[2];
        saveState();
        render();
      });
      savedList.appendChild(b);
    });
  }

  function render() {
    var rgb = currentRgb();
    var hex = currentHex();
    var hueCol = "hsl(" + normHue(state.h) + ",100%,50%)";

    pad.style.backgroundColor = hueCol;
    pad.style.backgroundImage = "linear-gradient(to top, #000000, rgba(0,0,0,0)), linear-gradient(to right, #FFFFFF, rgba(255,255,255,0))";
    padHandle.style.left = "clamp(15px, " + state.s + "%, calc(100% - 15px))";
    padHandle.style.top = "clamp(15px, " + (100 - state.l) + "%, calc(100% - 15px))";
    padHandle.style.backgroundColor = hex;

    hueRange.value = String(normHue(state.h));
    hueValue.textContent = normHue(state.h) + "\u00b0";
    alphaRange.value = String(Math.round(state.a * 100));
    alphaValue.textContent = Math.round(state.a * 100) + "%";
    alphaRange.style.setProperty("--alpha-color", hex);

    if (document.activeElement !== hexInput) hexInput.value = hex.slice(1);
    headerHex.textContent = hex;
    headerDot.style.backgroundColor = hex;
    valHex.textContent = hex;
    valRgb.textContent = "rgb(" + rgb[0] + ", " + rgb[1] + ", " + rgb[2] + ")";
    valHsl.textContent = "hsl(" + normHue(state.h) + ", " + Math.round(state.s) + "%, " + Math.round(state.l) + "%)";

    var alphaHex = hex;
    var soft = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",0.16)";
    previewCard.style.setProperty("--acc", alphaHex);
    previewCard.style.setProperty("--acc-soft", soft);
    var cWhite = contrast(rgb, [255, 255, 255]);
    var cInk = contrast(rgb, [29, 29, 31]);
    pvPrimary.style.backgroundColor = hex;
    pvPrimary.style.opacity = String(state.a);
    pvPrimary.style.color = cWhite >= cInk ? "#FFFFFF" : "#1D1D1F";
    pvBadge.style.backgroundColor = soft;
    pvBadge.style.color = "hsl(" + normHue(state.h) + "," + Math.round(state.s) + "%," + Math.max(22, Math.round(state.l) - 14) + "%)";
    pvFill.style.backgroundColor = hex;

    ratioWhite.textContent = fmtRatio(cWhite);
    ratioInk.textContent = fmtRatio(cInk);
    var sw = statusFor(cWhite), si = statusFor(cInk);
    statusWhite.textContent = sw.label;
    statusWhite.className = "status-pill " + sw.cls;
    statusInk.textContent = si.label;
    statusInk.className = "status-pill " + si.cls;

    renderHarmony();
    renderSaved();
  }

  function padFromEvent(e) {
    var rect = pad.getBoundingClientRect();
    var x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    var y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    state.s = Math.round(x * 100);
    state.l = Math.round((1 - y) * 100);
    saveState();
    render();
  }

  pad.addEventListener("pointerdown", function (e) {
    draggingPad = true;
    try { pad.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    padFromEvent(e);
  });
  pad.addEventListener("pointermove", function (e) { if (draggingPad) padFromEvent(e); });
  pad.addEventListener("pointerup", function () { draggingPad = false; });
  pad.addEventListener("pointercancel", function () { draggingPad = false; });
  pad.addEventListener("keydown", function (e) {
    var step = e.shiftKey ? 10 : 2;
    var handled = true;
    if (e.key === "ArrowLeft") state.s = Math.max(0, state.s - step);
    else if (e.key === "ArrowRight") state.s = Math.min(100, state.s + step);
    else if (e.key === "ArrowUp") state.l = Math.min(100, state.l + step);
    else if (e.key === "ArrowDown") state.l = Math.max(0, state.l - step);
    else handled = false;
    if (handled) { e.preventDefault(); saveState(); render(); }
  });

  hueRange.addEventListener("input", function () {
    state.h = normHue(Number(hueRange.value));
    saveState();
    render();
  });
  alphaRange.addEventListener("input", function () {
    state.a = Math.min(1, Math.max(0.1, Number(alphaRange.value) / 100));
    saveState();
    render();
  });

  hexInput.addEventListener("change", function () {
    var rgb = hexToRgb(hexInput.value);
    if (!rgb) { hexInput.value = currentHex().slice(1); return; }
    var hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    state.h = hsl[0]; state.s = hsl[1]; state.l = hsl[2];
    saveState();
    render();
  });

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 1500);
  }

  function copyText(text) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { /* ignore */ }
      ta.remove();
      showToast("Copied!");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast("Copied!"); }, fallback);
    } else fallback();
  }

  document.getElementById("copyHex").addEventListener("click", function () { copyText(currentHex()); });
  document.getElementById("copyRgb").addEventListener("click", function () {
    var c = currentRgb();
    copyText("rgb(" + c[0] + ", " + c[1] + ", " + c[2] + ")");
  });
  document.getElementById("copyHsl").addEventListener("click", function () {
    copyText("hsl(" + normHue(state.h) + ", " + Math.round(state.s) + "%, " + Math.round(state.l) + "%)");
  });

  saveBtn.addEventListener("click", function () {
    var hex = currentHex();
    if (state.saved.indexOf(hex) === -1) {
      state.saved.unshift(hex);
      state.saved = state.saved.slice(0, 8);
    }
    saveState();
    renderSaved();
    showToast("Swatch saved");
  });

  loadState();
  render();
})();
