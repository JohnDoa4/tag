// "Show" / "Hide" beside a password: button[data-password-toggle] inside the field's control.
import { LANGUAGE_EVENT, t } from '../utils/translate.js';

export default (root = document) => {
  const toggles = Array.from(root.querySelectorAll('[data-password-toggle]'));

  if (!toggles.length) return;

  const paint = () => {
    toggles.forEach((toggle) => {
      toggle.textContent = t(toggle.getAttribute('aria-pressed') === 'true' ? 'Hide' : 'Show');
    });
  };

  toggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const input = toggle.parentElement.querySelector('input');
      const visible = input.type === 'password';

      input.type = visible ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(visible));
      paint();
    });
  });

  document.addEventListener(LANGUAGE_EVENT, paint);
  paint();
};
