import { DIALOGS } from './registry.js';
import { view } from './view.js';
import { dialogEl } from './dom.js';

const SHORT = [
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
  'satz',
];
export const dialogClass = s => (SHORT.includes(s.t) ? 'short' : '');
/* Scroll positions of a dialog that another one covers: the content and the rows of chips */
const rolls = box => [...box.querySelectorAll('[data-roll]')];
export const rememberScroll = () => {
  const s = view.stack.at(-1);
  if (s) s.sc = [dialogEl.querySelector('.db')?.scrollTop || 0, ...rolls(dialogEl).map(x => x.scrollLeft)];
};
export const restoreScroll = (box, s) => {
  if (!s?.sc) return;
  const b = box.querySelector('.db');
  if (b) b.scrollTop = s.sc[0];
  rolls(box).forEach((x, i) => (x.scrollLeft = s.sc[i + 1] || 0));
};
/* There is only one dialog element. While the upper dialog is dragged down, a still copy of the one below it stands behind, with its own dimming */
let below = null;
export function hideBelow() {
  below?.remove();
  below = null;
  dialogEl.classList.remove('over');
}
export function showBelow() {
  hideBelow();
  const s = view.stack.at(-2);
  if (!s) return;
  /* The dialogs read the stack, so the upper one is taken off for a moment */
  const upper = view.stack.pop();
  below = document.createElement('div');
  below.className = 'below';
  below.inert = true;
  below.innerHTML = `<dialog open class="${dialogClass(s)}">${DIALOGS[s.t](s)}</dialog>`;
  view.stack.push(upper);
  document.body.append(below);
  restoreScroll(below, s);
  dialogEl.classList.add('over');
}
