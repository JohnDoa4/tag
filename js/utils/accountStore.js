/*
  Demo accounts: there is no server. They live in sessionStorage until the browser is closed, in the same keys the
  old account pages read (auth-v1.js). The back end replaces only this file.
*/
const USERS_KEY = 'tga-users';
const CURRENT_KEY = 'tga-user';
const CANCELLED_KEY = 'tga-cancelled';

// the demo account of the project, the same one as in auth-v1.js
const DEMO_USER = {
  name: 'Name Surname',
  email: 'name@example.com',
  password: 'akademi2026',
  dob: '1990-05-14',
  news: true,
  lang: 'English',
};

// template testing only: what the sign-in forms come filled with (see js/modules/auth.js)
export const DEMO_FILL = {
  login: { email: DEMO_USER.email, password: DEMO_USER.password },
  signup: { name: 'Ada', email: 'ada@example.com' },
  reset: { email: DEMO_USER.email },
};

const read = (key, fallback) => {
  try {
    const value = window.sessionStorage.getItem(key);

    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage can be blocked: the demo sign-in then lasts for this page only
  }
};

const users = () => ({ [DEMO_USER.email]: DEMO_USER, ...read(USERS_KEY, {}) });

export const findUser = (email) => users()[email.trim().toLowerCase()] || null;

export const saveUser = (user) => write(USERS_KEY, { ...read(USERS_KEY, {}), [user.email]: user });

export const currentUser = () => {
  const email = read(CURRENT_KEY, null);

  return email ? findUser(email) : null;
};

// the demo account is part of the project and comes back; every other one is gone
export const removeUser = (email) => {
  const saved = read(USERS_KEY, {});

  delete saved[email];
  write(USERS_KEY, saved);
};

// places the visitor has given up (ids of bookings)
export const cancelledBookings = () => read(CANCELLED_KEY, []);

export const cancelBooking = (id) => write(CANCELLED_KEY, [...cancelledBookings().filter((item) => item !== id), id]);

export const clearBookings = () => write(CANCELLED_KEY, []);

export const signIn = (user) => {
  write(CURRENT_KEY, user.email);
  document.documentElement.classList.add('is-auth');
};

export const signOut = () => {
  try {
    window.sessionStorage.removeItem(CURRENT_KEY);
  } catch {
    // see write()
  }

  document.documentElement.classList.remove('is-auth');
};
