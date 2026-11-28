/*
  Share the page.
  Markup: [data-share] holds a[data-share-to="whatsapp|telegram|facebook|x"] and button[data-share-copy]
  (data-copied, data-copy-failed: the messages); [data-share-status] near the list shows them.
  The links get the address and the title of the page they are on.
*/
import { LANGUAGE_EVENT, t } from '../utils/translate.js';

const LINKS = {
  whatsapp: (url, title) => `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
  telegram: (url, title) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  facebook: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  x: (url, title) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
};

const initShare = (list) => {
  const status = list.parentElement.querySelector('[data-share-status]');
  const copy = list.querySelector('[data-share-copy]');
  // the address without a place on the page (#reviews)
  const address = () => window.location.href.split('#')[0];

  const paint = () => {
    list.querySelectorAll('[data-share-to]').forEach((link) => {
      const build = LINKS[link.dataset.shareTo];

      if (build) link.href = build(address(), document.title);
    });

    if (status?.dataset.message) status.textContent = t(status.dataset.message);
  };

  copy?.addEventListener('click', async () => {
    let message = copy.dataset.copied;

    try {
      await navigator.clipboard.writeText(address());
    } catch (e) {
      message = copy.dataset.copyFailed;
    }

    if (!status) return;

    status.dataset.message = message;
    status.textContent = t(message);
  });

  // the title changes with the language
  document.addEventListener(LANGUAGE_EVENT, paint);
  paint();
};

export default (root = document) => {
  root.querySelectorAll('[data-share]').forEach(initShare);
};
