/*
  "Log in" in the header becomes "My account" for a signed-in visitor.
  Demo accounts only: the sign-in pages keep them in sessionStorage, there is no server.
  Markup: [data-account-link].
*/
const DEMO_EMAIL = 'name@example.com';

const read = (key, fallback) => {
  try {
    const value = window.sessionStorage.getItem(key);

    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
};

export default (root = document) => {
  const email = read('tga-user', null);
  const known = email && (email === DEMO_EMAIL || Boolean(read('tga-users', {})[email]));

  if (!known) {
    document.documentElement.classList.remove('is-auth');
    return;
  }

  root.querySelectorAll('[data-account-link]').forEach((link) => {
    link.textContent = 'My account';
    link.setAttribute('href', 'account.html');
  });
};
