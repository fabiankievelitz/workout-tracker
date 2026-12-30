import { BODY_SHARE, EXERCISES } from '../data/exercises.js';
import { BANDS, GEAR } from '../data/equipment.js';
import { HOLD_ENDING } from './language.js';
import { state } from './store.js';

export const allExercises = () => EXERCISES.concat(state.own);
/* Every exercise with reps also exists with holds: id with the ending ~h, inherits everything but has its own history. h on the set = seconds of holding per rep */
export const HOLD_VARIANTS = new WeakMap();
export const baseId = id => id.replace(/~h$/, '');
export const exercise = id => {
  const b = id && allExercises().find(e => e.id === baseId(id));
  if (!b || b.id == id) return b;
  if (!HOLD_VARIANTS.has(b))
    HOLD_VARIANTS.set(
      b,
      Object.assign(Object.create(b), { id, n: b.n + HOLD_ENDING, kurz: b.n, bild: b.bild || b.id, halt: true }),
    );
  return HOLD_VARIANTS.get(b);
};
export const canHold = e => ['wr', 'bw'].includes(e.t) && !e.teile;
/* Hidden own exercises (weg) are only missing in the selection, workouts and history still know them */
export const isUsed = id =>
  [...state.hist, state.w, state.w?.park, ...state.pl.flatMap(p => p.t), ...state.vl].some(h =>
    h?.items.some(i => baseId(i.e) == id),
  );
export const visibleExercises = () =>
  allExercises()
    .filter(e => !e.weg)
    .concat(
      [...new Set(state.hist.flatMap(h => h.items.map(i => i.e)))]
        .filter(id => id.endsWith('~h'))
        .map(exercise)
        .filter(e => e && !e.weg),
    );
/* Kind for the filter. Hangs are in the group mobility but are trained with extra weight like strength */
const HANGS = ['hang', 'hang1'];
export const kindOf = e =>
  ({ cardio: 'cardio', jump: 'sprung' })[e.t] ||
  (e.g == 'Mobilität' && !HANGS.includes(baseId(e.id)) ? 'dehn' : 'kraft');
/* Held stretches: only the time is logged, they are not training sets for the muscle. The Jefferson curl has weight and reps and stays as it is */
export const isStretch = e => e.t == 'iso' && kindOf(e) == 'dehn';
export const isBand = e => BANDS.includes(baseId(e.id));
export const bodyShare = e => (e.t == 'bw' && BODY_SHARE[baseId(e.id)]) || 0;
/* Convert to compare entries of both kinds: 15 kg per side are 30 kg together. Not for dumbbells and kettlebells, there the weight of one is given, and not for exercises that are one-sided by nature */
export const UNILATERAL = new Set(EXERCISES.filter(e => e.uni).map(e => e.id));
export const sidesFactor = e => {
  const i = baseId(e.id);
  return e.t == 'wr' && !UNILATERAL.has(i) && (GEAR[i] || [e.k || 'ma']).some(k => ['lh', 'ma', 'ka'].includes(k))
    ? 2
    : 1;
};
export const hasLoad = e => ['wr', 'bw'].includes(e.t);
export const isOwn = e => !EXERCISES.some(x => x.id == baseId(e.id));
Object.entries(state.uni || {}).forEach(([k, v]) => {
  const e = exercise(k);
  if (e) e.uni = v;
});
