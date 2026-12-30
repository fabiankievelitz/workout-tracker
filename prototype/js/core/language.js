import { ENGLISH } from '../data/english.js';
import { EXERCISES } from '../data/exercises.js';
import { FOCUS_GROUPS } from '../data/goals.js';
import { GROUPS, MUSCLE_NAMES, MUSCLE_TREE } from '../data/muscles.js';
import { settings } from './settings.js';

export const EN =
  ((settings.lang == 'auto' ? (navigator.language || 'de').slice(0, 2) != 'de' : settings.lang == 'en') && ENGLISH) ||
  null;
export const LOCALE = EN ? 'en-GB' : 'de-DE';
export const DECIMAL = EN ? '.' : ',';
/* The names of exercises and muscles can have another language than the app. Cues and variations are sentences and follow the app */
const inEnglish = v => (v == 'app' ? !!EN : v == 'en');
export const EXERCISES_EN = inEnglish(settings.langUe);
export const MUSCLES_EN = inEnglish(settings.langMu);
export const HOLD_ENDING = EXERCISES_EN ? ' with hold' : ' mit Halten';
EXERCISES.forEach(e => {
  const x = ENGLISH.ex[e.id];
  if (x && EN) Object.assign(e, { tips: x.tips, v: x.v });
  if (x && EXERCISES_EN) Object.assign(e, { al: (e.al || '') + ' ' + e.n, n: x.n });
});
const parts = Object.values(MUSCLE_TREE).flatMap(L => L.flatMap(x => [x, ...(x[2] || [])]));
if (MUSCLES_EN) {
  for (const k in MUSCLE_NAMES) MUSCLE_NAMES[k] = ENGLISH.t(MUSCLE_NAMES[k]);
  parts.forEach(x => (x[1] = ENGLISH.t(x[1])));
  Object.values(FOCUS_GROUPS).forEach(x => (x[0] = ENGLISH.t(x[0])));
}
/* German names in the English app: the translation leaves them alone */
if (EN && !EXERCISES_EN) EN.keep(EXERCISES.flatMap(e => [e.n, e.n + HOLD_ENDING]));
if (EN && !MUSCLES_EN)
  EN.keep([
    ...GROUPS,
    ...Object.values(MUSCLE_NAMES),
    ...parts.map(x => x[1]),
    ...Object.values(FOCUS_GROUPS).map(x => x[0]),
  ]);
/* The groups are stored with their German names, this is what is shown */
export const groupName = g => (MUSCLES_EN && GROUPS.includes(g) ? ENGLISH.t(g) : g);
export const translated = n => (EN ? EN.t(n) : n);
