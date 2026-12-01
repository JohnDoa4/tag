/*
  Photo hero of every page (styles: styles/blocks/hero.scss).
  - load intro: photo (fade and zoom out), header, texts, once the pictures and fonts are ready;
  - parallax, a zoom of the photo and a turning flare (CSS where the browser can, this script otherwise);
  - .hero-fold: full screen first, then it folds so the content below shows.
  Markup: [data-hero] with .hero__bg and an optional .hero__flare; [data-back] is a "back" or "close" link.
  data-hero-zoom="20" on [data-hero]: how much (percent) the photo grows while the hero leaves the screen;
  without the attribute it is 20, "0" turns the zoom off.
  A page without a hero marks the block that arrives with [data-intro]; pictures to wait for are
  [data-intro-photo] inside it.
*/
import eventManager from '../utils/eventManager.js';
import { isStill, prefersReducedMotion } from '../utils/motion.js';

const LAG = 0.7; // keep in step with the home-hero keyframes in styles/blocks/hero.scss
const TURN = 90;
const ZOOM = 20;

// the final scale of the photo: 1.2 for 20%; a missing or wrong value means the default
const readZoom = (hero) => {
  const percent = Number.parseFloat(hero.dataset.heroZoom);

  return 1 + (Number.isFinite(percent) && percent >= 0 ? percent : ZOOM) / 100;
};

const initBackLink = (link) => {
  // return to the page the visitor came from; the link itself is the fallback
  link.addEventListener('click', (e) => {
    if (document.referrer.startsWith(`${window.location.origin}/`) && window.history.length > 1) {
      e.preventDefault();
      window.history.back();
    }
  });
};

// waits for a picture: an <img>, or a CSS background (the same file is loaded here to know when it is ready)
const loadPicture = (element) => {
  if (element.tagName === 'IMG') return element.decode().catch(() => {});

  const url = (window.getComputedStyle(element).backgroundImage.match(/url\("(.+)"\)/) || [])[1];

  if (!url) return Promise.resolve();

  const image = new Image();

  image.src = url;

  return image.decode().catch(() => {});
};

const initIntro = (hero, layers) => {
  const root = document.documentElement;
  let folded = false;
  let timer = 0;

  const fold = () => {
    if (folded) return;

    folded = true;
    window.clearTimeout(timer);
    if (hero.classList.contains('hero--fold')) hero.classList.add('is-compact');
  };

  const foldIn = (delay) => {
    window.clearTimeout(timer);
    if (!folded) timer = window.setTimeout(fold, delay);
  };

  eventManager.register('scroll', () => {
    if (window.scrollY > 40) fold();
  }, 'hero-fold');

  if (!root.classList.contains('is-intro')) {
    fold();
    return;
  }

  foldIn(4800); // safety net

  const ready = Promise.all(layers.map(loadPicture).concat(document.fonts ? document.fonts.ready : []));

  Promise.race([ready, new Promise((done) => window.setTimeout(done, 2500))]).then(() => {
    // a reload that restores a scrolled position shows the page at once
    if (!root.classList.contains('is-intro') || window.scrollY > 50) {
      root.classList.remove('is-intro');
      fold();
      return;
    }

    root.classList.replace('is-intro', 'is-intro-running');
    foldIn(1850); // the texts have arrived at 1.7 s
    window.setTimeout(() => root.classList.remove('is-intro-running'), 2000);
  });
};

const initParallax = (hero, background, flare, zoom) => {
  let queued = false;

  const draw = () => {
    queued = false;

    if (isStill()) {
      background.style.removeProperty('transform');
      flare?.style.removeProperty('transform');
      return;
    }

    const height = hero.offsetHeight;
    const position = Math.max(0, Math.min(height, window.scrollY - hero.offsetTop));

    const scale = height ? 1 + ((zoom - 1) * position) / height : 1;

    background.style.transform = `translate3d(0,${position * LAG}px,0) scale(${scale})`;

    if (flare) {
      flare.style.transform = `translate(-50%,-50%) rotate(${height ? (TURN * position) / height : 0}deg)`;
    }
  };

  const request = () => {
    if (queued) return;

    queued = true;
    window.requestAnimationFrame(draw);
  };

  eventManager.register('scroll', request, 'hero-parallax');
  eventManager.register('resize', request, 'hero-parallax', { debounce: false });
  prefersReducedMotion.addEventListener('change', request);
  draw();
};

export default (root = document) => {
  const hero = root.querySelector('[data-hero]');
  const markStill = () => document.documentElement.classList.toggle('is-still', isStill());

  markStill();
  prefersReducedMotion.addEventListener('change', markStill);
  root.querySelectorAll('[data-back]').forEach(initBackLink);

  if (!hero) {
    // a page without a hero: the header and the marked block arrive
    const intro = root.querySelector('[data-intro]');

    if (intro) initIntro(intro, Array.from(intro.querySelectorAll('[data-intro-photo]')));

    return;
  }

  const background = hero.querySelector('.hero__bg');
  const flare = hero.querySelector('.hero__flare');
  const zoom = readZoom(hero);

  hero.style.setProperty('--hero-zoom', zoom);
  initIntro(hero, [background, flare].filter(Boolean));

  // where the browser can link animations to scrolling, CSS moves the layers
  const cssParallax = CSS.supports('view-timeline-name', '--hero')
    && CSS.supports('animation-range', 'exit-crossing 0% exit-crossing 100%');

  if (!cssParallax) {
    initParallax(hero, background, flare, zoom);
  }
};
