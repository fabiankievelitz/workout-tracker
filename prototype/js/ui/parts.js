import { view } from './view.js';
import { ICONS } from './icons.js';

export const button = (a, t, c = 'sec', x = '') => `<button class="${c}" data-a="${a}" ${x}>${t}</button>`;
export const pageHead = (t, x = '') =>
  `<div class="row sp" ${x}><h1>${t}</h1><button class="mo zr" data-a="opt" aria-label="Einstellungen">${ICONS.zahn}</button></div>`;
export const listRow = (a, t, s = '') =>
  `<button class="li" data-a="${a}"><span class="grow"><b>${t}</b>${s ? `<br><span class="sm mut">${s}</span>` : ''}</span>${ICONS.vor}</button>`;
/* Training page: main card with the last seven days, with a plan its next workout comes before it */
export const emptyWorkoutButton = c =>
  button('start', 'Leeres Workout starten', c, c == 'pri' ? '' : 'style="width:100%;margin-top:8px"');
/* Number with minus and plus */
export const stepper = (a, v, min, max) =>
  `<span class="stell">${button(a + ':-1', '−', '', `aria-label="Weniger" ${v <= min ? 'disabled' : ''}`)}<b>${v}</b>${button(a + ':1', '+', '', `aria-label="Mehr" ${v >= max ? 'disabled' : ''}`)}</span>`;
export const chipChoice = (a, L, v) =>
  `<div class="chips wrapc">${L.map(([k, l]) => button(a + k, l, 'chip', `aria-pressed="${v == k}"`)).join('')}</div>`;
export const dialogHead = (t, x = '') =>
  `<div class="dh"><h2 id="dt" tabindex="-1">${t}</h2>${x}${button('back', view.stack.length > 1 ? 'Zurück' : 'Schließen', 'txt')}</div>`;
