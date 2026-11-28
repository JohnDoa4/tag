// Forms without a server: show the message of data-demo in the status line and clear the form.
import { t } from '../utils/translate.js';

export default (root = document) => {
  root.querySelectorAll('form[data-demo]').forEach((form) => {
    if (form.dataset.demoInitialized === 'true') return;

    form.dataset.demoInitialized = 'true';

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const status = form.querySelector('[data-form-status]');

      if (status) {
        status.textContent = t(form.dataset.demo);
      }

      form.reset();
    });
  });
};
