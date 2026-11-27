/*
  The basket, kept in the browser (demo: there is no server yet).
  A line is one product in one variant: { id, variant, quantity }.
  Every change sends the BASKET_EVENT, so all parts of the page repaint themselves.
  The admin panel / shop back end replaces only this file.
*/
const STORAGE_KEY = 'tga-basket';

export const BASKET_EVENT = 'basket:changed';

let memory = [];

const load = () => {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    const lines = value ? JSON.parse(value) : [];

    return Array.isArray(lines) ? lines : [];
  } catch {
    // storage can be blocked: the basket then lasts for this page only
    return memory;
  }
};

const announce = () => document.dispatchEvent(new CustomEvent(BASKET_EVENT));

const save = (lines) => {
  memory = lines;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // see load()
  }

  announce();
};

const same = (line, id, variant) => line.id === id && line.variant === variant;

export const getCount = () => load().reduce((sum, line) => sum + line.quantity, 0);

// without a variant: is any variant of the product in the basket?
export const getQuantity = (id, variant) => load()
  .filter((line) => line.id === id && (variant === undefined || line.variant === variant))
  .reduce((sum, line) => sum + line.quantity, 0);

// sets the quantity of one line, adding it if needed; zero removes it
export const setQuantity = (id, variant, quantity) => {
  const lines = load();
  const index = lines.findIndex((line) => same(line, id, variant));

  if (quantity <= 0) {
    if (index >= 0) lines.splice(index, 1);
  } else if (index >= 0) {
    lines[index].quantity = quantity;
  } else {
    lines.push({ id, variant, quantity });
  }

  save(lines);
};

// after an order
export const clearBasket = () => save([]);

// changes made in another tab
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) announce();
});
