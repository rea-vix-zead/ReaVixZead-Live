// The playlist remains the default; the featured clip is a separate entry.
(() => {
  const playlistId = 'PLDTGe-7_gr4g';
  const activePlayers = new Set();
  function report(id, playing) {
    if (playing) activePlayers.add(id); else activePlayers.delete(id);
    const active = activePlayers.size > 0;
    document.documentElement.dataset.videoPlaying = String(active);
    document.dispatchEvent(new CustomEvent('rvz:media-state', { detail: { active } }));
  }
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src; script.async = true;
      script.onload = resolve; script.onerror = reject;
      document.head.append(script);
    });
  }
  const sections = [...document.querySelectorAll('[data-youtube-highlight]')];
  const frames = sections.map((section, index) => {
    const iframe = document.createElement('iframe');
    iframe.id = 'highlight-player-' + index;
    const params = new URLSearchParams({
      list: playlistId, enablejsapi: '1', origin: location.origin, playsinline: '1', autoplay: '0',
    });
    iframe.src = 'https://www.youtube-nocookie.com/embed/videoseries?' + params;
    iframe.title = '杰德精華播放清單';
    iframe.loading = 'lazy';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    const frame = section.querySelector('[data-highlight-player]');
    frame.append(iframe); frame.hidden = false;
    const placeholder = section.querySelector('[data-highlight-placeholder]');
    if (placeholder) placeholder.hidden = true;
    return { iframe, section, player: null, ready: false };
  });
  // Until the API is ready, recommendation links still open YouTube normally.
  frames.forEach(record => {
    record.section.querySelectorAll('[data-recommended-video]').forEach(link => {
      link.addEventListener('click', event => {
        if (!record.ready) return;
        event.preventDefault();
        record.player.loadVideoById(link.dataset.recommendedVideo);
        record.iframe.scrollIntoView({ block: 'center', behavior: 'auto' });
        record.iframe.focus({ preventScroll: true });
      });
    });
  });
  function connectYouTube() {
    frames.forEach(record => {
      record.player = new YT.Player(record.iframe, {
        events: {
          onReady: () => {
            record.ready = true;
            const note = record.section.querySelector('.video-ambient-note');
            if (note) note.textContent = '播放精華時，環境音會暫停；暫停或結束影片後恢復原設定。';
          },
          onStateChange: event => {
            // Keep ambient audio paused during buffering to avoid sound flicker.
            if (event.data === YT.PlayerState.PLAYING || event.data === YT.PlayerState.BUFFERING) {
              report(record.iframe.id, true);
            } else if ([YT.PlayerState.PAUSED, YT.PlayerState.ENDED, YT.PlayerState.CUED, YT.PlayerState.UNSTARTED].includes(event.data)) {
              report(record.iframe.id, false);
            }
          },
          onError: () => report(record.iframe.id, false),
        },
      });
    });
  }
  if (frames.length) {
    if (window.YT?.Player) connectYouTube();
    else {
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { previousReady?.(); connectYouTube(); };
      loadScript('https://www.youtube.com/iframe_api').catch(() => {});
    }
  }
  const twitchFrame = document.querySelector('[data-twitch-player]');
  if (twitchFrame) {
    const fallback = twitchFrame.innerHTML;
    loadScript('https://player.twitch.tv/js/embed/v1.js').then(() => {
      try {
        twitchFrame.replaceChildren();
        const player = new Twitch.Player(twitchFrame.id, {
          width: '100%', height: '100%', channel: 'rea_vix_zead',
          parent: [location.hostname], autoplay: false,
        });
        const id = twitchFrame.id;
        [Twitch.Player.PLAY, Twitch.Player.PLAYING].forEach(type => player.addEventListener(type, () => report(id, true)));
        [Twitch.Player.PAUSE, Twitch.Player.ENDED, Twitch.Player.OFFLINE, Twitch.Player.PLAYBACK_BLOCKED]
          .forEach(type => player.addEventListener(type, () => report(id, false)));
      } catch {
        twitchFrame.innerHTML = fallback;
        report(twitchFrame.id, false);
      }
    }).catch(() => {}); // Retain the normal iframe if the SDK cannot load.
  }
})();
