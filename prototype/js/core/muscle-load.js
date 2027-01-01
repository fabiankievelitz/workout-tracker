import { SHARES } from '../data/muscles.js';
import { settings } from './settings.js';
import { daysAgo, parseDate, isoDate, formatNumber } from './format.js';
import { KG, fromKg } from './units.js';
import { state } from './store.js';
import { bodyShare, exercise, hasLoad, isStretch, sidesFactor } from './exercises.js';
import { bestReps, isPerSide } from './sets.js';
import { bodyWeightOn, volumeOfSet } from './stats.js';
import { doneItems } from './workout.js';

/* How much a set counts, 0 to 1. Easy sets (pull-ups spread over the day) are not full sets. Weight and reps count together: from the best performance of the last BEST_DAYS days
   (load times 1 + reps/30, as for the estimated 1RM) follows how many reps would be possible with the load of this set. From HARD_SHARE of that on it is a full set, because later sets get shorter through fatigue, below that it counts proportionally.
   Without a known load (band, no body weight entered, holds) the best value with at least this weight applies. Drop sets, rest-pause and 0 to 3 in reserve are always full sets */
export const HARD_SHARE = 0.6;
export const BEST_DAYS = 90;
export let bestCache = null;
export const sideLoads = (e, s) =>
  (e.t == 'iso'
    ? [
        [s.kg, s.s],
        [s.kgR ?? s.kg, s.sR],
      ]
    : [
        [s.kg, s.rT != null ? bestReps(s) : s.r],
        [s.kgR ?? s.kg, s.rR],
      ]
  )
    .filter(x => x[1] > 0)
    .map(([g, v]) => [(g || 0) * (isPerSide([s]) ? sidesFactor(e) : 1), v]);
export const loadOn = (e, g, d) => {
  const k = bodyShare(e) * bodyWeightOn(d),
    L = e.t == 'iso' || (e.t == 'bw' && !k) ? 0 : k + g;
  return L > 0 ? L : 0;
};
/* All working sets per exercise with day. Only valid for the current pass, after that the workouts may have changed */
export function bestLoads() {
  if (bestCache) return bestCache;
  const m = new Map(),
    add = (I, d) =>
      I.forEach(i => {
        const e = exercise(i.e);
        if (!e || !['wr', 'bw', 'iso'].includes(e.t)) return;
        let l = m.get(i.e);
        if (!l) m.set(i.e, (l = []));
        i.sets.forEach(s => {
          if (s.k != 'w')
            sideLoads(e, s).forEach(([g, v]) => {
              const L = loadOn(e, g, d);
              l.push({ d, g, v, m: L * (1 + v / 30) });
            });
        });
      }),
    w = state.w;
  state.hist.forEach(h => {
    if (h.id != w?.edit) add(h.items, h.d);
  });
  if (w) add(doneItems(), w.edit ? w.d : daysAgo(0));
  queueMicrotask(() => (bestCache = null));
  return (bestCache = { m, t: new Map() });
}
export function effortOfSet(id, e, s, d) {
  if (['d', 'p'].includes(s.k) || (s.rir != null && s.rir <= 3) || !['wr', 'bw', 'iso'].includes(e.t)) return 1;
  const P = sideLoads(e, s);
  if (!P.length) return 1;
  const B = bestLoads(),
    k = id + '|' + d;
  let T = B.t.get(k);
  if (!T) {
    const x = parseDate(d);
    x.setDate(x.getDate() - BEST_DAYS);
    const from = isoDate(x),
      l = (B.m.get(id) || []).filter(y => y.d >= from && y.d <= d);
    B.t.set(k, (T = { l, m: Math.max(0, ...l.map(y => y.m)) }));
  }
  return Math.max(
    ...P.map(([g, v]) => {
      const L = loadOn(e, g, d),
        max = L ? 30 * (T.m / L - 1) : Math.max(0, ...T.l.filter(y => y.g >= g).map(y => y.v));
      return Math.min(1, v / Math.max(v, max) / HARD_SHARE);
    }),
  );
}
export function effort(items = doneItems()) {
  const o = {};
  items.forEach(it => {
    const e = exercise(it.e),
      A = it.sets.filter(s => s.k != 'w'),
      c = A.length * (it.f || 1),
      d = it.d || (state.w?.edit ? state.w.d : daysAgo(0));
    if (!c || isStretch(e)) return;
    const n = A.reduce((a, s) => a + effortOfSet(it.e, e, s, d), 0) * (it.f || 1);
    const v = hasLoad(e) ? A.reduce((a, s) => a + volumeOfSet(e, s, d), 0) * (it.f || 1) : 0;
    for (const [l, f] of [
      [e.P, 'p'],
      [e.Q, 'q'],
      [e.T, 't'],
    ])
      (l || []).forEach(m => {
        const x = (o[m] ??= { p: 0, q: 0, t: 0, v: 0, by: [] });
        x[f] += n;
        x.v += v * SHARES[f];
        x.by.push([e.n, n, f, v, c]);
      });
  });
  return o;
}
/* Exercises with the day of the workout, so that the body weight and the best values of that time count */
export const datedItems = h => h.items.map(i => ({ ...i, d: h.d }));
/* Color and bars follow the sets: from almost white through light orange and orange to dark red at FULL_SETS sets. Little work is only a hint of color, so that a lot of work clearly stands out */
export const FULL_SETS = 8;
export const weightedSets = x => Math.round(10 * (x.p * SHARES.p + x.q * SHARES.q + x.t * SHARES.t)) / 10;
/* Volume per muscle: load times reps, with the same shares as the sets. Kilos of different muscles are not comparable, legs always move more. So every muscle is measured against its own highest value so far,
 per week (from Monday) or per workout. R = these best values, vT = share of them, the current period counts too */
export const bestVolumes = je => {
  const G = new Map(),
    R = {};
  state.hist.forEach(h => {
    let k = h.id;
    if (je == 'w') {
      const x = parseDate(h.d);
      x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
      k = isoDate(x);
    }
    G.set(k, [...(G.get(k) || []), ...datedItems(h)]);
  });
  G.forEach(I => {
    const o = effort(I);
    for (const m in o) R[m] = Math.max(R[m] || 0, o[m].v);
  });
  return R;
};
export const volumeShare = (o, R, m) => (o[m]?.v > 0 ? o[m].v / Math.max(R[m] || 0, o[m].v) : 0);
export const formatLoad = v => formatNumber(Math.round(fromKg(v))) + ' ' + KG;
export const byVolume = () => settings.mass == 'v';
