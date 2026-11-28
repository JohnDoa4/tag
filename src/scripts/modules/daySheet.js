/*
  Phone month view: a tap on a day with events opens a bottom sheet with that day's events.
  Markup: #cal-month > .month-grid > .month-grid__day holding links .month-grid__event[data-type]
  with .month-grid__time.
*/
import arrowIcon from '../../images/arrow.png';
import eventManager from '../utils/eventManager.js';
import { t } from '../utils/translate.js';

const TYPE_LABELS = {
  reading: 'Reading group',
  workshop: 'Workshop',
  training: 'Training',
  course: 'Course',
};

const SHEET = [
  '<div class="day-sheet__backdrop"></div>',
  '<div class="day-sheet__panel">',
  '<span class="day-sheet__handle" aria-hidden="true"></span>',
  '<div class="day-sheet__head"><p class="day-sheet__title title title--card" id="ds-title"></p>',
  '<button type="button" class="day-sheet__close">×</button></div>',
  '<ul class="day-sheet__list"></ul>',
  '</div>',
].join('');

const element = (tag, className, text = '') => {
  const node = document.createElement(tag);

  node.className = className;
  if (text) node.textContent = text;

  return node;
};

const buildRow = (event) => {
  const { type } = event.dataset;
  const time = event.querySelector('.month-grid__time');
  const name = Array.from(event.childNodes)
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent)
    .join('')
    .trim();
  const row = element('li', 'day-sheet__item');
  const link = element('a', 'day-sheet__link');
  const category = element('span', 'card-kind day-sheet__category');
  const dot = element('i', 'day-sheet__dot');
  const arrow = element('span', 'day-sheet__arrow');
  const image = document.createElement('img');

  link.href = event.getAttribute('href');
  dot.dataset.type = type;
  category.append(dot, document.createTextNode(t(TYPE_LABELS[type] || '')));
  arrow.setAttribute('aria-hidden', 'true');
  Object.assign(image, { className: 'day-sheet__icon', src: arrowIcon, alt: '', width: 16, height: 16 });
  arrow.append(image);
  link.append(
    category,
    element('span', 'day-sheet__name', name),
    element('span', 'day-sheet__time', time ? time.textContent.trim() : ''),
    arrow,
  );
  row.append(link);

  return row;
};

export default (root = document) => {
  const month = root.querySelector('#cal-month');

  if (!month) return;

  const narrow = window.matchMedia('(max-width: 700px)');
  let sheet = null;
  let lastCell = null;

  const setLock = (locked) => document.documentElement.classList.toggle('is-locked', locked);

  const markDays = () => {
    month.querySelectorAll('.month-grid__day:not(.month-grid__day--off)').forEach((cell) => {
      if (!cell.querySelector('.month-grid__event')) return;

      cell.classList.add('has-events');

      if (narrow.matches) {
        cell.setAttribute('role', 'button');
        cell.tabIndex = 0;
      } else {
        cell.removeAttribute('role');
        cell.removeAttribute('tabindex');
      }
    });
  };

  const close = () => {
    if (!sheet || sheet.hidden) return;

    sheet.hidden = true;
    setLock(false);
    lastCell?.focus({ preventScroll: true });
  };

  const build = () => {
    sheet = element('div', 'day-sheet');
    sheet.hidden = true;
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'ds-title');
    sheet.innerHTML = SHEET;
    document.body.append(sheet);
    sheet.querySelector('.day-sheet__backdrop').addEventListener('click', close);
    sheet.querySelector('.day-sheet__close').addEventListener('click', close);
  };

  const open = (cell) => {
    const events = Array.from(cell.querySelectorAll('.month-grid__event:not(.is-dim)'));

    if (!events.length) return;
    if (!sheet) build();

    const grid = cell.closest('.month-grid');
    const column = Array.from(grid.children).indexOf(cell) % 7;
    const weekday = grid.querySelectorAll('.month-grid__weekday')[column];
    const prefix = weekday ? `${weekday.textContent.trim()}, ` : '';
    const day = cell.querySelector('.month-grid__date').textContent.trim();

    sheet.querySelector('.day-sheet__title').textContent = `${prefix}${day} ${t(grid.dataset.title)}`;
    sheet.querySelector('.day-sheet__close').setAttribute('aria-label', t('Close'));
    sheet.querySelector('.day-sheet__list').replaceChildren(...events.map(buildRow));
    lastCell = cell;
    sheet.hidden = false;
    setLock(true);
    sheet.querySelector('.day-sheet__close').focus();
  };

  const dayFrom = (target) => target.closest('.month-grid__day.has-events');

  month.addEventListener('click', (e) => {
    const cell = narrow.matches && dayFrom(e.target);

    if (!cell) return;

    e.preventDefault();
    open(cell);
  });

  month.addEventListener('keydown', (e) => {
    if (!narrow.matches || (e.key !== 'Enter' && e.key !== ' ')) return;

    const cell = dayFrom(e.target);

    if (!cell || e.target !== cell) return;

    e.preventDefault();
    open(cell);
  });

  eventManager.register('keydown', (e) => {
    if (e.key === 'Escape') close();
  }, 'day-sheet');

  narrow.addEventListener('change', (e) => {
    markDays();

    if (!e.matches && sheet && !sheet.hidden) {
      sheet.hidden = true;
      setLock(false);
    }
  });

  markDays();
};
