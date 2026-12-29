import { esc } from '../core/format.js';
import { A } from './registry.js';
import { view } from './view.js';
import { $, D } from './dom.js';
import { btn } from './parts.js';
import { sheet, toastPl } from './dialog.js';
import { render } from './page.js';

/* Messages are above the rest bar and the number pad */
/* Small windows have their buttons at the very bottom: message above instead of on top of them */
export const place = () => {
  const f = D.open && D.querySelector('.df');
  $('#toast').style.bottom =
    (f
      ? f.offsetHeight + parseFloat(getComputedStyle(D).paddingBottom)
      : D.open && D.className == 'short'
        ? Math.min(D.offsetHeight, innerHeight - 90)
        : innerHeight - $('#main').getBoundingClientRect().bottom) +
    12 +
    'px';
};
/* With undo 10 s. A message without a button does not replace it, it is shown above meanwhile */
export let tt;
export let tu = 0;
export function toast(t, u) {
  const e = $('#toast'),
    n = Date.now(),
    dazu = !u && view.undo && !e.hidden;
  if (dazu) {
    e.querySelector('.neu')?.remove();
    e.firstElementChild.insertAdjacentHTML('afterbegin', `<span class="neu">${esc(t)}</span>`);
  } else {
    view.undo = u;
    e.innerHTML = `<span>${esc(t)}</span>${u ? btn('undo', 'Rückgängig', '') : '<span style="height:44px"></span>'}`;
  }
  tu = u ? n + 1e4 : dazu ? Math.max(tu, n + 5e3) : n + 5e3;
  e.hidden = false;
  toastPl();
  clearTimeout(tt);
  tt = setTimeout(() => {
    e.hidden = true;
    view.undo = null;
  }, tu - n);
}
Object.assign(A, {
  undo: () => {
    view.undo?.();
    view.undo = null;
    $('#toast').hidden = true;
    render();
    if (view.stack.length) {
      const y = D.querySelector('.db')?.scrollTop;
      sheet();
      const b = D.querySelector('.db');
      if (b && y) b.scrollTop = y;
    }
  },
});
