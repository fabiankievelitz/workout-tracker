import { S, save } from '../core/store.js';
import { PAGES, A } from './registry.js';
import { leer, view } from './view.js';
import { $, D, M, glide, spots } from './dom.js';
import { NI } from './icons.js';
import { btn } from './parts.js';
import { fokusSeite } from './dialog.js';
import { vPad } from './number-pad.js';
import { vRest } from './rest-bar.js';
import { wach } from './screen-on.js';
import { edges } from './gestures.js';

/* The exercise touched last stays in place when redrawing, even if something above it collapses */
export function render(at) {
  const fa = document.activeElement,
    m = $('#main'),
    y = m.scrollTop,
    k = view.tab + !!S.w + (S.w?.edit || ''),
    pos = i => m.querySelector(`[data-it="${i}"]`)?.getBoundingClientRect().top;
  if (view.pad && !(view.tab == 'train' && S.w?.items.some(i => i.sets.includes(view.pad.s)))) view.pad = null;
  const same = m.dataset.k == k && view.tab == 'train' && S.w,
    old = same ? spots() : new Map();
  M.getAnimations({ subtree: true }).forEach(a => a.cancel());
  const i = at?.i ?? S.w?.act,
    p0 = at?.top ?? pos(i);
  m.innerHTML = PAGES[view.tab]();
  vPad();
  m.scrollTop = m.dataset.k == k ? y : 0;
  if (m.dataset.k == k && view.tab == 'train' && p0 != null) {
    const p1 = pos(i);
    if (p1 != null) m.scrollTop += p1 - p0;
  }
  m.dataset.k = k;
  glide(old);
  edges();
  $('#nav').innerHTML = [
    ['train', S.w ? (S.w.edit ? 'Bearbeiten' : 'Workout läuft') : 'Training'],
    ['hist', 'Verlauf'],
    ['lib', 'Übungen'],
  ]
    .map(([k, l]) => btn('tab:' + k, NI[k] + `<span>${l}</span>`, '', view.tab == k ? 'aria-current="page"' : ''))
    .join('');
  vRest();
  if (!D.open) fokusSeite(fa);
  save();
  wach();
}
Object.assign(A, {
  tab: k => {
    if (view.tab != k) view.hn = 10;
    view.tab = k;
    leer();
    render();
  },
});
