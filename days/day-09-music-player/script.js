const tracks = [
    { title: "Midnight Lo-Fi", artist: "Unknown", album: "Covers", duration: 30, audio: "audio/track-1.wav", cover: "images/cover-1.png" },
    { title: "Neon Skyline", artist: "Unknown", album: "Covers", duration: 30, audio: "audio/track-2.wav", cover: "images/cover-2.png" },
    { title: "Velvet Rain", artist: "Unknown", album: "Covers", duration: 30, audio: "audio/track-3.wav", cover: "images/cover-3.png" },
    { title: "Solar Drift", artist: "Unknown", album: "Covers", duration: 30, audio: "audio/track-4.wav", cover: "images/cover-4.png" },
    { title: "Paper Planes", artist: "Unknown", album: "Covers", duration: 30, audio: "audio/track-5.wav", cover: "images/cover-5.png" }
];

let currentTrackIndex = 0;
const audio = new Audio();
const playPauseBtn = document.getElementById('play-pause');
const nextBtn = document.getElementById('next');
const prevBtn = document.getElementById('prev');
const progressBar = document.getElementById('progress-bar');
const currentTimeDisplay = document.getElementById('current-time');
const totalTimeDisplay = document.getElementById('total-time');
const coverImg = document.getElementById('album-cover');
const titleDisplay = document.getElementById('song-title');
const artistDisplay = document.getElementById('song-artist');
const themeToggle = document.getElementById('theme-toggle');

function loadTrack(index) {
    const track = tracks[index];
    audio.src = track.audio;
    coverImg.src = track.cover;
    titleDisplay.textContent = track.title;
    artistDisplay.textContent = track.artist;
    totalTimeDisplay.textContent = formatTime(track.duration);
    progressBar.value = 0;
}

function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

playPauseBtn.addEventListener('click', () => {
    if (audio.paused) {
        audio.play();
        playPauseBtn.textContent = 'Pause';
    } else {
        audio.pause();
        playPauseBtn.textContent = 'Play';
    }
});

nextBtn.addEventListener('click', () => {
    currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
    loadTrack(currentTrackIndex);
    audio.play();
});

prevBtn.addEventListener('click', () => {
    currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    loadTrack(currentTrackIndex);
    audio.play();
});

audio.addEventListener('timeupdate', () => {
    const progress = (audio.currentTime / audio.duration) * 100;
    progressBar.value = progress || 0;
    currentTimeDisplay.textContent = formatTime(audio.currentTime);
});

progressBar.addEventListener('input', () => {
    audio.currentTime = (progressBar.value / 100) * audio.duration;
});

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
});

// Init
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
}
loadTrack(currentTrackIndex);
