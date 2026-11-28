/*
  My account (account.html, styles/blocks/account.scss). Demo only, no server.

  The section is chosen by the address: #overview (default), #upcoming, #my-courses, #orders, #profile.
  To see a state without doing anything: #upcoming-empty (nothing booked), #cancel, #receipt, #payment, #delete
  (the windows).

  Markup: [data-account] with
    a[data-account-tab="<section>"]          in the list of sections
    [data-account-body]                      the block that resizes when the section changes
    [data-account-panel="<section>"]         one section
    [data-account-booking="<id>"]            a coming gathering in "Upcoming"
    [data-account-next="<id>"]               the same gathering as "your next one" on the overview
    [data-account-next-empty]                shown instead when nothing is booked
    [data-account-upcoming], [data-account-upcoming-empty]   the list, or the note with past gatherings
    [data-account-count]                     how many gatherings are coming up
    [data-account-notice]                    message after cancelling
    [data-account-active="<id>"]             shown while that booking stands (its "awaiting payment" and "pay")
    [data-account-gone="<id>"]               shown after it is cancelled
    [data-account-form="profile|password"]   with [data-form-notice]
    [data-account-email]                     the visitor's email
    [data-account-cancel], [data-account-delete]   confirm buttons of the windows
*/
import {
  cancelBooking, cancelledBookings, clearBookings, currentUser, findUser, removeUser, saveUser, signIn, signOut,
} from '../utils/accountStore.js';
import { isEmail, paintNotice, showNotice } from '../utils/form.js';
import switchBlock from '../utils/switchBlock.js';
import { LANGUAGE_EVENT } from '../utils/translate.js';
import { openModal } from './modal.js';

const SECTIONS = ['overview', 'upcoming', 'my-courses', 'orders', 'profile'];
const PREVIEWS = {
  'upcoming-empty': ['upcoming'],
  cancel: ['upcoming', 'cancel-modal'],
  receipt: ['orders', 'receipt-modal'],
  payment: ['orders', 'payment-modal'],
  delete: ['profile', 'delete-modal'],
};
const HOME_PAGE = 'index.html';

const initAccount = (account) => {
  let user = currentUser();

  if (!user) return;

  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const body = account.querySelector('[data-account-body]');
  const panels = all('[data-account-panel]');
  const tabs = all('[data-account-tab]');
  const bookings = all('[data-account-booking]');
  const notice = account.querySelector('[data-account-notice]');
  const profile = account.querySelector('[data-account-form="profile"]');
  const password = account.querySelector('[data-account-form="password"]');
  let emptyPreview = false;

  const noticeOf = (form) => form.querySelector('[data-form-notice]');

  const renderBookings = () => {
    const gone = cancelledBookings();
    const live = bookings.map((item) => item.dataset.accountBooking).filter((id) => !gone.includes(id));
    const empty = emptyPreview || !live.length;

    bookings.forEach((item) => {
      item.hidden = gone.includes(item.dataset.accountBooking);
    });
    all('[data-account-active]').forEach((item) => {
      item.hidden = gone.includes(item.dataset.accountActive);
    });
    all('[data-account-gone]').forEach((item) => {
      item.hidden = !gone.includes(item.dataset.accountGone);
    });
    all('[data-account-next]').forEach((item) => {
      item.hidden = empty || item.dataset.accountNext !== live[0];
    });
    all('[data-account-next-empty], [data-account-upcoming-empty]').forEach((item) => {
      item.hidden = !empty;
    });
    all('[data-account-upcoming]').forEach((item) => {
      item.hidden = empty;
    });
    all('[data-account-count]').forEach((count) => {
      count.textContent = empty ? 0 : live.length;
    });
  };

  const show = (section) => {
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.accountPanel !== section;
    });
    tabs.forEach((tab) => {
      if (tab.dataset.accountTab === section) {
        tab.setAttribute('aria-current', 'page');
        // the row of sections on a narrow screen follows the chosen one
        tab.parentElement.scrollTo?.({ left: tab.offsetLeft - tab.parentElement.offsetLeft - 22, behavior: 'smooth' });
      } else {
        tab.removeAttribute('aria-current');
      }
    });
    account.querySelectorAll('.notice').forEach((message) => {
      message.hidden = true;
    });
  };

  const showAddress = (animate) => {
    const name = window.location.hash.slice(1);
    const preview = PREVIEWS[name];

    // a skip link or another anchor is not a section
    if (name && !preview && !SECTIONS.includes(name)) return;

    const section = preview ? preview[0] : name || 'overview';
    const change = () => {
      emptyPreview = name === 'upcoming-empty';
      renderBookings();
      show(section);
    };

    if (animate) {
      switchBlock(body, change);
      if (account.getBoundingClientRect().top < 0) account.scrollIntoView();
    } else {
      change();
    }

    // openModal does nothing when the page has no such window
    if (preview?.[1]) openModal(document.getElementById(preview[1]));
  };

  const fillUser = () => {
    // every field of the profile may be left out of the page
    const field = (name) => profile?.elements.namedItem(name);
    const fill = (name, key, value) => {
      if (field(name)) field(name)[key] = value;
    };

    fill('name', 'defaultValue', user.name);
    fill('email', 'defaultValue', user.email);
    fill('dob', 'defaultValue', user.dob || '');
    fill('news', 'defaultChecked', !!user.news);
    Array.from(field('lang')?.options || []).forEach((option) => {
      option.defaultSelected = option.value === (user.lang || 'English');
    });
    profile?.reset();
    all('[data-account-email]').forEach((item) => {
      item.textContent = user.email;
    });
  };

  const reject = (form, input, message) => {
    showNotice(noticeOf(form), message, 'error');
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  };

  const handlers = {
    profile: (form) => {
      const { elements } = form;
      const nameInput = elements.namedItem('name');
      const emailInput = elements.namedItem('email');
      const name = nameInput ? nameInput.value.trim() : user.name;
      const email = emailInput ? emailInput.value.trim().toLowerCase() : user.email;

      if (!name) return reject(form, nameInput, 'Please tell us your name.');
      if (!email) return reject(form, emailInput, 'Please enter your email.');
      if (!isEmail(email)) return reject(form, emailInput, 'That doesn’t look like an email address. Check it for typos.');
      if (email !== user.email && findUser(email)) return reject(form, emailInput, 'Another account already uses this email.');

      if (email !== user.email) removeUser(user.email);

      user = {
        ...user,
        name,
        email,
        dob: elements.namedItem('dob')?.value ?? user.dob,
        news: elements.namedItem('news')?.checked ?? user.news,
        lang: elements.namedItem('lang')?.value ?? user.lang,
      };
      saveUser(user);
      signIn(user);
      fillUser();
      showNotice(noticeOf(form), 'Your details are saved.', 'ok');
      return null;
    },

    password: (form) => {
      const current = form.elements.namedItem('current');
      const next = form.elements.namedItem('next');
      const confirm = form.elements.namedItem('confirm');

      if (!current.value) return reject(form, current, 'Please enter your current password.');
      // demo: a new account has no password yet, so any current one is accepted
      if (user.password && current.value !== user.password) return reject(form, current, 'That isn’t your current password.');
      if (!next.value) return reject(form, next, 'Please choose a new password.');
      if (next.value.length < 8) return reject(form, next, 'Use at least 8 characters.');
      if (confirm.value !== next.value) return reject(form, confirm, 'The two passwords don’t match.');

      user = { ...user, password: next.value };
      saveUser(user);
      form.reset();
      showNotice(noticeOf(form), 'Your password is updated.', 'ok');
      return null;
    },
  };

  [profile, password].filter(Boolean).forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.querySelectorAll('[aria-invalid]').forEach((input) => input.removeAttribute('aria-invalid'));
      handlers[form.dataset.accountForm](form);
    });

    // a correction removes the message
    form.addEventListener('input', (e) => {
      e.target.removeAttribute('aria-invalid');
      if (noticeOf(form)) noticeOf(form).hidden = true;
    });
  });

  document.querySelector('[data-account-cancel]')?.addEventListener('click', (e) => {
    const dialog = e.currentTarget.closest('dialog');

    cancelBooking(dialog.dataset.subject);
    dialog.close();
    emptyPreview = false;
    switchBlock(body, renderBookings);
    showNotice(notice, 'Your place is cancelled. We sent a confirmation to your email.', 'ok');
  });

  document.querySelector('[data-account-delete]')?.addEventListener('click', () => {
    removeUser(user.email);
    clearBookings();
    signOut();
    window.location.assign(HOME_PAGE);
  });

  window.addEventListener('hashchange', () => showAddress(true));
  document.addEventListener(LANGUAGE_EVENT, () => {
    account.querySelectorAll('.notice:not([hidden])').forEach(paintNotice);
  });
  fillUser();
  showAddress(false);
};

export default (root = document) => {
  const account = root.querySelector('[data-account]');

  if (account) initAccount(account);
};
