/*
  Windows that ask or tell (styles/components/modal.scss).
    dialog[data-modal]                       the window
    [data-modal-open="<id>"]                 opens the window with that id
    [data-modal-subject="<name>"]            on the opener: shows the window's [data-modal-part="<name>"] block
    [data-modal-close]                       closes the window; so do Esc and a click outside it
  The chosen subject stays in the window's data-subject for the script that acts on it.
*/
export const openModal = (dialog, subject = '') => {
  if (!dialog || dialog.open) return;

  const parts = Array.from(dialog.querySelectorAll('[data-modal-part]'));
  const chosen = subject || parts[0]?.dataset.modalPart || '';

  parts.forEach((part) => {
    part.hidden = part.dataset.modalPart !== chosen;
  });
  dialog.dataset.subject = chosen;
  dialog.showModal();
};

export default (root = document) => {
  const dialogs = Array.from(root.querySelectorAll('dialog[data-modal]'));

  if (!dialogs.length) return;

  root.querySelectorAll('[data-modal-open]').forEach((opener) => {
    opener.addEventListener('click', () => {
      openModal(document.getElementById(opener.dataset.modalOpen), opener.dataset.modalSubject);
    });
  });

  dialogs.forEach((dialog) => {
    dialog.querySelectorAll('[data-modal-close]').forEach((button) => {
      button.addEventListener('click', () => dialog.close());
    });

    // a click on the darkened page around the window
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return;

      const box = dialog.getBoundingClientRect();
      const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;

      if (!inside) dialog.close();
    });
  });
};
