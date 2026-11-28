/*
  One product: its photos, options, quantity and the way into the basket.

  Markup: [data-product="<id>"] with
    [data-product-photo]                      the large picture
    button[data-photo="<file>"]               thumbnails: they change the large picture and nothing else
                                              (the new one fades in and zooms out, js/utils/swapPhoto.js)
    [data-option="<name>"] > button[data-value][data-label]  one group per option; [data-option-label] shows the choice
    [data-quantity] with button[data-step="-1|1"] and <output>
    button[data-basket-add] and a[data-basket-go]            "Add to basket" turns into "Go to basket"
  Photos and options are separate features: choosing an option leaves the picture as it is.
  A product without options or with one photo simply leaves those parts out.
  Every combination of option values is its own line in the basket.
*/
import { BASKET_EVENT, getQuantity, setQuantity } from '../utils/basketStore.js';
import swapPhoto from '../utils/swapPhoto.js';
import { LANGUAGE_EVENT, t } from '../utils/translate.js';

const MAX_QUANTITY = 20;

const press = (buttons, chosen) => {
  buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === chosen)));
};

const initProduct = (product) => {
  const id = product.dataset.product;
  const photo = product.querySelector('[data-product-photo]');
  const thumbs = Array.from(product.querySelectorAll('button[data-photo]'));
  const groups = Array.from(product.querySelectorAll('[data-option]'));
  const stepper = product.querySelector('[data-quantity]');
  const output = stepper?.querySelector('output');
  const add = product.querySelector('[data-basket-add]');
  const go = product.querySelector('[data-basket-go]');
  let quantity = 1;
  let shown = photo?.getAttribute('src');

  const chosen = (group) => group.querySelector('button[aria-pressed="true"]');
  const variant = () => groups.map((group) => chosen(group)?.dataset.value || '').join('/');

  const showQuantity = (value) => {
    quantity = Math.min(MAX_QUANTITY, Math.max(1, value));
    if (output) output.textContent = quantity;
  };

  // the button and the number follow what the basket holds for the chosen variant
  const refresh = () => {
    const inBasket = getQuantity(id, variant());

    if (inBasket) showQuantity(inBasket);
    if (add) add.hidden = inBasket > 0;
    if (go) go.hidden = inBasket === 0;
  };

  const showLabels = () => {
    groups.forEach((group) => {
      const label = group.querySelector('[data-option-label]');
      const button = chosen(group);

      if (label && button) label.textContent = t(button.dataset.label);
    });
  };

  const showPhoto = (thumb) => {
    press(thumbs, thumb);

    if (!photo || shown === thumb.dataset.photo) return;

    shown = thumb.dataset.photo;
    swapPhoto(photo, shown, thumb.querySelector('img')?.alt || photo.alt);
  };

  const choose = (group, button) => {
    press(group.querySelectorAll('button[data-value]'), button);
    showLabels();
    if (!getQuantity(id, variant())) showQuantity(1);
    refresh();
  };

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => showPhoto(thumb));
  });

  groups.forEach((group) => {
    group.querySelectorAll('button[data-value]').forEach((button) => {
      button.addEventListener('click', () => choose(group, button));
    });
  });

  stepper?.querySelectorAll('button[data-step]').forEach((button) => {
    button.addEventListener('click', () => {
      showQuantity(quantity + Number(button.dataset.step));
      // already in the basket: the number there changes at once
      if (getQuantity(id, variant())) setQuantity(id, variant(), quantity);
    });
  });

  add?.addEventListener('click', () => {
    setQuantity(id, variant(), quantity);
    go?.focus({ preventScroll: true });
  });

  document.addEventListener(BASKET_EVENT, refresh);
  document.addEventListener(LANGUAGE_EVENT, showLabels);
  showLabels();
  refresh();
};

export default (root = document) => {
  root.querySelectorAll('[data-product]').forEach(initProduct);
};
