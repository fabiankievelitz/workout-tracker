import { ENGLISH } from '../data/english.js';
import { EX } from '../data/exercises.js';
import { ST } from '../data/muscles.js';
import { ein } from './settings.js';

export const EN =
  ((ein.lang == 'auto' ? (navigator.language || 'de').slice(0, 2) != 'de' : ein.lang == 'en') && ENGLISH) || null;
export const LOC = EN ? 'en-GB' : 'de-DE';
export const DZ = EN ? '.' : ',';
if (EN) {
  EX.forEach(e => {
    const x = EN.ex[e.id];
    if (x) Object.assign(e, { al: (e.al || '') + ' ' + e.n, n: x.n, tips: x.tips, v: x.v });
  });
  for (const k in ST) ST[k] = EN.t(ST[k]);
}
export const deutsch = n => (EN ? EN.t(n) : n);
