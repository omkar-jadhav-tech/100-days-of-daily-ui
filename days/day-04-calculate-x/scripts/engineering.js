/* Engineering tools: base conversion, SI prefixes, unit conversion, complex helper. */
(function () {
  "use strict";

  var UNITS = {
    Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    Mass: { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.028349523125, t: 1000 },
    Time: { s: 1, min: 60, h: 3600, day: 86400 },
    Speed: { "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704, "ft/s": 0.3048 },
    Area: { "m²": 1, "km²": 1e6, "cm²": 0.0001, ha: 10000, acre: 4046.8564224 },
    Volume: { L: 1, mL: 0.001, "m³": 1000, gal: 3.785411784 }
  };

  function fmt(v) {
    if (!isFinite(v)) return "—";
    if (Math.abs(v) >= 1e15 || (v !== 0 && Math.abs(v) < 1e-9)) return v.toExponential(5);
    var r = Number(v.toPrecision(12));
    return String(r).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function convert(value, category, from, to) {
    if (category === "Temperature") {
      var c;
      if (from === "°C") c = value; else if (from === "°F") c = (value - 32) * 5 / 9; else c = value - 273.15;
      if (to === "°C") return c; if (to === "°F") return c * 9 / 5 + 32; return c + 273.15;
    }
    var table = UNITS[category];
    if (!table || !(from in table) || !(to in table)) return NaN;
    return value * table[from] / table[to];
  }

  function unitsFor(category) {
    return category === "Temperature" ? ["°C", "°F", "K"] : Object.keys(UNITS[category] || {});
  }

  var SI = [
    { label: "k", factor: 1e3, name: "kilo" }, { label: "M", factor: 1e6, name: "mega" },
    { label: "G", factor: 1e9, name: "giga" }, { label: "m", factor: 1e-3, name: "milli" },
    { label: "μ", factor: 1e-6, name: "micro" }, { label: "n", factor: 1e-9, name: "nano" }
  ];

  function init(opts) {
    var category = document.getElementById("unitCategory");
    var from = document.getElementById("unitFrom"), to = document.getElementById("unitTo");
    var valueEl = document.getElementById("unitValue"), out = document.getElementById("unitResult");
    if (!category) return;
    var cats = Object.keys(UNITS).concat(["Temperature"]);
    cats.forEach(function (c) { var o = document.createElement("option"); o.value = c; o.textContent = c; category.appendChild(o); });

    function fillUnits() {
      var list = unitsFor(category.value);
      [from, to].forEach(function (sel, idx) {
        sel.innerHTML = "";
        list.forEach(function (u) { var o = document.createElement("option"); o.value = u; o.textContent = u; sel.appendChild(o); });
        sel.selectedIndex = idx === 0 ? 0 : Math.min(1, list.length - 1);
      });
      update();
    }
    function update() {
      var v = parseFloat(String(valueEl.value).replace(/,/g, ""));
      if (isNaN(v)) { out.textContent = "—"; return; }
      var r = convert(v, category.value, from.value, to.value);
      out.textContent = fmt(v) + " " + from.value + " = " + fmt(r) + " " + to.value;
    }
    category.addEventListener("change", fillUnits);
    [from, to].forEach(function (s) { s.addEventListener("change", update); });
    valueEl.addEventListener("input", update);
    document.getElementById("unitSwap").addEventListener("click", function () {
      var t = from.value; from.value = to.value; to.value = t; update();
    });
    document.getElementById("unitUseDisplay").addEventListener("click", function () {
      if (opts.getDisplayValue) { var v = opts.getDisplayValue(); if (v !== null) { valueEl.value = String(v); update(); } }
    });
    fillUnits();

    // Base conversion
    var baseInput = document.getElementById("baseInput");
    function updateBase() {
      var v = parseFloat(String(baseInput.value).replace(/,/g, ""));
      var dec = document.getElementById("outDec"), bin = document.getElementById("outBin"),
          oct = document.getElementById("outOct"), hex = document.getElementById("outHex");
      if (isNaN(v)) { dec.textContent = bin.textContent = oct.textContent = hex.textContent = "—"; return; }
      dec.textContent = fmt(v);
      bin.textContent = Math.trunc(v).toString(2);
      oct.textContent = Math.trunc(v).toString(8);
      hex.textContent = Math.trunc(v).toString(16).toUpperCase();
    }
    baseInput.addEventListener("input", updateBase);
    document.getElementById("baseUseDisplay").addEventListener("click", function () {
      if (opts.getDisplayValue) { var v = opts.getDisplayValue(); if (v !== null) { baseInput.value = String(v); updateBase(); } }
    });
    updateBase();

    // Complex helper
    var re = document.getElementById("cxRe"), im = document.getElementById("cxIm"), cout = document.getElementById("complexOut");
    function fmtCx(a, b) { return fmt(a) + (b >= 0 ? " + " : " − ") + fmt(Math.abs(b)) + "i"; }
    function updateCx() {
      var a = parseFloat(re.value), b = parseFloat(im.value);
      if (isNaN(a) || isNaN(b)) { cout.textContent = "—"; return; }
      var mag = Math.hypot(a, b), ang = Math.atan2(b, a) * 180 / Math.PI;
      cout.textContent = "|" + fmtCx(a, b) + "| = " + fmt(mag) + " · arg = " + fmt(Math.round(ang * 100) / 100) + "° · conjugate " + fmtCx(a, -b);
    }
    re.addEventListener("input", updateCx); im.addEventListener("input", updateCx);
    document.getElementById("complexInsert").addEventListener("click", function () {
      if (opts.insertComplex) opts.insertComplex(re.value, im.value);
    });
    updateCx();
  }

  window.CalcXEngineering = { UNITS: UNITS, SI: SI, convert: convert, unitsFor: unitsFor, init: init, fmt: fmt };
})();
