// NEXORA — Day 03 · 100 Days of Daily UI
// Vanilla JS (ES module). Libraries via CDN: GSAP + ScrollTrigger, Lenis,
//-split handled locally, Lucide icons, Three.js (hero3d.js).
// Everything degrades gracefully: no GSAP/Lenis/WebGL => static, readable page.

import { initHero3D } from "./hero3d.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const hasGsap = typeof window.gsap !== "undefined";
// Reveal hiding (body.anim) is only safe when ScrollTrigger is present too —
// a partial CDN failure must never leave content at opacity: 0.
const animate = hasGsap && typeof window.ScrollTrigger !== "undefined" && !reducedMotion;

if (window.lucide) window.lucide.createIcons();

// Only hide reveal targets when we are actually going to animate them,
// so a failed CDN or disabled JS never leaves the page blank.
if (animate) document.body.classList.add("anim");

/* ---------------- Smooth scroll (Lenis) + GSAP ticker sync ---------------- */
let lenis = null;
const scrollProxy = { v: 0 };

if (animate && typeof window.Lenis !== "undefined") {
  lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
  if (hasGsap && window.ScrollTrigger) {
    lenis.on("scroll", window.ScrollTrigger.update);
    window.gsap.ticker.add((time) => lenis.raf(time * 1000));
    window.gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}

// Anchor navigation through Lenis when available (keeps the 72px nav offset).
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const id = link.getAttribute("href");
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(target, { offset: -72, duration: 1.2 });
    else target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    // Move focus to the target (skip-link correctness) without re-scrolling.
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    history.replaceState(null, "", id);
  });
});

/* ---------------- Nav: scrolled state, mobile menu, active link ---------------- */
const nav = document.getElementById("top-nav");
const onScrollPos = () => nav.classList.toggle("scrolled", window.scrollY > 24);
window.addEventListener("scroll", onScrollPos, { passive: true });
onScrollPos();

const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");
function closeMenu() {
  navLinks.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Open menu");
}
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});

const navMap = {};
document.querySelectorAll("[data-nav]").forEach((a) => { navMap[a.dataset.nav] = a; });
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      Object.values(navMap).forEach((a) => a.classList.remove("active"));
      navMap[entry.target.id]?.classList.add("active");
    });
  },
  { rootMargin: "-38% 0px -52% 0px" },
);
["product", "features", "workflow", "cta"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) sectionObserver.observe(el);
});

/* ---------------- Cursor glow + magnetic buttons (desktop only) ---------------- */
if (finePointer && !reducedMotion) {
  document.body.classList.add("has-cursor-glow");
  let ticking = false;
  window.addEventListener("pointermove", (e) => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      document.body.style.setProperty("--mx", `${e.clientX}px`);
      document.body.style.setProperty("--my", `${e.clientY}px`);
      ticking = false;
    });
  }, { passive: true });

  if (hasGsap) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        window.gsap.to(el, { x: x * 10, y: y * 8, duration: 0.3, ease: "power2.out" });
      });
      el.addEventListener("pointerleave", () => {
        window.gsap.to(el, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1, 0.45)" });
      });
    });
  }
}

/* ---------------- Scroll progress indicator ---------------- */
const progressFill = document.getElementById("scroll-progress-fill");
if (progressFill) {
  let progressTicking = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressFill.style.transform = `scaleX(${p})`;
    progressTicking = false;
  };
  window.addEventListener("scroll", () => {
    if (!progressTicking) {
      progressTicking = true;
      requestAnimationFrame(updateProgress);
    }
  }, { passive: true });
  updateProgress();
}

/* ---------------- Hero: masked word split + entrance ---------------- */
function splitWords(line) {
  const words = line.textContent.trim().split(/\s+/);
  line.textContent = "";
  line.setAttribute("aria-label", words.join(" "));
  words.forEach((word, i) => {
    const mask = document.createElement("span");
    mask.className = "word-mask";
    mask.setAttribute("aria-hidden", "true");
    const span = document.createElement("span");
    span.className = "word";
    span.textContent = word;
    mask.appendChild(span);
    line.appendChild(mask);
    if (i < words.length - 1) line.appendChild(document.createTextNode(" "));
  });
  return line.querySelectorAll(".word");
}

if (animate) {
  const words = [];
  document.querySelectorAll(".split-line").forEach((line) => words.push(...splitWords(line)));
  window.gsap.set(words, { yPercent: 115 });
  window.gsap.set("[data-hero]", { y: 22, opacity: 0 });

  window.gsap.set(".hero-visual", { opacity: 0, scale: 0.94 });
  const intro = window.gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.15 });
  intro
    .to(".hero-visual", { opacity: 1, scale: 1, duration: 1.1, ease: "power2.out" }, 0)
    .to("[data-hero='eyebrow']", { y: 0, opacity: 1, duration: 0.6 }, 0.1)
    .to(words, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: "power4.out" }, "-=0.25")
    .to("[data-hero='sub']", { y: 0, opacity: 1, duration: 0.7 }, "-=0.45")
    .to("[data-hero='ctas']", { y: 0, opacity: 1, duration: 0.7 }, "-=0.4")
    .to("[data-hero='trust']", { y: 0, opacity: 1, duration: 0.6 }, "-=0.45");
}

/* ---------------- Scroll animations ---------------- */
if (animate && window.ScrollTrigger) {
  const gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  // Hero 3D scroll proxy (consumed by hero3d.js render loop).
  gsap.to(scrollProxy, {
    v: 1, ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: 1 },
  });

  // Gentle orb parallax.
  gsap.to(".orb-a", {
    yPercent: 34, ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".orb-b", {
    yPercent: -22, ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
  });

  // Generic reveals (staggered per element as it enters).
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    gsap.fromTo(el, { y: 28, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.85, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 86%", once: true },
    });
  });

  // Feature / step cards: extra stagger within their grids.
  ["feature-grid", "steps"].forEach((cls) => {
    const items = document.querySelectorAll(`.${cls} > *`);
    if (items.length) {
      gsap.fromTo(items, { y: 36, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: "power3.out",
        scrollTrigger: { trigger: `.${cls}`, start: "top 82%", once: true },
      });
    }
  });

  // Steps connector draws in on scroll.
  gsap.fromTo(".steps-line", { scaleX: 0 }, {
    scaleX: 1, ease: "none",
    scrollTrigger: { trigger: ".steps", start: "top 78%", end: "top 38%", scrub: 0.6 },
  });

  // Dashboard bars grow once.
  gsap.fromTo(".bars span", { scaleY: 0 }, {
    scaleY: 1, duration: 0.9, stagger: 0.07, ease: "power3.out",
    scrollTrigger: { trigger: ".db-chart", start: "top 85%", once: true },
  });

  // Pinned showcase on desktop: dashboard tilts flat as you scroll through.
  const mm = gsap.matchMedia();
  mm.add("(min-width: 921px)", () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#product", start: "top top+=72", end: "+=650",
        pin: true, scrub: 0.8, anticipatePin: 1,
      },
    });
    tl.fromTo(".dashboard",
      { rotationX: 14, scale: 0.96, y: 40 },
      { rotationX: 0, scale: 1, y: 0, ease: "none" }, 0)
      .to(".chip-left", { y: -18, ease: "none" }, 0)
      .to(".chip-right", { y: 14, ease: "none" }, 0);
  });
  mm.add("(max-width: 920px)", () => {
    gsap.fromTo(".dashboard", { y: 40, opacity: 0.4 }, {
      y: 0, opacity: 1, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: ".dashboard-wrap", start: "top 82%", once: true },
    });
  });

  // KPI counters.
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count);
    const obj = { val: 0 };
    gsap.to(obj, {
      val: end, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
      onUpdate: () => { el.textContent = Math.round(obj.val).toLocaleString("en-US"); },
    });
  });
} else {
  // No-motion path: counters show their final values immediately.
  document.querySelectorAll("[data-count]").forEach((el) => {
    el.textContent = Number(el.dataset.count).toLocaleString("en-US");
  });
}

/* ---------------- 3D hero (lazy, after first paint) ---------------- */
const start3D = () => initHero3D({ reduced: reducedMotion, scrollProxy });
if ("requestIdleCallback" in window) requestIdleCallback(start3D, { timeout: 1200 });
else window.addEventListener("load", start3D, { once: true });
