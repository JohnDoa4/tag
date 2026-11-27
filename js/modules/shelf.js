/*
  "Read with us" cards: pictures of any shape, and the soft re-appearance after a filter change.
  Markup: [data-shelf] list, .shelf-photo img pictures, [data-shelf-filter] filter bar.

  The frame is 4:5. A picture close to that shape fills it; any other shape (a square album cover, a wide video still,
  a tall poster) is shown whole over a blurred copy of itself. Nothing to set by hand in the admin panel.
*/
const MIN_RATIO = 0.72;
const MAX_RATIO = 0.9;

const fitPicture = (picture) => {
  if (!picture.naturalWidth) return;

  const ratio = picture.naturalWidth / picture.naturalHeight;
  const frame = picture.parentElement;
  const other = ratio < MIN_RATIO || ratio > MAX_RATIO;

  frame.classList.toggle('is-fit', other);

  if (other) {
    frame.style.setProperty('--photo', `url("${picture.currentSrc || picture.src}")`);
  } else {
    frame.style.removeProperty('--photo');
  }
};

export default (root = document) => {
  const list = root.querySelector('[data-shelf]');

  if (!list) return;

  list.querySelectorAll('.shelf-card__photo img').forEach((picture) => {
    picture.addEventListener('load', () => fitPicture(picture));
    if (picture.complete) fitPicture(picture);
  });

  const bar = root.querySelector('[data-shelf-filter]');

  bar?.addEventListener('click', (e) => {
    if (!e.target.closest('button[data-k]')) return;

    list.classList.remove('is-switched');
    void list.offsetWidth;
    list.classList.add('is-switched');

    // filtering far down the list: come back to its beginning, so the result is in view
    const top = list.closest('section').getBoundingClientRect().top;
    const under = bar.getBoundingClientRect().bottom;

    if (top < under - 1) {
      const still = document.documentElement.classList.contains('is-still');

      window.scrollBy({ top: top - under, behavior: still ? 'auto' : 'smooth' });
    }
  });
};
