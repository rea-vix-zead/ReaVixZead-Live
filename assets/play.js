(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const get = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const put = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const pick = count => {
    if (window.crypto?.getRandomValues) {
      const bytes = new Uint32Array(1);
      const ceiling = Math.floor(4294967296 / count) * count;
      do { crypto.getRandomValues(bytes); } while (bytes[0] >= ceiling);
      return bytes[0] % count;
    }
    return Math.floor(Math.random() * count);
  };

  // Familiar expressions from the artwork already used on the website.
  const buddy = [
    ['assets/raven-watch.png', '歡迎來到杰德的銀河小宇宙。'],
    ['assets/raven-live.png', '來了～今天也一起玩吧！'],
    ['assets/raven-cheer.png', '今天也替你加油，照自己的步調來就好。'],
    ['assets/raven-celebrate.png', '小小的開心，也值得一起慶祝！'],
  ];
  let buddyIndex = 0;
  $('buddy-button').addEventListener('click', () => {
    buddyIndex = (buddyIndex + 1 + pick(buddy.length - 1)) % buddy.length;
    $('buddy-image').src = buddy[buddyIndex][0];
    $('buddy-message').textContent = buddy[buddyIndex][1];
  });

  // One note per Taiwan calendar day, saved in this browser.
  const notes = [
    '慢一點也沒關係，照自己的步調走。',
    '不用每次都拿 MVP，願意再試就很棒。',
    '今天也留一點時間，做自己喜歡的事。',
    '有些好玩的時刻，是和朋友一起創造的。',
    '安靜待著，也是一種溫柔的陪伴。',
    '先把今天的小事做好，就是前進。',
    '累了就歇一會兒，星光會在這裡等你。',
    '試試沒玩過的路線，也許會遇到驚喜。',
    '今天的你，也值得一句「辛苦了」。',
    '不急著贏，先享受這一場。',
  ];
  const taiwanDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  let dayNote = get('rvz-daily-star', null);
  function showNote() {
    const today = taiwanDay();
    if (!dayNote || dayNote.day !== today || !Number.isInteger(dayNote.index) || !notes[dayNote.index]) {
      dayNote = { day: today, index: pick(notes.length) };
      put('rvz-daily-star', dayNote);
    }
    $('fortune-result').textContent = notes[dayNote.index];
    $('fortune-date').textContent = today + ' · 今日的小語已收好，明天再來看看。';
    $('fortune-button').textContent = '再讀一次今日小語';
    $('fortune-result').classList.remove('fortune-reveal');
    requestAnimationFrame(() => $('fortune-result').classList.add('fortune-reveal'));
  }
  $('fortune-button').addEventListener('click', showNote);
  if (dayNote?.day === taiwanDay()) showNote();

  // Editable choices are rendered only as text; they never become HTML.
  const initialChoices = ['特戰英豪', '和朋友合作一場', '探索一款新遊戲', '今天輕鬆聊聊'];
  const validateChoices = list => Array.isArray(list) && list.length >= 2 && list.length <= 12 && list.every(s => typeof s === 'string' && s.trim() && [...s].length <= 24);
  let choices = get('rvz-wheel-options', initialChoices);
  if (!validateChoices(choices)) choices = [...initialChoices];
  let spinning = false, rotation = 0;
  const colors = ['#9e648d', '#796baf', '#b5779b', '#655c92', '#ad759e', '#8378b5'];
  function drawWheel() {
    const step = 360 / choices.length;
    $('wheel-disc').style.background = 'conic-gradient(' + choices.map((_, i) => colors[i % colors.length] + ' ' + (i * step) + 'deg ' + ((i + 1) * step) + 'deg').join(',') + ')';
    $('wheel-disc').querySelectorAll('.wheel-label').forEach(label => label.remove());
    choices.forEach((_, i) => {
      const label = document.createElement('span'); label.className = 'wheel-label'; label.textContent = String(i + 1);
      const angle = (i + .5) * step;
      label.style.transform = 'rotate(' + angle + 'deg) translateY(-88px) rotate(' + (-angle) + 'deg)';
      $('wheel-disc').append(label);
    });
    $('wheel-options').value = choices.join('\n');
    $('wheel-options-list').replaceChildren(...choices.map((name, i) => {
      const item = document.createElement('li'); item.textContent = (i + 1) + ' · ' + name; return item;
    }));
  }
  drawWheel();
  $('wheel-save').addEventListener('click', () => {
    if (spinning) return;
    const next = $('wheel-options').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!validateChoices(next)) { $('wheel-options-status').textContent = '請填入 2～12 個選項，每個最多 24 字。'; return; }
    choices = next; put('rvz-wheel-options', choices); drawWheel();
    $('wheel-options-status').textContent = '清單已套用，只留在這個瀏覽器。';
    $('wheel-result').textContent = '新的清單準備好了，再轉一次吧。';
  });
  $('wheel-button').addEventListener('click', () => {
    if (spinning) return;
    spinning = true; $('wheel-button').disabled = true; $('wheel-save').disabled = true;
    const index = pick(choices.length);
    const target = (360 - (index + .5) * 360 / choices.length + 360) % 360;
    rotation += 1800 + ((target - rotation % 360 + 360) % 360);
    $('wheel-disc').style.transform = 'rotate(' + rotation + 'deg)';
    $('wheel-result').textContent = '星河正在幫你挑選……';
    const finish = () => {
      spinning = false; $('wheel-button').disabled = false; $('wheel-save').disabled = false;
      $('wheel-result').textContent = '這次選到：' + choices[index];
    };
    setTimeout(finish, matchMedia('(prefers-reduced-motion: reduce)').matches ? 20 : 2700);
  });

  // Short, bounded rounds. Leaving the tab ends the round instead of counting time in the background.
  let gameActive = false, score = 0, deadline = 0, spawnTimer, clockTimer;
  let best = Number(get('rvz-sakura-best', 0));
  if (!Number.isFinite(best) || best < 0) best = 0;
  $('sakura-best').textContent = String(best);
  const petalTimers = new Set();
  function endRound(reason) {
    if (!gameActive) return;
    gameActive = false; clearInterval(spawnTimer); clearInterval(clockTimer);
    petalTimers.forEach(clearTimeout); petalTimers.clear();
    $('sakura-arena').querySelectorAll('.catch-petal').forEach(p => p.remove());
    if (score > best) { best = score; put('rvz-sakura-best', best); $('sakura-best').textContent = String(best); }
    $('sakura-start').disabled = false; $('sakura-stop').disabled = true;
    $('sakura-placeholder').hidden = false;
    $('sakura-status').textContent = reason + ' 這次接住 ' + score + ' 朵，最佳紀錄 ' + best + ' 朵。';
  }
  function spawnPetal() {
    if (!gameActive) return;
    const petal = document.createElement('button');
    petal.type = 'button'; petal.className = 'catch-petal'; petal.setAttribute('aria-label', '接住一朵櫻花');
    petal.style.setProperty('--left', (5 + pick(77)) + '%');
    petal.style.setProperty('--still-top', (20 + pick(175)) + 'px');
    petal.addEventListener('click', () => {
      if (!gameActive || petal.disabled) return;
      if (performance.now() >= deadline) { endRound('時間到了。'); return; }
      petal.disabled = true; score++; $('sakura-score').textContent = String(score);
      petal.remove();
    }, { once: true });
    $('sakura-arena').append(petal);
    const timer = setTimeout(() => { petal.remove(); petalTimers.delete(timer); }, 3500);
    petalTimers.add(timer);
  }
  $('sakura-start').addEventListener('click', () => {
    if (gameActive) return;
    gameActive = true; score = 0; deadline = performance.now() + 20000;
    $('sakura-score').textContent = '0'; $('sakura-time').textContent = '20';
    $('sakura-start').disabled = true; $('sakura-stop').disabled = false; $('sakura-placeholder').hidden = true;
    $('sakura-status').textContent = '開始囉，點點花瓣，把春天接住。';
    spawnPetal(); spawnTimer = setInterval(spawnPetal, 650);
    clockTimer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      $('sakura-time').textContent = String(remaining);
      if (!remaining) endRound('時間到了。');
    }, 200);
  });
  $('sakura-stop').addEventListener('click', () => endRound('這一局先休息。'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) endRound('離開頁面，這一局先收好。'); });

  // Reuse the existing ambient engine; no second sound track is created.
  const presets = { relax: { rain: 85, wind: 35, space: 55 }, stream: { rain: 25, wind: 15, space: 30 }, space: { rain: 0, wind: 0, space: 100 } };
  const engine = window.rvzAmbience;
  function syncMix() {
    if (!engine) return;
    const mix = engine.getMix();
    document.querySelectorAll('[data-mix-layer]').forEach(input => {
      const key = input.dataset.mixLayer; input.value = String(mix[key]);
      $('mix-' + key + '-value').textContent = mix[key] + '%';
    });
    document.querySelectorAll('[data-sound-preset]').forEach(button => {
      const preset = presets[button.dataset.soundPreset];
      button.setAttribute('aria-pressed', String(Object.keys(preset).every(k => preset[k] === mix[k])));
    });
  }
  function syncSound() {
    if (!engine) return;
    const state = engine.getState();
    $('mixer-toggle').textContent = state.enabled ? '關閉環境音' : '開啟環境音';
    $('mixer-status').textContent = !state.enabled ? '環境音已關閉；調整比例不會自動打開聲音。' : state.videoPaused ? '影片播放中，環境音暫停。' : state.playing ? '正在播放。總音量可在「星空與環境音」面板調整。' : '已準備好；點一下頁面或開啟環境音就能聆聽。';
  }
  if (engine) {
    syncMix(); syncSound();
    document.querySelectorAll('[data-mix-layer]').forEach(input => input.addEventListener('input', () => engine.setMix({ [input.dataset.mixLayer]: Number(input.value) })));
    document.querySelectorAll('[data-sound-preset]').forEach(button => button.addEventListener('click', () => engine.setMix(presets[button.dataset.soundPreset])));
    $('mixer-toggle').addEventListener('click', () => { if (engine.getState().enabled) engine.stop(); else engine.play(); syncSound(); });
    document.addEventListener('rvz:ambience-mix', syncMix);
    document.addEventListener('rvz:ambience-state', syncSound);
  } else {
    $('mixer-toggle').disabled = true;
    document.querySelectorAll('[data-mix-layer],[data-sound-preset]').forEach(control => { control.disabled = true; });
    $('mixer-status').textContent = '環境音暫時無法載入，重新整理後再試試。';
  }

  // Browser-made share artwork; the source portrait stays on the same website.
  const website = 'https://rea-vix-zead.github.io/ReaVixZead-Live/';
  const canvas = $('share-canvas'), ctx = canvas.getContext('2d');
  let portraitPromise;
  function loadPortrait() {
    if (!portraitPromise) portraitPromise = new Promise(resolve => {
      const image = new Image(); image.onload = () => resolve(image); image.onerror = () => resolve(null); image.src = 'assets/avatar.jpg';
    });
    return portraitPromise;
  }
  function drawWrapped(text, x, y, maxWidth, lineHeight) {
    let line = '';
    for (const letter of [...text]) {
      if (ctx.measureText(line + letter).width > maxWidth && line) { ctx.fillText(line, x, y); y += lineHeight; line = letter; } else line += letter;
    }
    if (line) ctx.fillText(line, x, y);
  }
  async function renderCard() {
    if (!ctx) { $('share-status').textContent = '此瀏覽器無法產生圖片，仍可複製官網網址。'; return; }
    $('share-generate').disabled = true; $('share-download').hidden = true;
    $('share-status').textContent = '正在收集一小片星河……';
    try {
      const image = await loadPortrait();
      const background = ctx.createLinearGradient(0, 0, 1200, 630);
      background.addColorStop(0, '#49304d'); background.addColorStop(.5, '#2b203b'); background.addColorStop(1, '#61405e');
      ctx.fillStyle = background; ctx.fillRect(0, 0, 1200, 630);
      const glow = ctx.createRadialGradient(580, 260, 20, 580, 260, 580);
      glow.addColorStop(0, '#dfb1e155'); glow.addColorStop(1, '#dfb1e100'); ctx.fillStyle = glow; ctx.fillRect(0, 0, 1200, 630);
      for (let i = 0; i < 100; i++) {
        ctx.fillStyle = i % 3 ? '#f5d8ec77' : '#ffffffaa';
        ctx.beginPath(); ctx.arc((i * 113 + 23) % 1200, (i * 71 + 31) % 630, i % 3 ? 1 : 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#e9c0df66'; ctx.lineWidth = 2; ctx.strokeRect(28, 28, 1144, 574);
      if (image) { ctx.save(); ctx.beginPath(); ctx.arc(940, 285, 190, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(image, 750, 95, 380, 380); ctx.restore(); }
      else { ctx.fillStyle = '#efc5e5'; ctx.font = '150px sans-serif'; ctx.fillText('✦', 865, 340); }
      ctx.fillStyle = '#edc6e2'; ctx.font = '20px "Microsoft JhengHei", sans-serif'; ctx.fillText('GAME. CHAT. CONNECT.', 70, 110);
      ctx.fillStyle = '#fff1fa'; ctx.font = 'bold 58px "Microsoft JhengHei", sans-serif'; ctx.fillText('雷貝斯杰德', 70, 210);
      ctx.fillStyle = '#f6c2e4'; ctx.font = 'bold 35px "Segoe UI", sans-serif'; ctx.fillText('Rea_Vix_Zead', 70, 268);
      ctx.fillStyle = '#f8e6f3'; ctx.font = '29px "Microsoft JhengHei", sans-serif';
      drawWrapped($('share-message').value.trim() || '來杰德的直播小宇宙坐坐吧。', 70, 355, 620, 48);
      ctx.fillStyle = '#ddbdd9'; ctx.font = '20px "Segoe UI", sans-serif'; ctx.fillText(website, 70, 540);
      ctx.font = '18px "Microsoft JhengHei", sans-serif'; ctx.fillText('角色圖像權利歸原權利人所有。', 70, 576);
      $('share-download').href = canvas.toDataURL('image/png');
      $('share-download').hidden = false;
      $('share-status').textContent = '小卡做好了，可以下載 PNG，或複製官網網址。';
    } catch { $('share-status').textContent = '小卡暫時無法產生，仍可複製官網網址。'; }
    finally { $('share-generate').disabled = false; }
  }
  $('share-generate').addEventListener('click', renderCard);
  $('share-message').addEventListener('input', () => { $('share-download').hidden = true; $('share-status').textContent = '文字已修改，按「產生小卡」更新預覽。'; });
  $('share-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(website); $('share-status').textContent = '官網網址已複製，可以貼給朋友囉。'; }
    catch { $('share-status').textContent = '請複製這個網址：' + website; }
  });
  renderCard();
})();
