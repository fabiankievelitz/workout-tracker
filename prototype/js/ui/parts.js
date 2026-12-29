import { view } from './view.js';
import { IC } from './icons.js';

export const btn = (a, t, c = 'sec', x = '') => `<button class="${c}" data-a="${a}" ${x}>${t}</button>`;
export const kopf = (t, x = '') =>
  `<div class="row sp" ${x}><h1>${t}</h1><button class="mo zr" data-a="opt" aria-label="Einstellungen">${IC.zahn}</button></div>`;
export const zeile = (a, t, s = '') =>
  `<button class="li" data-a="${a}"><span class="grow"><b>${t}</b>${s ? `<br><span class="sm mut">${s}</span>` : ''}</span>${IC.vor}</button>`;
/* Training page: main card with the last seven days, with a plan its next workout comes before it */
export const leerB = c =>
  btn('start', 'Leeres Workout starten', c, c == 'pri' ? '' : 'style="width:100%;margin-top:8px"');
/* Number with minus and plus */
export const stell = (a, v, min, max) =>
  `<span class="stell">${btn(a + ':-1', '−', '', `aria-label="Weniger" ${v <= min ? 'disabled' : ''}`)}<b>${v}</b>${btn(a + ':1', '+', '', `aria-label="Mehr" ${v >= max ? 'disabled' : ''}`)}</span>`;
export const chipW = (a, L, v) =>
  `<div class="chips wrapc">${L.map(([k, l]) => btn(a + k, l, 'chip', `aria-pressed="${v == k}"`)).join('')}</div>`;
export const head = (t, x = '') =>
  `<div class="dh"><h2 id="dt" tabindex="-1">${t}</h2>${x}${btn('back', view.stack.length > 1 ? 'Zurück' : 'Schließen', 'txt')}</div>`;
