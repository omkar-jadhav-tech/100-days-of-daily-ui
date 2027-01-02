/* TRAMA — Background Pattern Studio */
(function () {
  "use strict";

  var STORE_KEY = "trama_day59_v1";

  var PATTERNS = [
    { id: "dots", name: "Micro Dot Grid" },
    { id: "graph", name: "Architectural Graph" },
    { id: "hatch", name: "Soft Diagonal Hatch" },
    { id: "topo", name: "Topographic Wave" },
    { id: "mesh", name: "Isometric Mesh" }
  ];

  var TINTS = [
    { id: "slate", name: "Slate", hex: "#5B6472" },
    { id: "blue", name: "Apple Blue", hex: "#0071E3" },
    { id: "sage", name: "Sage", hex: "#7D8C6F" },
    { id: "sand", name: "Warm Sand", hex: "#B59A6A" }
  ];

  var state = { pattern: "dots", scale: 32, opacity: 16, tint: "slate", context: "landing" };

  var stage = document.getElementById("stage");
  var patternList = document.getElementById("patternList");
  var scaleRange = document.getElementById("scaleRange");
  var opacityRange = document.getElementById("opacityRange");
  var scaleValue = document.getElementById("scaleValue");
  var opacityValue = document.getElementById("opacityValue");
  var tintRow = document.getElementById("tintRow");
  var snippetEl = document.getElementById("cssSnippet");
  var toast = document.getElementById("toast");
  var copyCssBtn = document.getElementById("copyCssBtn");
  var copySvgBtn = document.getElementById("copySvgBtn");
  var contextSwitch = document.getElementById("contextSwitch");

  var toastTimer = null;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (PATTERNS.some(function (p) { return p.id === s.pattern; })) state.pattern = s.pattern;
      if (typeof s.scale === "number") state.scale = Math.min(64, Math.max(16, s.scale));
      if (typeof s.opacity === "number") state.opacity = Math.min(35, Math.max(4, s.opacity));
      if (TINTS.some(function (t) { return t.id === s.tint; })) state.tint = s.tint;
      if (["landing", "blog", "shop"].indexOf(s.context) >= 0) state.context = s.context;
    } catch (e) { /* ignore */ }
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function tintHex() {
    var found = TINTS[0];
    TINTS.forEach(function (t) { if (t.id === state.tint) found = t; });
    return found.hex;
  }

  function tileMarkup(patternId, s, color, op) {
    var so = 'fill="none" stroke="' + color + '" stroke-opacity="' + op + '"';
    if (patternId === "dots") {
      var r = Math.max(1, Math.round(s * 0.055 * 10) / 10);
      return '<circle cx="' + (s / 2) + '" cy="' + (s / 2) + '" r="' + r + '" fill="' + color + '" fill-opacity="' + op + '"/>';
    }
    if (patternId === "graph") {
      return '<path d="M' + s + ' 0H0V' + s + '" ' + so + ' stroke-width="1"/>';
    }
    if (patternId === "hatch") {
      return '<rect width="' + s + '" height="' + s + '" fill="none"/><g ' + so + ' stroke-width="1"><line x1="0" y1="0" x2="0" y2="' + s + '"/></g>';
    }
    if (patternId === "topo") {
      var circles = "";
      [0.16, 0.32, 0.48, 0.64].forEach(function (f) {
        circles += '<circle cx="' + (s / 2) + '" cy="' + (s / 2) + '" r="' + (s * f) + '" ' + so + ' stroke-width="1"/>';
      });
      return circles;
    }
    // mesh: diamond lattice through tile centre + edge midpoints
    var h = s / 2;
    return '<path d="M' + h + ' 0L' + s + ' ' + h + 'L' + h + ' ' + s + 'L0 ' + h + 'Z M0 0L' + h + ' ' + h + 'L' + s + ' 0 M0 ' + s + 'L' + h + ' ' + h + 'L' + s + ' ' + s + '" ' + so + ' stroke-width="1"/>';
  }

  function buildSvg(forSnippet) {
    var s = state.scale;
    var color = tintHex();
    var op = (state.opacity / 100).toFixed(2);
    var extra = "";
    if (state.pattern === "hatch") extra = ' patternTransform="rotate(45)"';
    var inner = tileMarkup(state.pattern, s, color, op);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + " " + s + '">'
      + '<pattern id="p" width="' + s + '" height="' + s + '" patternUnits="userSpaceOnUse"' + extra + ">"
      + inner + "</pattern>"
      + '<rect width="' + s + '" height="' + s + '" fill="url(#p)"/></svg>';
  }

  function encodedSvg() {
    return "data:image/svg+xml," + encodeURIComponent(buildSvg(false));
  }

  function cssText() {
    return 'background-image: url("' + encodedSvg() + '");\nbackground-size: ' + state.scale + "px " + state.scale + "px;";
  }

  function thumbStyle(patternId) {
    var keep = state.pattern;
    state.pattern = patternId;
    var url = encodedSvg();
    state.pattern = keep;
    return 'background-image:url("' + url + '")';
  }

  function renderPatterns() {
    patternList.innerHTML = "";
    PATTERNS.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pattern-btn" + (p.id === state.pattern ? " active" : "");
      b.setAttribute("aria-pressed", p.id === state.pattern ? "true" : "false");
      var thumb = document.createElement("span");
      thumb.className = "pattern-thumb";
      thumb.setAttribute("aria-hidden", "true");
      thumb.setAttribute("style", thumbStyle(p.id));
      b.appendChild(thumb);
      var nm = document.createElement("span");
      nm.textContent = p.name;
      b.appendChild(nm);
      b.addEventListener("click", function () {
        state.pattern = p.id;
        saveState();
        renderAll();
      });
      patternList.appendChild(b);
    });
  }

  function renderTints() {
    tintRow.innerHTML = "";
    TINTS.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "tint-btn" + (t.id === state.tint ? " active" : "");
      b.style.backgroundColor = t.hex;
      b.setAttribute("aria-label", "Tint " + t.name);
      b.setAttribute("aria-pressed", t.id === state.tint ? "true" : "false");
      b.title = t.name;
      b.addEventListener("click", function () {
        state.tint = t.id;
        saveState();
        renderAll();
      });
      tintRow.appendChild(b);
    });
  }

  function renderContext() {
    ["landing", "blog", "shop"].forEach(function (c) {
      document.getElementById("ctx-" + c).classList.toggle("hidden", c !== state.context);
    });
    contextSwitch.querySelectorAll(".seg-btn").forEach(function (b) {
      var on = b.getAttribute("data-context") === state.context;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function renderStage() {
    stage.style.backgroundImage = 'url("' + encodedSvg() + '")';
    stage.style.backgroundSize = state.scale + "px " + state.scale + "px";
    scaleValue.textContent = state.scale + "px";
    opacityValue.textContent = state.opacity + "%";
    snippetEl.textContent = cssText();
  }

  function renderAll() {
    renderPatterns();
    renderTints();
    renderContext();
    renderStage();
    scaleRange.value = String(state.scale);
    opacityRange.value = String(state.opacity);
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 1600);
  }

  function copyText(text, doneMsg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { /* ignore */ }
      ta.remove();
      showToast(doneMsg);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(doneMsg); }, fallback);
    } else {
      fallback();
    }
  }

  copyCssBtn.addEventListener("click", function () { copyText(cssText(), "Copied!"); });
  copySvgBtn.addEventListener("click", function () { copyText(buildSvg(true), "Copied!"); });

  contextSwitch.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".seg-btn") : null;
    if (!btn) return;
    state.context = btn.getAttribute("data-context");
    saveState();
    renderContext();
  });

  scaleRange.addEventListener("input", function () {
    state.scale = Number(scaleRange.value);
    saveState();
    renderStage();
  });
  opacityRange.addEventListener("input", function () {
    state.opacity = Number(opacityRange.value);
    saveState();
    renderStage();
  });

  loadState();
  renderAll();
})();
