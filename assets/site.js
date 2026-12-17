const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
function closeMenu() {
  nav.removeAttribute('data-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', '開啟導覽選單');
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  nav.toggleAttribute('data-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '關閉導覽選單' : '開啟導覽選單');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
nav?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
let toastTimer;
document.querySelector('[data-copy-email]')?.addEventListener('click', async event => {
  const toast = document.querySelector('.toast');
  try {
    await navigator.clipboard.writeText(event.currentTarget.dataset.copyEmail);
    toast.textContent = '信箱已複製，可以貼到你的郵件程式。';
  } catch {
    toast.textContent = '無法自動複製，請選取上方信箱，或按「寄信給我」。';
  }
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
});


/* Decorative sky stays outside the accessibility tree and never intercepts input. */
(() => {
  if (document.querySelector('.sakura-sky')) return;
  const sky = document.createElement('div');
  sky.className = 'sakura-sky';
  sky.setAttribute('aria-hidden', 'true');
  const stars = document.createElement('div');
  const petals = document.createElement('div');
  for (let i = 0; i < 36; i++) {
    const star = document.createElement('span');
    star.className = 'sky-star';
    star.style.cssText = `--x:${(i * 47 + 7) % 100}%;--y:${(i * 31 + 5) % 100}%;--size:${i % 3 + 1}px;--duration:${4 + i % 6}s;--delay:-${i % 9}s`;
    stars.append(star);
  }
  for (let i = 0; i < 10; i++) {
    const petal = document.createElement('span');
    petal.className = 'sakura-petal';
    petal.style.cssText = `--x:${(i * 37 + 3) % 100}%;--size:${9 + i % 6}px;--duration:${18 + i % 9}s;--delay:-${i * 3.7}s`;
    petals.append(petal);
  }
  const meteor = document.createElement('span');
  meteor.className = 'sky-meteor';
  sky.append(stars, petals, meteor);
  document.body.prepend(sky);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sky-motion-toggle';
  button.setAttribute('aria-pressed', 'false');
  button.textContent = '暫停花瓣與星光';
  button.addEventListener('click', () => {
    const paused = document.body.classList.toggle('sky-paused');
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? '播放花瓣與星光' : '暫停花瓣與星光';
  });
  document.body.append(button);
  const syncVisibility = () => document.body.classList.toggle('sky-hidden', document.hidden);
  document.addEventListener('visibilitychange', syncVisibility);
  syncVisibility();
})();

/* Layered, locally synthesized fine rain and spacious celestial ambience. */
(() => {
  const panel = document.createElement('div');
  panel.className = 'ambient-panel';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', '背景效果與環境音');
  const motion = document.querySelector('.sky-motion-toggle');
  if (motion) panel.append(motion);
  const sound = document.createElement('button');
  sound.type = 'button';
  sound.className = 'ambient-sound-toggle';
  sound.textContent = '星河微雨環境音：待啟動';
  sound.setAttribute('aria-pressed', 'false');
  const label = document.createElement('label');
  label.className = 'ambient-volume';
  label.textContent = '音量';
  const volume = document.createElement('input');
  volume.type = 'range'; volume.min = '0'; volume.max = '100'; volume.value = '30';
  volume.setAttribute('aria-label', '星河微雨環境音音量');
  label.append(volume);
  panel.append(sound, label);
  document.body.append(panel);
  let context, gain, enabled = true;
  const layerGains = {};
  const mix = { rain: 100, wind: 100, space: 100 };
  try {
    const savedMix = JSON.parse(localStorage.getItem('rvz-ambient-mix'));
    for (const key of Object.keys(mix)) {
      if (Number.isFinite(savedMix?.[key])) mix[key] = Math.max(0, Math.min(100, savedMix[key]));
    }
  } catch {}
  function applyMix(next = {}) {
    for (const key of Object.keys(mix)) {
      if (Number.isFinite(next[key])) mix[key] = Math.max(0, Math.min(100, next[key]));
    }
    const levels = { rain: .26 * mix.rain / 100, wind: .16 * mix.wind / 100, drops: mix.rain / 100, space: .65 * mix.space / 100 };
    if (context) for (const [key, level] of Object.entries(levels)) {
      if (layerGains[key]) layerGains[key].gain.setTargetAtTime(level, context.currentTime, .25);
    }
    try { localStorage.setItem('rvz-ambient-mix', JSON.stringify(mix)); } catch {}
    document.dispatchEvent(new CustomEvent('rvz:ambience-mix'));
  }
  let videoPauseTimer;
  const videoActive = () => document.documentElement.dataset.videoPlaying === 'true';
  try { enabled = localStorage.getItem('rvz-ambient-enabled') !== 'false'; volume.value = localStorage.getItem('rvz-ambient-volume') || '30'; } catch {}
  function updateLabel() {
    const playing = enabled && context?.state === 'running';
    sound.textContent = !enabled ? '星河微雨環境音：關閉' : videoActive() ? '環境音：影片播放中暫停' : playing ? '星河微雨環境音：開啟' : '星河微雨環境音：待啟動';
    sound.setAttribute('aria-pressed', String(playing && !videoActive()));
    document.dispatchEvent(new CustomEvent('rvz:ambience-state'));
  }
  function makeAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { sound.textContent = '此瀏覽器不支援環境音'; sound.disabled = true; volume.disabled = true; return false; }
    context = new Audio();
    gain = context.createGain(); gain.gain.value = 0;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -15; limiter.knee.value = 18; limiter.ratio.value = 3;
    gain.connect(limiter).connect(context.destination);
    const noise = context.createBuffer(2, context.sampleRate * 16, context.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const samples = noise.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    function noiseLayer(highHz, lowHz, level, pan) {
      const source = context.createBufferSource();
      source.buffer = noise; source.loop = true;
      const high = context.createBiquadFilter(); high.type = 'highpass'; high.frequency.value = highHz; high.Q.value = .45;
      const low = context.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = lowHz; low.Q.value = .45;
      const layer = context.createGain(); layer.gain.value = level;
      const position = context.createStereoPanner(); position.pan.value = pan;
      source.connect(high).connect(low).connect(layer).connect(position).connect(gain);
      source.start(0, Math.random() * 8);
      return layer;
    }
    // A soft rain bed, with a darker wind layer underneath.
    layerGains.rain = noiseLayer(320, 1500, .26, -.15);
    layerGains.wind = noiseLayer(90, 700, .16, .15);
    // Tiny, scattered water droplets. Envelopes avoid hard clicks.
    const drops = context.createBuffer(2, context.sampleRate * 24, context.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = drops.getChannelData(channel);
      for (let t = .1; t < 24; t += .7 + Math.random() * 1.4) {
        const length = Math.floor(context.sampleRate * (.07 + Math.random() * .1));
        const offset = Math.floor(t * context.sampleRate);
        const level = .025 + Math.random() * .035;
        for (let j = 0; j < length; j++) {
          const envelope = Math.sin(Math.PI * j / length) * Math.exp(-4 * j / length);
          data[(offset + j) % data.length] += (Math.random() * 2 - 1) * envelope * level;
        }
      }
    }
    const droplets = context.createBufferSource(); droplets.buffer = drops; droplets.loop = true;
    const dropFilter = context.createBiquadFilter(); dropFilter.type = 'lowpass'; dropFilter.frequency.value = 1400;
    layerGains.drops = context.createGain();
    droplets.connect(dropFilter).connect(layerGains.drops).connect(gain); droplets.start();
    // Quiet sustained overtones and slow modulation give the sky a sense of depth.
    const space = context.createGain(); space.gain.value = .65; layerGains.space = space;
    const echo = context.createDelay(3); echo.delayTime.value = .83;
    const feedback = context.createGain(); feedback.gain.value = .28;
    const echoFilter = context.createBiquadFilter(); echoFilter.type = 'lowpass'; echoFilter.frequency.value = 1800;
    space.connect(gain); space.connect(echo); echo.connect(echoFilter); echoFilter.connect(feedback); feedback.connect(echo); echoFilter.connect(gain);
    [130.81, 196, 261.63, 392].forEach((frequency, index) => {
      const tone = context.createOscillator(); tone.type = 'sine'; tone.frequency.value = frequency;
      const level = context.createGain(); level.gain.value = .028;
      const pan = context.createStereoPanner(); pan.pan.value = (index - 1.5) / 2;
      const drift = context.createOscillator(); drift.frequency.value = .035 + index * .009;
      const depth = context.createGain(); depth.gain.value = .007;
      drift.connect(depth).connect(level.gain);
      tone.connect(level).connect(pan).connect(space);
      tone.start(); drift.start();
    });
    // Sparse, gently decaying star tones, rather than a foreground melody.
    const stars = context.createBuffer(2, context.sampleRate * 40, context.sampleRate);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    for (let n = 0; n < 10; n++) {
      const frequency = notes[n % notes.length];
      const offset = Math.floor((n * 3.9 + .3) * context.sampleRate);
      for (let channel = 0; channel < 2; channel++) {
        const data = stars.getChannelData(channel);
        const panLevel = channel === n % 2 ? 1 : .4;
        for (let j = 0; j < context.sampleRate * 2.5; j++) {
          const t = j / context.sampleRate;
          const envelope = Math.min(1, t / .18) * Math.exp(-2.4 * t);
          data[(offset + j) % data.length] += Math.sin(2 * Math.PI * frequency * t) * envelope * .025 * panLevel;
        }
      }
    }
    const starlight = context.createBufferSource(); starlight.buffer = stars; starlight.loop = true;
    starlight.connect(space); starlight.start();
    applyMix();
    context.addEventListener('statechange', updateLabel);
    return true;
  }
  async function start() {
    if (!enabled || document.hidden || videoActive()) return;
    try {
      if (!context && !makeAudio()) return;
      await context.resume();
      if (!enabled || document.hidden || videoActive()) { await context.suspend(); updateLabel(); return; }
      gain.gain.setTargetAtTime(Number(volume.value) / 100 * .18, context.currentTime, .8);
      updateLabel();
    } catch { updateLabel(); }
  }
  sound.addEventListener('click', () => {
    enabled = videoActive() ? !enabled : !(enabled && context?.state === 'running');
    try { localStorage.setItem('rvz-ambient-enabled', String(enabled)); } catch {}
    if (enabled) { start(); updateLabel(); }
    else { context?.suspend().catch(() => {}); updateLabel(); }
  });
  volume.addEventListener('input', () => {
    if (gain && !videoActive()) gain.gain.setTargetAtTime(Number(volume.value) / 100 * .18, context.currentTime, .15);
    try { localStorage.setItem('rvz-ambient-volume', volume.value); } catch {}
  });
  document.addEventListener('rvz:media-state', () => {
    clearTimeout(videoPauseTimer);
    if (videoActive()) {
      if (context?.state === 'running') {
        gain.gain.cancelScheduledValues(context.currentTime);
        gain.gain.setTargetAtTime(0, context.currentTime, .04);
        videoPauseTimer = setTimeout(() => {
          if (videoActive()) context.suspend().catch(() => {});
        }, 180);
      }
    } else if (enabled && context) {
      start();
    }
    updateLabel();
  });
  const activate = event => {
    if (event.target.closest('.ambient-panel')) return;
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    if (enabled) start();
  };
  document.addEventListener('pointerdown', activate, { passive: true });
  document.addEventListener('keydown', activate);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) context?.suspend().catch(() => {});
    else if (enabled && context) start();
  });
  window.rvzAmbience = {
    getMix: () => ({ ...mix }),
    setMix: applyMix,
    getState: () => ({ enabled, playing: enabled && context?.state === 'running' && !videoActive(), videoPaused: videoActive() }),
    play: () => {
      enabled = true;
      try { localStorage.setItem('rvz-ambient-enabled', 'true'); } catch {}
      start(); updateLabel();
    },
    stop: () => {
      enabled = false;
      try { localStorage.setItem('rvz-ambient-enabled', 'false'); } catch {}
      context?.suspend().catch(() => {}); updateLabel();
    },
  };
  updateLabel();
  start();
})();

/* Compact, keyboard-accessible controls; expand only when needed. */
document.addEventListener('DOMContentLoaded', () => {
  for (const [selector, title, key, id] of [
    ['.site-music', '背景音樂', 'rvz-music-collapsed', 'music-panel-details'],
    ['.ambient-panel', '星空與環境音', 'rvz-ambient-collapsed', 'ambient-panel-details'],
  ]) {
    const panel = document.querySelector(selector);
    if (!panel || panel.querySelector('.panel-collapse-toggle')) continue;
    const details = document.createElement('div');
    details.className = 'panel-details'; details.id = id;
    while (panel.firstChild) details.append(panel.firstChild);
    const toggle = document.createElement('button');
    toggle.type = 'button'; toggle.className = 'panel-collapse-toggle';
    toggle.setAttribute('aria-controls', id);
    let collapsed = true;
    try { collapsed = localStorage.getItem(key) !== 'false'; } catch {}
    function render() {
      details.hidden = collapsed;
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.textContent = (collapsed ? '展開' : '收合') + title;
      panel.classList.toggle('panel-is-collapsed', collapsed);
    }
    toggle.addEventListener('click', () => {
      collapsed = !collapsed; render();
      try { localStorage.setItem(key, String(collapsed)); } catch {}
    });
    panel.append(toggle, details); render();
  }
});

// Place both independent mixers in a single dismissible header popover.
// Browsers without the Popover API keep the original inline controls.
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.header-inner');
  const panels = document.querySelectorAll('.ambient-panel, .site-music');
  if (!header || !panels.length || !('showPopover' in HTMLElement.prototype)) return;
  const mixer = document.createElement('div');
  mixer.id = 'sound-mixer';
  mixer.setAttribute('popover', 'auto');
  mixer.setAttribute('role', 'group');
  mixer.setAttribute('aria-label', '音樂與星空設定');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'sound-switch';
  trigger.setAttribute('popovertarget', mixer.id);
  trigger.setAttribute('aria-label', '音效與星空設定');
  trigger.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="M3 10v4m4-9v14m5-17v20m5-15v10m4-7v4"/></svg>音效';
  trigger.addEventListener('click', () => { if (nav && menuButton) closeMenu(); });
  function placeTrigger() {
    if (menuButton && compact.matches) header.insertBefore(trigger, menuButton);
    else header.append(trigger);
  }
  const compact = matchMedia('(max-width:800px)');
  placeTrigger();
  compact.addEventListener('change', placeTrigger);
  document.body.append(mixer);
  panels.forEach(panel => mixer.append(panel));
});
