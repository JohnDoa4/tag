/*
  Photo viewer, one for the site.
  Markup: <dialog data-lightbox>; any button[data-lightbox-open] opens it. The picture is the one in the button's item
  (its parent); the caption is the item's <figcaption>, or else its name (h3) with the line under it (p).
  The viewer itself: .lightbox__image and .lightbox__caption (a second line is .lightbox__line).
  data-lightbox-open="phone": for phones only, the viewer closes if the screen grows wider.
  Arrows, keys and swipes step through all items.
*/
import { isStill } from '../utils/motion.js';

const flight = (from, to) => ({
  x: from.left + from.width / 2 - (to.left + to.width / 2),
  y: from.top + from.height / 2 - (to.top + to.height / 2),
  scale: from.width / to.width,
});

const transformOf = ({ x, y, scale }) => `translate(${x}px,${y}px) scale(${scale})`;

export default (root = document) => {
  const dialog = root.querySelector('[data-lightbox]');
  const openers = Array.from(root.querySelectorAll('[data-lightbox-open]'));

  if (!dialog || !openers.length) return;

  const image = dialog.querySelector('.lightbox__image');
  const caption = dialog.querySelector('.lightbox__caption');
  const phone = window.matchMedia('(max-width: 700px)');
  let source = null;
  let closing = false;
  let index = 0;

  const writeCaption = (item) => {
    const figureCaption = item.querySelector('figcaption');

    if (figureCaption) {
      caption.textContent = figureCaption.textContent;
      return;
    }

    const name = item.querySelector('h3');
    const line = item.querySelector('p');

    caption.textContent = name ? name.textContent : '';

    if (line) {
      const small = document.createElement('small');

      small.className = 'lightbox__line';
      small.textContent = line.textContent;
      caption.append(small);
    }
  };

  const show = (position) => {
    const item = openers[position].parentElement;
    const picture = item.querySelector('img');
    const ratio = picture.dataset.ratio || picture.naturalWidth / picture.naturalHeight || 1.5;

    index = position;
    source = picture;
    image.style.setProperty('--ratio', ratio);
    image.src = picture.currentSrc || picture.src;
    image.alt = picture.alt;
    writeCaption(item);
  };

  openers.forEach((opener, position) => {
    opener.addEventListener('click', () => {
      if (opener.dataset.lightboxOpen === 'phone' && !phone.matches) return;

      show(position);
      dialog.showModal();
      closing = false;

      if (isStill()) return;

      const path = flight(source.getBoundingClientRect(), image.getBoundingClientRect());

      dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
      image.animate(
        [{ transform: transformOf(path) }, { transform: 'none' }],
        { duration: 340, easing: 'cubic-bezier(.2,.75,.2,1)' },
      );
    });
  });

  // previous and next loop through the whole set
  const step = (direction) => {
    if (closing || !dialog.open) return;

    show((index + direction + openers.length) % openers.length);

    if (!isStill()) {
      image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    }
  };

  const shut = () => {
    dialog.close();
    dialog.getAnimations().forEach((animation) => animation.cancel());
    image.getAnimations().forEach((animation) => animation.cancel());
  };

  const close = () => {
    if (closing || !dialog.open) return;

    closing = true;

    if (isStill() || !source) {
      dialog.close();
      return;
    }

    const path = flight(source.getBoundingClientRect(), image.getBoundingClientRect());

    dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
    image
      .animate(
        [{ transform: 'none' }, { transform: transformOf(path) }],
        { duration: 260, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' },
      )
      .finished.then(shut)
      .catch(() => dialog.close());
  };

  dialog.querySelector('.lightbox__nav--prev').addEventListener('click', () => step(-1));
  dialog.querySelector('.lightbox__nav--next').addEventListener('click', () => step(1));
  dialog.querySelector('.lightbox__close').addEventListener('click', close);

  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

    e.preventDefault();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  });

  let swipeStart = null;

  dialog.addEventListener('touchstart', (e) => {
    swipeStart = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });

  dialog.addEventListener('touchend', (e) => {
    if (swipeStart === null) return;

    const distance = e.changedTouches[0].clientX - swipeStart;

    swipeStart = null;
    if (Math.abs(distance) > 50) step(distance < 0 ? 1 : -1);
  });

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.classList.contains('lightbox__figure')) close();
  });

  phone.addEventListener('change', () => {
    if (!phone.matches && dialog.open && openers[index].dataset.lightboxOpen === 'phone') shut();
  });
};
