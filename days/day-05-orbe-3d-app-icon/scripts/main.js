/* ORBÉ — Day 05 v3. Vanilla JS + GSAP ScrollTrigger (CDN, with native fallback).
   The pinned film is a Blender-rendered frame sequence scrubbed by scroll position:
   hero → exploded view → detail → assembly. No autoplay, fully reversible. */
(function () {
  "use strict";
  document.documentElement.dataset.jsOk = "1"; /* disarms the inline watchdog in index.html */
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- scroll reveals for static sections ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (!prefersReduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- pinned film: frame-sequence scrubbing ---------- */
  var wrap = document.getElementById("film");
  var canvas = document.getElementById("film-canvas");
  if (!wrap || !canvas) { return; }
  var ctx = canvas.getContext("2d");
  var stage = canvas.parentElement;
  var kicker = document.getElementById("phase-kicker");
  var title = document.getElementById("phase-title");
  var bar = document.getElementById("film-progress-bar");
  var hint = document.getElementById("film-hint");
  var partLabels = document.querySelectorAll("[data-part]");

  var FRAME_COUNT = 240;
  var frames = new Array(FRAME_COUNT);
  var framesLoaded = 0;
  var currentProgress = 0;
  var currentPhase = -1;

  var PHASES = [
    { until: 0.27, kicker: "01 — Hero", title: "The complete icon" },
    { until: 0.57, kicker: "02 — Exploded view", title: "Glass · chrome · core · bead" },
    { until: 0.80, kicker: "03 — Detail", title: "Close to the materials" },
    { until: 1.01, kicker: "04 — Assembly", title: "Back together, once more" }
  ];

  function frameSrc(i) {
    var n = String(i + 1);
    while (n.length < 3) { n = "0" + n; }
    return "assets/sequence/frame-" + n + ".webp";
  }

  function fitCanvas() {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = Math.max(320, Math.round(rect.width * dpr));
    size = Math.min(size, 1440);
    if (canvas.width !== size) {
      canvas.width = size;
      canvas.height = size;
    }
  }

  function nearestLoaded(idx) {
    if (frames[idx]) { return idx; }
    var step = 1;
    while (step < FRAME_COUNT) {
      if (frames[idx - step]) { return idx - step; }
      if (frames[idx + step]) { return idx + step; }
      step++;
    }
    return -1;
  }

  function drawAt(progress) {
    var idx = Math.round(progress * (FRAME_COUNT - 1));
    var use = nearestLoaded(idx);
    if (use < 0) { return; }
    ctx.drawImage(frames[use], 0, 0, canvas.width, canvas.height);
    if (framesLoaded > FRAME_COUNT * 0.2) {
      stage.classList.add("ready");
    }
  }

  function applyProgress(p) {
    currentProgress = p;
    drawAt(p);
    if (bar) { bar.style.transform = "scaleX(" + p + ")"; }
    if (hint) { hint.style.opacity = p < 0.03 ? "1" : "0"; }
    var phaseIdx = 0;
    while (phaseIdx < PHASES.length - 1 && p > PHASES[phaseIdx].until) { phaseIdx++; }
    if (phaseIdx !== currentPhase) {
      currentPhase = phaseIdx;
      if (kicker) { kicker.textContent = PHASES[phaseIdx].kicker; }
      if (title) { title.textContent = PHASES[phaseIdx].title; }
    }
    var partsOn = p > 0.40 && p < 0.68;
    partLabels.forEach(function (el) {
      el.classList.toggle("show", partsOn);
    });
  }

  /* Preload with limited concurrency; frame 0 (hero) first so the poster hands over instantly. */
  function loadFrames() {
    var next = 0;
    var active = 0;
    var CONCURRENCY = 6;
    function pump() {
      while (active < CONCURRENCY && next < FRAME_COUNT) {
        (function (i) {
          active++;
          var img = new Image();
          img.onload = function () {
            frames[i] = img;
            framesLoaded++;
            active--;
            if (i === 0 || i === Math.round(currentProgress * (FRAME_COUNT - 1))) {
              drawAt(currentProgress);
            }
            pump();
          };
          img.onerror = function () { active--; pump(); };
          img.src = frameSrc(i);
        })(next);
        next++;
      }
    }
    pump();
  }

  fitCanvas();
  loadFrames();

  if (prefersReduced) {
    /* No pinned scrubbing: show the exploded view as a still, labels always on. */
    wrap.classList.add("no-pin");
    if (kicker) { kicker.textContent = "02 — Exploded view"; }
    if (title) { title.textContent = "Glass · chrome · core · bead"; }
    var poll = setInterval(function () {
      if (frames[59]) {
        clearInterval(poll);
        ctx.drawImage(frames[59], 0, 0, canvas.width, canvas.height);
        stage.classList.add("ready");
      }
    }, 300);
    return;
  }

  var ticking = false;
  function onScrollFallback() {
    if (ticking) { return; }
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var rect = wrap.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      applyProgress(p);
    });
  }

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.create({
      trigger: wrap,
      start: "top top",
      end: "bottom bottom",
      onUpdate: function (self) { applyProgress(self.progress); }
    });
  } else {
    window.addEventListener("scroll", onScrollFallback, { passive: true });
    onScrollFallback();
  }

  window.addEventListener("resize", function () {
    fitCanvas();
    drawAt(currentProgress);
  });
})();
