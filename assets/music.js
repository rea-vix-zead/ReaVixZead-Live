const music = document.querySelector('[data-site-music]');
const audio = music.querySelector('audio');
const musicButton = music.querySelector('button');
const action = music.querySelector('[data-music-action]');
const storageKey = 'rea-site-music';

let saved = {};
try {
  saved = JSON.parse(sessionStorage.getItem(storageKey)) || {};
} catch {
  // Playback still works when session storage is unavailable.
}

let musicVolume = 0.25;
try {
  const storedVolume = localStorage.getItem('rvz-music-volume');
  if (storedVolume !== null && Number.isFinite(Number(storedVolume))) musicVolume = Math.max(0, Math.min(1, Number(storedVolume)));
} catch {}
audio.volume = musicVolume;
const musicVolumeLabel = document.createElement('label');
musicVolumeLabel.className = 'music-volume';
musicVolumeLabel.textContent = '音量';
const musicVolumeInput = document.createElement('input');
musicVolumeInput.type = 'range';
musicVolumeInput.min = '0';
musicVolumeInput.max = '100';
musicVolumeInput.value = String(Math.round(audio.volume * 100));
musicVolumeInput.setAttribute('aria-label', '背景音樂音量');
musicVolumeInput.addEventListener('input', () => {
  audio.volume = Number(musicVolumeInput.value) / 100;
  try { localStorage.setItem('rvz-music-volume', String(audio.volume)); } catch {}
});
musicVolumeLabel.append(musicVolumeInput);
music.append(musicVolumeLabel);

function saveMusic() {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({
      position: audio.currentTime || saved.position || 0,
    }));
  } catch {
    // Playback does not depend on session storage.
  }
}

function playMusic() {
  // When autoplay is blocked, the play button remains available.
  audio.play().catch(() => {});
}

audio.addEventListener('loadedmetadata', () => {
  if (Number.isFinite(saved.position) && saved.position > 0 && saved.position < audio.duration) {
    audio.currentTime = saved.position;
  }
}, { once: true });

audio.addEventListener('play', () => { action.textContent = '暫停音樂'; });
audio.addEventListener('pause', () => { action.textContent = '播放音樂'; });
audio.addEventListener('error', () => {
  action.textContent = '音樂暫無法載入';
  musicButton.disabled = true;
});

musicButton.addEventListener('click', () => {
  if (audio.paused) {
    playMusic();
  } else {
    audio.pause();
  }
  saveMusic();
});

window.addEventListener('pagehide', saveMusic);
music.hidden = false;
// Every page starts silent. Playback requires the visitor's explicit click.
