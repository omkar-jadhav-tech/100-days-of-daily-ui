/* CINEA — Video Player */
(function () {
  "use strict";

  var STORE_KEY = "cinea_day57_v1";

  var CLIPS = [
    { id: "feature", title: "Feature Presentation", eyebrow: "Feature Presentation", src: "media/feature.mp4", poster: "images/poster.jpg", thumb: "images/poster.jpg", desc: "The main feature film — scrub the timeline, jump between chapters, or switch to an Up Next clip below." },
    { id: "clip2", title: "Clip Two — Studio Session", eyebrow: "Up Next · Clip Two", src: "media/clip-2.mp4", poster: "images/upnext-1.jpg", thumb: "images/upnext-1.jpg", desc: "A short studio session clip included with the feature — same player, same chapter system." },
    { id: "clip3", title: "Clip Three — Field Study", eyebrow: "Up Next · Clip Three", src: "media/clip-3.mp4", poster: "images/upnext-3.jpg", thumb: "images/upnext-3.jpg", desc: "A longer field study clip — scrub, skip, and change speed with the full CINEA control set." }
  ];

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

  var ICONS = {
    play: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>',
    volume: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    mute: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>'
  };

  var video = document.getElementById("video");
  var stage = document.getElementById("stage");
  var page = document.getElementById("page");
  var playBtn = document.getElementById("playBtn");
  var centerToggle = document.getElementById("centerToggle");
  var centerIcon = document.getElementById("centerIcon");
  var scrub = document.getElementById("scrub");
  var scrubTip = document.getElementById("scrubTip");
  var markersEl = document.getElementById("markers");
  var timeLabel = document.getElementById("timeLabel");
  var muteBtn = document.getElementById("muteBtn");
  var volumeEl = document.getElementById("volume");
  var ccBtn = document.getElementById("ccBtn");
  var captionLine = document.getElementById("captionLine");
  var speedBtn = document.getElementById("speedBtn");
  var theaterBtn = document.getElementById("theaterBtn");
  var fsBtn = document.getElementById("fsBtn");
  var back10 = document.getElementById("back10");
  var fwd10 = document.getElementById("fwd10");
  var chaptersEl = document.getElementById("chapters");
  var upnextGrid = document.getElementById("upnextGrid");
  var nowTitle = document.getElementById("nowTitle");
  var nowEyebrow = document.getElementById("nowEyebrow");
  var nowDesc = document.getElementById("nowDesc");

  var currentId = "feature";
  var chapters = [];
  var ccOn = false;
  var speedIdx = 1;
  var scrubbing = false;
  var flashTimer = null;

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var p = JSON.parse(raw);
      if (typeof p.volume === "number") { video.volume = Math.min(1, Math.max(0, p.volume)); volumeEl.value = String(Math.round(video.volume * 100)); }
      if (p.muted) video.muted = true;
      if (typeof p.speedIdx === "number" && SPEEDS[p.speedIdx] != null) { speedIdx = p.speedIdx; video.playbackRate = SPEEDS[speedIdx]; }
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
    var dur = video.duration || 0;
    if (!dur) return CHAPTER_DEFS[0];
    var pct = time / dur;
    var found = CHAPTER_DEFS[0];
    CHAPTER_DEFS.forEach(function (c) { if (pct >= c.pct) found = c; });
    return found;
  }

  function buildChapters() {
    var dur = video.duration || 0;
    chapters = CHAPTER_DEFS.map(function (c) { return { name: c.name, time: c.pct * dur, pct: c.pct }; });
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
      b.addEventListener("click", function () { seekTo(c.time); });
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
    if (!ccOn || !video.duration) { captionLine.hidden = true; return; }
    var pct = video.currentTime / video.duration;
    var cue = null;
    CAPTION_CUES.forEach(function (c) { if (pct >= c.from && pct < c.to) cue = c; });
    if (cue) { captionLine.textContent = cue.text; captionLine.hidden = false; }
    else captionLine.hidden = true;
  }

  function updatePlayUI() {
    var playing = !video.paused && !video.ended;
    playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  }

  function flashCenter() {
    var playing = !video.paused && !video.ended;
    centerIcon.innerHTML = playing ? ICONS.pause : ICONS.play;
    centerIcon.classList.add("show");
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { centerIcon.classList.remove("show"); }, 450);
  }

  function togglePlay() {
    if (video.paused || video.ended) {
      var pr = video.play();
      if (pr && pr.catch) pr.catch(function () { /* ignore */ });
    } else {
      video.pause();
    }
    setTimeout(function () { updatePlayUI(); flashCenter(); }, 30);
  }

  function seekTo(t) {
    if (!isFinite(video.duration)) return;
    video.currentTime = Math.min(Math.max(0, t), video.duration);
    syncScrub();
    updateChapterPills();
    updateCaption();
  }

  function syncScrub() {
    var dur = video.duration || 0;
    if (!dur || scrubbing) { if (!scrubbing && dur) timeLabel.textContent = fmt(video.currentTime) + " / " + fmt(dur); return; }
    scrub.value = String(Math.round((video.currentTime / dur) * 1000));
    timeLabel.textContent = fmt(video.currentTime) + " / " + fmt(dur);
  }

  function updateMuteUI() {
    muteBtn.innerHTML = (video.muted || video.volume === 0) ? ICONS.mute : ICONS.volume;
    muteBtn.setAttribute("aria-label", (video.muted || video.volume === 0) ? "Unmute" : "Mute");
  }

  function updateSpeedUI() { speedBtn.textContent = String(SPEEDS[speedIdx]).replace(/\.0$/, "") + "\u00d7"; }

  function updateCcUI() {
    ccBtn.setAttribute("aria-pressed", ccOn ? "true" : "false");
    updateCaption();
  }

  function loadClip(id, autoplay) {
    var clip = null;
    CLIPS.forEach(function (c) { if (c.id === id) clip = c; });
    if (!clip) clip = CLIPS[0];
    currentId = clip.id;
    video.src = clip.src;
    video.poster = clip.poster;
    nowTitle.textContent = clip.title;
    nowEyebrow.textContent = clip.eyebrow;
    nowDesc.textContent = clip.desc;
    upnextGrid.querySelectorAll(".upnext-card").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-clip") === clip.id);
    });
    if (autoplay) {
      var pr = video.play();
      if (pr && pr.catch) pr.catch(function () { /* ignore */ });
    }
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

  playBtn.addEventListener("click", togglePlay);
  centerToggle.addEventListener("click", togglePlay);
  back10.addEventListener("click", function () { seekTo((video.currentTime || 0) - 10); });
  fwd10.addEventListener("click", function () { seekTo((video.currentTime || 0) + 10); });

  muteBtn.addEventListener("click", function () {
    video.muted = !video.muted;
    if (!video.muted && video.volume === 0) { video.volume = 0.8; volumeEl.value = "80"; }
    updateMuteUI(); savePrefs();
  });
  volumeEl.addEventListener("input", function () {
    video.volume = Number(volumeEl.value) / 100;
    video.muted = video.volume === 0;
    updateMuteUI(); savePrefs();
  });

  ccBtn.addEventListener("click", function () { ccOn = !ccOn; updateCcUI(); savePrefs(); });

  speedBtn.addEventListener("click", function () {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    video.playbackRate = SPEEDS[speedIdx];
    updateSpeedUI(); savePrefs();
  });

  theaterBtn.addEventListener("click", function () {
    var on = document.body.classList.toggle("theater");
    theaterBtn.setAttribute("aria-pressed", on ? "true" : "false");
  });

  fsBtn.addEventListener("click", function () {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    var el = stage;
    if (el.requestFullscreen) el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  });

  scrub.addEventListener("pointerdown", function () { scrubbing = true; });
  scrub.addEventListener("input", function () {
    var dur = video.duration || 0;
    if (!dur) return;
    var t = (Number(scrub.value) / 1000) * dur;
    timeLabel.textContent = fmt(t) + " / " + fmt(dur);
    var ch = chapterAt(t);
    scrubTip.textContent = fmt(t) + " \u00b7 " + ch.name;
    scrubTip.hidden = false;
    var rect = scrub.getBoundingClientRect();
    var ratio = (Number(scrub.value) / 1000);
    scrubTip.style.left = (ratio * rect.width) + "px";
  });
  scrub.addEventListener("change", function () {
    var dur = video.duration || 0;
    if (dur) seekTo((Number(scrub.value) / 1000) * dur);
    scrubbing = false;
    scrubTip.hidden = true;
  });
  scrub.addEventListener("pointerup", function () { scrubbing = false; scrubTip.hidden = true; });

  video.addEventListener("loadedmetadata", function () {
    buildChapters();
    syncScrub();
    updateCaption();
  });
  video.addEventListener("timeupdate", function () {
    if (!scrubbing) syncScrub();
    updateChapterPills();
    updateCaption();
  });
  video.addEventListener("play", updatePlayUI);
  video.addEventListener("pause", updatePlayUI);
  video.addEventListener("ended", updatePlayUI);
  video.addEventListener("volumechange", updateMuteUI);

  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" && e.target.type === "text") return;
    if (e.code === "Space") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowLeft") seekTo((video.currentTime || 0) - 10);
    else if (e.key === "ArrowRight") seekTo((video.currentTime || 0) + 10);
    else if (e.key === "m" || e.key === "M") muteBtn.click();
    else if (e.key === "c" || e.key === "C") ccBtn.click();
  });

  loadPrefs();
  buildUpNext();
  loadClip(currentId, false);
  updatePlayUI();
  updateMuteUI();
  updateSpeedUI();
  updateCcUI();
  video.playbackRate = SPEEDS[speedIdx];
})();
