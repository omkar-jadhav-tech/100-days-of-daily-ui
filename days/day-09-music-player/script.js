const tracks = [
    { 
        id: 0,
        title: "Midnight Lo-Fi", 
        artist: "Kairo Beats", 
        album: "Night Sessions", 
        duration: "00:30", 
        audio: "audio/track-1.wav", 
        cover: "images/cover-1.png" 
    },
    { 
        id: 1,
        title: "Neon Skyline", 
        artist: "Aether Wave", 
        album: "Tokyo Drift EP", 
        duration: "00:30", 
        audio: "audio/track-2.wav", 
        cover: "images/cover-2.png" 
    },
    { 
        id: 2,
        title: "Velvet Rain", 
        artist: "Nora & The Keys", 
        album: "Soft Echoes", 
        duration: "00:30", 
        audio: "audio/track-3.wav", 
        cover: "images/cover-3.png" 
    },
    { 
        id: 3,
        title: "Solar Drift", 
        artist: "Sora Horizon", 
        album: "Golden Hour", 
        duration: "00:30", 
        audio: "audio/track-4.wav", 
        cover: "images/cover-4.png" 
    },
    { 
        id: 4,
        title: "Paper Planes", 
        artist: "Milo Vance", 
        album: "Sunday Tapes", 
        duration: "00:30", 
        audio: "audio/track-5.wav", 
        cover: "images/cover-5.png" 
    }
];

let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let repeatMode = 'off'; // off, all, one

const audio = document.getElementById('audioElement');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const volumeSlider = document.getElementById('volumeSlider');
const volumeFill = document.getElementById('volumeFill');
const currentTimeEl = document.getElementById('currentTime');
const durationTimeEl = document.getElementById('durationTime');
const trackTitleEl = document.getElementById('trackTitle');
const trackArtistEl = document.getElementById('trackArtist');
const trackAlbumEl = document.getElementById('trackAlbum');
const albumCoverEl = document.getElementById('albumCover');
const queueListEl = document.getElementById('queueList');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const favoriteBtn = document.getElementById('favoriteBtn');

// Initialize
function init() {
    renderQueue();
    loadTrack(currentIndex);
    
    // Theme setup
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

function loadTrack(index) {
    const track = tracks[index];
    audio.src = track.audio;
    trackTitleEl.textContent = track.title;
    trackArtistEl.textContent = track.artist;
    trackAlbumEl.textContent = track.album;
    albumCoverEl.src = track.cover;
    durationTimeEl.textContent = track.duration;
    
    // Update Active Class in Queue
    document.querySelectorAll('.track-item').forEach((item, i) => {
        item.classList.toggle('active', i === index);
    });

    if (isPlaying) audio.play();
}

function togglePlay() {
    if (isPlaying) {
        audio.pause();
        document.body.classList.remove('is-playing');
    } else {
        audio.play();
        document.body.classList.add('is-playing');
    }
    isPlaying = !isPlaying;
}

function nextTrack() {
    if (isShuffle) {
        currentIndex = Math.floor(Math.random() * tracks.length);
    } else {
        currentIndex = (currentIndex + 1) % tracks.length;
    }
    loadTrack(currentIndex);
}

function prevTrack() {
    currentIndex = (currentIndex - 1 + tracks.length) % tracks.length;
    loadTrack(currentIndex);
}

function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

// Events
playPauseBtn.addEventListener('click', togglePlay);
nextBtn.addEventListener('click', nextTrack);
prevBtn.addEventListener('click', prevTrack);

shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
});

repeatBtn.addEventListener('click', () => {
    const modes = ['off', 'all', 'one'];
    const currentIdx = modes.indexOf(repeatMode);
    repeatMode = modes[(currentIdx + 1) % modes.length];
    
    repeatBtn.setAttribute('data-state', repeatMode);
    repeatBtn.classList.toggle('active', repeatMode !== 'off');
});

audio.addEventListener('timeupdate', () => {
    const percent = (audio.currentTime / audio.duration) * 100;
    progressBar.value = percent || 0;
    progressFill.style.width = `${percent || 0}%`;
    currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('ended', () => {
    if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
    } else if (repeatMode === 'all' || currentIndex < tracks.length - 1) {
        nextTrack();
    } else {
        isPlaying = false;
        document.body.classList.remove('is-playing');
    }
});

progressBar.addEventListener('input', () => {
    const time = (progressBar.value / 100) * audio.duration;
    audio.currentTime = time;
});

volumeSlider.addEventListener('input', () => {
    audio.volume = volumeSlider.value;
    volumeFill.style.width = `${volumeSlider.value * 100}%`;
});

themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
});

favoriteBtn.addEventListener('click', () => {
    favoriteBtn.classList.toggle('active');
});

// Queue Rendering
function renderQueue() {
    queueListEl.innerHTML = '';
    tracks.forEach((track, index) => {
        const item = document.createElement('div');
        item.className = 'track-item';
        if (index === currentIndex) item.classList.add('active');
        
        item.innerHTML = `
            <img src="${track.cover}" alt="" class="item-thumb">
            <div class="item-info">
                <p class="item-title">${track.title}</p>
                <p class="item-artist">${track.artist}</p>
            </div>
            <div class="item-meta">
                <div class="eq-container">
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                </div>
                <span class="item-duration">${track.duration}</span>
            </div>
        `;
        
        item.addEventListener('click', () => {
            currentIndex = index;
            loadTrack(currentIndex);
            if (!isPlaying) togglePlay();
        });
        
        queueListEl.appendChild(item);
    });
}

// Shortcuts
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
    }
});

init();
