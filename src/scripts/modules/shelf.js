/*
  "Read with us": the soft re-appearance of the cards after a filter change.
  Markup: [data-shelf] list, [data-shelf-filter] filter bar. The pictures are fitted by photoFit.js.
*/
export default (root = document) => {
  const list = root.querySelector('[data-shelf]');

  if (!list) return;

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
