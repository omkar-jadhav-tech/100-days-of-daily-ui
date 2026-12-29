(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function storageGet(key, fallback) {
    try {
      var value = window.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (err) {
      return fallback;
    }
  }
  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) { /* storage unavailable (e.g. private mode); page still works */ }
  }
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- Reading progress (3px bar at header bottom edge) ---------- */
  var progressBar = document.getElementById("readingProgress");
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressBar.style.width = Math.min(100, Math.max(0, pct)) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  /* ---------- Dynamic read time from prose word count ---------- */
  var prose = document.getElementById("prose");
  var readTimeEl = document.getElementById("readTime");
  if (prose && readTimeEl) {
    var words = prose.textContent.trim().split(/\s+/).filter(Boolean).length;
    var minutes = Math.max(1, Math.round(words / 200));
    readTimeEl.textContent = minutes + " min read";
  }

  /* ---------- Action status announcer ---------- */
  var actionsStatus = document.getElementById("actionsStatus");
  var statusTimer = null;
  function announce(message) {
    if (!actionsStatus) return;
    actionsStatus.textContent = message;
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(function () {
      actionsStatus.textContent = "";
    }, 2600);
  }

  /* ---------- Text size (persisted, 15-20px) ---------- */
  var TEXT_MIN = 15, TEXT_MAX = 20, TEXT_DEFAULT = 17;
  var textSizeReadout = document.getElementById("textSizeReadout");
  var textSize = parseInt(storageGet("day35:textSize", String(TEXT_DEFAULT)), 10);
  if (isNaN(textSize)) textSize = TEXT_DEFAULT;
  textSize = Math.min(TEXT_MAX, Math.max(TEXT_MIN, textSize));

  function applyTextSize(announceChange) {
    document.documentElement.style.setProperty("--article-size", textSize + "px");
    if (textSizeReadout) textSizeReadout.textContent = textSize + "px";
    storageSet("day35:textSize", String(textSize));
    if (announceChange) announce("Text size " + textSize + " pixels.");
  }
  applyTextSize(false);

  /* ---------- Bookmark + Clap (persisted, synced across header/footer) ---------- */
  var bookmarked = storageGet("day35:bookmark", "false") === "true";
  var CLAP_BASE = 128;
  var clap = { liked: false, count: CLAP_BASE };
  try {
    var storedClap = JSON.parse(storageGet("day35:clap", ""));
    if (storedClap && typeof storedClap.count === "number") {
      clap.liked = !!storedClap.liked;
      clap.count = storedClap.count;
    }
  } catch (err) { /* keep defaults */ }
  var clapCountEl = document.getElementById("clapCount");

  function syncToggleButtons(action, pressed) {
    var buttons = document.querySelectorAll('[data-action="' + action + '"]');
    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
    });
  }
  function applyBookmark() {
    syncToggleButtons("bookmark", bookmarked);
  }
  function applyClap() {
    syncToggleButtons("clap", clap.liked);
    if (clapCountEl) clapCountEl.textContent = String(clap.count);
  }
  applyBookmark();
  applyClap();

  /* ---------- Share ---------- */
  function shareArticle() {
    var shareData = {
      title: document.title,
      text: "Designing With Spring Physics: Why Natural Motion Feels Instant",
      url: window.location.href
    };
    if (navigator.share) {
      navigator.share(shareData).catch(function () { /* user dismissed */ });
      return;
    }
    var CHECK_SVG = '<svg class="lucide lucide-inline" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg> ';
    function copied() {
      announce("Link copied to clipboard.");
      document.querySelectorAll("[data-share-label]").forEach(function (label) {
        var original = label.textContent;
        label.innerHTML = CHECK_SVG + "Copied";
        window.setTimeout(function () { label.textContent = original; }, 1800);
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareData.url).then(copied, function () {
        announce("Copy this link: " + shareData.url);
      });
    } else {
      announce("Copy this link: " + shareData.url);
    }
  }

  document.querySelectorAll("[data-action]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var action = btn.getAttribute("data-action");
      if (action === "text-decrease") {
        textSize = Math.max(TEXT_MIN, textSize - 1);
        applyTextSize(true);
      } else if (action === "text-increase") {
        textSize = Math.min(TEXT_MAX, textSize + 1);
        applyTextSize(true);
      } else if (action === "bookmark") {
        bookmarked = !bookmarked;
        storageSet("day35:bookmark", bookmarked ? "true" : "false");
        applyBookmark();
        announce(bookmarked ? "Bookmarked. Find it in your reading list." : "Bookmark removed.");
      } else if (action === "clap") {
        clap.liked = !clap.liked;
        clap.count = Math.max(0, clap.count + (clap.liked ? 1 : -1));
        storageSet("day35:clap", JSON.stringify(clap));
        applyClap();
        announce(clap.liked ? "You liked this article." : "Like removed.");
      } else if (action === "share") {
        shareArticle();
      }
    });
  });

  /* ---------- Mobile TOC disclosure (in-flow, <1024px) ---------- */
  var tocBtn = document.getElementById("tocDisclosureBtn");
  var mobileTocPanel = document.getElementById("mobileTocPanel");
  if (tocBtn && mobileTocPanel) {
    tocBtn.addEventListener("click", function () {
      var isOpen = tocBtn.getAttribute("aria-expanded") === "true";
      tocBtn.setAttribute("aria-expanded", isOpen ? "false" : "true");
      mobileTocPanel.hidden = isOpen;
    });
    mobileTocPanel.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        tocBtn.setAttribute("aria-expanded", "false");
        mobileTocPanel.hidden = true;
      }
    });
  }

  /* ---------- TOC active state via IntersectionObserver ---------- */
  var tocLinks = document.querySelectorAll("[data-toc-link]");
  function setActiveToc(id) {
    tocLinks.forEach(function (link) {
      var active = link.getAttribute("data-toc-link") === id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveToc(entry.target.id);
      });
    }, { rootMargin: "-30% 0px -55% 0px", threshold: 0 });
    document.querySelectorAll(".toc-section").forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------- Spring Curve Demo ---------- */
  var stiffnessRange = document.getElementById("stiffnessRange");
  var dampingRange = document.getElementById("dampingRange");
  var stiffnessValue = document.getElementById("stiffnessValue");
  var dampingValue = document.getElementById("dampingValue");
  var demoCurve = document.getElementById("demoCurve");
  var demoChartDot = document.getElementById("demoChartDot");
  var demoBall = document.getElementById("demoBall");
  var demoTrack = document.querySelector(".demo-track");
  var demoReadout = document.getElementById("demoReadout");
  var demoReplay = document.getElementById("demoReplay");
  var demoRaf = null;

  var CHART_X0 = 36, CHART_X1 = 540, CHART_Y0 = 160, CHART_Y_TARGET = 62, CHART_SECONDS = 2;

  function simulateSpring(k, c, seconds) {
    var mass = 1, dt = 1 / 240, steps = Math.round(seconds / dt);
    var x = 0, v = 0, points = [], maxX = 0, settleAt = seconds;
    for (var i = 0; i <= steps; i++) {
      var t = i * dt;
      points.push({ t: t, x: x });
      if (x > maxX) maxX = x;
      var accel = (-k * (x - 1) - c * v) / mass;
      v += accel * dt;
      x += v * dt;
    }
    for (var j = points.length - 1; j >= 0; j--) {
      if (Math.abs(points[j].x - 1) > 0.02) { settleAt = points[j].t + dt; break; }
      if (j === 0) settleAt = 0;
    }
    return { points: points, overshoot: Math.max(0, (maxX - 1) * 100), settle: settleAt };
  }

  function chartPoint(t, x) {
    var px = CHART_X0 + (t / CHART_SECONDS) * (CHART_X1 - CHART_X0);
    var py = CHART_Y0 - x * (CHART_Y0 - CHART_Y_TARGET);
    return px.toFixed(1) + " " + py.toFixed(1);
  }

  function drawDemoCurve() {
    var k = parseFloat(stiffnessRange.value);
    var c = parseFloat(dampingRange.value);
    stiffnessValue.textContent = String(Math.round(k));
    dampingValue.textContent = (Math.round(c * 10) / 10).toString();
    var sim = simulateSpring(k, c, CHART_SECONDS);
    var d = sim.points.map(function (p) { return chartPoint(p.t, p.x); }).join(" L");
    demoCurve.setAttribute("d", "M" + d);
    demoReadout.textContent =
      "Overshoot " + Math.round(sim.overshoot) + "% · Settles in about " +
      sim.settle.toFixed(1) + "s";
    return sim;
  }

  function stopDemoAnimation() {
    if (demoRaf !== null) { window.cancelAnimationFrame(demoRaf); demoRaf = null; }
  }

  function placeBallAt(xPos, progress) {
    var clamped = Math.min(1.22, Math.max(-0.02, xPos));
    demoBall.style.left = (clamped * 78) + "%";
    var simX = xPos;
    var px = CHART_X0 + progress * (CHART_X1 - CHART_X0);
    var py = CHART_Y0 - simX * (CHART_Y0 - CHART_Y_TARGET);
    demoChartDot.setAttribute("cx", px.toFixed(1));
    demoChartDot.setAttribute("cy", py.toFixed(1));
  }

  function runDemoAnimation() {
    stopDemoAnimation();
    var k = parseFloat(stiffnessRange.value);
    var c = parseFloat(dampingRange.value);
    if (prefersReducedMotion.matches) {
      demoTrack.classList.add("demo-static");
      placeBallAt(1, 1);
      return;
    }
    demoTrack.classList.remove("demo-static");
    var mass = 1, dt = 1 / 240;
    var x = 0, v = 0, elapsed = 0, last = performance.now();
    placeBallAt(0, 0);
    function frame(now) {
      var frameDt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var substeps = Math.max(1, Math.round(frameDt / dt));
      for (var i = 0; i < substeps; i++) {
        var accel = (-k * (x - 1) - c * v) / mass;
        v += accel * dt;
        x += v * dt;
        elapsed += dt;
      }
      placeBallAt(x, Math.min(1, elapsed / CHART_SECONDS));
      var done = elapsed > CHART_SECONDS && Math.abs(x - 1) < 0.003 && Math.abs(v) < 0.02;
      if (done || elapsed > 4) {
        placeBallAt(1, 1);
        demoRaf = null;
        return;
      }
      demoRaf = window.requestAnimationFrame(frame);
    }
    demoRaf = window.requestAnimationFrame(frame);
  }

  function refreshDemo() {
    drawDemoCurve();
    runDemoAnimation();
  }
  if (stiffnessRange && dampingRange && demoCurve) {
    stiffnessRange.addEventListener("input", refreshDemo);
    dampingRange.addEventListener("input", refreshDemo);
    if (demoReplay) demoReplay.addEventListener("click", runDemoAnimation);
    drawDemoCurve();
    /* Auto-play once when the demo scrolls into view (unless reduced motion). */
    if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
      var demoPlayed = false;
      var demoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !demoPlayed) {
            demoPlayed = true;
            runDemoAnimation();
            demoObserver.disconnect();
          }
        });
      }, { threshold: 0.25 });
      var demoCard = document.getElementById("springDemo");
      if (demoCard) demoObserver.observe(demoCard);
    } else {
      placeBallAt(1, 1);
    }
  }

  /* ---------- Comments (persisted) ---------- */
  var COMMENTS_KEY = "day35:comments";
  var commentList = document.getElementById("commentList");
  var commentCountEl = document.getElementById("commentCount");
  var commentForm = document.getElementById("commentForm");
  var nameInput = document.getElementById("commentName");
  var textInput = document.getElementById("commentText");
  var nameError = document.getElementById("commentNameError");
  var textError = document.getElementById("commentTextError");

  var THUMB_SVG = '<svg class="lucide" aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88"/><path d="M7 10v12"/></svg>';

  function seedComments() {
    var now = Date.now(), hour = 3600 * 1000;
    return [
      {
        id: "seed-maya", name: "Maya Chen", tone: 1, ts: now - 2 * hour, likes: 24, liked: false,
        text: "The interruption point is the whole game. We swapped our sheet animation from a timed curve to a gentle spring last quarter and the &ldquo;it feels laggy&rdquo; complaints basically vanished — same phones, same network. Same 300ms, completely different feel."
      },
      {
        id: "seed-jonas", name: "Jonas Weber", tone: 2, ts: now - 5 * hour, likes: 11, liked: false,
        text: "Tokenising stiffness/damping pairs instead of durations ended an argument that had lasted months. Reviewers now argue about one named spring in one place, and every new surface inherits a tested character. Boring in the best possible way."
      },
      {
        id: "seed-priya", name: "Priya Nair", tone: 3, ts: now - 26 * hour, likes: 7, liked: false,
        text: "Curious how you handle the playful preset on large surfaces — does the overshoot ever read as broken on tablets? We cap overshoot at about 4% for anything full-width and keep the bounce for chips and badges only."
      }
    ];
  }

  var comments = null;
  try {
    var storedComments = JSON.parse(storageGet(COMMENTS_KEY, ""));
    if (Array.isArray(storedComments) && storedComments.length) comments = storedComments;
  } catch (err) { /* fall through to seeds */ }
  if (!comments) {
    comments = seedComments();
    storageSet(COMMENTS_KEY, JSON.stringify(comments));
  }

  function saveComments() {
    storageSet(COMMENTS_KEY, JSON.stringify(comments));
  }

  function relativeTime(ts) {
    var diff = Math.max(0, Date.now() - ts);
    var minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return minutes + "m ago";
    var hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + "h ago";
    var days = Math.floor(hours / 24);
    if (days < 7) return days + (days === 1 ? "d ago" : "d ago");
    return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function initialsFor(name) {
    var parts = name.trim().split(/\s+/).filter(Boolean);
    var first = parts[0] ? parts[0].charAt(0) : "";
    var last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
    return (first + last).toUpperCase() || "?";
  }

  function renderComments(newId) {
    commentList.innerHTML = comments.map(function (comment) {
      var tone = comment.tone || 0;
      var pressed = comment.liked ? "true" : "false";
      return (
        '<li class="comment-card' + (comment.id === newId ? " is-new" : "") + '" data-comment-id="' + escapeHtml(comment.id) + '">' +
          '<div class="comment-head">' +
            '<span class="comment-avatar tone-' + tone + '" aria-hidden="true">' + escapeHtml(initialsFor(comment.name)) + "</span>" +
            '<div><p class="comment-name">' + escapeHtml(comment.name) + "</p>" +
            '<p class="comment-time">' + escapeHtml(relativeTime(comment.ts)) + "</p></div>" +
          "</div>" +
          '<p class="comment-body">' + comment.text + "</p>" +
          '<button type="button" class="comment-like-btn" data-like-id="' + escapeHtml(comment.id) + '" aria-pressed="' + pressed + '" aria-label="Like comment by ' + escapeHtml(comment.name) + '">' +
            THUMB_SVG + '<span class="tabular">' + comment.likes + "</span>" +
          "</button>" +
        "</li>"
      );
    }).join("");
    if (commentCountEl) commentCountEl.textContent = String(comments.length);
  }
  renderComments(null);

  commentList.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-like-id]");
    if (!btn) return;
    var id = btn.getAttribute("data-like-id");
    comments = comments.map(function (comment) {
      if (comment.id !== id) return comment;
      var liked = !comment.liked;
      return Object.assign({}, comment, {
        liked: liked,
        likes: Math.max(0, comment.likes + (liked ? 1 : -1))
      });
    });
    saveComments();
    renderComments(null);
  });

  function setError(input, errorEl, message) {
    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute("aria-invalid", "true");
    } else {
      errorEl.textContent = "";
      errorEl.hidden = true;
      input.removeAttribute("aria-invalid");
    }
    return !message;
  }

  if (commentForm) {
    commentForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = nameInput.value.trim();
      var text = textInput.value.trim();
      var nameOk = setError(nameInput, nameError,
        name.length >= 2 ? "" : "Please enter your name (at least 2 characters).");
      var textOk = setError(textInput, textError,
        text.length >= 3 ? "" : "Please write a comment (at least 3 characters).");
      if (!nameOk) { nameInput.focus(); return; }
      if (!textOk) { textInput.focus(); return; }

      var comment = {
        id: "c-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
        name: name,
        tone: comments.length % 4,
        ts: Date.now(),
        likes: 0,
        liked: false,
        text: escapeHtml(text)
      };
      comments.unshift(comment);
      saveComments();
      renderComments(comment.id);

      nameInput.value = "";
      textInput.value = "";
      setError(nameInput, nameError, "");
      setError(textInput, textError, "");
      var card = commentList.querySelector('[data-comment-id="' + comment.id + '"]');
      if (card) card.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth", block: "nearest" });
      announce("Your comment was posted.");
    });
  }

  /* ---------- Back to top (in-flow footer button) ---------- */
  var backToTop = document.getElementById("backToTop");
  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
    });
  }
})();
