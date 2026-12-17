const calendarFrame = document.querySelector('#stream-calendar');
if (calendarFrame) {
  const narrowScreen = window.matchMedia('(max-width: 600px)');
  const controls = document.querySelector('.calendar-tools');
  const buttons = Array.from(controls.querySelectorAll('[data-view]'));
  let selected = null;
  function updateCalendarView() {
    const mode = selected || (narrowScreen.matches ? 'AGENDA' : 'MONTH');
    const url = new URL(calendarFrame.dataset.calendarSrc);
    url.searchParams.set('mode', mode);
    if (calendarFrame.src !== url.href) calendarFrame.src = url.href;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.view === mode));
    }
    controls.querySelector('[role=status]').textContent =
      mode === 'MONTH' ? '目前顯示整月月曆' : '目前顯示行程列表';
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      selected = button.dataset.view;
      updateCalendarView();
    });
  }
  controls.hidden = false;
  updateCalendarView();
  narrowScreen.addEventListener('change', updateCalendarView);
}
