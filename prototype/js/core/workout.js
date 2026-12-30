import { settings } from './settings.js';
import { clone } from './format.js';
import { state } from './store.js';
import { exercise, hasLoad, baseId, isStretch } from './exercises.js';
import {
  convertSets,
  baseField,
  itemExercise,
  fields,
  lowestReps,
  shortestHold,
  maxKg,
  makeSet,
  plainSet,
  isPerSide,
} from './sets.js';
import { lastFor, lastVariant } from './stats.js';
import { nextLoad } from './equipment.js';

/* Progression only if the data is clear: same load in all working sets, all at the upper target, last set with RIR >= 1 */
export function suggest(e) {
  const l = lastFor(e);
  if (!l || !e.z || !['wr', 'bw', 'iso'].includes(e.t) || isStretch(e)) return;
  const a = l.sets.filter(s => s.k == 'a'),
    k = a[0].kg;
  if (a.length < 2 || a.some(s => s.kg != k || (s.kgR ?? k) != k)) return;
  const kg = nextLoad(e, k, e.st, 1);
  if (kg == null) return; /* heaviest own weight */
  if (e.t == 'iso') {
    if (a.every(s => shortestHold(s) >= e.z[1]))
      return { kg, why: `Letztes Mal alle Sätze mindestens ${e.z[1]} s gehalten.` };
    return;
  }
  if (a.every(s => lowestReps(s) >= e.z[1]) && a.at(-1).rir >= 1)
    return {
      kg,
      why: `Letztes Mal ${a.length} × ${e.z[1]} geschafft und im letzten Satz noch ${a.at(-1).rir == 4 ? '4+' : a.at(-1).rir} Wdh. in Reserve.`,
    };
}
/* Sets of an exercise that was never done. Stretches and cardio start with one, more with the button */
export const firstSets = e => (e.t == 'cardio' || isStretch(e) ? 1 : 3);
/* Chosen in the list: comes with or without holds like in the last workout */
export const likeLastTime = id =>
  lastVariant(
    id,
    state.hist.filter(h => !h.lose),
  );
export function addItem(id) {
  const e = exercise(id),
    l = lastFor(e),
    a = l ? l.sets.filter(s => s.k == 'a') : [];
  state.w.items.push({
    e: id,
    sets: a.length ? a.map(s => makeSet(e, s)) : Array.from({ length: firstSets(e) }, () => makeSet(e)),
  });
}
export const restFor = e =>
  state.rest[e.id] ?? state.rest[baseId(e.id)] ?? (isStretch(e) ? 0 : { iso: 60, cardio: 0 }[e.t]) ?? settings.pause;
export const itemGroup = i => {
  const g = state.w.items[i].g;
  return g ? state.w.items.map((x, j) => (x.g == g ? j : -1)).filter(j => j >= 0) : [i];
};
/* Blocks: a superset is one block, every other exercise is one by itself */
export const blocks = () =>
  state.w.items.reduce((a, x, i) => {
    x.g && i && state.w.items[i - 1].g == x.g ? a.at(-1).push(i) : a.push([i]);
    return a;
  }, []);
export function reorder(bl) {
  const w = state.w,
    c = w.items[w.act];
  w.items = bl.flat().map(i => w.items[i]);
  w.act = w.items.indexOf(c);
}
/* Dissolve groups with only one exercise */
export const tidy = () =>
  state.w.items.forEach(x => {
    if (x.g && state.w.items.filter(y => y.g == x.g).length < 2) delete x.g;
  });
export const countDone = it => it.sets.filter(s => s.done && s.k == 'a').length;
export const hasOpenSets = it => it.sets.some(s => !s.done);
/* Finished exercises collapse as soon as another one is touched */
export const isClosed = (it, i) => it.sets.length > 0 && !hasOpenSets(it) && state.w.act !== i;
export const doneItems = () => state.w.items.map(i => ({ e: i.e, sets: i.sets.filter(s => s.done) }));
/* Rest after set j: none before a drop, 15 s before rest-pause, at most 1 min after warming up */
export function restSeconds(it, j) {
  const e = exercise(it.e),
    k = it.sets[j + 1]?.k;
  return k == 'd' ? 0 : k == 'p' ? 15 : it.sets[j].k == 'w' ? Math.min(60, restFor(e)) : restFor(e);
}
export function looksTooHeavy(it, s) {
  const e = exercise(it.e);
  if (!s.done || s.ok || s.k == 'w' || !hasLoad(e) || !(maxKg(s) > 40)) return null;
  const v = maxKg(s);
  if (s.o && maxKg(s.o) == v) return null;
  const V = state.hist
      .filter(h => h.id != state.w?.edit)
      .flatMap(h => h.items.filter(i => i.e == it.e).flatMap(i => convertSets(e, i.sets, isPerSide(it.sets))))
      .concat(it.sets.filter(x => x != s && x.ok))
      .filter(x => x.k != 'w')
      .map(maxKg),
    b = V.length ? Math.max(...V) : null,
    bw = e.t == 'bw',
    g = b == null ? (bw ? 150 : 500) : Math.max(2 * b, bw ? 100 : b + 20);
  if (v <= g) return null;
  const n = Math.round(v * 10) / 100;
  return { v, b, n: n <= g && n >= (b || 0) * 0.3 ? n : null };
}
export const noteTarget = id => (id ? state.hist.find(h => h.id == id) : state.w);
/* Matching set from last time: the n-th set of the same kind */
export function previousSet(it, j, l) {
  const k = it.sets[j].k,
    n = it.sets.slice(0, j).filter(s => s.k == k).length;
  return l?.sets.filter(s => s.k == k)[n];
}
/* RIR is only explained the first time */
export const rirIsNew = () =>
  !settings.rir && !state.hist.some(h => h.items.some(i => i.sets.some(s => s.rir != null)));
export function editItem(i) {
  const e = itemExercise(i);
  return {
    e: i.e,
    sets: i.sets.map(s => {
      const n = clone(s);
      fields(e).forEach(([f]) => (n[f] ??= n[baseField(f)] ?? 0));
      return { ...n, done: true, o: clone(s), o1: JSON.stringify(n) };
    }),
  };
}
export function editSets(i) {
  const e = itemExercise(i),
    /* Weight that was logged on a stretch earlier stays */
    F = [...fields(e).map(x => x[0]), ...(isStretch(e) ? ['kg', 'kgR'] : [])];
  return i.sets.map(s => {
    const n = plainSet(s);
    if (s.o && JSON.stringify(n) == s.o1) return s.o;
    for (const k in n) if (!['k', 'rir', e.halt && 'h'].includes(k) && !F.includes(k)) delete n[k];
    return n;
  });
}
/* Is anything about the workout being edited different from what is saved? */
export function editChanged() {
  const w = state.w,
    h = state.hist.find(x => x.id == w.edit);
  return (
    !h ||
    w.d != h.d ||
    w.dur != h.dur ||
    JSON.stringify(w.items.map(i => ({ e: i.e, sets: editSets(i) }))) !=
      JSON.stringify(h.items.map(i => ({ e: i.e, sets: i.sets })))
  );
}
export const holdSeconds = it => (it.sets.find(s => !s.done) || it.sets.at(-1))?.h;
/* Time of the last set if it is more than 30 min ago: then finishing was probably forgotten */
export const lastDone = () => {
  const l = Math.max(0, ...state.w.items.flatMap(i => i.sets.filter(s => s.done && s.dt).map(s => s.dt)));
  return l && Date.now() - l > 18e5 ? l : 0;
};
export const minutesUntil = until => Math.max(1, Math.round((until - state.w.t) / 6e4));
export const canAskRir = (s, e) => s.done && s.k != 'w' && hasLoad(e);
