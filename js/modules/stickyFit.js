/*
  A side column that stays on the screen while the text beside it scrolls.
  Markup: [data-sticky-fit] on the sticky column. When it does not fit under the header it gets is-compact; its height
  goes to --sticky-h, so a window that is still too low keeps the lower part of the column in view (css: article.css).
  Narrow screens, where the column is not sticky, are left alone.
*/
import eventManager from '../utils/eventManager.js';
import { LANGUAGE_EVENT } from '../utils/translate.js';

const GAP = 16;

const initColumn = (column, index) => {
  const header = document.querySelector('[data-header]');

  const fit = () => {
    column.classList.remove('is-compact');
    column.style.removeProperty('--sticky-h');

    if (window.getComputedStyle(column).position !== 'sticky') return;

    const room = window.innerHeight - (header ? header.offsetHeight : 0) - GAP * 2;

    if (column.offsetHeight > room) column.classList.add('is-compact');

    column.style.setProperty('--sticky-h', `${column.offsetHeight}px`);
  };

  eventManager.register('resize', fit, `sticky-fit-${index}`);
  // the height changes with the fonts and with the language
  document.fonts?.ready.then(fit);
  window.addEventListener('load', fit, { once: true });
  document.addEventListener(LANGUAGE_EVENT, () => window.requestAnimationFrame(fit));
  fit();
};

export default (root = document) => {
  root.querySelectorAll('[data-sticky-fit]').forEach(initColumn);
};
