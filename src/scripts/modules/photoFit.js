/*
  Pictures of any shape in a fixed frame. A picture close to the shape of the frame fills it; any other shape is
  shown whole, over a blurred copy of itself. Nothing to set by hand in the admin panel.

  Markup: [data-photo-fit] frame holding one <img>. The value, "min max", says how far the picture's shape may be
  from the frame's shape and still fill it (1 = the same shape). Default: "0.9 1.125".
  Styles: styles/components/photo-fit.scss.
*/
const DEFAULT_RANGE = '0.9 1.125';

export const fitFrame = (frame) => {
  const picture = frame.querySelector('img');

  if (!picture) return;

  // the classes the styles use; the data attribute stays the script's hook
  frame.classList.add('photo-fit');
  picture.classList.add('photo-fit__image');

  const [min, max] = (frame.dataset.photoFit || DEFAULT_RANGE).split(' ').map(Number);

  const fit = () => {
    if (!picture.naturalWidth || !frame.clientWidth) return;

    const shape = (picture.naturalWidth / picture.naturalHeight) / (frame.clientWidth / frame.clientHeight);
    const other = shape < min || shape > max;

    frame.classList.toggle('is-fit', other);

    if (other) {
      frame.style.setProperty('--photo', `url("${picture.currentSrc || picture.src}")`);
    } else {
      frame.style.removeProperty('--photo');
    }
  };

  // "load" also fires when a script gives the picture another file
  picture.addEventListener('load', fit);
  if (picture.complete) fit();
};

export default (root = document) => {
  root.querySelectorAll('[data-photo-fit]').forEach(fitFrame);
};
