/*
  Site header: the burger menu, the "More" list, hiding while the page scrolls down,
  and the --stick offset that sticky bars use to sit under the header.
  Markup: [data-header] > [data-burger] + [data-burger-menu] with an optional <details data-more>.
*/
import eventManager from '../utils/eventManager.js';

export default (root = document) => {
  const header = root.querySelector('[data-header]');

  if (!header || header.dataset.headerInitialized === 'true') return;

  const burger = header.querySelector('[data-burger]');
  const menu = header.querySelector('[data-burger-menu]');

  if (!burger || !menu) return;

  header.dataset.headerInitialized = 'true';

  const more = header.querySelector('[data-more]');
  const isOpen = () => menu.classList.contains('is-open');

  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  };

  const closeAll = () => {
    if (more) more.open = false;
    setMenu(false);
  };

  burger.addEventListener('click', () => setMenu(!isOpen()));
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeAll));

  eventManager.register('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
  }, 'header');

  eventManager.register('click', (e) => {
    if (more && !more.contains(e.target)) more.open = false;
  }, 'header');

  // hides while scrolling down, comes back on any upward scroll, stays while a menu is open or focused
  let lastScroll = window.scrollY;
  const mustStay = () => isOpen() || (more && more.open) || !!header.querySelector(':focus-visible');

  const onScroll = () => {
    const position = Math.max(0, window.scrollY);
    const distance = position - lastScroll;

    if (position <= header.offsetHeight || mustStay()) {
      header.classList.remove('is-hidden');
      lastScroll = position;
      return;
    }

    if (Math.abs(distance) < 5) return;

    header.classList.toggle('is-hidden', distance > 0);
    lastScroll = position;
  };

  eventManager.register('scroll', onScroll, 'header');
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  const setStick = () => {
    const offset = header.classList.contains('is-hidden') ? '0px' : `${header.offsetHeight}px`;

    document.documentElement.style.setProperty('--stick', offset);
  };

  new MutationObserver(setStick).observe(header, { attributes: true, attributeFilter: ['class'] });
  eventManager.register('resize', setStick, 'header-stick', { debounce: false });
  setStick();
};
