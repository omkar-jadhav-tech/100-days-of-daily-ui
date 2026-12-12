/* ORBÉ — Day 05 redesign. Vanilla JS: scroll reveals + per-video playback control.
   Progressive enhancement: content is fully visible without JS (see .js gating in CSS). */
(function () {
  "use strict";
  document.documentElement.dataset.jsOk = "1"; /* disarms the inline watchdog in index.html */
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Scroll reveal (skipped entirely for reduced-motion users) */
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

  /* Videos: play only while on screen; an explicit user pause is always respected. */
  function initVideo(video) {
    if (!video) { return; }
    var toggle = document.querySelector('[data-toggle-for="' + video.id + '"]');
    var label = toggle ? toggle.querySelector("[data-toggle-label]") : null;
    var userPaused = false;

    function safePlay() {
      try {
        var p = video.play();
        if (p && typeof p.catch === "function") { p.catch(function () {}); }
      } catch (e) { /* older engines without a promise */ }
    }
    function sync() {
      if (toggle) {
        toggle.setAttribute("data-state", video.paused ? "paused" : "playing");
      }
      if (label) {
        label.textContent = video.paused ? "Play" : "Pause";
      }
    }
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    if (toggle) {
      toggle.addEventListener("click", function () {
        if (video.paused) { userPaused = false; safePlay(); }
        else { userPaused = true; video.pause(); }
      });
    }
    if (prefersReduced) {
      video.pause();
      sync();
      return;
    }
    sync();
    if ("IntersectionObserver" in window) {
      /* Observer first: its initial callback plays only if actually on screen,
         so below-fold videos never start decoding pointlessly. */
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { if (!userPaused) { safePlay(); } }
          else { video.pause(); }
        });
      }, { threshold: 0.2 });
      vio.observe(video);
    } else {
      safePlay();
    }
  }

  document.querySelectorAll("video[data-orb]").forEach(initVideo);
})();
