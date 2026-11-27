/*
  Language switch. The English text in the HTML is the source; other languages replace text nodes, the attributes
  alt, aria-label, placeholder and title, plus the page title and description.
  The language comes from ?lang=tr, then from the last choice, then English.
  Markup: [data-lang] switches, [data-i18n-ctx] separates equal English texts, [data-no-i18n] is never translated.
*/
import { LANGUAGES } from '../locales/locales.js';
import { LANGUAGE_EVENT, setLanguage, t } from '../utils/translate.js';

const ATTRIBUTES = ['alt', 'aria-label', 'placeholder', 'title'];
const STORAGE_KEY = 'tga-lang';

const texts = [];
const attributes = [];
let description = null;
let englishDescription = '';
let englishTitle = '';

const collect = () => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      const parent = node.parentElement;

      if (!parent || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(parent.tagName) || parent.closest('[data-no-i18n]')) {
        return NodeFilter.FILTER_REJECT;
      }

      return node.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const scope = node.parentElement.closest('[data-i18n-ctx]');

    texts.push({ node, english: node.textContent, context: scope ? scope.dataset.i18nCtx : '' });
  }

  document.body.querySelectorAll('*').forEach((element) => {
    if (element.closest('[data-no-i18n]')) return;

    ATTRIBUTES.forEach((name) => {
      const value = element.getAttribute(name);

      if (value && value.trim()) {
        attributes.push({ element, name, english: value });
      }
    });
  });

  description = document.querySelector('meta[name="description"]');
  englishDescription = description ? description.content : '';
  englishTitle = document.title;
};

// keep the spaces around the original text
const translateNode = ({ english, context }) => {
  const translated = t(english, context);

  if (translated === english) return english;

  return english.match(/^\s*/)[0] + translated + english.match(/\s*$/)[0];
};

const apply = (next, persist) => {
  const language = setLanguage(next);

  texts.forEach((item) => {
    const value = translateNode(item);

    if (item.node.textContent !== value) {
      item.node.textContent = value;
    }
  });

  attributes.forEach(({ element, name, english }) => {
    const value = t(english);

    if (element.getAttribute(name) !== value) {
      element.setAttribute(name, value);
    }
  });

  document.title = t(englishTitle);

  if (description) {
    description.content = t(englishDescription);
  }

  document.documentElement.lang = LANGUAGES[language].htmlLang;

  document.querySelectorAll('[data-lang]').forEach((link) => {
    if (link.dataset.lang === language) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // storage can be blocked: the choice then lasts for this page only
    }
  }

  document.dispatchEvent(new CustomEvent(LANGUAGE_EVENT, { detail: { language } }));
};

const initialLanguage = () => {
  const query = (window.location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];

  if (query && LANGUAGES[query]) return query;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (stored && LANGUAGES[stored]) return stored;
  } catch {
    // storage can be blocked
  }

  return 'en';
};

export default () => {
  if (texts.length) return;

  collect();

  document.querySelectorAll('[data-lang]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      apply(link.dataset.lang, true);
    });
  });

  apply(initialLanguage(), false);
};
