"use strict";
/* =====================================================================
   Day 18 — Analytics Chart
   Pure vanilla JS. Custom hand-built SVG chart (no chart libraries).

   Datasets: deterministic seeded pseudo-data per metric x timeframe.
   Seed = FNV-1a hash of `${metric}-${tf}` fed into a mulberry32 PRNG,
   so every dataset is identical on every load. Each point is
   { label, value, deltaPct } where deltaPct is vs the previous point.
   Value = base(metric,tf) * (1 + trend*t + seasonal + noise), clamped.
   1D = 12 hourly points, 1W = 7 days, 1M = 30 days, 1Y = 12 months.

   Formatting (consistent everywhere, incl. tooltip / axis variants):
     Revenue    ₹ + en-IN integer grouping      (axis: ₹1.2L / ₹4L / ₹1.3Cr)
     Active     en-IN integer grouping          (axis: 1.2L / 46k style)
     Conversion 1-decimal %                     (axis + full identical)
   Primary figure = period SUM for Revenue / Active Users, MEAN for
   Conversion. KPIs are computed from the active points:
     Peak = max(value), Average = mean(value),
     Growth Rate = (last - first) / first * 100.
   ===================================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";
const W = 800, H = 320;
const PAD_L = 64, PAD_R = 18, PAD_T = 22, PAD_B = 38;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;
const BASE_Y = PAD_T + PLOT_H;
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const METRICS = {
  revenue:    { accent: "#34C759", caption: "Total revenue",             perPoint: { "1D": "per hour", "1W": "per day", "1M": "per day", "1Y": "per month" } },
  users:      { accent: "#0071E3", caption: "Total active users",        perPoint: { "1D": "per hour", "1W": "per day", "1M": "per day", "1Y": "per month" } },
  conversion: { accent: "#BF5AF2", caption: "Average conversion rate",   perPoint: { "1D": "mean rate",  "1W": "mean rate", "1M": "mean rate", "1Y": "mean rate" } }
};

/* Delta pill: "% vs last period" per metric x timeframe. Sign drives
   both the arrow and the green/coral styling — always matched. */
const PERIOD_DELTAS = {
  revenue:    { "1D": 4.2,  "1W": 11.6, "1M": 18.4, "1Y": 34.9 },
  users:      { "1D": 6.1,  "1W": 9.3,  "1M": -3.8, "1Y": 42.5 },
  conversion: { "1D": -1.2, "1W": 5.4,  "1M": 8.9,  "1Y": 15.6 }
};

const TF_BASE = {
  revenue:    { "1D": 46000,  "1W": 312000,  "1M": 298000,  "1Y": 965000 },
  users:      { "1D": 18400,  "1W": 150000,  "1M": 154000,  "1Y": 368000 },
  conversion: { "1D": 4.9,    "1W": 5.1,     "1M": 5.0,    "1Y": 5.4 }
};
const TF_N = { "1D": 12, "1W": 7, "1M": 30, "1Y": 12 };
const VOLATILITY = { revenue: 0.11, users: 0.09, conversion: 0.07 };
const SEASONAL_AMP = { revenue: 0.14, users: 0.12, conversion: 0.10 };

const CHANNELS = {
  revenue:    ["Organic Search", "Browse & Featuring", "Website", "Referrals & Social"],
  users:      ["App Store Search", "Browse & Featuring", "Website", "Social & Referrals"],
  conversion: ["App Store Search", "Browse & Featuring", "Website", "Social & Referrals"]
};

/* ---------------- Seeded RNG (FNV-1a hash + mulberry32) ---------------- */
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- Labels ---------------- */
function labelsFor(tf) {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  if (tf === "1D") {
    return ["12 AM","2 AM","4 AM","6 AM","8 AM","10 AM","12 PM","2 PM","4 PM","6 PM","8 PM","10 PM"];
  }
  if (tf === "1Y") {
    const out = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      out.push(d.toLocaleDateString("en-GB", { month: "short" }));
    }
    return out;
  }
  const n = TF_N[tf];
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    out.push(tf === "1W"
      ? d.toLocaleDateString("en-GB", { weekday: "short" }) + " " + d.getDate()
      : d.getDate() + " " + d.toLocaleDateString("en-GB", { month: "short" }));
  }
  return out;
}

function rangeLabelFor(tf) {
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const fmtDay = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  if (tf === "1D") {
    return "Today · " + today.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  }
  if (tf === "1Y") {
    const start = new Date(today.getFullYear(), today.getMonth() - 11, 1);
    const f = (d) => d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
    return f(start) + " – " + f(today) + " · Last 12 months";
  }
  const n = TF_N[tf];
  const start = new Date(today.getTime() - (n - 1) * 86400000);
  return fmtDay(start) + " – " + fmtDay(today) + (tf === "1W" ? " · Last 7 days" : " · Last 30 days");
}

/* ---------------- Dataset generation ---------------- */
function generateDataset(metric, tf) {
  const n = TF_N[tf];
  const labels = labelsFor(tf);
  const rng = mulberry32(hashSeed(metric + "-" + tf));
  const trend = rng() * 0.46 - 0.06;            /* -6% .. +40% across the period */
  const phase = rng() * Math.PI * 2;
  const periodPts = tf === "1D" ? 12 : tf === "1W" ? 7 : tf === "1M" ? 15 : 12;
  const base = TF_BASE[metric][tf];
  const vol = VOLATILITY[metric];
  const amp = SEASONAL_AMP[metric];
  const points = [];
  let prev = null;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const seasonal = Math.sin(phase + (i / periodPts) * Math.PI * 2) * amp;
    const noise = (rng() - 0.5) * 2 * vol;
    let v = base * (1 + trend * t + seasonal + noise);
    if (metric === "conversion") {
      v = Math.min(9.6, Math.max(2.2, v));
      v = Math.round(v * 100) / 100;
    } else {
      v = Math.max(base * 0.35, v);
      v = Math.round(v);
    }
    const deltaPct = prev === null ? null : Math.round(((v - prev) / prev) * 1000) / 10;
    points.push({ label: labels[i], value: v, deltaPct });
    prev = v;
  }
  return points;
}

function generateBreakdown(metric, tf, primaryTotal, overallAvg) {
  const rng = mulberry32(hashSeed("channels-" + metric + "-" + tf));
  const raw = [0.30 + rng() * 0.12, 0.18 + rng() * 0.12, 0.10 + rng() * 0.10, 0.06 + rng() * 0.08];
  const sum = raw.reduce((a, b) => a + b, 0);
  const shares = raw.map((r) => r / sum);
  const maxShare = Math.max(...shares);
  return CHANNELS[metric].map((name, i) => {
    const share = shares[i];
    let value;
    if (metric === "conversion") {
      value = overallAvg * (0.72 + (share / maxShare) * 0.55);
    } else {
      value = primaryTotal * share;
    }
    return { name, share, barPct: (share / maxShare) * 100, value };
  });
}

/* ---------------- Formatters ---------------- */
function fmtFull(metric, v) {
  if (metric === "revenue") return "₹" + Math.round(v).toLocaleString("en-IN");
  if (metric === "users") return Math.round(v).toLocaleString("en-IN");
  return v.toFixed(1) + "%";
}
function fmtAxis(metric, v) {
  if (metric === "conversion") return v.toFixed(1) + "%";
  const prefix = metric === "revenue" ? "₹" : "";
  const av = Math.abs(v);
  if (av >= 10000000) return prefix + (v / 10000000).toFixed(1).replace(/\.0$/, "") + "Cr";
  if (av >= 100000) return prefix + (v / 100000).toFixed(1).replace(/\.0$/, "") + "L";
  if (av >= 1000) return prefix + (v / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return prefix + Math.round(v).toLocaleString("en-IN");
}
function fmtSignedPct(d) {
  const sign = d > 0 ? "+" : d < 0 ? "−" : "";
  return sign + Math.abs(d).toFixed(1) + "%";
}

/* ---------------- Stats ---------------- */
function computeStats(points) {
  let peak = -Infinity, peakIdx = 0, sum = 0;
  points.forEach((p, i) => {
    sum += p.value;
    if (p.value > peak) { peak = p.value; peakIdx = i; }
  });
  const avg = sum / points.length;
  const first = points[0].value, last = points[points.length - 1].value;
  const growth = first === 0 ? 0 : ((last - first) / first) * 100;
  return { peak, peakIdx, avg, sum, growth, first, last };
}

/* ---------------- Nice axis ticks ---------------- */
function niceTicks(min, max, count) {
  if (min === max) { min -= 1; max += 1; }
  const range = max - min;
  const rawStep = range / count;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  let step;
  if (norm >= 5) step = 10 * mag;
  else if (norm >= 2) step = 5 * mag;
  else if (norm >= 1) step = 2 * mag;
  else step = mag;
  /* keep steps readable for conversion (%) */
  if (step < 0.5 && rawStep >= 0.5) step = 0.5;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step * 0.001; v += step) {
    ticks.push(Math.round(v * 1000) / 1000);
  }
  return { ticks, lo: ticks[0], hi: ticks[ticks.length - 1] };
}

/* ---------------- Smooth path (Catmull-Rom -> cubic Bezier) ---------------- */
function r2(n) { return Math.round(n * 100) / 100; }
function smoothLinePath(pts) {
  if (pts.length === 0) return "";
  let d = "M " + r2(pts[0].x) + " " + r2(pts[0].y);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
    d += " C " + r2(c1x) + " " + r2(c1y) + ", " + r2(c2x) + " " + r2(c2y) + ", " + r2(p2.x) + " " + r2(p2.y);
  }
  return d;
}

/* ---------------- State + DOM refs ---------------- */
const state = {
  metric: "revenue",
  tf: "1M",
  mode: "line",
  points: [],
  xy: [],
  activeIndex: null,
  displayedPrimary: null,
  primaryAnimId: null,
  touchHideTimer: null
};

const card = document.getElementById("card");
const chartSvg = document.getElementById("chartSvg");
const chartWrap = document.getElementById("chartWrap");
const tooltip = document.getElementById("tooltip");
const ttLabel = document.getElementById("ttLabel");
const ttValue = document.getElementById("ttValue");
const ttDelta = document.getElementById("ttDelta");
const activeLive = document.getElementById("activeLive");

let crosshairEl = null, nodeEl = null, pulseEl = null;

function svgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}

/* ---------------- Chart rendering ---------------- */
function renderChart() {
  const metric = state.metric;
  const accent = METRICS[metric].accent;
  const pts = state.points;
  const n = pts.length;

  while (chartSvg.firstChild) chartSvg.removeChild(chartSvg.firstChild);

  const values = pts.map((p) => p.value);
  let dataMin = Math.min(...values), dataMax = Math.max(...values);
  const padRange = (dataMax - dataMin) * 0.14 || Math.abs(dataMax) * 0.1 || 1;
  dataMin = Math.max(0, dataMin - padRange);
  dataMax = dataMax + padRange;
  const { ticks, lo, hi } = niceTicks(dataMin, dataMax, 4);

  const x = (i) => PAD_L + (n === 1 ? PLOT_W / 2 : (i / (n - 1)) * PLOT_W);
  const y = (v) => PAD_T + (1 - (v - lo) / (hi - lo)) * PLOT_H;

  state.xy = pts.map((p, i) => ({ x: x(i), y: y(p.value) }));

  const root = svgEl("g", { "class": "chart-inner" });

  /* Defs: area + bar gradients (per-metric accent) */
  const defs = svgEl("defs", {});
  const gradFill = svgEl("linearGradient", { id: "gradFill", x1: "0", y1: "0", x2: "0", y2: "1" });
  gradFill.appendChild(svgEl("stop", { offset: "0%", "stop-color": accent, "stop-opacity": "0.34" }));
  gradFill.appendChild(svgEl("stop", { offset: "62%", "stop-color": accent, "stop-opacity": "0.10" }));
  gradFill.appendChild(svgEl("stop", { offset: "100%", "stop-color": accent, "stop-opacity": "0.02" }));
  const gradBar = svgEl("linearGradient", { id: "gradBar", x1: "0", y1: "0", x2: "0", y2: "1" });
  gradBar.appendChild(svgEl("stop", { offset: "0%", "stop-color": accent, "stop-opacity": "0.95" }));
  gradBar.appendChild(svgEl("stop", { offset: "100%", "stop-color": accent, "stop-opacity": "0.62" }));
  defs.appendChild(gradFill); defs.appendChild(gradBar);
  root.appendChild(defs);

  /* Gridlines + Y tick labels */
  const grid = svgEl("g", {});
  ticks.forEach((t) => {
    const gy = y(t);
    grid.appendChild(svgEl("line", {
      x1: PAD_L, x2: W - PAD_R, y1: r2(gy), y2: r2(gy),
      stroke: "rgba(29,29,31,0.07)", "stroke-width": "1"
    }));
    const txt = svgEl("text", {
      x: PAD_L - 10, y: r2(gy + 4), "text-anchor": "end",
      "font-size": "11", fill: "#6E6E73"
    });
    txt.style.fontVariantNumeric = "tabular-nums";
    txt.textContent = fmtAxis(metric, t >= 0 ? t : 0);
    grid.appendChild(txt);
  });
  /* Baseline */
  grid.appendChild(svgEl("line", {
    x1: PAD_L, x2: W - PAD_R, y1: BASE_Y, y2: BASE_Y,
    stroke: "rgba(29,29,31,0.16)", "stroke-width": "1"
  }));
  root.appendChild(grid);

  /* X labels (sparse) */
  const step = Math.max(1, Math.ceil(n / 6));
  const xIdx = [];
  for (let i = 0; i < n; i += step) xIdx.push(i);
  if (xIdx[xIdx.length - 1] !== n - 1) xIdx.push(n - 1);
  const xg = svgEl("g", {});
  xIdx.forEach((i) => {
    const anchor = i === 0 ? "start" : i === n - 1 ? "end" : "middle";
    const lx = i === 0 ? PAD_L : i === n - 1 ? W - PAD_R : x(i);
    const txt = svgEl("text", {
      x: r2(lx), y: H - 12, "text-anchor": anchor,
      "font-size": "11", fill: "#6E6E73"
    });
    txt.style.fontVariantNumeric = "tabular-nums";
    txt.textContent = pts[i].label;
    xg.appendChild(txt);
  });
  root.appendChild(xg);

  /* Series */
  if (state.mode === "line") {
    const lineD = smoothLinePath(state.xy);
    const areaD = lineD + " L " + r2(state.xy[n - 1].x) + " " + BASE_Y +
                  " L " + r2(state.xy[0].x) + " " + BASE_Y + " Z";
    root.appendChild(svgEl("path", { d: areaD, fill: "url(#gradFill)", stroke: "none" }));
    root.appendChild(svgEl("path", {
      d: lineD, fill: "none", stroke: accent, "stroke-width": "2.75",
      "stroke-linecap": "round", "stroke-linejoin": "round"
    }));
  } else {
    const slot = PLOT_W / n;
    const bw = Math.max(6, Math.min(44, slot * 0.62));
    const bars = svgEl("g", {});
    state.xy.forEach((pt, i) => {
      const bh = Math.max(2, BASE_Y - pt.y);
      const rect = svgEl("rect", {
        "class": "bar-rect",
        x: r2(pt.x - bw / 2), y: r2(pt.y), width: r2(bw), height: r2(bh),
        rx: r2(Math.min(7, bw / 2)), ry: r2(Math.min(7, bw / 2)),
        fill: "url(#gradBar)"
      });
      rect.style.animationDelay = Math.min(i * 16, 320) + "ms";
      bars.appendChild(rect);
    });
    root.appendChild(bars);
  }

  /* Crosshair + active node (recreated each render, refs kept) */
  crosshairEl = svgEl("line", {
    x1: 0, x2: 0, y1: PAD_T, y2: BASE_Y,
    stroke: accent, "stroke-width": "1.25", "stroke-dasharray": "3 3",
    opacity: "0"
  });
  pulseEl = svgEl("circle", {
    r: "11", fill: "none", stroke: accent, "stroke-width": "1.75",
    opacity: "0", "class": "pulse-ring"
  });
  nodeEl = svgEl("circle", {
    r: "6.5", fill: accent, stroke: "#FFFFFF", "stroke-width": "2.5", opacity: "0"
  });
  root.appendChild(crosshairEl);
  root.appendChild(pulseEl);
  root.appendChild(nodeEl);

  chartSvg.appendChild(root);

  /* Restore active node at (new) active index without forcing tooltip */
  if (state.activeIndex !== null && state.activeIndex < n) {
    drawActive(state.activeIndex);
  }
}

/* ---------------- Active point / tooltip ---------------- */
function drawActive(idx) {
  const pt = state.xy[idx];
  if (!pt || !crosshairEl) return;
  crosshairEl.setAttribute("x1", r2(pt.x));
  crosshairEl.setAttribute("x2", r2(pt.x));
  crosshairEl.setAttribute("opacity", "0.85");
  [pulseEl, nodeEl].forEach((el) => {
    if (!el) return;
    el.setAttribute("cx", r2(pt.x));
    el.setAttribute("cy", r2(pt.y));
    el.setAttribute("opacity", "1");
  });
}

function positionTooltip(idx) {
  const pt = state.xy[idx];
  if (!pt) return;
  const wrapW = chartWrap.clientWidth, wrapH = chartWrap.clientHeight;
  const px = (pt.x / W) * wrapW;
  const py = (pt.y / H) * wrapH;

  tooltip.classList.add("is-visible");
  const tw = tooltip.offsetWidth || 150;
  const th = tooltip.offsetHeight || 76;
  const half = tw / 2;
  let left = px;
  if (wrapW > tw + 12) left = Math.min(Math.max(px, half + 6), wrapW - half - 6);
  else left = wrapW / 2;
  let top = py - th - 14;
  if (top < 6) top = py + 14;
  top = Math.min(Math.max(top, 6), Math.max(6, wrapH - th - 6));
  tooltip.style.left = left + "px";
  tooltip.style.top = top + "px";
}

function setActive(idx, showTooltip) {
  const n = state.points.length;
  if (n === 0) return;
  idx = Math.min(Math.max(idx, 0), n - 1);
  state.activeIndex = idx;
  drawActive(idx);
  const p = state.points[idx];

  let deltaText;
  if (p.deltaPct === null) {
    deltaText = "First point";
    ttDelta.textContent = deltaText;
    ttDelta.className = "tt-delta tabular is-base";
  } else {
    const d = p.deltaPct;
    deltaText = fmtSignedPct(d) + " vs prev point";
    ttDelta.textContent = (d >= 0 ? "↑ " : "↓ ") + deltaText;
    ttDelta.className = "tt-delta tabular " + (d >= 0 ? "is-pos" : "is-neg");
  }
  ttLabel.textContent = p.label;
  ttValue.textContent = fmtFull(state.metric, p.value);

  chartWrap.setAttribute("aria-valuemax", String(n));
  chartWrap.setAttribute("aria-valuenow", String(idx + 1));
  const vt = p.label + ": " + fmtFull(state.metric, p.value) + (p.deltaPct === null ? "" : ", " + fmtSignedPct(p.deltaPct) + " versus previous point");
  chartWrap.setAttribute("aria-valuetext", vt);
  activeLive.textContent = vt;

  if (showTooltip) {
    if (state.touchHideTimer) { clearTimeout(state.touchHideTimer); state.touchHideTimer = null; }
    positionTooltip(idx);
  }
}

function hideTooltip() {
  tooltip.classList.remove("is-visible");
}

/* ---------------- Primary figure count animation ---------------- */
function animatePrimary(to) {
  const el = document.getElementById("primaryValue");
  const from = state.displayedPrimary;
  if (state.primaryAnimId) cancelAnimationFrame(state.primaryAnimId);
  if (REDUCED || from === null || from === undefined || !isFinite(from)) {
    el.textContent = fmtFull(state.metric, to);
    state.displayedPrimary = to;
    return;
  }
  const dur = 650;
  const start = performance.now();
  const metricAtStart = state.metric;
  const stepFn = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const cur = from + (to - from) * eased;
    el.textContent = fmtFull(metricAtStart, cur);
    if (t < 1) {
      state.primaryAnimId = requestAnimationFrame(stepFn);
    } else {
      el.textContent = fmtFull(state.metric, to);
      state.displayedPrimary = to;
      state.primaryAnimId = null;
    }
  };
  state.primaryAnimId = requestAnimationFrame(stepFn);
}

/* ---------------- Breakdown rendering ---------------- */
function renderBreakdown(rows) {
  const list = document.getElementById("channelList");
  list.innerHTML = "";
  const barEls = [];
  rows.forEach((r) => {
    const li = document.createElement("li");
    li.className = "channel-row";

    const name = document.createElement("span");
    name.className = "channel-name";
    name.textContent = r.name;

    const track = document.createElement("span");
    track.className = "channel-bar-track";
    const bar = document.createElement("span");
    bar.className = "channel-bar";
    bar.style.width = "0%";
    track.appendChild(bar);
    barEls.push({ bar, pct: r.barPct });

    const meta = document.createElement("span");
    meta.className = "channel-meta";
    const val = document.createElement("span");
    val.className = "channel-value tabular";
    val.textContent = fmtFull(state.metric, r.value);
    const pct = document.createElement("span");
    pct.className = "channel-pct tabular";
    pct.textContent = (r.share * 100).toFixed(1) + "%";
    meta.appendChild(val); meta.appendChild(pct);

    li.appendChild(name); li.appendChild(track); li.appendChild(meta);
    list.appendChild(li);
  });
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      barEls.forEach(({ bar, pct }) => { bar.style.width = pct.toFixed(1) + "%"; });
    });
  });
}

/* ---------------- Master update ---------------- */
function update() {
  const metric = state.metric, tf = state.tf;
  state.points = generateDataset(metric, tf);

  card.style.setProperty("--accent", METRICS[metric].accent);
  document.getElementById("rangeLabel").textContent = rangeLabelFor(tf);

  const stats = computeStats(state.points);
  const isConv = metric === "conversion";
  const primary = isConv ? stats.avg : stats.sum;

  animatePrimary(primary);
  document.getElementById("primaryCaption").textContent = METRICS[metric].caption;

  const delta = PERIOD_DELTAS[metric][tf];
  const pill = document.getElementById("deltaPill");
  pill.className = "delta-pill tabular " + (delta >= 0 ? "is-pos" : "is-neg");
  document.getElementById("deltaArrow").textContent = delta >= 0 ? "↑" : "↓";
  document.getElementById("deltaText").textContent = Math.abs(delta).toFixed(1) + "%";

  /* KPIs — computed from active dataset */
  document.getElementById("kpiPeak").textContent = fmtFull(metric, stats.peak);
  document.getElementById("kpiPeakSub").textContent = state.points[stats.peakIdx].label;

  document.getElementById("kpiAvg").textContent = fmtFull(metric, stats.avg);
  document.getElementById("kpiAvgSub").textContent = METRICS[metric].perPoint[tf];

  const growthEl = document.getElementById("kpiGrowth");
  growthEl.textContent = fmtSignedPct(stats.growth);
  growthEl.className = "kpi-value tabular " + (stats.growth >= 0 ? "is-pos" : "is-neg");
  document.getElementById("kpiGrowthSub").textContent =
    state.points[0].label + " → " + state.points[state.points.length - 1].label;

  const rows = generateBreakdown(metric, tf, stats.sum, stats.avg);
  renderBreakdown(rows);

  renderChart();

  /* Default active point: last point (node shown, tooltip hidden) */
  const lastIdx = state.points.length - 1;
  setActive(lastIdx, false);
  hideTooltip();
}

/* ---------------- Segmented controls ---------------- */
const segRepositioners = [];
function moveThumb(thumb, btn) {
  if (!btn || !thumb) return;
  thumb.style.left = btn.offsetLeft + "px";
  thumb.style.width = btn.offsetWidth + "px";
}
function initSegmented(containerId, thumbId, attr, onSelect) {
  const container = document.getElementById(containerId);
  const thumb = document.getElementById(thumbId);
  const btns = Array.from(container.querySelectorAll(".seg-btn"));
  const place = () => {
    const active = btns.find((b) => b.classList.contains("is-active")) || btns[0];
    moveThumb(thumb, active);
  };
  segRepositioners.push(place);
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("is-active")) return;
      btns.forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-checked", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-checked", "true");
      moveThumb(thumb, btn);
      onSelect(btn.dataset[attr]);
    });
  });
  requestAnimationFrame(place);
  return place;
}

initSegmented("metricSeg", "metricThumb", "metric", (m) => { state.metric = m; update(); });
initSegmented("timeSeg", "timeThumb", "tf", (t) => { state.tf = t; update(); });

/* ---------------- Line / Bar toggle ---------------- */
const lineBtn = document.getElementById("lineBtn");
const barBtn = document.getElementById("barBtn");
function setMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  const isLine = mode === "line";
  lineBtn.classList.toggle("is-active", isLine);
  barBtn.classList.toggle("is-active", !isLine);
  lineBtn.setAttribute("aria-pressed", String(isLine));
  barBtn.setAttribute("aria-pressed", String(!isLine));
  renderChart();
  if (state.activeIndex !== null) setActive(state.activeIndex, false);
}
lineBtn.addEventListener("click", () => setMode("line"));
barBtn.addEventListener("click", () => setMode("bar"));

/* ---------------- Pointer scrubbing ---------------- */
function indexFromClientX(clientX) {
  const rect = chartSvg.getBoundingClientRect();
  if (!rect.width) return 0;
  const svgX = ((clientX - rect.left) / rect.width) * W;
  const frac = Math.min(1, Math.max(0, (svgX - PAD_L) / PLOT_W));
  return Math.round(frac * (state.points.length - 1));
}

chartWrap.addEventListener("pointermove", (e) => {
  setActive(indexFromClientX(e.clientX), true);
});
chartWrap.addEventListener("pointerdown", (e) => {
  try { chartWrap.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
  setActive(indexFromClientX(e.clientX), true);
});
function onPointerEnd(e) {
  if (e.pointerType !== "mouse") {
    if (state.touchHideTimer) clearTimeout(state.touchHideTimer);
    state.touchHideTimer = setTimeout(hideTooltip, 1800);
  }
}
chartWrap.addEventListener("pointerup", onPointerEnd);
chartWrap.addEventListener("pointercancel", onPointerEnd);
chartWrap.addEventListener("pointerleave", (e) => {
  if (e.pointerType === "mouse") hideTooltip();
});

/* ---------------- Keyboard scrubbing ---------------- */
chartWrap.addEventListener("keydown", (e) => {
  const n = state.points.length;
  if (!n) return;
  let idx = state.activeIndex === null ? n - 1 : state.activeIndex;
  let handled = true;
  if (e.key === "ArrowRight") idx += 1;
  else if (e.key === "ArrowLeft") idx -= 1;
  else if (e.key === "Home") idx = 0;
  else if (e.key === "End") idx = n - 1;
  else handled = false;
  if (handled) {
    e.preventDefault();
    setActive(idx, true);
  }
});
chartWrap.addEventListener("focus", () => {
  if (state.activeIndex !== null) setActive(state.activeIndex, true);
});
chartWrap.addEventListener("blur", hideTooltip);

/* ---------------- Resize ---------------- */
let resizeTimer = null;
window.addEventListener("resize", () => {
  segRepositioners.forEach((fn) => fn());
  if (resizeTimer) clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (state.activeIndex !== null && tooltip.classList.contains("is-visible")) {
      positionTooltip(state.activeIndex);
    }
  }, 60);
});

/* ---------------- Boot ---------------- */
update();
requestAnimationFrame(() => {
  segRepositioners.forEach((fn) => fn());
});
