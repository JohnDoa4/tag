/*
  Changes the picture of a frame: the new one comes over the old one out of transparency, zooming out from the
  centre (the timing of the photo in the page intro), and then takes its place.
  Styles: styles/components/photo-swap.scss. The frame is positioned and clips its content.
*/
import { fitFrame } from '../modules/photoFit.js';

// the newest request of every picture: a slow file must not arrive after a later choice
const latest = new WeakMap();

export default async (picture, file, alt) => {
  const frame = picture.parentElement;
  const request = {};
  const place = () => {
    picture.src = file;
    picture.alt = alt;
  };

  latest.set(picture, request);

  if (document.documentElement.classList.contains('is-still')) {
    frame.querySelectorAll('.photo-swap').forEach((layer) => layer.remove());
    place();
    return;
  }

  const incoming = new Image();

  incoming.className = 'photo-swap__image';
  incoming.alt = '';
  incoming.src = file;

  try {
    await incoming.decode();
  } catch {
    // the file cannot be shown ahead of time: change it without the effect
    if (latest.get(picture) === request) place();
    return;
  }

  if (latest.get(picture) !== request) return;

  const layer = document.createElement('div');

  layer.className = 'photo-swap';
  layer.setAttribute('aria-hidden', 'true');
  layer.dataset.photoFit = frame.dataset.photoFit || '';
  layer.append(incoming);
  frame.append(layer);
  fitFrame(layer);

  layer.addEventListener('animationend', async (e) => {
    if (e.target !== layer) return;

    place();

    try {
      await picture.decode();
    } catch {
      // a later choice has already taken over
    }

    layer.remove();
  });
};
