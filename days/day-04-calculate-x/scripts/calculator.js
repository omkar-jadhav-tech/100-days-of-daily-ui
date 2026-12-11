/* CALCULATE X — safe mathematical core.
   No eval()/Function(). Tokeniser + shunting-yard RPN evaluator.
   Angle-aware trig, postfix ! and %, powers, constants, functions.
   Complex expressions containing "i" are delegated to Math.js when loaded. */
(function (global) {
  "use strict";

  var FUNCTIONS = {
    sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1,
    sinh: 1, cosh: 1, tanh: 1, log: 1, ln: 1, sqrt: 1, cbrt: 1,
    abs: 1, exp: 1, npr: 2, ncr: 2
  };
  var CONSTANTS = { pi: Math.PI, e: Math.E, phi: (1 + Math.sqrt(5)) / 2, tau: Math.PI * 2 };

  function tokenize(expr) {
    var tokens = [], i = 0, s = String(expr).replace(/\s+/g, "");
    if (!s) throw new Error("Empty expression");
    var prevType = null;
    while (i < s.length) {
      var c = s[i];
      if (/[0-9.]/.test(c)) {
        var num = "";
        while (i < s.length && /[0-9.]/.test(s[i])) { num += s[i]; i++; }
        if ((num.match(/\./g) || []).length > 1) throw new Error("Invalid number \"" + num + "\"");
        // scientific exponent e.g. 2e3 / 1.5e-4 / 2e+3 / 2E3 typed via EE (only when digits follow)
        var expOk = /[eE]/.test(s[i] || "") && (/[0-9]/.test(s[i + 1] || "") ||
          ((s[i + 1] === "-" || s[i + 1] === "+") && /[0-9]/.test(s[i + 2] || "")));
        if (expOk) {
          num += "e"; i++;
          if (s[i] === "-" || s[i] === "+") { num += s[i]; i++; }
          while (i < s.length && /[0-9]/.test(s[i])) { num += s[i]; i++; }
        }
        var v = parseFloat(num);
        if (isNaN(v)) throw new Error("Invalid number \"" + num + "\"");
        // implicit multiplication: 2( -> 2 * (
        if (prevType === "num" || prevType === ")") tokens.push({ t: "op", v: "*" });
        tokens.push({ t: "num", v: v }); prevType = "num"; continue;
      }
      if (/[a-zA-Z]/.test(c)) {
        var word = "";
        while (i < s.length && /[a-zA-Z]/.test(s[i])) { word += s[i]; i++; }
        var low = word.toLowerCase();
        if (low === "mod") { tokens.push({ t: "op", v: "mod" }); prevType = "op"; continue; }
        if (FUNCTIONS[low] !== undefined) {
          if (prevType === "num" || prevType === ")") tokens.push({ t: "op", v: "*" });
          tokens.push({ t: "fn", v: low }); prevType = "fn"; continue;
        }
        if (CONSTANTS[low] !== undefined || low === "i") {
          if (prevType === "num" || prevType === ")") tokens.push({ t: "op", v: "*" });
          tokens.push({ t: "num", v: low === "i" ? NaN : CONSTANTS[low], raw: low });
          prevType = "num"; continue;
        }
        throw new Error("Unknown name \"" + word + "\"");
      }
      if (c === "(") {
        if (prevType === "num" || prevType === ")") tokens.push({ t: "op", v: "*" });
        tokens.push({ t: "(" }); prevType = "("; i++; continue;
      }
      if (c === ")") { tokens.push({ t: ")" }); prevType = ")"; i++; continue; }
      if (c === "!" || c === "%") { tokens.push({ t: "post", v: c }); prevType = "num"; i++; continue; }
      if ("+-*/^".indexOf(c) >= 0) {
        // unary minus handling at evaluation stage via marker
        tokens.push({ t: "op", v: c }); prevType = "op"; i++; continue;
      }
      if (c === ",") { tokens.push({ t: "," }); prevType = "op"; i++; continue; }
      throw new Error("Unexpected character \"" + c + "\"");
    }
    return tokens;
  }

  var PREC = { "+": 1, "-": 1, "*": 2, "/": 2, "mod": 2, "^": 3 };
  var RIGHT = { "^": true };

  function toRPN(tokens) {
    var out = [], ops = [];
    for (var k = 0; k < tokens.length; k++) {
      var tk = tokens[k];
      if (tk.t === "num") { out.push(tk); continue; }
      if (tk.t === "post") { out.push(tk); continue; }
      if (tk.t === "fn") { ops.push(tk); continue; }
      if (tk.t === ",") { while (ops.length && ops[ops.length - 1].t !== "(") out.push(ops.pop()); continue; }
      if (tk.t === "op") {
        // unary: preceding is start, '(' , ',' or another op (except postfix contexts)
        var prev = tokens[k - 1];
        var isUnary = !prev || prev.t === "(" || prev.t === "," || (prev.t === "op");
        if (isUnary && tk.v === "-") { ops.push({ t: "fn", v: "neg" }); continue; }
        if (isUnary && tk.v === "+") { continue; }
        if (isUnary) throw new Error("Missing operand before \"" + tk.v + "\"");
        while (ops.length) {
          var top = ops[ops.length - 1];
          // Unary minus binds looser than ^ (so -2^2 = -(2^2) = -4) but tighter than * / + -
          if (top.t === "fn") { if (top.v === "neg" && PREC[tk.v] >= PREC["^"]) break; out.push(ops.pop()); continue; }
          if (top.t === "op" && (RIGHT[tk.v] ? PREC[top.v] > PREC[tk.v] : PREC[top.v] >= PREC[tk.v])) { out.push(ops.pop()); continue; }
          break;
        }
        ops.push(tk); continue;
      }
      if (tk.t === "(") { ops.push(tk); continue; }
      if (tk.t === ")") {
        while (ops.length && ops[ops.length - 1].t !== "(") out.push(ops.pop());
        if (!ops.length) throw new Error("Mismatched parentheses");
        ops.pop();
        // A neg before "(" stays on the stack so ^ applies to the group first: -(2+3)^2 = -25
        if (ops.length && ops[ops.length - 1].t === "fn" && ops[ops.length - 1].v !== "neg") out.push(ops.pop());
        continue;
      }
    }
    while (ops.length) {
      var t = ops.pop();
      if (t.t === "(") throw new Error("Mismatched parentheses");
      out.push(t);
    }
    return out;
  }

  function factorial(n) {
    if (n < 0 || Math.floor(n) !== n) throw new Error("Factorial needs a non-negative integer");
    if (n > 170) throw new Error("Factorial is too large");
    var r = 1; for (var i = 2; i <= n; i++) r *= i; return r;
  }

  function applyFn(name, x, angleMode) {
    var rad = angleMode === "RAD";
    function toRad(v) { return rad ? v : v * Math.PI / 180; }
    function fromRad(v) { return rad ? v : v * 180 / Math.PI; }
    switch (name) {
      case "neg": return -x;
      case "sin": return Math.sin(toRad(x));
      case "cos": return Math.cos(toRad(x));
      case "tan": { if (Math.abs(Math.cos(toRad(x))) < 1e-12) throw new Error("tan is undefined there"); var t = Math.tan(toRad(x)); if (!isFinite(t)) throw new Error("tan is undefined there"); return t; }
      case "asin": if (x < -1 || x > 1) throw new Error("asin domain is −1 to 1"); return fromRad(Math.asin(x));
      case "acos": if (x < -1 || x > 1) throw new Error("acos domain is −1 to 1"); return fromRad(Math.acos(x));
      case "atan": return fromRad(Math.atan(x));
      case "sinh": return Math.sinh(x); case "cosh": return Math.cosh(x); case "tanh": return Math.tanh(x);
      case "log": if (x <= 0) throw new Error("log needs a positive number"); return Math.log10(x);
      case "ln": if (x <= 0) throw new Error("ln needs a positive number"); return Math.log(x);
      case "sqrt": if (x < 0) throw new Error("Square root of a negative"); return Math.sqrt(x);
      case "cbrt": return Math.cbrt(x);
      case "abs": return Math.abs(x);
      case "exp": return Math.exp(x);
    }
    throw new Error("Unknown function " + name);
  }

  function evalRPN(rpn, angleMode) {
    var stack = [];
    rpn.forEach(function (tk) {
      if (tk.t === "num") { stack.push(tk.v); return; }
      if (tk.t === "post") {
        var a = stack.pop(); if (a === undefined) throw new Error("Missing operand for " + tk.v);
        stack.push(tk.v === "!" ? factorial(a) : a / 100); return;
      }
      if (tk.t === "fn") {
        if (tk.v === "npr" || tk.v === "ncr") {
          var bb = stack.pop(), aa = stack.pop();
          if (aa === undefined || bb === undefined) throw new Error(tk.v + "() needs two numbers");
          stack.push(tk.v === "npr" ? nPr(aa, bb) : nCr(aa, bb)); return;
        }
        var v = stack.pop(); if (v === undefined) throw new Error("Missing operand for " + tk.v + "()");
        stack.push(applyFn(tk.v, v, angleMode)); return;
      }
      if (tk.t === "op") {
        var b = stack.pop(), a2 = stack.pop();
        if (a2 === undefined || b === undefined) throw new Error("Missing operand around \"" + tk.v + "\"");
        if (tk.v === "+") stack.push(a2 + b);
        else if (tk.v === "-") stack.push(a2 - b);
        else if (tk.v === "*") stack.push(a2 * b);
        else if (tk.v === "/") { if (b === 0) throw new Error("Cannot divide by zero"); stack.push(a2 / b); }
        else if (tk.v === "^") {
          if (a2 < 0 && b !== 0) {
            var inv = 1 / b, ri = Math.round(inv);
            if (Math.abs(inv - ri) < 1e-9 && ri % 2 !== 0) { stack.push(-Math.pow(-a2, b)); return; }
          }
          stack.push(Math.pow(a2, b));
        }
        else if (tk.v === "mod") { if (b === 0) throw new Error("Modulo by zero"); stack.push(a2 % b); }
        return;
      }
    });
    if (stack.length !== 1) throw new Error("Invalid expression");
    return stack[0];
  }

  function evaluate(expr, angleMode) {
    angleMode = angleMode || "DEG";
    var s = String(expr).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi").replace(/φ/g, "phi").replace(/√/g, "sqrt");
    // Complex detection: standalone i (3+i, pi*i) OR digit-before-i (4i, 10i, (3+4i))
    if (/(^|[^a-zA-Z])i([^a-zA-Z]|$)|\di/.test(s)) {
      if (!(global.math && global.math.evaluate)) throw new Error("Complex numbers need the Math.js library");
      var math = global.math;
      // Whitelist validation BEFORE delegating: only calculator vocabulary may reach Math.js
      var cleaned = s
        .replace(/(\d+(?:\.\d+)?)i(?![a-zA-Z])/g, "($1*i)")   // 4i / 10i -> (4*i)
        .replace(/\bphi\b/g, "1.618033988749895")
        .replace(/\bmod\b/g, "%")
        .replace(/\bln\(/g, "log(")                            // math.log is natural; ln handled below via scope alias
        .replace(/\bcbrt\(/g, "cbrt(");
      var words = cleaned.match(/[a-zA-Z]+/g) || [];
      var allowed = {};
      "sin cos tan asin acos atan sinh cosh tanh log sqrt cbrt abs exp pi e i mod npr ncr".split(" ").forEach(function (w) { allowed[w] = true; });
      // ln -> use math.log via a scope alias instead of renaming (log() above is base-10 in our calculator)
      cleaned = s.replace(/(\d+(?:\.\d+)?)i(?![a-zA-Z])/g, "($1*i)").replace(/\bphi\b/g, "1.618033988749895").replace(/\bmod\b/g, "%");
      words = cleaned.match(/[a-zA-Z]+/g) || [];
      for (var wi = 0; wi < words.length; wi++) {
        if (!allowed[words[wi]]) throw new Error("Unknown name \"" + words[wi] + "\"");
      }
      if (/[^0-9eE+\-*/^%().,\sa-z]/i.test(cleaned)) throw new Error("Invalid character in expression");
      var scope = { i: math.i, ln: function (x) { return math.log(x); }, log: function (x) { return math.log10(x); } };
      if (angleMode === "DEG") {
        // scope wrappers so DEG trig also works on the complex path
        scope.sindeg = function (x) { return math.sin(math.multiply(x, math.pi / 180)); };
        scope.cosdeg = function (x) { return math.cos(math.multiply(x, math.pi / 180)); };
        scope.tandeg = function (x) { return math.tan(math.multiply(x, math.pi / 180)); };
        scope.asindeg = function (x) { return math.multiply(math.asin(x), 180 / math.pi); };
        scope.acosdeg = function (x) { return math.multiply(math.acos(x), 180 / math.pi); };
        scope.atandeg = function (x) { return math.multiply(math.atan(x), 180 / math.pi); };
        cleaned = cleaned.replace(/\bsin\(/g, "sindeg(").replace(/\bcos\(/g, "cosdeg(").replace(/\btan\(/g, "tandeg(")
          .replace(/\basin\(/g, "asindeg(").replace(/\bacos\(/g, "acosdeg(").replace(/\batan\(/g, "atandeg(");
        ["sinh", "cosh", "tanh"].forEach(function (h) {
          cleaned = cleaned.split(h + "(").join(h + "("); // hyperbolic names unchanged (no clash after word replaces above use \b)
        });
      }
      var r = math.evaluate(cleaned, scope);
      if (typeof r === "object" && r !== null && "re" in r) {
        if (!isFinite(r.re) || !isFinite(r.im)) throw new Error("Result is out of range");
      } else if (typeof r === "number") {
        if (!isFinite(r)) throw new Error("Result is out of range");
      } else {
        throw new Error("Result is not a number");
      }
      return r;
    }
    var val = evalRPN(toRPN(tokenize(s)), angleMode);
    if (typeof val !== "number" || isNaN(val)) throw new Error("Result is not a real number");
    if (!isFinite(val)) throw new Error("Result is out of range");
    return val;
  }

  function formatNumber(v) {
    if (typeof v === "object" && v !== null && "re" in v) { // Math.js Complex
      return formatNumber(v.re) + (v.im >= 0 ? "+" : "") + formatNumber(v.im) + "i";
    }
    if (!isFinite(v)) return "Error";
    // clean floating point noise without overflowing large magnitudes
    var rounded = Number(v.toPrecision(12));
    if (Math.abs(rounded) !== 0 && (Math.abs(rounded) >= 1e12 || Math.abs(rounded) < 1e-9)) {
      return rounded.toExponential(6).replace(/\.?0+e/, "e");
    }
    var s = String(rounded);
    // group integer part
    var parts = s.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
  }

  function engNotation(v) {
    if (v === 0) return "0";
    var exp = Math.floor(Math.log10(Math.abs(v)) / 3) * 3;
    var mant = v / Math.pow(10, exp);
    return parseFloat(mant.toPrecision(6)) + "×10^" + exp;
  }

  function nPr(n, r) { if (r < 0 || r > n) throw new Error("nPr needs 0 ≤ r ≤ n"); return factorial(n) / factorial(n - r); }
  function nCr(n, r) { if (r < 0 || r > n) throw new Error("nCr needs 0 ≤ r ≤ n"); return factorial(n) / (factorial(r) * factorial(n - r)); }

  var api = { evaluate: evaluate, formatNumber: formatNumber, engNotation: engNotation, nPr: nPr, nCr: nCr,
              tokenize: tokenize, _factorial: factorial };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.CalcX = api;
})(typeof window !== "undefined" ? window : globalThis);
