import { ein } from './settings.js';
import { clone } from './format.js';
import { S } from './store.js';
import { ex, load, ohne } from './exercises.js';
import { alsArt, bs, exI, fields, low, lowS, maxKg, mkSet, pur, zwei } from './sets.js';
import { lastE } from './stats.js';
import { naechst } from './equipment.js';

/* Progression only if the data is clear: same load in all working sets, all at the upper target, last set with RIR >= 1 */
export function suggest(e) {
  const l = lastE(e);
  if (!l || !e.z || !['wr', 'bw', 'iso'].includes(e.t)) return;
  const a = l.sets.filter(s => s.k == 'a'),
    k = a[0].kg;
  if (a.length < 2 || a.some(s => s.kg != k || (s.kgR ?? k) != k)) return;
  const kg = naechst(e, k, e.st, 1);
  if (kg == null) return; /* heaviest own weight */
  if (e.t == 'iso') {
    if (a.every(s => lowS(s) >= e.z[1])) return { kg, why: `Letztes Mal alle Sätze mindestens ${e.z[1]} s gehalten.` };
    return;
  }
  if (a.every(s => low(s) >= e.z[1]) && a.at(-1).rir >= 1)
    return {
      kg,
      why: `Letztes Mal ${a.length} × ${e.z[1]} geschafft und im letzten Satz noch ${a.at(-1).rir == 4 ? '4+' : a.at(-1).rir} Wdh. in Reserve.`,
    };
}
export function addItem(id) {
  const e = ex(id),
    l = lastE(e),
    a = l ? l.sets.filter(s => s.k == 'a') : [];
  S.w.items.push({
    e: id,
    sets: a.length ? a.map(s => mkSet(e, s)) : Array.from({ length: e.t == 'cardio' ? 1 : 3 }, () => mkSet(e)),
  });
}
export const pause = e => S.rest[e.id] ?? S.rest[ohne(e.id)] ?? { iso: 60, cardio: 0 }[e.t] ?? ein.pause;
export const group = i => {
  const g = S.w.items[i].g;
  return g ? S.w.items.map((x, j) => (x.g == g ? j : -1)).filter(j => j >= 0) : [i];
};
/* Blocks: a superset is one block, every other exercise is one by itself */
export const blocks = () =>
  S.w.items.reduce((a, x, i) => {
    x.g && i && S.w.items[i - 1].g == x.g ? a.at(-1).push(i) : a.push([i]);
    return a;
  }, []);
export function reorder(bl) {
  const w = S.w,
    c = w.items[w.act];
  w.items = bl.flat().map(i => w.items[i]);
  w.act = w.items.indexOf(c);
}
/* Dissolve groups with only one exercise */
export const tidy = () =>
  S.w.items.forEach(x => {
    if (x.g && S.w.items.filter(y => y.g == x.g).length < 2) delete x.g;
  });
export const doneN = it => it.sets.filter(s => s.done && s.k == 'a').length;
export const openS = it => it.sets.some(s => !s.done);
/* Finished exercises collapse as soon as another one is touched */
export const closed = (it, i) => it.sets.length > 0 && !openS(it) && S.w.act !== i;
export const doneItems = () => S.w.items.map(i => ({ e: i.e, sets: i.sets.filter(s => s.done) }));
/* Rest after set j: none before a drop, 15 s before rest-pause, at most 1 min after warming up */
export function restSec(it, j) {
  const e = ex(it.e),
    k = it.sets[j + 1]?.k;
  return k == 'd' ? 0 : k == 'p' ? 15 : it.sets[j].k == 'w' ? Math.min(60, pause(e)) : pause(e);
}
export function zuviel(it, s) {
  const e = ex(it.e);
  if (!s.done || s.ok || s.k == 'w' || !load(e) || !(maxKg(s) > 40)) return null;
  const v = maxKg(s);
  if (s.o && maxKg(s.o) == v) return null;
  const V = S.hist
      .filter(h => h.id != S.w?.edit)
      .flatMap(h => h.items.filter(i => i.e == it.e).flatMap(i => alsArt(e, i.sets, zwei(it.sets))))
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
export const notizZu = id => (id ? S.hist.find(h => h.id == id) : S.w);
/* Matching set from last time: the n-th set of the same kind */
export function prev(it, j, l) {
  const k = it.sets[j].k,
    n = it.sets.slice(0, j).filter(s => s.k == k).length;
  return l?.sets.filter(s => s.k == k)[n];
}
/* RIR is only explained the first time */
export const rirNeu = () => !ein.rir && !S.hist.some(h => h.items.some(i => i.sets.some(s => s.rir != null)));
export function editItem(i) {
  const e = exI(i);
  return {
    e: i.e,
    sets: i.sets.map(s => {
      const n = clone(s);
      fields(e).forEach(([f]) => (n[f] ??= n[bs(f)]));
      return { ...n, done: true, o: clone(s), o1: JSON.stringify(n) };
    }),
  };
}
export function editSets(i) {
  const e = exI(i),
    F = fields(e).map(x => x[0]);
  return i.sets.map(s => {
    const n = pur(s);
    if (s.o && JSON.stringify(n) == s.o1) return s.o;
    for (const k in n) if (!['k', 'rir', e.halt && 'h'].includes(k) && !F.includes(k)) delete n[k];
    return n;
  });
}
/* Is anything about the workout being edited different from what is saved? */
export function editNeu() {
  const w = S.w,
    h = S.hist.find(x => x.id == w.edit);
  return (
    !h ||
    w.d != h.d ||
    w.dur != h.dur ||
    JSON.stringify(w.items.map(i => ({ e: i.e, sets: editSets(i) }))) !=
      JSON.stringify(h.items.map(i => ({ e: i.e, sets: i.sets })))
  );
}
export const haltS = it => (it.sets.find(s => !s.done) || it.sets.at(-1))?.h;
/* Time of the last set if it is more than 30 min ago: then finishing was probably forgotten */
export const spaet = () => {
  const l = Math.max(0, ...S.w.items.flatMap(i => i.sets.filter(s => s.done && s.dt).map(s => s.dt)));
  return l && Date.now() - l > 18e5 ? l : 0;
};
export const dauer = bis => Math.max(1, Math.round((bis - S.w.t) / 6e4));
export const canRir = (s, e) => s.done && s.k != 'w' && load(e);
