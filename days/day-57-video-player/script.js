/* CINEA — Video Player (ultra-clean TV+ overlay) */
(function () {
  "use strict";

  var STORE_KEY = "cinea_day57_v2";

  var CLIPS = [
    { id: "feature", title: "Feature Presentation", eyebrow: "Feature Presentation", src: "media/feature.mp4", poster: "images/poster.jpg", thumb: "images/poster.jpg", desc: "The main feature film — tap the screen for controls, jump between chapters, or switch to an Up Next clip below." },
    { id: "clip2", title: "Clip Two — Studio Session", eyebrow: "Up Next · Clip Two", src: "media/clip-2.mp4", poster: "images/upnext-1.jpg", thumb: "images/upnext-1.jpg", desc: "A short studio session clip included with the feature — same player, same chapter system." },
    { id: "clip3", title: "Clip Three — Field Study", eyebrow: "Up Next · Clip Three", src: "media/clip-3.mp4", poster: "images/upnext-3.jpg", thumb: "images/upnext-3.jpg", desc: "A longer field study clip — scrub, skip, and change speed with the full CINEA control set." }
  ];

  /* Immediate fallback durations (seconds) so Chapters render instantly,
     then refine from real metadata on loadedmetadata. */
  var FALLBACK_DURATIONS = { feature: 267.67, clip2: 29.85, clip3: 165.09 };

  var CHAPTER_DEFS = [
    { pct: 0, name: "Intro" },
    { pct: 0.25, name: "Craft & Light" },
    { pct: 0.55, name: "Motion Study" },
    { pct: 0.8, name: "Closing Sequence" }
  ];

  var CAPTION_CUES = [
    { from: 0, to: 0.25, text: "A study of light, craft, and motion." },
    { from: 0.25, to: 0.55, text: "Every frame is graded by hand in the studio." },
    { from: 0.55, to: 0.8, text: "Motion reveals what stills cannot." },
    { from: 0.8, to: 1.01, text: "Fin. Crafted in natural light." }
  ];

  var SPEEDS = [0.75, 1, 1.25, 1.5, 2];
  var HIDE_MS = 2500;

  var ICONS = {
    play: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>',
    volume: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    mute: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>'
  };

  var video = document.getElementById("video");
  var sourceEl = document.getElementById("videoSource");
  var stage = document.getElementById("stage");
  var playBtn = document.getElementById("playBtn");
  var centerToggle = document.getElementById("centerToggle");
  var centerIcon = document.getElementById("centerIcon");
  var scrub = document.getElementById("scrub");
  var scrubFill = document.getElementById("scrubFill");
  var scrubTip = document.getElementById("scrubTip");
  var markersEl = document.getElementById("markers");
  var timeLabel = document.getElementById("timeLabel");
  var muteBtn = document.getElementById("muteBtn");
  var volumeEl = document.getElementById("volume");
  var settingsBtn = document.getElementById("settingsBtn");
  var settingsPop = document.getElementById("settingsPop");
  var speedPills = document.getElementById("speedPills");
  var ccToggleBtn = document.getElementById("ccToggleBtn");
  var ccState = document.getElementById("ccState");
  var fsBtn = document.getElementById("fsBtn");
  var chaptersEl = document.getElementById("chapters");
  var upnextGrid = document.getElementById("upnextGrid");
  var nowTitle = document.getElementById("nowTitle");
  var nowEyebrow = document.getElementById("nowEyebrow");
  var nowDesc = document.getElementById("nowDesc");
  var captionLine = document.getElementById("captionLine");

  var currentId = "feature";
  var chapters = [];
  var ccOn = false;
  var speedIdx = 1;
  var scrubbing = false;
  var hideTimer = null;
  var flashTimer = null;
  var settingsOpen = false;

  function clipById(id) {
    var found = CLIPS[0];
    CLIPS.forEach(function (c) { if (c.id === id) found = c; });
    return found;
  }
  function knownDuration(id) {
    var d = video.duration;
    if (clipById(id).id === currentId && isFinite(d) && d > 0) return d;
    return FALLBACK_DURATIONS[id] || 0;
  }

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var p = JSON.parse(raw);
      if (typeof p.volume === "number") { video.volume = Math.min(1, Math.max(0, p.volume)); volumeEl.value = String(Math.round(video.volume * 100)); }
      if (p.muted) video.muted = true;
      if (typeof p.speedIdx === "number" && SPEEDS[p.speedIdx] != null) speedIdx = p.speedIdx;
      if (typeof p.cc === "boolean") ccOn = p.cc;
      if (p.clipId && CLIPS.some(function (c) { return c.id === p.clipId; })) currentId = p.clipId;
    } catch (e) { /* ignore */ }
  }
  function savePrefs() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        volume: video.muted ? 0 : video.volume,
        muted: video.muted,
        speedIdx: speedIdx,
        cc: ccOn,
        clipId: currentId
      }));
    } catch (e) { /* ignore */ }
  }

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var s = Math.floor(t);
    var m = Math.floor(s / 60);
    var sec = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec;
  }

  function chapterAt(time) {
    var dur = knownDuration(currentId);
    if (!dur) return CHAPTER_DEFS[0];
    var pct = time / dur;
    var found = CHAPTER_DEFS[0];
    CHAPTER_DEFS.forEach(function (c) { if (pct >= c.pct) found = c; });
    return found;
  }

  function buildChapters(dur) {
    var d = dur > 0 ? dur : knownDuration(currentId);
    chapters = CHAPTER_DEFS.map(function (c) { return { name: c.name, time: c.pct * d, pct: c.pct }; });
    markersEl.innerHTML = "";
    chapters.forEach(function (c, i) {
      if (i === 0) return;
      var m = document.createElement("span");
      m.className = "marker";
      m.style.left = (c.pct * 100) + "%";
      markersEl.appendChild(m);
    });
    chaptersEl.innerHTML = "";
    chapters.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chapter-pill";
      b.setAttribute("data-chapter", c.name);
      var nm = document.createElement("span");
      nm.textContent = c.name;
      var tm = document.createElement("span");
      tm.className = "num";
      tm.textContent = fmt(c.time);
      b.appendChild(nm);
      b.appendChild(tm);
      b.addEventListener("click", function () {
        seekTo(c.time);
        playVideo();
      });
      chaptersEl.appendChild(b);
    });
    updateChapterPills();
  }

  function updateChapterPills() {
    var cur = chapterAt(video.currentTime || 0);
    chaptersEl.querySelectorAll(".chapter-pill").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-chapter") === cur.name);
    });
  }

  function updateCaption() {
    var dur = knownDuration(currentId);
    if (!ccOn || !dur) { captionLine.hidden = true; return; }
    var pct = (video.currentTime || 0) / dur;
    var cue = null;
    CAPTION_CUES.forEach(function (c) { if (pct >= c.from && pct < c.to) cue = c; });
    if (cue) { captionLine.textContent = cue.text; captionLine.hidden = false; }
    else captionLine.hidden = true;
  }

  function updatePlayUI() {
    var playing = !video.paused && !video.ended;
    playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    if (video.paused || video.ended) {
      centerIcon.innerHTML = ICONS.play;
      centerIcon.classList.add("show");
    } else if (!centerIcon.classList.contains("flash")) {
      centerIcon.classList.remove("show");
    }
    if (playing) scheduleHide();
    else pokeUi(true);
  }

  function flashCenter(icon) {
    centerIcon.innerHTML = icon;
    centerIcon.classList.add("show", "flash", "pop");
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(function () {
      centerIcon.classList.remove("flash", "pop");
      if (!video.paused && !video.ended) centerIcon.classList.remove("show");
      else { centerIcon.innerHTML = ICONS.play; centerIcon.classList.add("show"); }
    }, 420);
  }

  function pokeUi(stay) {
    stage.classList.remove("hide-ui");
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (!stay && !video.paused && !video.ended) scheduleHide();
  }
  function scheduleHide() {
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      if (!video.paused && !video.ended && !settingsOpen) stage.classList.add("hide-ui");
    }, HIDE_MS);
  }

  function playVideo() {
    var pr = video.play();
    if (pr && pr.catch) pr.catch(function () { /* ignore */ });
  }
  function togglePlay() {
    if (video.paused || video.ended) {
      playVideo();
      setTimeout(function () { updatePlayUI(); flashCenter(ICONS.pause); }, 30);
    } else {
      video.pause();
      setTimeout(function () { updatePlayUI(); flashCenter(ICONS.play); }, 30);
    }
  }

  function seekTo(t) {
    var dur = knownDuration(currentId);
    if (!dur) return;
    var target = Math.min(Math.max(0, t), dur);
    try { video.currentTime = target; } catch (e) { /* ignore */ }
    video.currentTime = target;
    syncScrub(true);
    updateChapterPills();
    updateCaption();
  }

  function syncScrub(force) {
    var dur = knownDuration(currentId);
    if (!dur) return;
    var t = video.currentTime || 0;
    if (!scrubbing || force) {
      scrub.value = String(Math.round((t / dur) * 1000));
    }
    scrubFill.style.width = ((t / dur) * 100) + "%";
    timeLabel.textContent = fmt(t) + " / " + fmt(dur);
  }

  function updateMuteUI() {
    muteBtn.innerHTML = (video.muted || video.volume === 0) ? ICONS.mute : ICONS.volume;
    muteBtn.setAttribute("aria-label", (video.muted || video.volume === 0) ? "Unmute" : "Mute");
  }

  function renderSpeedPills() {
    speedPills.innerHTML = "";
    SPEEDS.forEach(function (rate, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "speed-pill num" + (i === speedIdx ? " active" : "");
      b.textContent = String(rate).replace(/\.0$/, "") + "\u00d7";
      b.setAttribute("aria-pressed", i === speedIdx ? "true" : "false");
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        speedIdx = i;
        video.playbackRate = SPEEDS[speedIdx];
        renderSpeedPills();
        savePrefs();
        pokeUi();
      });
      speedPills.appendChild(b);
    });
  }

  function updateCcUI() {
    ccToggleBtn.setAttribute("aria-pressed", ccOn ? "true" : "false");
    ccState.textContent = ccOn ? "On" : "Off";
    updateCaption();
  }

  function setSettingsOpen(open) {
    settingsOpen = open;
    settingsPop.hidden = !open;
    settingsBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) pokeUi(true);
    else if (!video.paused && !video.ended) scheduleHide();
  }

  function loadClip(id, autoplay) {
    var clip = clipById(id);
    currentId = clip.id;
    sourceEl.setAttribute("src", "./" + clip.src);
    video.poster = clip.poster;
    nowTitle.textContent = clip.title;
    nowEyebrow.textContent = clip.eyebrow;
    nowDesc.textContent = clip.desc;
    upnextGrid.querySelectorAll(".upnext-card").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-clip") === clip.id);
    });
    video.load();
    video.playbackRate = SPEEDS[speedIdx];
    buildChapters(FALLBACK_DURATIONS[clip.id] || 0);
    timeLabel.textContent = "00:00 / " + fmt(FALLBACK_DURATIONS[clip.id] || 0);
    scrub.value = "0";
    scrubFill.style.width = "0%";
    if (autoplay) playVideo();
    savePrefs();
  }

  function buildUpNext() {
    upnextGrid.innerHTML = "";
    CLIPS.forEach(function (clip) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "upnext-card" + (clip.id === currentId ? " active" : "");
      card.setAttribute("data-clip", clip.id);
      var photo = document.createElement("div");
      photo.className = "card-photo";
      var img = document.createElement("img");
      img.src = clip.thumb;
      img.alt = clip.title;
      img.loading = "lazy";
      photo.appendChild(img);
      var body = document.createElement("div");
      body.className = "card-body";
      var nm = document.createElement("h4");
      nm.className = "card-name";
      nm.textContent = clip.title;
      var meta = document.createElement("p");
      meta.className = "card-meta";
      meta.textContent = clip.id === "feature" ? "Main feature" : "Included clip";
      body.appendChild(nm);
      body.appendChild(meta);
      card.appendChild(photo);
      card.appendChild(body);
      card.addEventListener("click", function () { loadClip(clip.id, true); });
      upnextGrid.appendChild(card);
    });
  }

  playBtn.addEventListener("click", function (e) { e.stopPropagation(); togglePlay(); });
  centerToggle.addEventListener("click", function () { togglePlay(); });

  muteBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    video.muted = !video.muted;
    if (!video.muted && video.volume === 0) { video.volume = 0.8; volumeEl.value = "80"; }
    updateMuteUI(); savePrefs(); pokeUi();
  });
  volumeEl.addEventListener("input", function () {
    video.volume = Number(volumeEl.value) / 100;
    video.muted = video.volume === 0;
    updateMuteUI(); savePrefs();
  });

  settingsBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    setSettingsOpen(!settingsOpen);
  });
  settingsPop.addEventListener("click", function (e) { e.stopPropagation(); });
  ccToggleBtn.addEventListener("click", function () {
    ccOn = !ccOn;
    updateCcUI();
    savePrefs();
    pokeUi();
  });

  fsBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (stage.requestFullscreen) stage.requestFullscreen();
    else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
  });

  scrub.addEventListener("pointerdown", function (e) { e.stopPropagation(); scrubbing = true; pokeUi(true); });
  scrub.addEventListener("input", function () {
    var dur = knownDuration(currentId);
    if (!dur) return;
    var t = (Number(scrub.value) / 1000) * dur;
    scrubFill.style.width = (Number(scrub.value) / 10) + "%";
    timeLabel.textContent = fmt(t) + " / " + fmt(dur);
    var ch = chapterAt(t);
    scrubTip.textContent = fmt(t) + " \u00b7 " + ch.name;
    scrubTip.hidden = false;
    var rect = scrub.getBoundingClientRect();
    scrubTip.style.left = ((Number(scrub.value) / 1000) * rect.width) + "px";
  });
  scrub.addEventListener("change", function () {
    var dur = knownDuration(currentId);
    if (dur) seekTo((Number(scrub.value) / 1000) * dur);
    scrubbing = false;
    scrubTip.hidden = true;
    if (!video.paused && !video.ended) scheduleHide();
  });
  scrub.addEventListener("pointerup", function () { scrubbing = false; scrubTip.hidden = true; });

  stage.addEventListener("mousemove", function () { pokeUi(); });
  stage.addEventListener("touchstart", function () { pokeUi(); }, { passive: true });
  stage.addEventListener("click", function (e) {
    if (settingsOpen && !settingsPop.contains(e.target)) setSettingsOpen(false);
    pokeUi();
  });
  stage.addEventListener("dblclick", function (e) {
    var rect = stage.getBoundingClientRect();
    var x = (e.clientX - rect.left) / rect.width;
    if (x < 0.34) seekTo((video.currentTime || 0) - 10);
    else if (x > 0.66) seekTo((video.currentTime || 0) + 10);
  });

  video.addEventListener("loadedmetadata", function () {
    var dur = isFinite(video.duration) && video.duration > 0 ? video.duration : knownDuration(currentId);
    buildChapters(dur);
    syncScrub(true);
    updateCaption();
    video.playbackRate = SPEEDS[speedIdx];
  });
  video.addEventListener("timeupdate", function () {
    if (!scrubbing) syncScrub(false);
    updateChapterPills();
    updateCaption();
  });
  video.addEventListener("play", updatePlayUI);
  video.addEventListener("pause", updatePlayUI);
  video.addEventListener("ended", updatePlayUI);
  video.addEventListener("volumechange", updateMuteUI);
  video.addEventListener("error", function () {
    buildChapters(FALLBACK_DURATIONS[currentId] || 0);
  }, true);

  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" && e.target.type === "text") return;
    if (e.code === "Space") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowLeft") seekTo((video.currentTime || 0) - 10);
    else if (e.key === "ArrowRight") seekTo((video.currentTime || 0) + 10);
    else if (e.key === "m" || e.key === "M") muteBtn.click();
    else if (e.key === "c" || e.key === "C") { ccOn = !ccOn; updateCcUI(); savePrefs(); }
  });

  loadPrefs();
  buildUpNext();
  renderSpeedPills();
  loadClip(currentId, false);
  updatePlayUI();
  updateMuteUI();
  updateCcUI();
  video.playbackRate = SPEEDS[speedIdx];
})();
