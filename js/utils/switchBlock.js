/*
  Changes what a block shows: the height of the block glides from the old size to the new one, and while that
  happens the block has .is-switching, so its stylesheet can let the new content fade in. Without motion the
  change is instant.
*/
const DURATION = 450;
const EASING = 'cubic-bezier(.25,.8,.35,1)';
const CONTENT_TIME = 700; // longer than the fade in the stylesheet

const running = new WeakMap();

export default (block, change) => {
  // no block to animate: just make the change
  if (!block) {
    change();
    return;
  }

  // measured before the last run is stopped: switching again half-way starts from the height on screen
  const from = block.getBoundingClientRect().height;
  const last = running.get(block);

  if (last) {
    last.animation.cancel();
    window.clearTimeout(last.timer);
    running.delete(block);
  }

  block.classList.remove('is-switching');
  change();

  if (!block.animate || document.documentElement.classList.contains('is-still')) return;

  const to = block.getBoundingClientRect().height;

  void block.offsetWidth; // restarts the fade
  block.classList.add('is-switching');

  running.set(block, {
    animation: block.animate({ height: [`${from}px`, `${to}px`] }, { duration: DURATION, easing: EASING }),
    timer: window.setTimeout(() => block.classList.remove('is-switching'), CONTENT_TIME),
  });
};
