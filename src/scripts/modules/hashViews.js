/*
  One page with several versions, chosen by the part of the address after "#" (templates of the confirmation page).
  Markup: [data-hash-views="<default view>"] with [data-hash-part="<view>"] blocks; every block but the default one
  starts hidden. An address that names no view (a skip link, for example) leaves the page as it is.
  With a server each version is simply rendered on its own, and this module is not needed.
*/
const initViews = (box) => {
  const parts = Array.from(box.querySelectorAll('[data-hash-part]'));
  const names = parts.map((part) => part.dataset.hashPart);
  const show = (view) => {
    parts.forEach((part) => {
      part.hidden = part.dataset.hashPart !== view;
    });
  };
  const read = () => {
    const name = window.location.hash.slice(1);

    if (names.includes(name)) show(name);
  };

  show(box.dataset.hashViews);
  read();
  window.addEventListener('hashchange', read);
};

export default (root = document) => {
  root.querySelectorAll('[data-hash-views]').forEach(initViews);
};
