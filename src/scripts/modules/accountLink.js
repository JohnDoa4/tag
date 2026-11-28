/*
  "Log in" in the header becomes "My account" for a signed-in visitor, who also gets "Log out"
  (shown in the phone menu, styles/blocks/header.scss).
  Markup: [data-account-link]; [data-logout] is a hidden link to the page to land on after signing out.
*/
import { currentUser, signOut } from '../utils/accountStore.js';

export default (root = document) => {
  if (!currentUser()) {
    document.documentElement.classList.remove('is-auth');
    return;
  }

  root.querySelectorAll('[data-account-link]').forEach((link) => {
    link.textContent = 'My account';
    link.setAttribute('href', 'account.html');
  });

  root.querySelectorAll('[data-logout]').forEach((link) => {
    link.hidden = false;
    // the link itself then takes the visitor to its page
    link.addEventListener('click', signOut);
  });
};
