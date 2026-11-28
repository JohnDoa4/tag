/*
  Calendar: the List / Month switch, moving between months, and a soft entrance of whatever becomes visible.
  Markup: [data-views] with buttons[data-view="list|month"], #cal-list, #cal-month,
  .month-grid[data-title], #month-title, #month-prev, #month-next.
  [data-view-only="list|month"] marks anything else that belongs to one of the views.
*/
import { prefersReducedMotion } from '../utils/motion.js';
import { LANGUAGE_EVENT, t } from '../utils/translate.js';

const animateAppearance = (targets) => {
  if (prefersReducedMotion.matches) return;

  const observer = new MutationObserver((mutations) => {
    mutations.forEach(({ target, oldValue }) => {
      // the hidden attribute was removed: the element has just become visible
      if (oldValue === null || target.hidden) return;

      target.classList.remove('is-entering');
      void target.offsetWidth;
      target.classList.add('is-entering');
      target.addEventListener('animationend', () => target.classList.remove('is-entering'), { once: true });
    });
  });

  targets.forEach((target) => {
    observer.observe(target, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true });
  });
};

export default (root = document) => {
  const switcher = root.querySelector('[data-views]');

  if (!switcher) return;

  const list = root.querySelector('#cal-list');
  const month = root.querySelector('#cal-month');
  const grids = Array.from(root.querySelectorAll('.month-grid'));
  const title = root.querySelector('#month-title');
  const buttons = switcher.querySelectorAll('button');
  let index = 0;

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const showMonth = button.dataset.view === 'month';

      buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      list.hidden = showMonth;
      month.hidden = !showMonth;
      root.querySelectorAll('[data-view-only]').forEach((item) => {
        item.hidden = item.dataset.viewOnly !== button.dataset.view;
      });
    });
  });

  const show = (next) => {
    index = (next + grids.length) % grids.length;
    grids.forEach((grid, position) => {
      grid.hidden = position !== index;
    });
    title.textContent = t(grids[index].dataset.title);
  };

  root.querySelector('#month-prev')?.addEventListener('click', () => show(index - 1));
  root.querySelector('#month-next')?.addEventListener('click', () => show(index + 1));

  if (grids.length) {
    show(0);
    document.addEventListener(LANGUAGE_EVENT, () => show(index));
  }

  animateAppearance([list, month, ...grids].filter(Boolean));
};
