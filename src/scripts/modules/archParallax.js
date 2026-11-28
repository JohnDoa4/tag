/*
  "Three steps" arches: each drifts at its own speed while the section scrolls past. The drift is limited so an
  arch never slides under the torn paper edges of the section.
  Markup: [data-steps] with a .how-steps-edge and pictures [data-speed].
*/
import eventManager from '../utils/eventManager.js';
import { prefersReducedMotion } from '../utils/motion.js';

const initSection = (section) => {
  const arches = Array.from(section.querySelectorAll('[data-speed]'));

  if (!arches.length) return;

  const edge = section.querySelector('.steps__edge');
  const narrow = window.matchMedia('(max-width: 900px)');

  const paint = () => {
    const box = section.getBoundingClientRect();
    const view = window.innerHeight;

    if (box.bottom < -200 || box.top > view + 200) return;

    const offset = box.top + box.height / 2 - view / 2; // how far the section centre is below the screen centre
    const edgeHeight = (edge ? edge.getBoundingClientRect().height : 0) + 8;

    arches.forEach((arch) => {
      const current = parseFloat(arch.style.getPropertyValue('--py')) || 0;
      const rect = arch.getBoundingClientRect();
      const top = rect.top - current - box.top; // position of the arch without its own drift
      const bottom = box.bottom - (rect.bottom - current);
      let drift = offset * parseFloat(arch.dataset.speed || 0);

      drift = Math.max(edgeHeight - top, Math.min(drift, bottom - edgeHeight));

      if (narrow.matches) {
        // one column: the pictures sit under the text, so keep them close to their own frame (20px of play)
        const frame = arch.parentElement.getBoundingClientRect();
        const ownTop = rect.top - current;
        const ownBottom = rect.bottom - current;

        drift = Math.max(frame.top - 20 - ownTop, Math.min(drift * 0.5, frame.bottom + 20 - ownBottom));
      }

      arch.style.setProperty('--py', `${drift.toFixed(1)}px`);
    });
  };

  eventManager.register('scroll', paint, 'arch-parallax');
  eventManager.register('resize', paint, 'arch-parallax', { debounce: false });
  paint();
};

export default (root = document) => {
  if (prefersReducedMotion.matches) return;

  root.querySelectorAll('[data-steps]').forEach(initSection);
};
