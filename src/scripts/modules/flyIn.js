// Photos marked [data-fly-in] rise from below as they scroll into view, settle in their places,
// then scroll with the page.
import eventManager from '../utils/eventManager.js';
import { isStill, prefersReducedMotion } from '../utils/motion.js';

const clamp = (value) => Math.max(0, Math.min(1, value));

const smooth = (value) => {
  const x = clamp(value);

  return x * x * (3 - 2 * x);
};

export default (root = document) => {
  const items = Array.from(root.querySelectorAll('[data-fly-in]')).map((element) => ({ element, shift: 0 }));

  if (!items.length) return;

  let queued = false;

  const draw = () => {
    queued = false;

    const view = window.innerHeight;
    // phones: a short rise (inside the 40px below the group, so no photo is cut off by the next block) that ends sooner
    const phone = window.innerWidth <= 700;

    items.forEach((item) => {
      const { element } = item;

      if (isStill()) {
        element.style.removeProperty('transform');
        item.shift = 0;
        return;
      }

      const top = element.getBoundingClientRect().top - item.shift;
      const progress = smooth((view * 0.98 - top) / (view * (phone ? 0.25 : 0.5)));
      const shift = (1 - progress) * (phone ? 40 : view * 0.3);

      element.style.transform = progress >= 1 ? '' : `translate3d(0,${shift}px,0)`;
      item.shift = progress >= 1 ? 0 : shift;
    });
  };

  const request = () => {
    if (queued) return;

    queued = true;
    window.requestAnimationFrame(draw);
  };

  eventManager.register('scroll', request, 'fly-in');
  eventManager.register('resize', request, 'fly-in', { debounce: false });
  window.addEventListener('load', request, { once: true });
  prefersReducedMotion.addEventListener('change', request);
  document.fonts?.ready.then(request);
  draw();
};
