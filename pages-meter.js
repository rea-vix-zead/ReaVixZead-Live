/* Estimated GitHub Pages transfer. No visitor IDs, cookies or page URLs in payload. */
(() => {
  'use strict';
  try {
    const endpoint = 'https://script.google.com/macros/s/AKfycbwvTKXHn4zWRQOxPAv6zhAwsdJ8g8oufv3cl65xGvr9UAuNLn_ad2xsPAYUjNDZS0rzqQ/exec';
    if (!endpoint.startsWith('https://script.google.com/macros/s/') ||
        location.origin !== 'https://rea-vix-zead.github.io' || !window.PerformanceObserver) return;
    const prefix = '/' + location.pathname.split('/')[1] + '/';
    const site = prefix === '/QichengLifeStudio/' ? 'Q' : prefix === '/ReaVixZead-Live/' ? 'L' : '';
    if (!site || window.__luccaMeter) return;
    window.__luccaMeter = true;
    let bytes = 0, timer;
    function flush() {
      clearTimeout(timer);
      timer = null;
      if (!bytes) return;
      const amount = bytes;
      bytes = 0;
      try {
        fetch(endpoint, {method:'POST', mode:'no-cors', credentials:'omit',
          referrerPolicy:'no-referrer', keepalive:true, redirect:'manual',
          body:site + ':' + amount}).catch(() => {});
      } catch {}
    }
    function count(entries) {
      for (const entry of entries) {
        if (!entry.name.startsWith(location.origin + prefix) ||
            !Number.isSafeInteger(entry.transferSize) || entry.transferSize <= 0) continue;
        if (bytes + entry.transferSize > 16000000) flush();
        bytes += Math.min(16000000, entry.transferSize);
      }
      if (bytes && !timer) timer = setTimeout(flush, 5000);
    }
    const observer = new PerformanceObserver(list => count(list.getEntries()));
    observer.observe({type:'resource', buffered:true});
    count(performance.getEntriesByType('navigation'));
    const finish = () => { count(observer.takeRecords()); flush(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); });
    window.addEventListener('pagehide', finish);
  } catch {}
})();
