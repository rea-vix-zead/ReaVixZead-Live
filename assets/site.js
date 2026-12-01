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
  for (let i = 0; i < 14; i++) {
    const petal = document.createElement('span');
    petal.className = 'sakura-petal';
    petal.style.cssText = `--x:${(i * 37 + 3) % 100}%;--size:${9 + i % 6}px;--duration:${18 + i % 9}s;--delay:-${i * 3.7}s`;
    petals.append(petal);
  }
  sky.append(stars, petals);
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

/* Independent, locally synthesized wind-like white noise. */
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
  sound.textContent = '風聲白噪音：待啟動';
  sound.setAttribute('aria-pressed', 'false');
  const label = document.createElement('label');
  label.className = 'ambient-volume';
  label.textContent = '音量';
  const volume = document.createElement('input');
  volume.type = 'range'; volume.min = '0'; volume.max = '100'; volume.value = '15';
  volume.setAttribute('aria-label', '風聲白噪音音量');
  label.append(volume);
  panel.append(sound, label);
  document.body.append(panel);
  let context, gain, source, enabled = true;
  try { enabled = localStorage.getItem('rvz-ambient-enabled') !== 'false'; volume.value = localStorage.getItem('rvz-ambient-volume') || '15'; } catch {}
  function updateLabel() {
    const playing = enabled && context?.state === 'running';
    sound.textContent = playing ? '風聲白噪音：開啟' : enabled ? '風聲白噪音：待啟動' : '風聲白噪音：關閉';
    sound.setAttribute('aria-pressed', String(playing));
  }
  function makeAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { sound.textContent = '此瀏覽器不支援環境音'; sound.disabled = true; volume.disabled = true; return false; }
    context = new Audio();
    const buffer = context.createBuffer(1, context.sampleRate * 8, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    source = context.createBufferSource(); source.buffer = buffer; source.loop = true;
    const low = context.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 950; low.Q.value = .45;
    const high = context.createBiquadFilter(); high.type = 'highpass'; high.frequency.value = 100; high.Q.value = .45;
    gain = context.createGain(); gain.gain.value = 0;
    source.connect(high).connect(low).connect(gain).connect(context.destination);
    source.start();
    context.addEventListener('statechange', updateLabel);
    return true;
  }
  async function start() {
    if (!enabled || document.hidden) return;
    try {
      if (!context && !makeAudio()) return;
      await context.resume();
      if (!enabled) { await context.suspend(); return; }
      gain.gain.setTargetAtTime(Number(volume.value) / 100 * .08, context.currentTime, .3);
      updateLabel();
    } catch { updateLabel(); }
  }
  sound.addEventListener('click', () => {
    enabled = !(enabled && context?.state === 'running');
    try { localStorage.setItem('rvz-ambient-enabled', String(enabled)); } catch {}
    if (enabled) start();
    else { context?.suspend().catch(() => {}); updateLabel(); }
  });
  volume.addEventListener('input', () => {
    if (gain) gain.gain.setTargetAtTime(Number(volume.value) / 100 * .08, context.currentTime, .15);
    try { localStorage.setItem('rvz-ambient-volume', volume.value); } catch {}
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
  updateLabel();
  start();
})();
