// How every slider moves, with slider.css. The look of the cards and buttons stays in the template.
//   <ul id="rooms" data-swipe>            the row of cards
//   <div data-slider="rooms">             its buttons: <button data-step="-1"> and <button data-step="1">
// A button at the end of the row gets aria-disabled; the buttons are hidden when all cards fit.

// The browser snaps to the nearest card, so a short, slow swipe would fall back to the same one.
// Once a finger has moved the row a little, the card it started on is no stop any more, so the row goes on to the next.
const LITTLE = 24;
for (const row of document.querySelectorAll<HTMLElement>('[data-swipe]')) {
  const cards = [...row.children] as HTMLElement[];
  let start = 0;
  let from = 0;
  let touching = false;
  let rest: ReturnType<typeof setTimeout>;

  const settle = () => {
    clearTimeout(rest);
    // ponytail: "no scrolling for 200 ms" instead of scrollend, which older iPhones don't have.
    if (!touching) rest = setTimeout(() => cards.forEach((card) => (card.style.scrollSnapAlign = '')), 200);
  };
  row.addEventListener(
    'touchstart',
    () => {
      clearTimeout(rest);
      cards.forEach((card) => (card.style.scrollSnapAlign = ''));
      touching = true;
      start = row.scrollLeft;
      const line = row.getBoundingClientRect().left + parseFloat(getComputedStyle(row).paddingLeft);
      const away = cards.map((card) => Math.abs(card.getBoundingClientRect().left - line));
      from = away.indexOf(Math.min(...away));
    },
    { passive: true },
  );
  row.addEventListener(
    'scroll',
    () => {
      if (touching) {
        const moved = row.scrollLeft - start;
        const way = Math.sign(moved);
        const goes = Math.abs(moved) > LITTLE && cards[from + way];
        // Also the cards behind it: at the end of a wide row the last ones share one stop.
        cards.forEach((card, i) => (card.style.scrollSnapAlign = goes && (i - from) * way <= 0 ? 'none' : ''));
      }
      settle();
    },
    { passive: true },
  );
  for (const end of ['touchend', 'touchcancel']) {
    row.addEventListener(end, () => {
      touching = false;
      settle();
    });
  }
}

// The buttons move the row by one card.
for (const buttons of document.querySelectorAll<HTMLElement>('[data-slider]')) {
  const list = document.getElementById(buttons.dataset.slider!);
  if (!list) continue;
  const show = () => {
    const most = list.scrollWidth - list.clientWidth;
    buttons.style.visibility = most > 1 ? '' : 'hidden';
    for (const button of buttons.querySelectorAll<HTMLElement>('[data-step]')) {
      const end = button.dataset.step === '1' ? list.scrollLeft >= most - 2 : list.scrollLeft <= 2;
      button.setAttribute('aria-disabled', String(end));
    }
  };
  list.addEventListener('scroll', show, { passive: true });
  new ResizeObserver(show).observe(list);
  buttons.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-step]');
    const [first, second] = list.children;
    if (!button || !second || button.ariaDisabled === 'true') return;
    const card = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollBy({ left: card * Number(button.dataset.step), behavior: calm ? 'auto' : 'smooth' });
  });
}
