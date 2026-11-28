/*
  Contents of a long page: marks the link of the part in view.
  Markup: [data-toc] with links to the ids of the parts (a[href^="#"]).
*/
import eventManager from '../utils/eventManager.js';

const initContents = (contents) => {
  const links = Array.from(contents.querySelectorAll('a[href^="#"]'));
  const parts = links.map((link) => document.getElementById(link.getAttribute('href').slice(1)));
  let chosen = null; // a clicked part keeps its mark until the visitor scrolls on their own

  const mark = (current) => {
    links.forEach((link, position) => {
      if (position === current) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  // the last part whose top has passed the upper third of the screen; at the very end of the page the last one
  const read = () => {
    if (chosen !== null) return;

    const line = window.innerHeight / 3;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let current = 0;

    parts.forEach((part, position) => {
      if (part && part.getBoundingClientRect().top <= line) current = position;
    });
    mark(atEnd ? parts.length - 1 : current);
  };

  const release = () => {
    chosen = null;
  };

  links.forEach((link, position) => {
    link.addEventListener('click', () => {
      chosen = position;
      mark(position);
    });
  });

  ['wheel', 'touchstart', 'keydown'].forEach((type) => window.addEventListener(type, release, { passive: true }));
  eventManager.register('scroll', read, 'toc-scroll');

  const named = parts.findIndex((part) => part && `#${part.id}` === window.location.hash);

  if (named >= 0) {
    chosen = named;
    mark(named);
  } else {
    read();
  }
};

export default (root = document) => {
  const contents = root.querySelector('[data-toc]');

  if (contents) initContents(contents);
};
