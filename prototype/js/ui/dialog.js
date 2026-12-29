import { ein } from '../core/settings.js';
import { S, save } from '../core/store.js';
import { A, DLG } from './registry.js';
import { view } from './view.js';
import { $, D } from './dom.js';
import { btn, head } from './parts.js';
import { place } from './toast.js';
import { render } from './page.js';
import { edges } from './gestures.js';

export const toastPl = () => {
  (D.open ? D : document.body).append($('#toast'));
  place();
};
export const fokus = (box, k) => {
  const e = k && [...box.querySelectorAll('[data-a]')].find(x => x.dataset.a == k);
  e?.focus({ preventScroll: true, focusVisible: view.fv });
  return !!e;
};
export function fokusSeite(a) {
  const drin = a?.closest?.('#app'),
    n = drin && a.id && $('#' + a.id);
  if (n) {
    if (n != a && a.type == 'text') {
      n.value = a.value;
      n.focus({ preventScroll: true });
      n.setSelectionRange(a.selectionStart, a.selectionEnd);
    } else n.focus({ preventScroll: true });
    return;
  }
  const k = (drin && a.dataset.a) || view.fok;
  if (k && !fokus($('#app'), k)) $('#main').focus({ preventScroll: true });
}
export function sheet() {
  document.body.append($('#toast'));
  if (!view.stack.length) {
    if (D.open) {
      D.close();
      fokusSeite(document.activeElement);
    }
    return;
  }
  const s = view.stack.at(-1);
  D.className = [
    'menu',
    'womenu',
    'halt',
    'rest',
    'set',
    'end',
    'weg',
    'timer',
    'mess',
    'filt',
    'leeren',
    'sich',
    'pwahl',
    'vsave',
    'schb',
    'notiz',
  ].includes(s.t)
    ? 'short'
    : '';
  D.innerHTML = DLG[s.t](s);
  if (!D.open) D.showModal();
  if (!fokus(D, s.fok)) $('#dt').focus({ preventScroll: true });
  toastPl();
  edges();
}
export const open = (t, o = {}) => {
  if (view.pad) {
    view.pad = null;
    render();
  }
  view.stack.push({ t, ...o });
  sheet();
};
D.addEventListener('close', () => {
  if (einrAuf) {
    einrAuf = false;
    sheet();
    return;
  }
  if (view.einr) {
    view.einr = false;
    ein.fertig = true;
    save();
    if (!S.w) render();
  }
  toastPl();
  if (view.stack.length && !D.open) {
    view.stack = [];
    render();
  }
});
D.addEventListener('click', e => {
  if (e.target == D) D.close();
});
/* The back button goes back one step in the setup instead of ending it. Without a touch before, the browser closes it anyway, then it opens again right away */
export let einrAuf = false;
D.addEventListener('cancel', e => {
  if (view.einr && view.stack.length > 1) {
    e.preventDefault();
    einrAuf = !e.defaultPrevented;
    back();
  }
});
export const back = () => {
  if (view.stack.pop()?.tag) view.pick.clear();
  sheet();
};
export const shut = () => {
  view.stack = [];
  sheet();
};
Object.assign(DLG, {
  weg: () =>
    head('Änderungen speichern?') +
    `<div class="db"><p>Du hast dieses Workout geändert.</p></div><div class="df">${btn('edits', 'Speichern', 'pri')}${btn('editx', 'Verwerfen', 'txt', 'style="width:100%;margin-top:6px"')}</div>`,
});
Object.assign(A, {
  back,
});
