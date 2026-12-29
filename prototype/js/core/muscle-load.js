import { ANT } from '../data/muscles.js';
import { ein } from './settings.js';
import { ago, day, iso, num } from './format.js';
import { KG, aus } from './units.js';
import { S } from './store.js';
import { anteil, ex, load, mal } from './exercises.js';
import { best, zwei } from './sets.js';
import { kgAm, setVol } from './stats.js';
import { doneItems } from './workout.js';

/* How much a set counts, 0 to 1. Easy sets (pull-ups spread over the day) are not full sets. Weight and reps count together: from the best performance of the last TAGEB days
   (load times 1 + reps/30, as for the estimated 1RM) follows how many reps would be possible with the load of this set. From HART of that on it is a full set, because later sets get shorter through fatigue, below that it counts proportionally.
   Without a known load (band, no body weight entered, holds) the best value with at least this weight applies. Drop sets, rest-pause and 0 to 3 in reserve are always full sets */
export const HART = 0.6;
export const TAGEB = 90;
export let bestw = null;
export const seiten = (e, s) =>
  (e.t == 'iso'
    ? [
        [s.kg, s.s],
        [s.kgR ?? s.kg, s.sR],
      ]
    : [
        [s.kg, s.rT != null ? best(s) : s.r],
        [s.kgR ?? s.kg, s.rR],
      ]
  )
    .filter(x => x[1] > 0)
    .map(([g, v]) => [(g || 0) * (zwei([s]) ? mal(e) : 1), v]);
export const lastAm = (e, g, d) => {
  const k = anteil(e) * kgAm(d),
    L = e.t == 'iso' || (e.t == 'bw' && !k) ? 0 : k + g;
  return L > 0 ? L : 0;
};
/* All working sets per exercise with day. Only valid for the current pass, after that the workouts may have changed */
export function bestwerte() {
  if (bestw) return bestw;
  const m = new Map(),
    add = (I, d) =>
      I.forEach(i => {
        const e = ex(i.e);
        if (!e || !['wr', 'bw', 'iso'].includes(e.t)) return;
        let l = m.get(i.e);
        if (!l) m.set(i.e, (l = []));
        i.sets.forEach(s => {
          if (s.k != 'w')
            seiten(e, s).forEach(([g, v]) => {
              const L = lastAm(e, g, d);
              l.push({ d, g, v, m: L * (1 + v / 30) });
            });
        });
      }),
    w = S.w;
  S.hist.forEach(h => {
    if (h.id != w?.edit) add(h.items, h.d);
  });
  if (w) add(doneItems(), w.edit ? w.d : ago(0));
  queueMicrotask(() => (bestw = null));
  return (bestw = { m, t: new Map() });
}
export function satzW(id, e, s, d) {
  if (['d', 'p'].includes(s.k) || (s.rir != null && s.rir <= 3) || !['wr', 'bw', 'iso'].includes(e.t)) return 1;
  const P = seiten(e, s);
  if (!P.length) return 1;
  const B = bestwerte(),
    k = id + '|' + d;
  let T = B.t.get(k);
  if (!T) {
    const x = day(d);
    x.setDate(x.getDate() - TAGEB);
    const von = iso(x),
      l = (B.m.get(id) || []).filter(y => y.d >= von && y.d <= d);
    B.t.set(k, (T = { l, m: Math.max(0, ...l.map(y => y.m)) }));
  }
  return Math.max(
    ...P.map(([g, v]) => {
      const L = lastAm(e, g, d),
        max = L ? 30 * (T.m / L - 1) : Math.max(0, ...T.l.filter(y => y.g >= g).map(y => y.v));
      return Math.min(1, v / Math.max(v, max) / HART);
    }),
  );
}
export function effort(items = doneItems()) {
  const o = {};
  items.forEach(it => {
    const e = ex(it.e),
      A = it.sets.filter(s => s.k != 'w'),
      c = A.length * (it.f || 1),
      d = it.d || (S.w?.edit ? S.w.d : ago(0));
    if (!c) return;
    const n = A.reduce((a, s) => a + satzW(it.e, e, s, d), 0) * (it.f || 1);
    const v = load(e) ? A.reduce((a, s) => a + setVol(e, s, d), 0) * (it.f || 1) : 0;
    for (const [l, f] of [
      [e.P, 'p'],
      [e.Q, 'q'],
      [e.T, 't'],
    ])
      (l || []).forEach(m => {
        const x = (o[m] ??= { p: 0, q: 0, t: 0, v: 0, by: [] });
        x[f] += n;
        x.v += v * ANT[f];
        x.by.push([e.n, n, f, v, c]);
      });
  });
  return o;
}
/* Exercises with the day of the workout, so that the body weight and the best values of that time count */
export const mitD = h => h.items.map(i => ({ ...i, d: h.d }));
/* Color and bars follow the sets: from almost white through light orange and orange to dark red at VOLL sets. Little work is only a hint of color, so that a lot of work clearly stands out */
export const VOLL = 8;
export const wm = x => Math.round(10 * (x.p * ANT.p + x.q * ANT.q + x.t * ANT.t)) / 10;
/* Volume per muscle: load times reps, with the same shares as the sets. Kilos of different muscles are not comparable, legs always move more. So every muscle is measured against its own highest value so far,
 per week (from Monday) or per workout. R = these best values, vT = share of them, the current period counts too */
export const vBest = je => {
  const G = new Map(),
    R = {};
  S.hist.forEach(h => {
    let k = h.id;
    if (je == 'w') {
      const x = day(h.d);
      x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
      k = iso(x);
    }
    G.set(k, [...(G.get(k) || []), ...mitD(h)]);
  });
  G.forEach(I => {
    const o = effort(I);
    for (const m in o) R[m] = Math.max(R[m] || 0, o[m].v);
  });
  return R;
};
export const vT = (o, R, m) => (o[m]?.v > 0 ? o[m].v / Math.max(R[m] || 0, o[m].v) : 0);
export const kgT = v => num(Math.round(aus(v))) + ' ' + KG;
export const nachV = () => ein.bel == 'v';
