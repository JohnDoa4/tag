/*
  Sign-in page: log in, sign up, reset the password, "please log in" (styles: styles/blocks/auth.scss). Demo only, no server.

  Views are chosen by the address: #login (default), #signup, #signup-done, #reset, #required.
  #login-error and #reset-sent show the forms with their messages, to see those states without filling anything in.

  Markup: [data-auth] with
    [data-auth-part="<views>"]           shown only in these views (names separated by spaces)
    a[data-auth-go href="#<view>"]       switches the view; [data-auth-tab="<tab>"] marks the current tab
    form[data-auth-form="login|signup|reset"] with [data-auth-notice] for its message
    [data-auth-name], [data-auth-sent]   the new person's first name and the "we sent a link" text
    [data-auth-body]                     the block that resizes when the view changes (utils/switchBlock.js)
  After signing in the visitor goes to the account page.
  For testing the template the fields come filled (DEMO_FILL); with a real server remove prefill().
*/
import { currentUser, DEMO_FILL, findUser, saveUser, signIn } from '../utils/accountStore.js';
import { isEmail, paintNotice, showNotice } from '../utils/form.js';
import switchBlock from '../utils/switchBlock.js';
import { LANGUAGE_EVENT, t } from '../utils/translate.js';

const ACCOUNT_PAGE = 'account.html';
const VIEWS = ['login', 'signup', 'signup-done', 'reset', 'required'];
const PREVIEWS = { 'login-error': 'login', 'reset-sent': 'reset' };
const DEMO_EMAIL = 'name@example.com';

const MESSAGES = {
  mismatch: 'That email and password don’t match. Please check them and try again.',
  mismatchAgain: 'Still not matching. If you have forgotten your password, you can reset it below.',
  welcome: 'Welcome back. Opening your account…',
  noEmail: 'Please enter your email.',
  badEmail: 'That doesn’t look like an email address. Check it for typos.',
  noPassword: 'Please enter your password.',
  noName: 'Please tell us your name.',
  taken: 'An account with this email already exists. Try logging in instead.',
  noConsent: 'Please accept the Privacy notice to create an account.',
  resetSent: 'If an account exists for {email}, we have sent a link to reset the password. Please check your inbox.',
  signupSent: 'We sent a confirmation link to {email}. You have received a password for login. Please check your inbox.',
};

const fill = (message, email) => t(message).replace('{email}', email);

const initAuth = (auth) => {
  const body = auth.querySelector('[data-auth-body]');
  const parts = Array.from(auth.querySelectorAll('[data-auth-part]'));
  const tabs = Array.from(auth.querySelectorAll('[data-auth-tab]'));
  const forms = Array.from(auth.querySelectorAll('form[data-auth-form]'));
  const sentText = auth.querySelector('[data-auth-sent]');
  let sentTo = sentText?.dataset.authSent || '';
  let failures = 0;

  const noticeOf = (form) => form.querySelector('[data-auth-notice]');
  const formOf = (name) => forms.find((form) => form.dataset.authForm === name);

  // default values, so a form reset brings them back
  const prefill = () => {
    Object.entries(DEMO_FILL).forEach(([formName, values]) => {
      Object.entries(values).forEach(([field, value]) => {
        const input = formOf(formName)?.elements.namedItem(field);

        if (input) input.defaultValue = value;
      });
    });
  };

  const say = (form, message, kind, email = '') => showNotice(noticeOf(form), message, kind, email);

  const clear = (form) => {
    if (noticeOf(form)) noticeOf(form).hidden = true;
    form.querySelectorAll('[aria-invalid]').forEach((input) => input.removeAttribute('aria-invalid'));
  };

  const reject = (form, input, message) => {
    say(form, message, 'error');
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  };

  const paintTexts = () => {
    forms.map(noticeOf).filter((notice) => notice && !notice.hidden).forEach(paintNotice);
    if (sentText) sentText.textContent = fill(MESSAGES.signupSent, sentTo);
  };

  const show = (view) => {
    parts.forEach((part) => {
      part.hidden = !part.dataset.authPart.split(' ').includes(view);
    });

    tabs.forEach((tab) => {
      if (tab.dataset.authTab === (view.startsWith('signup') ? 'signup' : 'login')) {
        tab.setAttribute('aria-current', 'true');
      } else {
        tab.removeAttribute('aria-current');
      }
    });

    forms.forEach(clear);
  };

  const focusTitle = () => {
    const title = Array.from(auth.querySelectorAll('h1')).find((heading) => !heading.closest('[hidden]'));

    title?.focus({ preventScroll: true });
  };

  // the address follows the view without growing the history, so "Close" and "Back" leave the page
  const go = (view) => {
    switchBlock(body, () => show(view));
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${view}`);
    focusTitle();
  };

  const showAddress = (animate) => {
    const name = window.location.hash.slice(1);
    const view = PREVIEWS[name] || (VIEWS.includes(name) ? name : 'login');
    const form = forms.find((item) => item.dataset.authForm === view);

    const change = () => {
      show(view);
      if (name === 'login-error') say(form, MESSAGES.mismatch, 'error');
      if (name === 'reset-sent') say(form, MESSAGES.resetSent, 'ok', DEMO_EMAIL);
    };

    if (animate) {
      switchBlock(body, change);
    } else {
      change();
    }
  };

  const handlers = {
    login: (form) => {
      const { email, password } = form.elements;

      if (!email.value.trim()) return reject(form, email, MESSAGES.noEmail);
      if (!isEmail(email.value.trim())) return reject(form, email, MESSAGES.badEmail);
      if (!password.value) return reject(form, password, MESSAGES.noPassword);

      const user = findUser(email.value);

      if (!user || (user.password && user.password !== password.value)) {
        failures += 1;
        say(form, failures >= 3 ? MESSAGES.mismatchAgain : MESSAGES.mismatch, 'error');
        password.value = '';
        password.focus();
        return null;
      }

      // demo: a new account has its password "in the email", so the first one typed becomes it
      if (!user.password) saveUser({ ...user, password: password.value });

      signIn(user);
      say(form, MESSAGES.welcome, 'ok');
      window.setTimeout(() => window.location.assign(ACCOUNT_PAGE), 450);
      return null;
    },

    signup: (form) => {
      const { name, email, consent, news } = form.elements;
      const address = email.value.trim().toLowerCase();

      if (!name.value.trim()) return reject(form, name, MESSAGES.noName);
      if (!address) return reject(form, email, MESSAGES.noEmail);
      if (!isEmail(address)) return reject(form, email, MESSAGES.badEmail);
      if (findUser(address)) return reject(form, email, MESSAGES.taken);
      if (!consent.checked) return reject(form, consent, MESSAGES.noConsent);

      saveUser({ name: name.value.trim(), email: address, news: news.checked, lang: 'English' });
      const greeting = auth.querySelector('[data-auth-name]');

      if (greeting) greeting.textContent = name.value.trim().split(/\s+/)[0];
      sentTo = address;
      paintTexts();
      form.reset();
      go('signup-done');
      // testing: the log in form under the welcome text gets the new account
      formOf('login').elements.email.value = address;
      formOf('login').elements.password.value = DEMO_FILL.login.password;
      return null;
    },

    reset: (form) => {
      const { email } = form.elements;
      const address = email.value.trim();

      if (!address) return reject(form, email, MESSAGES.noEmail);
      if (!isEmail(address)) return reject(form, email, MESSAGES.badEmail);

      clear(form);
      say(form, MESSAGES.resetSent, 'ok', address);
      form.reset();
      return null;
    },
  };

  forms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clear(form);
      handlers[form.dataset.authForm](form);
    });

    // a correction removes the message
    form.addEventListener('input', (e) => {
      e.target.removeAttribute('aria-invalid');
      if (noticeOf(form)) noticeOf(form).hidden = true;
    });
  });

  auth.querySelectorAll('[data-auth-go]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      go(link.getAttribute('href').slice(1));
    });
  });

  window.addEventListener('hashchange', () => {
    const name = window.location.hash.slice(1);

    // a skip link or another anchor is not a view
    if (PREVIEWS[name] || VIEWS.includes(name)) showAddress(true);
  });
  document.addEventListener(LANGUAGE_EVENT, paintTexts);
  prefill();
  showAddress(false);
  paintTexts();
};

export default (root = document) => {
  const auth = root.querySelector('[data-auth]');

  if (!auth) return;

  // a signed-in visitor has nothing to do on the plain log in view
  if (currentUser() && ['', '#login'].includes(window.location.hash)) {
    window.location.replace(ACCOUNT_PAGE);
    return;
  }

  initAuth(auth);
};
