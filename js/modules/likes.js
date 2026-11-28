/*
  Like a note (demo, no server).
  Markup: button[data-like="<note id>"][aria-pressed], the number (optional) in [data-like-count]. All buttons of one note
  on the page change together; the choice stays in this browser. With a real server replace load and save.
*/
const STORAGE_KEY = 'tga-likes';

const load = () => {
  try {
    return new Set(JSON.parse(window.localStorage.getItem(STORAGE_KEY)) || []);
  } catch (e) {
    return new Set();
  }
};

const save = (liked) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(liked)));
  } catch (e) {
    // private browsing: the like lasts until the page is left
  }
};

export default (root = document) => {
  const buttons = Array.from(root.querySelectorAll('button[data-like]'));

  if (!buttons.length) return;

  const liked = load();
  // the number in the markup does not count this reader
  const outputs = new Map(buttons.map((button) => [button, button.querySelector('[data-like-count]')]));
  const counts = new Map(buttons.map((button) => [button, Number(outputs.get(button)?.textContent) || 0]));

  const paint = () => {
    buttons.forEach((button) => {
      const on = liked.has(button.dataset.like);

      button.setAttribute('aria-pressed', String(on));
      if (outputs.get(button)) outputs.get(button).textContent = counts.get(button) + (on ? 1 : 0);
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.like;

      if (!liked.delete(id)) liked.add(id);
      save(liked);
      paint();
    });
  });

  paint();
};
