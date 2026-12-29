import { state, save } from '../core/store.js';
import { PAGES, ACTIONS } from './registry.js';
import { clearSearch, view } from './view.js';
import { $, dialogEl, mainEl, glide, positions } from './dom.js';
import { NAV_ICONS } from './icons.js';
import { button } from './parts.js';
import { focusPage, renderDialog } from './dialog.js';
import { renderNumberPad } from './number-pad.js';
import { renderRest } from './rest-bar.js';
import { keepAwake } from './screen-on.js';
import { updateEdges } from './gestures.js';

/* The exercise touched last stays in place when redrawing, even if something above it collapses */
export function render(at) {
  const fa = document.activeElement,
    m = $('#main'),
    y = m.scrollTop,
    k = view.tab + !!state.w + (state.w?.edit || ''),
    pos = i => m.querySelector(`[data-it="${i}"]`)?.getBoundingClientRect().top;
  if (view.pad && !(view.tab == 'train' && state.w?.items.some(i => i.sets.includes(view.pad.s)))) view.pad = null;
  const same = m.dataset.k == k && view.tab == 'train' && state.w,
    old = same ? positions() : new Map();
  mainEl.getAnimations({ subtree: true }).forEach(a => a.cancel());
  const i = at?.i ?? state.w?.act,
    p0 = at?.top ?? pos(i);
  m.innerHTML = PAGES[view.tab]();
  renderNumberPad();
  m.scrollTop = m.dataset.k == k ? y : 0;
  if (m.dataset.k == k && view.tab == 'train' && p0 != null) {
    const p1 = pos(i);
    if (p1 != null) m.scrollTop += p1 - p0;
  }
  m.dataset.k = k;
  glide(old);
  updateEdges();
  $('#nav').innerHTML = [
    ['train', state.w ? (state.w.edit ? 'Bearbeiten' : 'Workout läuft') : 'Training'],
    ['hist', 'Verlauf'],
    ['lib', 'Übungen'],
  ]
    .map(([k, l]) =>
      button('tab:' + k, NAV_ICONS[k] + `<span>${l}</span>`, '', view.tab == k ? 'aria-current="page"' : ''),
    )
    .join('');
  renderRest();
  if (!dialogEl.open) focusPage(fa);
  save();
  keepAwake();
}
Object.assign(ACTIONS, {
  tab: k => {
    if (view.tab != k) view.historyCount = 10;
    view.tab = k;
    clearSearch();
    render();
  },
});
/* Page and dialog again. The dialog keeps its position if it is still the same one, and closes if none is left */
export function redraw(top = view.stack.at(-1)) {
  const y = dialogEl.querySelector('.db')?.scrollTop;
  render();
  renderDialog();
  const b = dialogEl.querySelector('.db');
  if (b && y && top && top === view.stack.at(-1)) b.scrollTop = y;
}
