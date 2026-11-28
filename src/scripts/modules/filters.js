/*
  List filters.
  Markup: [data-filter-for="#list"] holds buttons[data-k][data-v] and/or select[data-k].
  Items of the list carry data-type or data-cat (and any other data-<key> a filter names).
  data-note="#id" receives the result count; data-noun / data-nouns name the items.
  The address can choose filters in advance: page.html?<key>=<value>, for example calendar.html?type=reading.
  Events of the month grid (.month-grid__event) are dimmed by the type and price filters.
*/
import { LANGUAGE_EVENT, t } from '../utils/translate.js';

const MONTH_KEYS = ['type', 'price'];

// a filter named in the address starts chosen; unknown values are ignored
const chooseFromAddress = (group) => {
  const wanted = new URLSearchParams(window.location.search);

  group.querySelectorAll('select[data-k]').forEach((select) => {
    const value = wanted.get(select.dataset.k);

    if (Array.from(select.options).some((option) => option.value === value)) select.value = value;
  });

  wanted.forEach((value, key) => {
    const buttons = Array.from(group.querySelectorAll('button[data-k]')).filter((item) => item.dataset.k === key);
    const chosen = buttons.find((item) => item.dataset.v === value);

    if (chosen) buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === chosen)));
  });
};

const initGroup = (group) => {
  const selector = group.dataset.filterFor;
  const list = document.querySelector(selector);

  if (!list) return;

  const items = Array.from(list.querySelectorAll('[data-type], [data-cat]'))
    .filter((item) => item.closest(selector) === list);
  const note = group.dataset.note ? document.querySelector(group.dataset.note) : null;
  const state = {};
  const matches = (item, key, value) => value === 'all' || (item.dataset[key] || '').split(' ').includes(value);

  const apply = () => {
    let count = 0;

    items.forEach((item) => {
      const visible = Object.entries(state).every(([key, value]) => matches(item, key, value));
      const row = item.closest('li');

      item.hidden = !visible;
      if (row) row.hidden = !visible;
      if (visible) count += 1;
    });

    if (note) {
      const noun = count === 1 ? group.dataset.noun || 'item' : group.dataset.nouns || 'items';

      note.textContent = count
        ? t(`Showing {n} ${noun}`).replace('{n}', count)
        : t('Nothing here for these filters yet. Try another one.');
    }

    document.querySelectorAll('.month-grid .month-grid__event').forEach((day) => {
      const visible = MONTH_KEYS.every((key) => !state[key] || state[key] === 'all' || day.dataset[key] === state[key]);

      day.classList.toggle('is-dim', !visible);
    });
  };

  group.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-k]');

    if (!button) return;

    group.querySelectorAll(`button[data-k="${button.dataset.k}"]`).forEach((item) => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    state[button.dataset.k] = button.dataset.v;
    apply();
  });

  group.addEventListener('change', (e) => {
    const select = e.target.closest('select[data-k]');

    if (!select) return;

    state[select.dataset.k] = select.value;
    apply();
  });

  chooseFromAddress(group);
  group.querySelectorAll('select[data-k]').forEach((select) => {
    state[select.dataset.k] = select.value;
  });
  group.querySelectorAll('button[data-k][aria-pressed="true"]').forEach((button) => {
    state[button.dataset.k] = button.dataset.v;
  });

  document.addEventListener(LANGUAGE_EVENT, apply);
  apply();
};

export default (root = document) => {
  root.querySelectorAll('[data-filter-for]').forEach(initGroup);
};
