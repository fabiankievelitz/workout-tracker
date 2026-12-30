import { settings } from '../core/settings.js';
import { state, save } from '../core/store.js';
import { exercise } from '../core/exercises.js';
import { findPlan, findTemplate } from '../core/plans.js';
import { ACTIONS, DIALOGS } from './registry.js';
import { view } from './view.js';
import { $, dialogEl } from './dom.js';
import { button, dialogHead } from './parts.js';
import { positionToast } from './toast.js';
import { render } from './page.js';
import { updateEdges } from './gestures.js';
import { dialogClass, hideBelow, rememberScroll, restoreScroll } from './dialog-below.js';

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
/* What a dialog shows can be deleted while it lies on the stack, even several times (exercises link to each other in circles, undo takes things back) */
const GONE = {
  info: s => !exercise(s.id),
  bild: s => !exercise(s.id),
  satz: s => !exercise(s.id),
  new: s => s.id && !exercise(s.id),
  wo: s => !state.hist.some(h => h.id == s.id),
  womenu: s => !state.hist.some(h => h.id == s.id),
  plan: s => !findPlan(s.id),
  pwahl: s => !findPlan(s.id),
  ptag: s => !findTemplate(s.p, s.g),
  pick: s => (s.tag && !findTemplate(...s.tag)) || (s.swap != null && !state.w?.items[s.swap]),
};
for (const t of ['menu', 'rest', 'halt', 'set', 'schb'])
  GONE[t] = s => !state.w?.items[s.i] || (s.j != null && !state.w.items[s.i].sets[s.j]);
/* These dialogs disappear, the ones between stay */
function dropGone() {
  const gone = view.stack.filter(s => GONE[s.t]?.(s));
  if (gone.some(s => s.tag)) view.picked.clear();
  if (gone.length) view.stack = view.stack.filter(s => !gone.includes(s));
}
export function renderDialog() {
  dropGone();
  document.body.append($('#toast'));
  if (!view.stack.length) {
    if (dialogEl.open) {
      dialogEl.close();
      focusPage(document.activeElement);
    }
    return;
  }
  const s = view.stack.at(-1);
  hideBelow();
  dialogEl.className = dialogClass(s);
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
  rememberScroll();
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
  restoreScroll(dialogEl, view.stack.at(-1));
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
