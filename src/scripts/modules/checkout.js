/*
  Basket page (checkout.html, styles/blocks/checkout.scss): the delivery and payment choices change the fields and the sum.
  Demo only, no server and no real payment: a shop takes card details in the payment provider's own fields.

  Markup: [data-checkout data-subtotal="<number>"] with form[data-check] (required) and, each optional,
    input[name="delivery" data-price]      the choice of delivery
    input[name="payment"]                  "card" or "transfer"
    [data-checkout-part="<value>"]         fields shown while that value is chosen
    [data-checkout-delivery], [data-checkout-total], [data-checkout-pay]   the sums and the button text
    form[data-checkout-promo]              promo code with [data-form-notice]
*/
import { currentUser } from '../utils/accountStore.js';
import { clearBasket } from '../utils/basketStore.js';
import { paintNotice, showNotice } from '../utils/form.js';
import { getLanguage, LANGUAGE_EVENT, t } from '../utils/translate.js';

const money = (value) => `₺${value.toLocaleString(getLanguage() === 'tr' ? 'tr-TR' : 'en-US')}`;

const initCheckout = (checkout) => {
  const form = checkout.querySelector('form[data-check]');
  const promo = checkout.querySelector('[data-checkout-promo]');
  const promoNotice = promo?.querySelector('[data-form-notice]');
  const parts = Array.from(checkout.querySelectorAll('[data-checkout-part]'));
  const chosen = (name) => form.querySelector(`input[name="${name}"]:checked`);
  const write = (selector, text) => {
    const place = checkout.querySelector(selector);

    if (place) place.textContent = text;
  };

  if (!form) return;

  const paint = () => {
    const delivery = chosen('delivery');
    const payment = chosen('payment');
    // a basket may have nothing to deliver (a course), or one way to pay
    const price = Number(delivery?.dataset.price) || 0;
    const total = Number(checkout.dataset.subtotal) + price;

    parts.forEach((part) => {
      part.hidden = ![delivery?.value, payment?.value].includes(part.dataset.checkoutPart);
    });
    write('[data-checkout-delivery]', price ? money(price) : t('Free'));
    write('[data-checkout-total]', money(total));
    write('[data-checkout-pay]', payment?.value === 'transfer' ? t('Place order') : `${t('Pay', 'checkout')} ${money(total)}`);
  };

  const user = currentUser();

  if (user) {
    ['name', 'email'].forEach((key) => {
      const field = form.elements.namedItem(key);

      if (field) field.defaultValue = user[key];
    });
  }

  form.addEventListener('change', paint);
  // formCheck.js announces an order that passed the check: the basket is empty again
  form.addEventListener('form:sent', clearBasket);

  promo?.addEventListener('submit', (e) => {
    e.preventDefault();

    const code = promo.elements.namedItem('promo').value.trim();

    showNotice(promoNotice, code ? 'We don’t recognise this code.' : 'Please enter a promo code.', 'error');
  });
  promo?.addEventListener('input', () => {
    if (promoNotice) promoNotice.hidden = true;
  });

  document.addEventListener(LANGUAGE_EVENT, () => {
    paint();
    if (promoNotice && !promoNotice.hidden) paintNotice(promoNotice);
  });
  paint();
};

export default (root = document) => {
  const checkout = root.querySelector('[data-checkout]');

  if (checkout) initCheckout(checkout);
};
