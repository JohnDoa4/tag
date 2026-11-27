/*
  Basket page (checkout.html, css/checkout.css): the delivery and payment choices change the fields and the sum.
  Demo only, no server and no real payment: a shop takes card details in the payment provider's own fields.

  Markup: [data-checkout data-subtotal="<number>"] with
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
  const promoNotice = promo.querySelector('[data-form-notice]');
  const parts = Array.from(checkout.querySelectorAll('[data-checkout-part]'));
  const chosen = (name) => form.querySelector(`input[name="${name}"]:checked`);

  const paint = () => {
    const delivery = chosen('delivery');
    const payment = chosen('payment');
    const price = Number(delivery.dataset.price);
    const total = Number(checkout.dataset.subtotal) + price;

    parts.forEach((part) => {
      part.hidden = ![delivery.value, payment.value].includes(part.dataset.checkoutPart);
    });
    checkout.querySelector('[data-checkout-delivery]').textContent = price ? money(price) : t('Free');
    checkout.querySelector('[data-checkout-total]').textContent = money(total);
    checkout.querySelector('[data-checkout-pay]').textContent = payment.value === 'card'
      ? `${t('Pay', 'checkout')} ${money(total)}`
      : t('Place order');
  };

  const user = currentUser();

  if (user) {
    form.elements.namedItem('name').defaultValue = user.name;
    form.elements.namedItem('email').defaultValue = user.email;
  }

  form.addEventListener('change', paint);
  // formCheck.js announces an order that passed the check: the basket is empty again
  form.addEventListener('form:sent', clearBasket);

  promo.addEventListener('submit', (e) => {
    e.preventDefault();

    const code = promo.elements.namedItem('promo').value.trim();

    showNotice(promoNotice, code ? 'We don’t recognise this code.' : 'Please enter a promo code.', 'error');
  });
  promo.addEventListener('input', () => {
    promoNotice.hidden = true;
  });

  document.addEventListener(LANGUAGE_EVENT, () => {
    paint();
    if (!promoNotice.hidden) paintNotice(promoNotice);
  });
  paint();
};

export default (root = document) => {
  const checkout = root.querySelector('[data-checkout]');

  if (checkout) initCheckout(checkout);
};
