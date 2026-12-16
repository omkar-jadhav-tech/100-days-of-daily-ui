const TRACKS = [
  {
    id: 1,
    title: "Track 1",
    artist: "Featured Artist",
    album: "Single",
    duration: null,
    audio: "./audio/track-1.mp3",
    cover: "./images/cover-1.png"
  },
  {
    id: 2,
    title: "Track 2",
    artist: "Featured Artist",
    album: "Single",
    duration: null,
    audio: "./audio/track-2.mp3",
    cover: "./images/cover-2.png"
  },
  {
    id: 3,
    title: "Track 3",
    artist: "Featured Artist",
    album: "Single",
    duration: null,
    audio: "./audio/track-3.mp3",
    cover: "./images/cover-3.png"
  }
];

const ARTISTS = [
  { name: "Featured Artist", cover: "./images/cover-1.png", trackIndex: 0 },
  { name: "Studio Sessions", cover: "./images/cover-2.png", trackIndex: 1 },
  { name: "Late Night Mix", cover: "./images/cover-3.png", trackIndex: 2 }
];

// DOM Elements
const audio = document.getElementById("audioElement");
const albumCover = document.getElementById("albumCover");
const artworkFrame = document.querySelector(".artwork-frame");
const trackTitle = document.getElementById("trackTitle");
const trackArtist = document.getElementById("trackArtist");
const trackAlbum = document.getElementById("trackAlbum");
const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const progressBar = document.getElementById("progressBar");
const progressFill = document.getElementById("progressFill");
const currentTimeEl = document.getElementById("currentTime");
const durationTimeEl = document.getElementById("durationTime");
const volumeSlider = document.getElementById("volumeSlider");
const volumeFill = document.getElementById("volumeFill");
const muteBtn = document.getElementById("muteBtn");
const repeatBtn = document.getElementById("repeatBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const favoriteBtn = document.getElementById("favoriteBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const menuBtn = document.getElementById("menuBtn");
const optionsBtn = document.getElementById("optionsBtn");
const queueList = document.getElementById("queueList");
const playlistList = document.getElementById("playlistList");
const trackCountEl = document.getElementById("trackCount");

// Home & Playlist Elements
const recommendedCards = document.getElementById("recommendedCards");
const myPlaylistCards = document.getElementById("myPlaylistCards");
const artistsRow = document.getElementById("artistsRow");
const playAllBtn = document.getElementById("playAllBtn");
const shuffleAllBtn = document.getElementById("shuffleAllBtn");

// Mini-Player Elements
const miniPlayer = document.getElementById("miniPlayer");
const miniPlayerOpenBtn = document.getElementById("miniPlayerOpenBtn");
const miniCover = document.getElementById("miniCover");
const miniTitle = document.getElementById("miniTitle");
const miniArtist = document.getElementById("miniArtist");
const miniPlayBtn = document.getElementById("miniPlayBtn");
const miniPrevBtn = document.getElementById("miniPrevBtn");
const miniNextBtn = document.getElementById("miniNextBtn");

// Options Sheet Elements
const optionsBackdrop = document.getElementById("optionsBackdrop");
const closeOptionsBtn = document.getElementById("closeOptionsBtn");
const optionsCover = document.getElementById("optionsCover");
const optionsTrackTitle = document.getElementById("optionsTrackTitle");
const optionsTrackArtist = document.getElementById("optionsTrackArtist");
const optFavoriteBtn = document.getElementById("optFavoriteBtn");
const optFavoriteLabel = document.getElementById("optFavoriteLabel");
const optGoPlaylistBtn = document.getElementById("optGoPlaylistBtn");
const optGoHomeBtn = document.getElementById("optGoHomeBtn");
const optRepeatBtn = document.getElementById("optRepeatBtn");
const optRepeatLabel = document.getElementById("optRepeatLabel");
const optShareBtn = document.getElementById("optShareBtn");
const optShareLabel = document.getElementById("optShareLabel");

let currentIndex = 0;
let isShuffle = false;
let repeatMode = "off"; // "off" | "all" | "one"
let likedTracks = new Set(JSON.parse(localStorage.getItem("day09_liked") || "[]"));

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("day09_theme", theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(current === "dark" ? "light" : "dark");
}

function switchScreen(screenName) {
  document.querySelectorAll(".screen").forEach((s) => {
    s.classList.toggle("is-active", s.dataset.screen === screenName);
  });
  document.querySelectorAll(".screen-tab").forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.screen === screenName);
  });
  if (miniPlayer) {
    miniPlayer.classList.toggle("is-visible", screenName !== "playing");
  }
}

function openOptions() {
  const track = TRACKS[currentIndex];
  optionsCover.src = track.cover;
  optionsTrackTitle.textContent = track.title;
  optionsTrackArtist.textContent = track.artist;
  optFavoriteLabel.textContent = likedTracks.has(track.id) ? "Remove from Favorites" : "Like / Favorite Track";
  optRepeatLabel.textContent = `Repeat Mode: ${repeatMode.charAt(0).toUpperCase() + repeatMode.slice(1)}`;
  optionsBackdrop.hidden = false;
}

function closeOptions() {
  optionsBackdrop.hidden = true;
}

function preloadDurations() {
  TRACKS.forEach((track, idx) => {
    const probe = new Audio();
    probe.preload = "metadata";
    probe.src = track.audio;
    probe.addEventListener("loadedmetadata", () => {
      track.duration = probe.duration;
      if (idx === currentIndex && durationTimeEl) {
        durationTimeEl.textContent = formatTime(track.duration);
      }
      renderTrackLists();
    });
  });
}

function createTrackRow(track, idx) {
  const item = document.createElement("div");
  item.className = `track-item${idx === currentIndex ? " is-active" : ""}`;
  item.setAttribute("role", "button");
  item.setAttribute("tabindex", "0");
  item.innerHTML = `
    <img class="track-item-cover" src="${track.cover}" alt="${track.title} cover" width="48" height="48">
    <div class="track-item-info">
      <div class="track-item-title">${track.title}</div>
      <div class="track-item-artist">${track.artist}</div>
    </div>
    <div class="track-item-right">
      <div class="eq-bars" aria-hidden="true"><span></span><span></span><span></span></div>
      <span class="track-item-duration">${track.duration ? formatTime(track.duration) : "--:--"}</span>
    </div>
  `;
  item.addEventListener("click", () => loadTrack(idx, true));
  item.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      loadTrack(idx, true);
    }
  });
  return item;
}

function renderTrackLists() {
  if (trackCountEl) trackCountEl.textContent = `${TRACKS.length} Tracks`;
  [queueList, playlistList].forEach((container) => {
    if (!container) return;
    container.innerHTML = "";
    TRACKS.forEach((track, idx) => container.appendChild(createTrackRow(track, idx)));
  });
}

function renderHome() {
  if (recommendedCards) {
    recommendedCards.innerHTML = "";
    TRACKS.forEach((track, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "music-card";
      card.innerHTML = `
        <img class="music-card-cover" src="${track.cover}" alt="${track.title}">
        <div class="music-card-title">${track.title}</div>
        <div class="music-card-sub">${track.artist}</div>
      `;
      card.addEventListener("click", () => {
        loadTrack(idx, true);
        switchScreen("playing");
      });
      recommendedCards.appendChild(card);
    });
  }

  if (myPlaylistCards) {
    myPlaylistCards.innerHTML = "";
    TRACKS.slice().reverse().forEach((track) => {
      const idx = TRACKS.findIndex((t) => t.id === track.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "music-card";
      card.innerHTML = `
        <img class="music-card-cover" src="${track.cover}" alt="${track.title}">
        <div class="music-card-title">${track.title}</div>
        <div class="music-card-sub">${track.album}</div>
      `;
      card.addEventListener("click", () => {
        loadTrack(idx, true);
        switchScreen("playing");
      });
      myPlaylistCards.appendChild(card);
    });
  }

  if (artistsRow) {
    artistsRow.innerHTML = "";
    ARTISTS.forEach((artist) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "artist-pill";
      btn.innerHTML = `
        <img class="artist-avatar" src="${artist.cover}" alt="${artist.name}">
        <span class="artist-name">${artist.name}</span>
      `;
      btn.addEventListener("click", () => {
        loadTrack(artist.trackIndex, true);
        switchScreen("playing");
      });
      artistsRow.appendChild(btn);
    });
  }
}

function updateFavoriteUI() {
  const track = TRACKS[currentIndex];
  const isLiked = likedTracks.has(track.id);
  favoriteBtn.classList.toggle("is-liked", isLiked);
  favoriteBtn.setAttribute("aria-pressed", String(isLiked));
}

function toggleFavorite() {
  const id = TRACKS[currentIndex].id;
  if (likedTracks.has(id)) {
    likedTracks.delete(id);
  } else {
    likedTracks.add(id);
  }
  localStorage.setItem("day09_liked", JSON.stringify([...likedTracks]));
  updateFavoriteUI();
}

function updateProgressUI(percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  if (progressFill) progressFill.style.width = `${clamped}%`;
  if (progressBar) progressBar.value = String(clamped);
}

function loadTrack(index, autoplay = false) {
  currentIndex = index;
  const track = TRACKS[currentIndex];

  if (artworkFrame) {
    artworkFrame.classList.add("is-switching");
    setTimeout(() => artworkFrame.classList.remove("is-switching"), 200);
  }

  albumCover.src = track.cover;
  albumCover.alt = `${track.title} album cover`;
  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;
  trackAlbum.textContent = track.album;

  miniCover.src = track.cover;
  miniTitle.textContent = track.title;
  miniArtist.textContent = track.artist;

  if (durationTimeEl) durationTimeEl.textContent = track.duration ? formatTime(track.duration) : "--:--";
  if (currentTimeEl) currentTimeEl.textContent = "00:00";
  updateProgressUI(0);
  updateFavoriteUI();
  renderTrackLists();

  audio.src = track.audio;
  audio.load();

  if (autoplay) {
    playAudio();
  } else {
    document.body.classList.remove("is-playing");
  }
}

function playAudio() {
  audio.play().then(() => {
    document.body.classList.add("is-playing");
    playPauseBtn.setAttribute("aria-label", "Pause");
  }).catch(() => {
    document.body.classList.remove("is-playing");
  });
}

function pauseAudio() {
  audio.pause();
  document.body.classList.remove("is-playing");
  playPauseBtn.setAttribute("aria-label", "Play");
}

function togglePlayPause() {
  if (audio.paused) {
    playAudio();
  } else {
    pauseAudio();
  }
}

function getNextIndex() {
  if (isShuffle) {
    let next = currentIndex;
    while (next === currentIndex && TRACKS.length > 1) {
      next = Math.floor(Math.random() * TRACKS.length);
    }
    return next;
  }
  return (currentIndex + 1) % TRACKS.length;
}

function nextTrack(autoplay = true) {
  loadTrack(getNextIndex(), autoplay);
}

function prevTrack(autoplay = true) {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  const prev = (currentIndex - 1 + TRACKS.length) % TRACKS.length;
  loadTrack(prev, autoplay);
}

function cycleRepeat() {
  const order = ["off", "all", "one"];
  repeatMode = order[(order.indexOf(repeatMode) + 1) % order.length];
  repeatBtn.setAttribute("data-state", repeatMode);
  repeatBtn.classList.toggle("is-active", repeatMode !== "off");
  repeatBtn.setAttribute("aria-label", `Repeat Mode: ${repeatMode}`);
  repeatBtn.title = `Repeat: ${repeatMode}`;
}

// Navigation & Screen Listeners
document.querySelectorAll(".screen-tab").forEach((tab) => {
  tab.addEventListener("click", () => switchScreen(tab.dataset.screen));
});
document.querySelectorAll("[data-nav]").forEach((el) => {
  el.addEventListener("click", () => switchScreen(el.dataset.nav));
});
menuBtn.addEventListener("click", () => switchScreen("home"));
miniPlayerOpenBtn.addEventListener("click", () => switchScreen("playing"));
miniPlayerOpenBtn.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    switchScreen("playing");
  }
});

// Playback Listeners
playPauseBtn.addEventListener("click", togglePlayPause);
miniPlayBtn.addEventListener("click", togglePlayPause);
nextBtn.addEventListener("click", () => nextTrack(true));
miniNextBtn.addEventListener("click", () => nextTrack(true));
prevBtn.addEventListener("click", () => prevTrack(true));
miniPrevBtn.addEventListener("click", () => prevTrack(true));
themeToggleBtn.addEventListener("click", toggleTheme);
favoriteBtn.addEventListener("click", toggleFavorite);

shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("is-active", isShuffle);
  shuffleBtn.setAttribute("aria-pressed", String(isShuffle));
});

repeatBtn.addEventListener("click", cycleRepeat);

playAllBtn.addEventListener("click", () => {
  loadTrack(0, true);
  switchScreen("playing");
});

shuffleAllBtn.addEventListener("click", () => {
  isShuffle = true;
  shuffleBtn.classList.add("is-active");
  shuffleBtn.setAttribute("aria-pressed", "true");
  nextTrack(true);
  switchScreen("playing");
});

// Options Sheet Listeners
optionsBtn.addEventListener("click", openOptions);
closeOptionsBtn.addEventListener("click", closeOptions);
optionsBackdrop.addEventListener("click", (e) => {
  if (e.target === optionsBackdrop) closeOptions();
});
optFavoriteBtn.addEventListener("click", () => {
  toggleFavorite();
  openOptions();
});
optGoPlaylistBtn.addEventListener("click", () => {
  closeOptions();
  switchScreen("playlist");
});
optGoHomeBtn.addEventListener("click", () => {
  closeOptions();
  switchScreen("home");
});
optRepeatBtn.addEventListener("click", () => {
  cycleRepeat();
  openOptions();
});
optShareBtn.addEventListener("click", () => {
  const track = TRACKS[currentIndex];
  if (navigator.clipboard) {
    navigator.clipboard.writeText(`${track.title} — ${track.artist}`).catch(() => {});
  }
  optShareLabel.textContent = "Copied Track Info!";
  setTimeout(() => {
    optShareLabel.textContent = "Share Track";
  }, 1500);
});

// Volume & Progress Listeners
volumeSlider.addEventListener("input", (e) => {
  const val = parseFloat(e.target.value);
  audio.volume = val;
  audio.muted = val === 0;
  if (volumeFill) volumeFill.style.width = `${val * 100}%`;
  muteBtn.classList.toggle("is-muted", audio.muted);
});

muteBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
  muteBtn.classList.toggle("is-muted", audio.muted);
});

progressBar.addEventListener("input", (e) => {
  const pct = parseFloat(e.target.value);
  const duration = Number.isFinite(audio.duration) ? audio.duration : (TRACKS[currentIndex].duration || 0);
  if (duration > 0) {
    audio.currentTime = (pct / 100) * duration;
    updateProgressUI(pct);
  }
});

audio.addEventListener("loadedmetadata", () => {
  if (Number.isFinite(audio.duration)) {
    TRACKS[currentIndex].duration = audio.duration;
    if (durationTimeEl) durationTimeEl.textContent = formatTime(audio.duration);
    renderTrackLists();
  }
});

audio.addEventListener("timeupdate", () => {
  const duration = Number.isFinite(audio.duration) ? audio.duration : (TRACKS[currentIndex].duration || 0);
  if (duration > 0) {
    const pct = (audio.currentTime / duration) * 100;
    updateProgressUI(pct);
    if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
  }
});

audio.addEventListener("ended", () => {
  if (repeatMode === "one") {
    audio.currentTime = 0;
    playAudio();
  } else if (repeatMode === "all" || currentIndex < TRACKS.length - 1 || isShuffle) {
    nextTrack(true);
  } else {
    pauseAudio();
    updateProgressUI(0);
    if (currentTimeEl) currentTimeEl.textContent = "00:00";
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !optionsBackdrop.hidden) {
    closeOptions();
  }
  if (e.code === "Space" && e.target.tagName !== "INPUT" && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    togglePlayPause();
  }
});

// Initialize
const savedTheme = localStorage.getItem("day09_theme") || "dark";
applyTheme(savedTheme);
audio.volume = parseFloat(volumeSlider.value);
renderHome();
loadTrack(0, false);
preloadDurations();
