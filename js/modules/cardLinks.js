// Buttons that lead to another page: <button data-link="page.html">.
export default (root = document) => {
  root.querySelectorAll('[data-link]').forEach((button) => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = button.dataset.link;
    });
  });
};
