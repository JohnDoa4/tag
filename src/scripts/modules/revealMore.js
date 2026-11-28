/*
  "Show more" of a list (demo: the further items are already in the page, hidden).
  Markup: button[data-reveal-more="#list"]; the list holds [data-more-item][hidden]. The button shows them all and
  goes away; the focus moves to the first new item. With a real server the click loads the next items.
*/
export default (root = document) => {
  root.querySelectorAll('[data-reveal-more]').forEach((button) => {
    const list = document.querySelector(button.dataset.revealMore);

    if (!list) return;

    button.addEventListener('click', () => {
      const items = Array.from(list.querySelectorAll('[data-more-item][hidden]'));

      items.forEach((item) => {
        item.hidden = false;
      });
      button.hidden = true;

      if (items.length) {
        items[0].tabIndex = -1;
        items[0].focus({ preventScroll: true });
      }
    });
  });
};
