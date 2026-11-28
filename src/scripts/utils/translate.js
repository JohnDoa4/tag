// Shared access to the translations for text that scripts create themselves.
import { LANGUAGES, LOCALES } from '../locales/locales.js';

export const LANGUAGE_EVENT = 'language:changed';

let current = 'en';

export const normalize = (text) => text.replace(/\s+/g, ' ').trim();

export const getLanguage = () => current;

export const setLanguage = (next) => {
  current = LANGUAGES[next] ? next : 'en';

  return current;
};

// English text in, text of the current language out. A "context|text" key wins when a context is given.
export const t = (english, context = '') => {
  if (current === 'en') return english;

  const dictionary = LOCALES[current];
  const key = normalize(english);

  return (dictionary && ((context && dictionary[`${context}|${key}`]) || dictionary[key])) || english;
};
