/* ==========================================================================
   Day 35 — Designing With Spring Physics
   Pure vanilla JS · Zero CDNs/frameworks
   ========================================================================== */
(function () {
  "use strict";

  // ---------- Persistence keys ----------
  const STORAGE = {
    TEXT_SIZE: "day35:textSize",
    BOOKMARK: "day35:bookmark",
    CLAP_COUNT: "day35:clapCount",
    CLAP_LIKED: "day35:clapLiked",
    COMMENTS: "day35:comments",
  };

  // ---------- Elements ----------
  const progressBar = document.getElementById("progress-bar");
  const progressValue = document.getElementById("progress-value");
  const readingBar = document.getElementById("reading-bar");
  const barTitle = document.getElementById("bar-title");
  const docTitle = document.title;

  const tocList = document.getElementById("toc-list");
  const tocPill = document.getElementById("toc-pill");
  const tocClose = document.getElementById("toc-close");
  const tocWrap = document.querySelector(".toc-wrap");
  const backdrop = document.getElementById("backdrop");
  const tocRail = document.getElementById("toc-rail");

  const btnSizeDown = document.getElementById("btn-size-down");
  const btnSizeUp = document.getElementById("btn-size-up");
  const btnBookmark = document.getElementById("btn-bookmark");
  const btnShare = document.getElementById("btn-share");
  const btnClap = document.getElementById("btn-clap");
  const clapCountEl = document.getElementById("clap-count");
  const toast = document.getElementById("toast");

  const commentForm = document.getElementById("comment-form");
  const commentName = document.getElementById("comment-name");
  const commentText = document.getElementById("comment-text");
  const commentsList = document.getElementById("comments-list");

  // ---------- Spring physics helpers ----------
  function springStep(pos, vel, target, stiffness, damping, mass, dt) {
    const force = -stiffness * (pos - target) - damping * vel;
    const acc = force / mass;
    vel += acc * dt;
    pos += vel * dt;
    return { pos: pos, vel: vel };
  }

  // ---------- Scroll progress ----------
  function updateProgress() {
    const doc = document.documentElement;
    const body = document.body;
    const scrollTop = doc.scrollTop || body.scrollTop;
    const scrollHeight = doc.scrollHeight || body.scrollHeight;
    const clientHeight = doc.clientHeight || body.clientHeight;
    const maxScroll = scrollHeight - clientHeight;
    const pct = maxScroll <= 0 ? 0 : Math.round((scrollTop / maxScroll) * 100);
    if (progressBar) progressBar.value = pct;
    if (progressValue) progressValue.textContent = pct;
    const label = progressBar ? progressBar.previousElementSibling : null;
    if (label) label.textContent = pct + "%";
  }

  // Throttled scroll handler
  let ticking = false;
  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateProgress();
        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("load", updateProgress);

  // Shrink title on reading bar once scrolled past hero
  function syncBarTitle() {
    const hero = document.getElementById("hero-svg-wrap");
    if (!hero || !barTitle) return;
    const heroBottom = hero.getBoundingClientRect().bottom;
    if (heroBottom <= 0) {
      barTitle.classList.add("scrolled");
    } else {
      barTitle.classList.remove("scrolled");
    }
  }
  window.addEventListener("scroll", syncBarTitle, { passive: true });
  window.addEventListener("load", syncBarTitle);

  // ---------- Table of contents ----------
  function buildTOC() {
    const headings = document.querySelectorAll(".prose h2[id], .comments h2[id]");
    if (!tocList || headings.length === 0) return;
    const fragment = document.createDocumentFragment();
    headings.forEach((h) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      a.id = "toc-link-" + h.id;
      li.appendChild(a);
      fragment.appendChild(li);
    });
    tocList.appendChild(fragment);
  }

  function highlightTOC() {
    const links = tocList.querySelectorAll("a");
    if (!links.length) return;
    let active = null;
    links.forEach((link) => {
      link.classList.remove("is-active");
    });
    const sections = Array.from(links).map((link) => {
      const el = document.getElementById(link.getAttribute("href").slice(1));
      return { link, el, top: el ? el.getBoundingClientRect().top + window.pageYOffset : 0 };
    });
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const headerOffset = 120;
    sections.forEach((s) => {
      if (s.top <= scrollY + headerOffset) active = s.link;
    });
    if (active) {
      active.classList.add("is-active");
      // Keep active link visible inside the TOC rail only; scrollIntoView would also scroll the window and trap page scroll.
      if (tocRail && tocRail.scrollHeight > tocRail.clientHeight) {
        const linkRect = active.getBoundingClientRect();
        const railRect = tocRail.getBoundingClientRect();
        tocRail.scrollTop += linkRect.top - railRect.top - railRect.height / 2 + linkRect.height / 2;
      }
    }
  }

  window.addEventListener("scroll", highlightTOC, { passive: true });
  window.addEventListener("load", () => { buildTOC(); highlightTOC(); });

  tocList.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;
    e.preventDefault();
    const target = document.getElementById(link.getAttribute("href").slice(1));
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.pushState(null, "", link.getAttribute("href"));
    }
    closeMobileTOC();
  });

  // ---------- Mobile TOC drawer ----------
  function openMobileTOC() {
    if (!tocWrap || !backdrop || !tocPill) return;
    tocWrap.classList.add("open");
    backdrop.classList.add("open");
    tocPill.setAttribute("aria-expanded", "true");
  }
  function closeMobileTOC() {
    if (!tocWrap || !backdrop || !tocPill) return;
    tocWrap.classList.remove("open");
    backdrop.classList.remove("open");
    tocPill.setAttribute("aria-expanded", "false");
  }
  if (tocPill) tocPill.addEventListener("click", () => {
    if (tocWrap.classList.contains("open")) closeMobileTOC(); else openMobileTOC();
  });
  if (tocClose) tocClose.addEventListener("click", closeMobileTOC);
  if (backdrop) backdrop.addEventListener("click", closeMobileTOC);

  // ---------- Reader comfort: text size ----------
  const SIZE_STEPS = [0.9, 1.0, 1.1, 1.25, 1.4];
  let sizeIndex = 1;
  const root = document.documentElement;

  function loadTextSize() {
    try {
      const saved = localStorage.getItem(STORAGE.TEXT_SIZE);
      if (saved !== null) {
        const idx = SIZE_STEPS.indexOf(parseFloat(saved));
        if (idx !== -1) sizeIndex = idx;
      }
    } catch (e) { /* ignore */ }
    applyTextSize();
  }
  function applyTextSize() {
    root.style.setProperty("--text-scale", SIZE_STEPS[sizeIndex]);
    try { localStorage.setItem(STORAGE.TEXT_SIZE, String(SIZE_STEPS[sizeIndex])); } catch (e) { /* ignore */ }
  }
  function adjustTextSize(delta) {
    sizeIndex = Math.min(Math.max(sizeIndex + delta, 0), SIZE_STEPS.length - 1);
    applyTextSize();
  }
  if (btnSizeDown) btnSizeDown.addEventListener("click", () => adjustTextSize(-1));
  if (btnSizeUp) btnSizeUp.addEventListener("click", () => adjustTextSize(1));

  // Add --text-scale to prose for scaling (fallback inline since CSS var is read by JS)
  const style = document.createElement("style");
  style.textContent = ".prose { font-size: calc(1.05rem * var(--text-scale, 1)); }";
  document.head.appendChild(style);
  loadTextSize();

  // ---------- Bookmark ----------
  function loadBookmark() {
    try {
      const saved = localStorage.getItem(STORAGE.BOOKMARK) === "true";
      btnBookmark.setAttribute("aria-pressed", String(saved));
      if (saved) btnBookmark.classList.add("pressed");
    } catch (e) { /* ignore */ }
  }
  loadBookmark();
  function toggleBookmark() {
    const pressed = btnBookmark.getAttribute("aria-pressed") === "true";
    const next = !pressed;
    btnBookmark.setAttribute("aria-pressed", String(next));
    btnBookmark.classList.toggle("pressed", next);
    try { localStorage.setItem(STORAGE.BOOKMARK, String(next)); } catch (e) { /* ignore */ }
  }
  if (btnBookmark) btnBookmark.addEventListener("click", toggleBookmark);

  // ---------- Share ----------
  if (btnShare) {
    btnShare.addEventListener("click", async () => {
      const url = window.location.href;
      try {
        if (navigator.share) {
          await navigator.share({ title: docTitle, text: docTitle, url });
        } else {
          await navigator.clipboard.writeText(url);
          showToast("Link copied");
        }
      } catch (e) {
        try {
          await navigator.clipboard.writeText(url);
          showToast("Link copied");
        } catch (err) {
          showToast("Copy failed");
        }
      }
    });
  }

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove("hidden");
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("show");
      toast.classList.add("hidden");
    }, 2200);
  }

  // ---------- Clap / Like ----------
  let clapCount = 0;
  let clapLiked = false;
  let rafId = null;

  function loadClap() {
    try {
      clapCount = parseInt(localStorage.getItem(STORAGE.CLAP_COUNT), 10) || 0;
      clapCountEl.textContent = clapCount.toLocaleString(undefined, { useGrouping: false });
      clapLiked = localStorage.getItem(STORAGE.CLAP_LIKED) === "true";
      btnClap.setAttribute("aria-pressed", String(clapLiked));
      btnClap.classList.toggle("liked", clapLiked);
    } catch (e) { /* ignore */ }
  }
  function saveClap() {
    try {
      localStorage.setItem(STORAGE.CLAP_COUNT, String(clapCount));
      localStorage.setItem(STORAGE.CLAP_LIKED, String(clapLiked));
    } catch (e) { /* ignore */ }
  }
  function renderClap() {
    clapCountEl.textContent = clapCount.toLocaleString(undefined, { useGrouping: false });
  }
  function spawnParticle() {
    const rect = btnClap.getBoundingClientRect();
    const p = document.createElement("span");
    p.className = "pulse-particle";
    p.textContent = "+1";
    p.style.left = (rect.left + rect.width / 2) + "px";
    p.style.top = (rect.top + rect.height / 2) + "px";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 750);
  }
  function springScaleBtn() {
    // brief spring-ish scale via classes (reduced-motion safe in CSS)
    btnClap.classList.add("clap-anim");
    rafId = requestAnimationFrame(() => {
      btnClap.classList.remove("clap-anim");
    });
  }
  if (btnClap) {
    btnClap.addEventListener("click", () => {
      if (clapLiked) return;
      clapLiked = true;
      clapCount += 1;
      btnClap.setAttribute("aria-pressed", "true");
      btnClap.classList.add("liked");
      springScaleBtn();
      spawnParticle();
      renderClap();
      saveClap();
    });
  }
  loadClap();

  // clap-anim style (kept in JS to guarantee presence)
  const animStyle = document.createElement("style");
  animStyle.textContent = `
    .clap.clap-anim { animation: clapSpring 0.55s cubic-bezier(0.34, 1.56, 0.64, 1); }
    @keyframes clapSpring { 0% { transform: scale(1); } 40% { transform: scale(1.35); } 100% { transform: scale(1); } }
    .btn-like.clicked { transform: scale(0.94); }
  `;
  document.head.appendChild(animStyle);

  // ---------- Comments ----------
  const SEEDED = [
    {
      name: "Mira Chen",
      text: "The spring stiffness knob makes total sense. I’ve been over-easing everything for years.",
      avatar: "MC",
      color: "#0071E3",
    },
    {
      name: "Diego Ruiz",
      text: "Love that this is token-driven, not magic numbers. Our motion guidelines need this.",
      avatar: "DR",
      color: "#34C759",
    },
    {
      name: "Suki Park",
      text: "Natural motion feels instant because it’s believable — great line.",
      avatar: "SP",
      color: "#6E6E73",
    },
  ];

  function loadComments() {
    try {
      const raw = localStorage.getItem(STORAGE.COMMENTS);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return SEEDED.map((c) => ({ ...c, likes: 0, liked: false, id: Date.now() + Math.random() }));
  }
  let comments = loadComments();

  function renderComments() {
    if (!commentsList) return;
    commentsList.innerHTML = "";
    comments.forEach((c) => {
      const el = document.createElement("article");
      el.className = "comment";
      el.style.animation = "commentFade 0.45s ease both";
      el.innerHTML = `
        <div class="comment-avatar" style="background:${c.color}">${c.avatar}</div>
        <div class="comment-body">
          <div class="comment-header">
            <span class="comment-name">${escapeHtml(c.name)}</span>
            <span class="comment-meta" style="font-variant-numeric: tabular-nums;">${c.likes}</span>
          </div>
          <div class="comment-text">${escapeHtml(c.text)}</div>
          <div class="comment-actions">
            <button class="btn-like ${c.liked ? "liked" : ""}" data-id="${c.id}" aria-pressed="${c.liked}" aria-label="Like comment by ${escapeHtml(c.name)}">
              ❤ <span class="count">${c.likes}</span>
            </button>
          </div>
        </div>`;
      commentsList.appendChild(el);
    });
    attachCommentListeners();
  }

  function attachCommentListeners() {
    commentsList.querySelectorAll(".btn-like").forEach((btn) => {
      const id = parseFloat(btn.getAttribute("data-id"));
      const idx = comments.findIndex((c) => c.id === id);
      if (idx === -1) return;
      const c = comments[idx];
      const countEl = btn.querySelector(".count");
      btn.addEventListener("click", () => {
        c.liked = !c.liked;
        c.likes += c.liked ? 1 : -1;
        btn.setAttribute("aria-pressed", String(c.liked));
        btn.classList.toggle("liked", c.liked);
        btn.classList.add("clicked");
        countEl.textContent = c.likes.toLocaleString(undefined, { useGrouping: false });
        spawnCommentParticle(btn);
        setTimeout(() => btn.classList.remove("clicked"), 150);
        try { localStorage.setItem(STORAGE.COMMENTS, JSON.stringify(comments)); } catch (e) { /* ignore */ }
      });
    });
  }

  function spawnCommentParticle(btn) {
    const rect = btn.getBoundingClientRect();
    const p = document.createElement("span");
    p.className = "pulse-particle";
    p.textContent = "+1";
    p.style.left = (rect.left + rect.width / 2) + "px";
    p.style.top = (rect.top - 10) + "px";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 750);
  }

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }

  function addComment(name, text) {
    const c = {
      name,
      text,
      avatar: (name.match(/\b\w/g) || []).join("").slice(0, 2).toUpperCase() || "??",
      color: "#0071E3",
      likes: 0,
      liked: false,
      id: Date.now() + Math.random(),
    };
    comments.unshift(c);
    renderComments();
    try { localStorage.setItem(STORAGE.COMMENTS, JSON.stringify(comments)); } catch (e) { /* ignore */ }
  }

  if (commentForm) {
    commentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameErr = document.getElementById("name-error");
      const commentErr = document.getElementById("comment-error");
      let valid = true;
      nameErr.textContent = "";
      commentErr.textContent = "";

      const name = commentName.value.trim();
      const text = commentText.value.trim();

      if (!name) { nameErr.textContent = "Please enter your name."; valid = false; }
      if (!text) { commentErr.textContent = "Please write a comment."; valid = false; }
      if (!valid) return;

      addComment(name, text);
      commentForm.reset();
      commentName.focus();
    });
  }
  renderComments();

  // ---------- Spring Curve Demo (SVG) ----------
  const demoSvg = document.querySelector(".demo-svg");
  const demoSpring = document.getElementById("demo-spring");
  const demoHandle = document.getElementById("demo-handle");
  const demoPos = document.getElementById("demo-pos");
  const demoVel = document.getElementById("demo-vel");
  const inpStiff = document.getElementById("inp-stiff");
  const inpDamp = document.getElementById("inp-damp");
  const inpMass = document.getElementById("inp-mass");
  const valStiff = document.getElementById("val-stiff");
  const valDamp = document.getElementById("val-damp");
  const valMass = document.getElementById("val-mass");
  const btnReset = document.getElementById("btn-reset");

  const SVG_LEFT = 60;   // spring anchor x
  const SVG_BASE_Y = 160; // baseline y
  const SVG_MIN_X = 60;
  const SVG_MAX_X = 300;

  let sim = { pos: 180, vel: 0, target: 180, running: false };
  let simRaf = null;

  function readDemoParams() {
    return {
      stiffness: parseFloat(inpStiff.value) || 170,
      damping: parseFloat(inpDamp.value) || 14,
      mass: parseFloat(inpMass.value) || 1,
    };
  }
  function updateDemoLabels(p) {
    valStiff.textContent = p.stiffness;
    valDamp.textContent = p.damping;
    valMass.textContent = p.mass;
  }
  function drawDemo(pos) {
    const clamped = Math.min(Math.max(pos, SVG_MIN_X), SVG_MAX_X);
    demoHandle.setAttribute("cx", clamped);
    demoSpring.setAttribute("x2", clamped);
    const y = SVG_BASE_Y - (clamped - SVG_LEFT) * 0.3;
    demoHandle.setAttribute("cy", y > SVG_BASE_Y - 70 ? y : SVG_BASE_Y - 70);
    demoSpring.setAttribute("y2", demoHandle.getAttribute("cy"));
    if (demoPos) demoPos.textContent = Math.round(clamped).toLocaleString(undefined, { useGrouping: false });
    if (demoVel) demoVel.textContent = Math.round(Math.abs(sim.vel)).toLocaleString(undefined, { useGrouping: false });
  }
  function demoStep() {
    const p = readDemoParams();
    const s = springStep(sim.pos, sim.vel, sim.target, p.stiffness, p.damping, p.mass, 1 / 60);
    sim.pos = s.pos;
    sim.vel = s.vel;
    drawDemo(sim.pos);
    if (Math.abs(sim.vel) > 0.05 || Math.abs(sim.pos - sim.target) > 0.1) {
      simRaf = requestAnimationFrame(demoStep);
    } else {
      sim.running = false;
    }
  }
  function startDemo() {
    if (!sim.running) {
      sim.running = true;
      simRaf = requestAnimationFrame(demoStep);
    }
  }
  function setDemoTarget(x) {
    sim.target = Math.min(Math.max(x, SVG_MIN_X), SVG_MAX_X);
    startDemo();
  }

  if (demoHandle) {
    let dragging = false;
    demoHandle.addEventListener("mousedown", (e) => { dragging = true; demoHandle.style.cursor = "grabbing"; });
    window.addEventListener("mousemove", (e) => {
      if (!dragging || !demoSvg) return;
      const pt = demoSvg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const svgP = pt.matrixTransform(demoSvg.getScreenCTM().inverse());
      setDemoTarget(svgP.x);
    });
    window.addEventListener("mouseup", () => { dragging = false; demoHandle.style.cursor = "grab"; });
    demoHandle.addEventListener("touchstart", (e) => { dragging = true; }, { passive: false });
    window.addEventListener("touchmove", (e) => {
      if (!dragging) return;
      const touch = e.touches[0];
      const pt = demoSvg.createSVGPoint();
      pt.x = touch.clientX; pt.y = touch.clientY;
      const svgP = pt.matrixTransform(demoSvg.getScreenCTM().inverse());
      setDemoTarget(svgP.x);
      e.preventDefault();
    }, { passive: false });
    window.addEventListener("touchend", () => { dragging = false; });
  }

  if (inpStiff) inpStiff.addEventListener("input", () => { updateDemoLabels(readDemoParams()); });
  if (inpDamp) inpDamp.addEventListener("input", () => { updateDemoLabels(readDemoParams()); });
  if (inpMass) inpMass.addEventListener("input", () => { updateDemoLabels(readDemoParams()); });
  if (btnReset) btnReset.addEventListener("click", () => {
    sim.pos = 180; sim.vel = 0; sim.target = 180;
    drawDemo(180);
    cancelAnimationFrame(simRaf);
    sim.running = false;
  });
  updateDemoLabels(readDemoParams());
  drawDemo(180);
  startDemo();

})();
