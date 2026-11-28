/*
  Phone filters window. Its radio options mirror the toolbar selects, so the filters stay in one place.
  Markup: [data-filter-open] button, [data-filter-panel] dialog, [data-filter-toolbar] with select[data-k];
  inside the panel input[type=radio][data-k] and, if wanted, [data-filter-close], [data-filter-clear], [data-filter-apply].
*/
import eventManager from '../utils/eventManager.js';
import { LANGUAGE_EVENT, t } from '../utils/translate.js';

export default (root = document) => {
  const panel = root.querySelector('[data-filter-panel]');
  const opener = root.querySelector('[data-filter-open]');
  const toolbar = root.querySelector('[data-filter-toolbar]');

  if (!panel || !opener || !toolbar) return;

  const selects = Array.from(toolbar.querySelectorAll('select[data-k]'));
  const radios = Array.from(panel.querySelectorAll('input[type="radio"]'));
  const selectFor = (key) => selects.find((select) => select.dataset.k === key);

  const label = () => {
    const active = selects.filter((select) => select.value !== 'all').length;

    const text = opener.querySelector('.toolbar__filters-text');

    if (text) text.textContent = t('Filters') + (active ? ` (${active})` : '');
    opener.classList.toggle('is-filtered', active > 0);
  };

  const sync = () => {
    radios.forEach((radio) => {
      const select = selectFor(radio.dataset.k);

      radio.checked = Boolean(select) && select.value === radio.value;
    });
    label();
  };

  const setSelect = (select, value) => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  };

  const setOpen = (open) => {
    panel.hidden = !open;
    document.documentElement.classList.toggle('is-locked', open);
  };

  const show = () => {
    sync();
    setOpen(true);
    panel.querySelector('[data-filter-close]')?.focus();
  };

  const hide = () => {
    if (panel.hidden) return;

    setOpen(false);
    opener.focus({ preventScroll: true });
  };

  radios.forEach((radio) => {
    radio.addEventListener('change', () => {
      const select = selectFor(radio.dataset.k);

      if (select) setSelect(select, radio.value);
      label();
    });
  });

  panel.querySelector('[data-filter-clear]')?.addEventListener('click', () => {
    selects.forEach((select) => setSelect(select, 'all'));
    sync();
  });
  opener.addEventListener('click', show);
  panel.querySelector('[data-filter-close]')?.addEventListener('click', hide);
  panel.querySelector('[data-filter-apply]')?.addEventListener('click', hide);

  eventManager.register('keydown', (e) => {
    if (e.key === 'Escape') hide();
  }, 'filter-panel');

  window.matchMedia('(min-width: 701px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });

  document.addEventListener(LANGUAGE_EVENT, label);
  label();
};
