/* Repeatable maths tests for CALCULATE X — run: node tests/calculator.test.js
   Exits non-zero if any case fails. No dependencies. */
"use strict";
const C = require("../scripts/calculator.js");
let passed = 0, failed = 0;
function eq(expr, expected, angle) {
  try {
    const got = C.evaluate(expr, angle || "DEG");
    const ok = Math.abs(got - expected) < 1e-9;
    console.log((ok ? "PASS" : "FAIL") + "  " + expr + (angle ? " [" + angle + "]" : "") + " = " + got + (ok ? "" : " (expected " + expected + ")"));
    ok ? passed++ : failed++;
  } catch (e) { console.log("FAIL  " + expr + " threw: " + e.message); failed++; }
}
function throws(expr, angle) {
  try { const got = C.evaluate(expr, angle || "DEG"); console.log("FAIL  " + expr + " should throw, got " + got); failed++; }
  catch (e) { console.log("PASS  " + expr + " throws: " + e.message); passed++; }
}
// Standard
eq("2+2", 4); eq("10-3", 7); eq("8*8", 64); eq("20/4", 5);
eq("200*10%", 20); eq("(48+12)*3", 180); eq("-5+3", -2); eq("2*-3", -6); eq("0.1+0.2", 0.3);
// Scientific (DEG + RAD)
eq("sin(30)", 0.5); eq("cos(60)", 0.5); eq("tan(45)", 1);
eq("sin(0.5235987755982988)", 0.5, "RAD");
eq("log(100)", 2); eq("ln(e)", 1); eq("sqrt(144)", 12); eq("2^3", 8); eq("5!", 120);
eq("asin(0.5)", 30); eq("cbrt(27)", 3); eq("abs(-7)", 7); eq("10mod3", 1); eq("pi*2", Math.PI * 2);
eq("exp(0)", 1); eq("sinh(0)", 0);
// Engineering helpers
eq("npr(5,2)", 20); eq("ncr(5,2)", 10); eq("2e3", 2000);
if (C.engNotation(12345) !== "12.345×10^3") { console.log("FAIL engNotation"); failed++; } else { console.log("PASS engNotation(12345)"); passed++; }
// Review regressions: unary-minus precedence, exponents, formatting
eq("-2^2", -4); eq("-(2+3)^2", -25); eq("-sin(30)^2", -0.25); eq("2*-3", -6); eq("2^-2", 0.25);
eq("2e+3", 2000); eq("2E3", 2000);
eq("(-8)^(1/3)", -2);
if (C.formatNumber(999999999) !== "999,999,999") { console.log("FAIL formatNumber(999999999) = " + C.formatNumber(999999999)); failed++; } else { console.log("PASS formatNumber(999999999)"); passed++; }
if (C.formatNumber(C._factorial(170)) !== "7.257042e+306" && /Infinity|Error/.test(C.formatNumber(C._factorial(170)))) { console.log("FAIL formatNumber(170!) = " + C.formatNumber(C._factorial(170))); failed++; } else { console.log("PASS formatNumber(170!) = " + C.formatNumber(C._factorial(170))); passed++; }
throws("tan(90)"); throws("1.2.3"); throws("1..2");
// Errors must be handled, never crash
throws("1/0"); throws("sqrt(-1)"); throws("log(0)"); throws("5!+"); throws("(2+3");
console.log("\n" + passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
