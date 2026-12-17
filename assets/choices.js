/* Native anchor navigation first. With no JavaScript all choices remain readable. */
(() => {
  for (const root of document.querySelectorAll('[data-choices]')) {
    const links = Array.from(root.querySelectorAll('[data-choice]'));
    const panels = links.map(a => document.getElementById(a.hash.slice(1)));
    if (!links.length || panels.some(p => !p || !root.contains(p))) continue;
    const render = (jump = false) => {
      const selected = links.findIndex(a => a.hash === location.hash);
      const active = Math.max(0, selected);
      links.forEach((a, i) => {
        if (active === i) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
        panels[i].hidden = active !== i;
      });
      if (jump && selected >= 0) {
        panels[active].focus({preventScroll:true});
        root.scrollIntoView({block:'start',behavior:'instant'});
      }
    };
    links.forEach(a => a.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (location.hash !== a.hash) history.pushState(null,'',a.hash);
      render(true);
    }));
    addEventListener('hashchange', () => render(true));
    addEventListener('pageshow', () => render());
    render(location.hash.length > 1);
  }
  for (const box of document.querySelectorAll('[data-filter-list]')) {
    const bar = box.querySelector('[data-search]');
    const input = bar?.querySelector('input');
    const reset = bar?.querySelector('button');
    const result = bar?.querySelector('[role=status]');
    const entries = Array.from(box.querySelectorAll('[data-entry]'));
    if (!input || !result || !reset || !entries.length) continue;
    const tidy = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
    const index = entries.map(el => tidy(el.textContent));
    const update = () => {
      const q = tidy(input.value);
      let count = 0;
      entries.forEach((el,i) => {
        el.hidden = !index[i].includes(q);
        if (!el.hidden) count++;
      });
      result.textContent = count ? '顯示 ' + count + '／' + entries.length + ' 項' : '找不到符合的項目，請換個詞或清除搜尋。';
    };
    input.addEventListener('input',update);
    reset.addEventListener('click', () => { input.value = ''; update(); input.focus(); });
    bar.hidden = false;
    addEventListener('pageshow',update);
    update();
  }
})();
