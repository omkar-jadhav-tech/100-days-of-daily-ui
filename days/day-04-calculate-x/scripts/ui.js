/* CALCULATE X — UI controller: keypads, display, modes, memory, keyboard.
   Presentation only; all maths lives in calculator.js. */
(function () {
  "use strict";
  var C = window.CalcX;
  function lsGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  var state = {
    expr: "",            // canonical internal expression e.g. "128*46", "sin(30)"
    mode: "standard",
    angle: lsGet("calcx-angle") === "RAD" ? "RAD" : "DEG",
    memory: (function () { var v = parseFloat(lsGet("calcx-memory")); return isNaN(v) ? null : v; })(),
    justEvaluated: false,
    lastResult: null,
    lastFormatted: ""
  };

  var els = {};
  var FN_RE = /(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|log|ln|sqrt|cbrt|abs|exp|npr|ncr)\($/;

  function pretty(s) {
    return String(s)
      .replace(/npr\(/g, "nPr(").replace(/ncr\(/g, "nCr(")
      .replace(/sqrt\(/g, "√(").replace(/cbrt\(/g, "∛(").replace(/exp\(/g, "e^(")
      .replace(/\bpi\b/g, "π").replace(/\bphi\b/g, "φ")
      .replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−")
      .replace(/\bmod\b/g, " mod ");
  }
  function plainFromPretty(s) { return String(s).replace(/,/g, ""); }

  function autoClose(s) {
    var bal = 0;
    for (var i = 0; i < s.length; i++) { if (s[i] === "(") bal++; else if (s[i] === ")") bal--; }
    return bal > 0 ? s + ")".repeat(bal) : s;
  }

  function render() {
    var disp = state.expr ? pretty(state.expr) : "0";
    els.expression.textContent = disp;
    els.expression.classList.toggle("small", disp.length > 18);
    els.error.textContent = "";
    // live preview
    var preview = "";
    if (state.expr) {
      try {
        var v = C.evaluate(autoClose(state.expr), state.angle);
        var f = C.formatNumber(v);
        if (plainFromPretty(f) !== plainFromPretty(disp)) preview = "= " + f;
      } catch (e) { /* incomplete expression — no preview */ }
    }
    els.preview.textContent = preview;
    els.memBadge.hidden = state.memory === null;
  }

  function setError(msg) {
    els.error.textContent = msg;
    var calc = document.getElementById("calculator");
    calc.classList.remove("shake"); void calc.offsetWidth; calc.classList.add("shake");
    setTimeout(function () { calc.classList.remove("shake"); }, 450);
  }

  function canContinueAfterResult() {
    if (state.justEvaluated) { state.justEvaluated = false; return true; }
    return false;
  }

  function insert(token, kind) {
    var e = state.expr;
    if (state.justEvaluated) {
      // digits/functions start fresh; operators continue from the result
      var isOpTok = /^[+\-*/^%]/.test(token) || token === "mod" || token === "!" || token === "%";
      if (!isOpTok) e = "";
      state.justEvaluated = false;
    }
    // duplicate decimal point guard within the trailing number
    if (token === "." && /[\d.]*\.$/.test(e)) return;
    if (token === "." && /\d+\.\d*$/.test(e)) return;
    // operator replacement: "5+" then "×" -> "5×" (also "5+" then x² "^2" -> "5^2"); except unary minus
    if (/^[+\-*/^]/.test(token) && e && !/[(\u2212]$/.test(e.slice(-1))) {
      var m = e.match(/([+\-*/^])$/);
      if (m && !(token === "-" && /[*\/^(]$/.test(e))) {
        e = e.slice(0, -1);
      }
    }
    if (token === "mod" && /[+\-*/^mod]$/.test(e)) e = e.replace(/mod$|[+\-*/^]$/, "");
    state.expr = e + token;
    render();
  }

  function insertSmartParen() {
    var e = state.expr;
    var opens = (e.match(/\(/g) || []).length, closes = (e.match(/\)/g) || []).length;
    var last = e.slice(-1);
    if (opens > closes && /[0-9%)!]$/.test(last || "")) insert(")");
    else insert("(");
  }

  function negateLast() {
    var e = state.expr;
    if (!e) return;
    if (/^-?[\d.]+([eE][-+]?\d+)?$/.test(e)) {
      state.expr = e.charAt(0) === "-" ? e.slice(1) : "-" + e;
    } else if (/[0-9%)!]$/.test(e)) {
      state.expr = e + "*-1";
    } else return;
    state.justEvaluated = false;
    render();
  }

  function backspace() {
    var e = state.expr;
    if (!e) return;
    if (FN_RE.test(e)) state.expr = e.replace(FN_RE, "");
    else if (/mod$/.test(e)) state.expr = e.replace(/mod$/, "");
    else if (/(pi|phi)$/.test(e)) state.expr = e.replace(/(pi|phi)$/, "");
    else state.expr = e.slice(0, -1);
    state.justEvaluated = false;
    render();
  }

  function evaluateCurrent() {
    var v = C.evaluate(autoClose(state.expr), state.angle);
    return v;
  }

  function equals() {
    if (!state.expr || state.justEvaluated) return; // re-pressing = must not duplicate history
    var shownExpr = pretty(autoClose(state.expr));
    try {
      var v = evaluateCurrent();
      var formatted = C.formatNumber(v);
      state.lastResult = v;
      state.lastFormatted = formatted;
      window.CalcXHistory.add(shownExpr, formatted);
      window.CalcXHistory.render(reuseHistory);
      // chain from the plain result (complex keeps its a+bi text)
      state.expr = (typeof v === "object" && v !== null) ? formatted.replace(/−/g, "-").replace(/,/g, "") : String(v);
      state.justEvaluated = true;
      render();
      els.preview.textContent = "";
      els.expression.classList.remove("result-pop"); void els.expression.offsetWidth;
      els.expression.classList.add("result-pop");
      if (els.expression.textContent !== formatted) { /* expression shows raw value; preview already cleared */ }
      els.expression.textContent = (typeof v === "number") ? formatted : formatted;
      els.expression.classList.toggle("small", formatted.length > 18);
    } catch (err) {
      setError(friendly(err.message));
    }
  }

  function friendly(msg) {
    if (/divide by zero/i.test(msg)) return "Cannot divide by zero";
    if (/parentheses/i.test(msg)) return "Check your parentheses";
    if (/Missing operand|Invalid|Empty/i.test(msg)) return "Incomplete expression";
    return msg;
  }

  function clearAll() { state.expr = ""; state.justEvaluated = false; state.lastResult = null; render(); }

  function currentValueForMemory() {
    if (state.justEvaluated && typeof state.lastResult === "number") return state.lastResult;
    try { var v = evaluateCurrent(); return (typeof v === "number") ? v : null; } catch (e) { return null; }
  }

  function memoryAction(action) {
    if (action === "mc") { state.memory = null; }
    else if (action === "mr") {
      if (state.memory !== null) {
        if (state.justEvaluated) { state.expr = ""; state.justEvaluated = false; }
        insert(state.memory < 0 ? "(" + String(state.memory) + ")" : String(state.memory));
      }
      else { setError("Memory is empty"); return; }
    } else {
      var v = currentValueForMemory();
      if (v === null) { setError("Nothing to store yet"); return; }
      if (action === "mplus") state.memory = (state.memory || 0) + v;
      if (action === "mminus") state.memory = (state.memory || 0) - v;
    }
    try { if (state.memory === null) localStorage.removeItem("calcx-memory"); else localStorage.setItem("calcx-memory", String(state.memory)); } catch (e) {}
    render();
  }

  function reuseHistory(item) {
    state.expr = plainFromPretty(item.result);
    state.justEvaluated = true;
    render();
    closeHistoryDrawer();
  }

  function getDisplayValue() {
    var v = currentValueForMemory();
    if (v !== null) return v;
    var n = parseFloat(state.expr);
    return isNaN(n) ? null : n;
  }

  /* ---------- keypad construction ---------- */
  var STANDARD_KEYS = [
    { label: "AC", action: "clear", cls: "fn-key danger-key", aria: "All clear" },
    { label: "( )", action: "paren", cls: "fn-key", aria: "Parenthesis" },
    { label: "%", insert: "%", cls: "fn-key", aria: "Percent" },
    { label: "÷", insert: "/", cls: "op", aria: "Divide" },
    { label: "7", insert: "7" }, { label: "8", insert: "8" }, { label: "9", insert: "9" },
    { label: "×", insert: "*", cls: "op", aria: "Multiply" },
    { label: "4", insert: "4" }, { label: "5", insert: "5" }, { label: "6", insert: "6" },
    { label: "−", insert: "-", cls: "op", aria: "Minus" },
    { label: "1", insert: "1" }, { label: "2", insert: "2" }, { label: "3", insert: "3" },
    { label: "+", insert: "+", cls: "op", aria: "Plus" },
    { label: "±", action: "negate", cls: "fn-key", aria: "Positive negative" },
    { label: "0", insert: "0" }, { label: ".", insert: ".", aria: "Decimal point" },
    { label: "=", action: "equals", cls: "equals", aria: "Equals" }
  ];

  function handleKeyAction(action) {
    if (action === "clear") clearAll();
    else if (action === "equals") equals();
    else if (action === "paren") insertSmartParen();
    else if (action === "negate") negateLast();
    else if (action === "backspace") backspace();
  }

  function makeButton(label, aria, cls, onPress) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = label; b.className = cls;
    if (aria) b.setAttribute("aria-label", aria);
    b.setAttribute("data-label", label);
    b.addEventListener("click", function () { flash(b); onPress(); });
    return b;
  }
  function flash(btn) {
    btn.classList.add("pressed");
    setTimeout(function () { btn.classList.remove("pressed"); }, 140);
  }
  function flashByLabel(label) {
    var all = document.querySelectorAll("[data-label]");
    for (var i = 0; i < all.length; i++) {
      if (all[i].getAttribute("data-label") === label) { flash(all[i]); break; }
    }
  }

  function buildKeypads() {
    var kp = document.getElementById("keypad");
    STANDARD_KEYS.forEach(function (k) {
      kp.appendChild(makeButton(k.label, k.aria || k.label, "key " + (k.cls || ""), function () {
        if (k.insert !== undefined) insert(k.insert); else handleKeyAction(k.action);
      }));
    });
    var sg = document.getElementById("sciGrid");
    window.CalcXScientific.keys.forEach(function (k) {
      sg.appendChild(makeButton(k.label, k.aria, "sci-key", function () { insert(k.insert); }));
    });
    var ek = document.getElementById("engKeys");
    var engKeys = [
      { label: "i", press: function () { insert("i"); } },
      { label: "nPr", press: function () { insert("npr("); } },
      { label: "nCr", press: function () { insert("ncr("); } },
      { label: "ENG", press: function () { applyEng(); } },
      { label: "φ", press: function () { insert("phi"); } },
      { label: "k ×10³", press: function () { insert("*1000"); } },
      { label: "M ×10⁶", press: function () { insert("*1000000"); } },
      { label: "G ×10⁹", press: function () { insert("*1000000000"); } },
      { label: "m ×10⁻³", press: function () { insert("*0.001"); } },
      { label: "μ ×10⁻⁶", press: function () { insert("*0.000001"); } },
      { label: "n ×10⁻⁹", press: function () { insert("*0.000000001"); } },
      { label: ",", press: function () { insert(","); } },
      { label: ")", press: function () { insert(")"); } }
    ];
    engKeys.forEach(function (k) {
      ek.appendChild(makeButton(k.label, k.label, "sci-key", k.press));
    });
  }

  function applyEng() {
    try {
      var v = evaluateCurrent();
      if (typeof v !== "number") { setError("ENG needs a real number"); return; }
      var eng = C.engNotation(v); // e.g. 1.23×10^3 — evaluates back correctly
      state.expr = eng; state.justEvaluated = false; render();
    } catch (e) { setError(friendly(e.message)); }
  }

  /* ---------- modes ---------- */
  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll(".mode-pill button[data-mode]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-mode") === mode ? "true" : "false");
    });
    document.querySelector(".mode-pill").setAttribute("data-active", mode);
    document.getElementById("sciPanel").hidden = mode !== "scientific";
    document.getElementById("engPanel").hidden = mode !== "engineering";
    document.getElementById("calculator").classList.toggle("wide", mode !== "standard");
    document.getElementById("displayMode").textContent = mode.charAt(0).toUpperCase() + mode.slice(1);
    document.getElementById("footMode").textContent = mode.charAt(0).toUpperCase() + mode.slice(1) + " mode" + (mode === "standard" ? "" : (state.angle === "RAD" ? " · RAD" : " · DEG"));
    els.angleToggle.style.visibility = (mode === "standard") ? "hidden" : "visible";
    render();
    if (window.gsap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var panel = mode === "scientific" ? document.getElementById("sciPanel") : (mode === "engineering" ? document.getElementById("engPanel") : null);
      if (panel) {
        panel.classList.remove("panel-in"); void panel.offsetWidth; panel.classList.add("panel-in");
        gsap.fromTo(panel.querySelectorAll("button"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .25, stagger: .018, overwrite: true, clearProps: "opacity,transform" });
      }
    }
  }

  /* ---------- history drawer (mobile/tablet) ---------- */
  function openHistoryDrawer() {
    var panel = document.getElementById("historyPanel");
    panel.classList.add("open");
    if ("inert" in panel) panel.inert = false;
    document.getElementById("backdrop").hidden = false;
    document.getElementById("historyToggle").setAttribute("aria-expanded", "true");
    var closeBtn = document.getElementById("closeHistory");
    if (closeBtn) closeBtn.focus();
  }
  function closeHistoryDrawer() {
    var panel = document.getElementById("historyPanel");
    panel.classList.remove("open");
    if ("inert" in panel) panel.inert = window.matchMedia("(max-width: 1023px)").matches;
    var bd = document.getElementById("backdrop"); if (bd) bd.hidden = true;
    var t = document.getElementById("historyToggle"); if (t) t.setAttribute("aria-expanded", "false");
  }

  /* ---------- keyboard ---------- */
  function onKeydown(ev) {
    var tag = (ev.target && ev.target.tagName) || "";
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return; // never hijack browser/OS shortcuts
    var k = ev.key;
    if (k === "Escape" && document.getElementById("historyPanel").classList.contains("open")) {
      closeHistoryDrawer();
      var ht = document.getElementById("historyToggle"); if (ht) ht.focus();
      return;
    }
    // Let focused buttons handle Enter/Space natively (click) instead of hijacking to equals
    if (tag === "BUTTON" && (k === "Enter" || k === " ")) return;
    if (/^[0-9]$/.test(k)) { insert(k); flashByLabel(k); }
    else if (k === "+") { insert("+"); flashByLabel("+"); }
    else if (k === "-") { insert("-"); flashByLabel("−"); }
    else if (k === "*" || k === "x") { insert("*"); flashByLabel("×"); }
    else if (k === "/") { ev.preventDefault(); insert("/"); flashByLabel("÷"); }
    else if (k === "%") { insert("%"); flashByLabel("%"); }
    else if (k === "^") { insert("^"); }
    else if (k === ".") { insert("."); flashByLabel("."); }
    else if (k === "(") { insert("("); flashByLabel("( )"); }
    else if (k === ")") { insert(")"); flashByLabel("( )"); }
    else if (k === "Enter" || k === "=") { ev.preventDefault(); equals(); flashByLabel("="); }
    else if (k === "Escape") { clearAll(); flashByLabel("AC"); }
    else if (k === "Backspace") { ev.preventDefault(); backspace(); }
    else if (k === ",") { insert(","); flashByLabel(","); }
    else return;
  }

  /* ---------- init ---------- */
  function init() {
    els.expression = document.getElementById("expression");
    els.preview = document.getElementById("preview");
    els.error = document.getElementById("errorMsg");
    els.memBadge = document.getElementById("memBadge");
    els.angleToggle = document.getElementById("angleToggle");
    buildKeypads();

    document.querySelectorAll(".mode-pill button[data-mode]").forEach(function (b) {
      b.addEventListener("click", function () { setMode(b.getAttribute("data-mode")); });
    });
    document.querySelectorAll("[data-mem]").forEach(function (b) {
      b.addEventListener("click", function () { memoryAction(b.getAttribute("data-mem")); });
    });
    document.getElementById("backspaceBtn").addEventListener("click", backspace);
    els.angleToggle.textContent = state.angle;
    els.angleToggle.addEventListener("click", function () {
      state.angle = state.angle === "DEG" ? "RAD" : "DEG";
      els.angleToggle.textContent = state.angle;
      try { localStorage.setItem("calcx-angle", state.angle); } catch (e) {}
      setMode(state.mode); // refreshes foot label + preview
    });
    document.getElementById("copyBtn").addEventListener("click", function () {
      var text = state.justEvaluated && state.lastFormatted ? state.lastFormatted
        : (els.preview.textContent.replace(/^= /, "").replace(/,/g, "") || (state.expr ? pretty(state.expr) : ""));
      var b = document.getElementById("copyBtn");
      var old = b.innerHTML;
      var show = function (msg) {
        b.textContent = msg;
        setTimeout(function () { b.innerHTML = old; if (window.lucide) lucide.createIcons(); }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { show("Copied ✓"); }, function () { show("Copy failed"); });
      } else show("Copy failed");
    });
    document.getElementById("clearHistory").addEventListener("click", function () {
      window.CalcXHistory.clear(); window.CalcXHistory.render(reuseHistory);
    });
    document.getElementById("historyToggle").addEventListener("click", openHistoryDrawer);
    document.getElementById("closeHistory").addEventListener("click", closeHistoryDrawer);
    document.getElementById("backdrop").addEventListener("click", closeHistoryDrawer);
    document.addEventListener("keydown", onKeydown);

    window.CalcXEngineering.init({
      getDisplayValue: getDisplayValue,
      insertComplex: function (re, im) {
        var a = parseFloat(re), b = parseFloat(im);
        if (isNaN(a) || isNaN(b)) return;
        setMode("engineering");
        state.expr = (b >= 0 ? "(" + a + "+" + b + "i)" : "(" + a + "-" + Math.abs(b) + "i)");
        state.justEvaluated = false; render();
      }
    });
    window.CalcXHistory.render(reuseHistory);
    var hp = document.getElementById("historyPanel");
    if (hp && "inert" in hp) hp.inert = window.matchMedia("(max-width: 1023px)").matches;
    var savedMode = lsGet("calcx-mode");
    setMode(["standard", "scientific", "engineering"].indexOf(savedMode) >= 0 ? savedMode : "standard");
    document.querySelectorAll(".mode-pill button[data-mode]").forEach(function (b) {
      b.addEventListener("click", function () { try { localStorage.setItem("calcx-mode", state.mode); } catch (e) {} });
    });
    render();
  }

  window.CalcXUI = { init: init, state: state };
})();
