/*
  A form checked before it is sent (demo, no server): form[data-check] with
    [data-form-notice]    p.notice for the message
    data-sent             the message after sending
    data-error            on every field that must be filled (or ticked): the message when it is not
    data-error-format     on an email field: the message for a wrong address
    data-next             (on the form) the page to go to when all is well; "form:sent" is announced first
    [data-notice-anchor]  around a field of a long form: the message moves to just above the wrong one
  Fields inside a [hidden] block are not asked for.
  The first wrong field gets the message, aria-invalid and the focus. With a real server replace the end of submit.
*/
import { isEmail, paintNotice, showNotice } from '../utils/form.js';
import { LANGUAGE_EVENT } from '../utils/translate.js';

const problemOf = (field) => {
  if (field.type === 'checkbox') return field.checked ? '' : field.dataset.error;

  const value = field.value.trim();

  if (!value) return field.dataset.error;
  if (field.type === 'email' && !isEmail(value)) return field.dataset.errorFormat;

  return '';
};

const initForm = (form) => {
  const notice = form.querySelector('[data-form-notice]');
  const required = Array.from(form.querySelectorAll('[data-error]'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    required.forEach((field) => field.removeAttribute('aria-invalid'));

    const wrong = required.find((field) => !field.closest('[hidden]') && problemOf(field));

    if (wrong) {
      if (notice) wrong.closest('[data-notice-anchor]')?.before(notice);
      showNotice(notice, problemOf(wrong), 'error');
      wrong.setAttribute('aria-invalid', 'true');
      wrong.focus();
      return;
    }

    if (form.dataset.next) {
      form.dispatchEvent(new CustomEvent('form:sent'));
      window.location.assign(form.dataset.next);
      return;
    }

    showNotice(notice, form.dataset.sent, 'ok');
    form.reset();
  });

  // a correction removes the message
  form.addEventListener('input', (e) => {
    e.target.removeAttribute('aria-invalid');
    if (notice) notice.hidden = true;
  });

  document.addEventListener(LANGUAGE_EVENT, () => {
    if (notice && !notice.hidden) paintNotice(notice);
  });
};

export default (root = document) => {
  root.querySelectorAll('form[data-check]').forEach((form) => {
    if (form.dataset.checkInitialized === 'true') return;

    form.dataset.checkInitialized = 'true';
    initForm(form);
  });
};
