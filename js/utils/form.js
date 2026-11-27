// Shared by the forms that are checked by scripts: the address check and the message p.notice (css/notice.css).
import { t } from './translate.js';

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

// the English text stays on the element, so a language switch can repaint it
export const paintNotice = (notice) => {
  const { message = '', email = '' } = notice.dataset;

  notice.textContent = t(message).replace('{email}', email);
};

// kind: 'error' shakes and is announced at once, 'ok' is a quiet status
export const showNotice = (notice, message, kind, email = '') => {
  notice.dataset.message = message;
  notice.dataset.email = email;
  notice.classList.toggle('notice--error', kind === 'error');
  notice.classList.toggle('notice--ok', kind === 'ok');
  notice.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  notice.hidden = false;
  paintNotice(notice);

  if (kind !== 'error') return;

  notice.classList.remove('is-shaking');
  void notice.offsetWidth;
  notice.classList.add('is-shaking');
};
