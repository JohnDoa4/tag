// Entry script of the version 3 pages. Every module finds its own markup and does nothing without it.
import aboutPhotos from './modules/aboutPhotos.js';
import accordion from './modules/accordion.js';
import account from './modules/account.js';
import accountLink from './modules/accountLink.js';
import archParallax from './modules/archParallax.js';
import auth from './modules/auth.js';
import basket from './modules/basket.js';
import calendarViews from './modules/calendarViews.js';
import cardLinks from './modules/cardLinks.js';
import checkout from './modules/checkout.js';
import daySheet from './modules/daySheet.js';
import demoForm from './modules/demoForm.js';
import filterPanel from './modules/filterPanel.js';
import filters from './modules/filters.js';
import flyIn from './modules/flyIn.js';
import formCheck from './modules/formCheck.js';
import header from './modules/header.js';
import hashViews from './modules/hashViews.js';
import hero from './modules/hero.js';
import i18n from './modules/i18n.js';
import lightbox from './modules/lightbox.js';
import likes from './modules/likes.js';
import modal from './modules/modal.js';
import passwordToggle from './modules/passwordToggle.js';
import photoFit from './modules/photoFit.js';
import productView from './modules/productView.js';
import reveal from './modules/reveal.js';
import revealMore from './modules/revealMore.js';
import share from './modules/share.js';
import shelf from './modules/shelf.js';
import slideshow from './modules/slideshow.js';
import stickyFit from './modules/stickyFit.js';
import toc from './modules/toc.js';

// in this order: translations first, the other modules create texts in the current language
const MODULES = {
  i18n, accountLink, header, hero, reveal, filters, calendarViews, filterPanel, daySheet, accordion, demoForm,
  formCheck, checkout, archParallax, aboutPhotos, lightbox, photoFit, shelf, productView, basket, auth,
  passwordToggle, modal, account, hashViews, flyIn, slideshow, cardLinks, toc, likes, share, revealMore,
  stickyFit,
};

const init = () => {
  Object.entries(MODULES).forEach(([name, start]) => {
    // a broken block must not stop the others; the reason stays in the console
    try {
      start();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`Module "${name}" failed to start:`, error);
    }
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
