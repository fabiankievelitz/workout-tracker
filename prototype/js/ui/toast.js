import { escapeHtml } from '../core/format.js';
import { ACTIONS } from './registry.js';
import { view } from './view.js';
import { $, dialogEl } from './dom.js';
import { button } from './parts.js';
import { renderDialog, placeToast } from './dialog.js';
import { render } from './page.js';

/* Messages are above the rest bar and the number pad */
/* Small windows have their buttons at the very bottom: message above instead of on top of them */
export const positionToast = () => {
  const f = dialogEl.open && dialogEl.querySelector('.df');
  $('#toast').style.bottom =
    (f
      ? f.offsetHeight + parseFloat(getComputedStyle(dialogEl).paddingBottom)
      : dialogEl.open && dialogEl.className == 'short'
        ? Math.min(dialogEl.offsetHeight, innerHeight - 90)
        : innerHeight - $('#main').getBoundingClientRect().bottom) +
    12 +
    'px';
};
/* With undo 10 s. A message without a button does not replace it, it is shown above meanwhile */
export let toastTimer;
export let toastUntil = 0;
export function showToast(t, u) {
  const e = $('#toast'),
    n = Date.now(),
    append = !u && view.undo && !e.hidden;
  if (append) {
    e.querySelector('.neu')?.remove();
    e.firstElementChild.insertAdjacentHTML('afterbegin', `<span class="neu">${escapeHtml(t)}</span>`);
  } else {
    view.undo = u;
    e.innerHTML = `<span>${escapeHtml(t)}</span>${u ? button('undo', 'Rückgängig', '') : '<span style="height:44px"></span>'}`;
  }
  toastUntil = u ? n + 1e4 : append ? Math.max(toastUntil, n + 5e3) : n + 5e3;
  e.hidden = false;
  placeToast();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    e.hidden = true;
    view.undo = null;
  }, toastUntil - n);
}
Object.assign(ACTIONS, {
  undo: () => {
    view.undo?.();
    view.undo = null;
    $('#toast').hidden = true;
    render();
    if (view.stack.length) {
      const y = dialogEl.querySelector('.db')?.scrollTop;
      renderDialog();
      const b = dialogEl.querySelector('.db');
      if (b && y) b.scrollTop = y;
    }
  },
});
