import { esc } from '../core/format.js';

/* prototype/images and body.js, created by model/images.mjs. FOTO: height at a width of 840, sequence of the images, their names. Own exercises have none or show those of another one with bild */
export const FO = e => window.FOTO?.[e.bild || e.id];
export const bildK = e =>
  FO(e)
    ? `<img src="images/${e.bild || e.id}.webp" width="132" height="132" loading="lazy" alt="">`
    : `<b aria-hidden="true">${esc(e.n[0].toUpperCase())}</b>`;
export const klein = (e, a = '') => `<span class="th"${a && ` data-a="${a}"`}>${bildK(e)}</span>`;
export const klickBild = e =>
  FO(e) ? `<button class="th" data-a="info:${e.id}" aria-label="${esc(e.n)} öffnen">${bildK(e)}</button>` : klein(e);
/* Steps of an exercise in images, tapping opens the large view. klein = strip in one row, for the overview of an exercise you have already done */
export const bildU = (e, k) => `images/${e.bild || e.id}-${k}.webp`;
export const bilder = (e, klein) => {
  const f = FO(e);
  if (!f) return '';
  const n = f[1].length;
  return `<div class="mov ${klein ? 'streif' : n < 2 ? 'eins' : n == 3 ? 'two drei' : 'two'}"${klein ? ` style="--n:${n}"` : ''}>${[...f[1]].map((k, i) => `<button data-a="bild:${e.id}:${i}" aria-label="${f[2][i] || 'Bild'} vergrößern"><img src="${bildU(e, k)}" width="840" height="${f[0]}" alt="${f[2][i] || 'Ausführung'}">${n < 2 ? '' : `<span class="sm mut">${n > 2 && !e.teile ? i + 1 + '. ' : ''}${f[2][i]}</span>`}</button>`).join('')}</div>`;
};
