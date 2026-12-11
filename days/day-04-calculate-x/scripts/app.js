/* CALCULATE X — bootstrap: theme, icons, entrance motion, subtle 3D tilt. */
(function () {
  "use strict";
  function reducedMotion() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function initTilt() {
    if (reducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    var shell = document.getElementById("calculator");
    var wrap = shell.parentElement;
    wrap.addEventListener("pointermove", function (ev) {
      var r = shell.getBoundingClientRect();
      var px = (ev.clientX - r.left) / r.width - 0.5;
      var py = (ev.clientY - r.top) / r.height - 0.5;
      shell.style.transform = "rotateY(" + (px * 4).toFixed(2) + "deg) rotateX(" + (-py * 4).toFixed(2) + "deg)";
    });
    wrap.addEventListener("pointerleave", function () { shell.style.transform = ""; });
  }

  function initMotion() {
    if (!window.gsap || reducedMotion()) return;
    gsap.from(".calculator", { opacity: 0, y: 26, rotateX: 4, duration: .7, ease: "power3.out", clearProps: "opacity,transform" });
    gsap.from(".key, .sci-key", { opacity: 0, y: 10, duration: .35, stagger: .014, delay: .15, ease: "power2.out", clearProps: "opacity,transform" });
    gsap.from(".intro > *", { opacity: 0, y: 16, duration: .55, stagger: .08, ease: "power2.out", clearProps: "opacity,transform" });
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.CalcXTheme.init();
    window.CalcXUI.init();
    if (window.lucide) lucide.createIcons();
    initMotion();
    initTilt();
  });
})();
