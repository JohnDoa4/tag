// Questions and answers: the height of <details data-accordion> glides open and shut. Without scripts it still works.
const DURATION = 300;
const EASING = 'cubic-bezier(.25,.8,.35,1)';

const initItem = (item) => {
  const summary = item.querySelector('summary');
  let animation = null;

  summary.addEventListener('click', (e) => {
    if (!item.animate || document.documentElement.classList.contains('is-still')) return;

    e.preventDefault();

    const wasShown = item.open && !item.classList.contains('is-closing');
    const show = !wasShown;
    const from = item.getBoundingClientRect().height; // half-way height if clicked again while moving

    if (animation) {
      animation.onfinish = null;
      animation.cancel();
    }

    // measure the final height without transitions, then go back and let everything move
    item.classList.add('is-measuring');
    item.classList.remove('is-closing');
    item.open = show;

    const to = item.getBoundingClientRect().height;

    item.open = true;
    item.classList.toggle('is-closing', !wasShown);
    item.classList.add('is-moving');
    void item.offsetHeight;
    item.classList.remove('is-measuring');
    void item.offsetHeight;
    item.classList.toggle('is-closing', !show);

    animation = item.animate({ height: [`${from}px`, `${to}px`] }, { duration: DURATION, easing: EASING, fill: 'forwards' });
    animation.onfinish = () => {
      item.open = show;
      item.classList.remove('is-closing', 'is-moving');
      animation.cancel();
      animation = null;
    };
  });
};

export default (root = document) => {
  root.querySelectorAll('details[data-accordion]').forEach(initItem);
};
