import { ENGLISH } from '../data/english.js';
import { EXERCISES } from '../data/exercises.js';
import { MUSCLE_NAMES } from '../data/muscles.js';
import { settings } from './settings.js';

export const EN =
  ((settings.lang == 'auto' ? (navigator.language || 'de').slice(0, 2) != 'de' : settings.lang == 'en') && ENGLISH) ||
  null;
export const LOCALE = EN ? 'en-GB' : 'de-DE';
export const DECIMAL = EN ? '.' : ',';
if (EN) {
  EXERCISES.forEach(e => {
    const x = EN.ex[e.id];
    if (x) Object.assign(e, { al: (e.al || '') + ' ' + e.n, n: x.n, tips: x.tips, v: x.v });
  });
  for (const k in MUSCLE_NAMES) MUSCLE_NAMES[k] = EN.t(MUSCLE_NAMES[k]);
}
export const translated = n => (EN ? EN.t(n) : n);
