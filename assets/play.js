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
    "今天先對自己說一句：你已經很努力了。",
    "把肩膀放鬆一點，今天可以慢慢來。",
    "有時候，平平安安地過完一天就很好。",
    "想不到要說什麼，也可以來這裡坐一會兒。",
    "這一刻先歇歇，等準備好了再出發。",
    "今天的步伐小一點，也有自己的意義。",
    "留一點溫柔給自己，你也值得被照顧。",
    "把今天的小開心收好，像把星星放進口袋。",
    "今天先存檔，等電量回來再出發。",
    "能讓自己舒服一點的小事，也值得認真對待。",
    "試了一次，就比站在原地多了一點經驗。",
    "先完成眼前的一小步，接下來再慢慢想。",
    "遇到卡關的地方，可以換條路線看看。",
    "你的進度條，有自己的速度。",
    "今天學會的一點點，都是下次出發的裝備。",
    "給新嘗試一點時間，也給自己一點耐心。",
    "把目標拆成小任務，完成一格也值得開心。",
    "練習的每一場，都在累積熟悉的感覺。",
    "先替願意嘗試的自己，點一個小小的讚。",
    "今天做得到多少，就先好好完成多少。",
    "路過一朵花、一陣風，也可以是今天的小獎勵。",
    "找個舒服的位置，給今天留一段喜歡的時光。",
    "一首喜歡的歌，也能替日常添一點顏色。",
    "和喜歡的人說句嗨，把小小的心意送出去。",
    "今天如果笑了一下，就把那個瞬間記下來。",
    "發現一件有趣的小事，今天就多了一個故事。",
    "把喜歡的事排進生活，哪怕只有十分鐘。",
    "今天的星光任務：找一件讓自己微笑的小事。",
    "有空就看看窗外，讓眼睛也去散個步。",
    "偶爾把行程留白，讓生活有一點呼吸的空間。",
    "這一局先暖身，下一局再慢慢找到節奏。",
    "今天電量少一點，就用省電模式過日子。",
    "先喝口水，杰德的小宇宙還在這裡。",
    "運氣還沒刷出來之前，先享受路上的風景。",
    "把煩惱暫時放進背包，空出雙手接一片櫻花。",
    "今天的成就解鎖：願意替自己停留片刻。",
    "遊戲可以重開，心情也可以慢慢整理。",
    "偶爾當個安靜的隊友，也有自己的陪伴方式。",
    "今天先收集快樂碎片，慢慢拼成喜歡的日常。",
    "勝利畫面很開心，一起玩的過程也值得收藏。",
    "謝謝你路過這片星河，讓小宇宙多了一點熱鬧。",
    "開心的時候來分享，安靜的時候也有位置。",
    "每一句真心的問候，都能成為一點溫暖。",
    "如果今天過得很滿，這裡留一點安靜給你。",
    "有想分享的小事，聊天室裡可以慢慢說。",
    "能和朋友一起笑一場，是很珍貴的小幸運。",
    "把一句鼓勵送給別人，也記得留一句給自己。",
    "今天遇見的善意，值得好好收在心裡。",
    "下次碰面的時候，再一起交換新的故事。",
    "帶著今天收下的小小星光，照自己的步調回家。",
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
  const initialChoices = ["英雄聯盟", "特戰英豪", "APEX 英雄", "聯盟戰棋", "鬥陣特攻 2", "Minecraft", "星露谷物語", "恐鬼症", "和朋友合作一場", "探索一款新遊戲", "今天輕鬆聊聊", "喝水休息 5 分鐘", "伸展肩頸 3 分鐘", "到窗邊看看遠方", "散步放鬆 10 分鐘", "學一句實用英文", "讀書充電 10 分鐘", "練習剪輯一小段", "回顧今天的小進步", "整理明天一件小目標"];
  const legacyChoices = ['特戰英豪', '和朋友合作一場', '探索一款新遊戲', '今天輕鬆聊聊'];
  const validateChoices = list => Array.isArray(list) && list.length >= 2 && list.length <= 24 && list.every(s => typeof s === 'string' && s.trim() && [...s].length <= 24);
  let choices = get('rvz-wheel-options', initialChoices);
  if (!validateChoices(choices) || JSON.stringify(choices) === JSON.stringify(legacyChoices)) choices = [...initialChoices];
  let spinning = false, rotation = 0;
  const colors = ['#9e648d', '#796baf', '#b5779b', '#655c92', '#ad759e', '#8378b5'];
  function drawWheel() {
    const step = 360 / choices.length;
    $('wheel-disc').style.background = 'conic-gradient(' + choices.map((_, i) => colors[i % colors.length] + ' ' + (i * step) + 'deg ' + ((i + 1) * step) + 'deg').join(',') + ')';
    $('wheel-disc').querySelectorAll('.wheel-label').forEach(label => label.remove());
    choices.forEach((_, i) => {
      const label = document.createElement('span'); label.className = 'wheel-label'; label.textContent = String(i + 1);
      const angle = (i + .5) * step;
      label.style.fontSize = choices.length > 16 ? '12px' : '14px';
      label.style.width = label.style.height = choices.length > 16 ? '20px' : '24px';
      label.style.margin = choices.length > 16 ? '-10px' : '-12px';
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
    if (!validateChoices(next)) { $('wheel-options-status').textContent = '請填入 2～24 個選項，每個最多 24 字。'; return; }
    choices = next; put('rvz-wheel-options', choices); drawWheel();
    $('wheel-options-status').textContent = '清單已套用，只留在這個瀏覽器。';
    $('wheel-result').textContent = '新的清單準備好了，再轉一次吧。';
  });
  $('wheel-reset').addEventListener('click', () => {
    if (spinning) return;
    choices = [...initialChoices]; put('rvz-wheel-options', choices); drawWheel();
    $('wheel-options-status').textContent = '已恢復 20 個遊戲、休息與成長選項。';
    $('wheel-result').textContent = '想玩、想休息，或想進步，都可以轉一下。';
  });
  $('wheel-button').addEventListener('click', () => {
    if (spinning) return;
    spinning = true; $('wheel-button').disabled = true; $('wheel-save').disabled = true; $('wheel-reset').disabled = true;
    const index = pick(choices.length);
    const target = (360 - (index + .5) * 360 / choices.length + 360) % 360;
    rotation += 1800 + ((target - rotation % 360 + 360) % 360);
    $('wheel-disc').style.transform = 'rotate(' + rotation + 'deg)';
    $('wheel-result').textContent = '星河正在幫你挑選……';
    const finish = () => {
      spinning = false; $('wheel-button').disabled = false; $('wheel-save').disabled = false; $('wheel-reset').disabled = false;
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



