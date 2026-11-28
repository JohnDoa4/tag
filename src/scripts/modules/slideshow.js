// [data-slideshow]: the picture changes every 3 seconds with a quick cross-fade, looping through the set.
import { isStill } from '../utils/motion.js';

const INTERVAL = 3000;

const initSlideshow = (box) => {
  const slides = Array.from(box.querySelectorAll('img'));
  let index = 0;
  let timer = null;

  const show = (next) => {
    slides[index].classList.remove('is-active');
    slides[index].setAttribute('aria-hidden', 'true');
    index = next;
    slides[index].classList.add('is-active');
    slides[index].removeAttribute('aria-hidden');
  };

  const step = () => {
    const next = (index + 1) % slides.length;
    const picture = slides[next];

    picture.loading = 'eager';

    if (picture.complete) {
      show(next);
    } else {
      picture.addEventListener('load', () => show(next), { once: true });
    }
  };

  const start = () => {
    if (!timer && !isStill()) timer = window.setInterval(step, INTERVAL);
  };

  const stop = () => {
    window.clearInterval(timer);
    timer = null;
  };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? start() : stop()));
    }).observe(box);
  } else {
    start();
  }

  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
};

export default (root = document) => {
  root.querySelectorAll('[data-slideshow]').forEach(initSlideshow);
};
