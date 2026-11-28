// About photos: the fallback for browsers without scroll-driven animations (see styles/blocks/about.scss).
// Markup: [data-about-photos] with .about-main and .about-snap, each holding a picture.
import eventManager from '../utils/eventManager.js';

const clamp = (value) => Math.max(0, Math.min(1, value));

export default (root = document) => {
  const box = root.querySelector('[data-about-photos]');

  if (!box) return;

  const supported = CSS.supports('view-timeline-name', '--a')
    && CSS.supports('animation-range', 'entry 0% cover 50%');

  if (supported) return;

  const main = box.querySelector('.about-photos__main');
  const snap = box.querySelector('.about-photos__snap');
  const mainImage = main.querySelector('img');
  const snapImage = snap.querySelector('img');
  let queued = false;

  const draw = () => {
    queued = false;

    if (document.documentElement.classList.contains('is-still')) {
      mainImage.style.removeProperty('transform');
      snapImage.style.removeProperty('transform');
      snap.style.removeProperty('translate');
      return;
    }

    const view = window.innerHeight;
    const boxTop = box.getBoundingClientRect().top;
    // positions come from the layout (offsetTop), so the movement does not feed back into the sums
    const at = (element) => ({ top: boxTop + element.offsetTop, height: element.offsetHeight });
    const mainBox = at(main);
    const snapBox = at(snap);
    const cover = ({ top, height }) => clamp((view - top) / (view + height));
    const mainShift = (cover(mainBox) * 2 - 1) * 8.333;

    mainImage.style.transform = `translate3d(0,${mainShift}%,0) scale(${1.15 - 0.15 * cover(mainBox)})`;
    snapImage.style.transform = `translate3d(0,${(cover(snapBox) * 2 - 1) * 5.357}%,0)`;

    const rise = clamp((view - snapBox.top) / ((view + snapBox.height) * 0.5));
    const ease = 1 - (1 - rise) * (1 - rise);
    const rem = parseFloat(window.getComputedStyle(document.documentElement).fontSize);

    snap.style.translate = `0 ${(1 - ease) * 5 * rem}px`;
  };

  const request = () => {
    if (queued) return;

    queued = true;
    window.requestAnimationFrame(draw);
  };

  eventManager.register('scroll', request, 'about-photos');
  eventManager.register('resize', request, 'about-photos', { debounce: false });
  draw();
};
