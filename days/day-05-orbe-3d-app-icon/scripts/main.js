/* ORBÉ — Day 05. Vanilla JS: scroll reveals + video toggle. No dependencies.
   Progressive enhancement: content is fully visible without JS (see .js gating in CSS). */
(function () {
  "use strict";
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
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Animation video: calm behaviour for reduced motion, pause off-screen to save battery.
     An explicit user pause is respected — scrolling away and back never resumes it. */
  var video = document.getElementById("orbe-video");
  var toggle = document.getElementById("video-toggle");
  var toggleLabel = document.getElementById("video-toggle-label");
  if (video && toggle && toggleLabel) {
    var userPaused = false;
    function safePlay() {
      try {
        var p = video.play();
        if (p && typeof p.catch === "function") { p.catch(function () { /* autoplay blocked; poster shows */ }); }
      } catch (e) { /* older engines without a promise */ }
    }
    function syncToggle() {
      var paused = video.paused;
      toggle.setAttribute("data-state", paused ? "paused" : "playing");
      toggleLabel.textContent = paused ? "Play" : "Pause";
    }
    video.addEventListener("play", syncToggle);
    video.addEventListener("pause", syncToggle);
    toggle.addEventListener("click", function () {
      if (video.paused) { userPaused = false; safePlay(); }
      else { userPaused = true; video.pause(); }
    });
    if (prefersReduced) {
      video.pause();
      syncToggle();
    } else {
      safePlay();
      syncToggle();
    }
    if (!prefersReduced && "IntersectionObserver" in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { if (!userPaused) { safePlay(); } }
          else { video.pause(); }
        });
      }, { threshold: 0.25 });
      vio.observe(video);
    }
  }
})();
