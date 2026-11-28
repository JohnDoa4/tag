/*
  What the pages show about the basket. Both pieces can be put on any page, in any number.

  Floating chip (styles: styles/components/basket-chip.scss) — appears while the basket is not empty:
    <a class="basket-chip" href="checkout.html" data-basket-chip hidden>
      <img class="basket-chip__icon" src="src/images/icon-basket.png" alt="" width="16" height="16">
      <span class="basket-chip__label">Basket</span>
      <b class="basket-chip__count" data-basket-count>0</b>
    </a>

  "Already in the basket" mark on a product: any element with data-basket-flag="<product id>" and hidden.
*/
import { BASKET_EVENT, getCount, getQuantity } from '../utils/basketStore.js';

const paintChip = (chip, count) => {
  const output = chip.querySelector('[data-basket-count]');
  // the chip may show no number, only appear and disappear
  const changed = !!output && output.textContent !== String(count);

  if (output) output.textContent = count;
  chip.hidden = count === 0;

  // a small bump when the number changes while the chip is already on screen
  if (changed && chip.dataset.painted === 'true' && count) {
    chip.classList.remove('is-bumped');
    void chip.offsetWidth;
    chip.classList.add('is-bumped');
  }

  chip.dataset.painted = 'true';
};

export default (root = document) => {
  const chips = root.querySelectorAll('[data-basket-chip]');
  const flags = root.querySelectorAll('[data-basket-flag]');

  if (!chips.length && !flags.length) return;

  const paint = () => {
    const count = getCount();

    chips.forEach((chip) => paintChip(chip, count));
    flags.forEach((flag) => {
      flag.hidden = getQuantity(flag.dataset.basketFlag) === 0;
    });
  };

  document.addEventListener(BASKET_EVENT, paint);
  paint();
};
