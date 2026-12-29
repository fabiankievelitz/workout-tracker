import { settings } from '../core/settings.js';
import { state, save } from '../core/store.js';
import { ACTIONS, DIALOGS } from './registry.js';
import { view } from './view.js';
import { $, dialogEl } from './dom.js';
import { button, dialogHead } from './parts.js';
import { positionToast } from './toast.js';
import { render } from './page.js';
import { updateEdges } from './gestures.js';

export const placeToast = () => {
  (dialogEl.open ? dialogEl : document.body).append($('#toast'));
  positionToast();
};
export const focusAction = (box, k) => {
  const e = k && [...box.querySelectorAll('[data-a]')].find(x => x.dataset.a == k);
  e?.focus({ preventScroll: true, focusVisible: view.focusVisible });
  return !!e;
};
export function focusPage(a) {
  const inside = a?.closest?.('#app'),
    n = inside && a.id && $('#' + a.id);
  if (n) {
    if (n != a && a.type == 'text') {
      n.value = a.value;
      n.focus({ preventScroll: true });
      n.setSelectionRange(a.selectionStart, a.selectionEnd);
    } else n.focus({ preventScroll: true });
    return;
  }
  const k = (inside && a.dataset.a) || view.focusKey;
  if (k && !focusAction($('#app'), k)) $('#main').focus({ preventScroll: true });
}
export function renderDialog() {
  document.body.append($('#toast'));
  if (!view.stack.length) {
    if (dialogEl.open) {
      dialogEl.close();
      focusPage(document.activeElement);
    }
    return;
  }
  const s = view.stack.at(-1);
  dialogEl.className = [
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
  dialogEl.innerHTML = DIALOGS[s.t](s);
  if (!dialogEl.open) dialogEl.showModal();
  if (!focusAction(dialogEl, s.fok)) $('#dt').focus({ preventScroll: true });
  placeToast();
  updateEdges();
}
export const openDialog = (t, o = {}) => {
  if (view.pad) {
    view.pad = null;
    render();
  }
  view.stack.push({ t, ...o });
  renderDialog();
};
dialogEl.addEventListener('close', () => {
  if (reopenSetup) {
    reopenSetup = false;
    renderDialog();
    return;
  }
  if (view.setup) {
    view.setup = false;
    settings.fertig = true;
    save();
    if (!state.w) render();
  }
  placeToast();
  if (view.stack.length && !dialogEl.open) {
    view.stack = [];
    render();
  }
});
dialogEl.addEventListener('click', e => {
  if (e.target == dialogEl) dialogEl.close();
});
/* The back button goes back one step in the setup instead of ending it. Without a touch before, the browser closes it anyway, then it opens again right away */
export let reopenSetup = false;
dialogEl.addEventListener('cancel', e => {
  if (view.setup && view.stack.length > 1) {
    e.preventDefault();
    reopenSetup = !e.defaultPrevented;
    backDialog();
  }
});
export const backDialog = () => {
  if (view.stack.pop()?.tag) view.picked.clear();
  renderDialog();
};
export const closeDialogs = () => {
  view.stack = [];
  renderDialog();
};
Object.assign(DIALOGS, {
  weg: () =>
    dialogHead('Änderungen speichern?') +
    `<div class="db"><p>Du hast dieses Workout geändert.</p></div><div class="df">${button('edits', 'Speichern', 'pri')}${button('editx', 'Verwerfen', 'txt', 'style="width:100%;margin-top:6px"')}</div>`,
});
Object.assign(ACTIONS, {
  back: backDialog,
});
