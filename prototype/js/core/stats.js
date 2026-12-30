import { parseDate, formatDate, isoDate, formatNumber } from './format.js';
import { state } from './store.js';
import { bodyShare, exercise, hasLoad, isBand, isStretch, sidesFactor } from './exercises.js';
import { canClimb, convertSets, bestReps, workingSets, isPerSide } from './sets.js';

/* Body weight on a day: last entry up to then, before the first entry the first one, without entries 0 */
export const bodyWeightOn = d => (state.bw.findLast(x => x.d <= d) || state.bw[0])?.kg || 0;
/* Volume of a set, both sides together. More help than body weight counts as 0 */
export const volumeOfSet = (e, s, d) => {
  if (!hasLoad(e)) return 0;
  const k = bodyShare(e) * bodyWeightOn(d),
    v = (g, r) => Math.max(0, k + (g || 0)) * (r || 0);
  return v(s.kg, (s.r || 0) + (s.rT || 0) + (s.rW || 0)) + v(s.kgR ?? s.kg, s.rR);
};
export const needsBodyWeight = items => !state.bw.length && items.some(i => bodyShare(exercise(i.e)));
/* 1RM of the stronger side, for body weight exercises with the weight of day d. None without an entered weight */
export const oneRepMax = (e, s, d) => {
  const w = e.t == 'bw' ? bodyWeightOn(d) : 0;
  if (e.t == 'bw' && !w) return null;
  const v = [
    [s.kg, s.r],
    [s.kgR ?? s.kg, s.rR],
  ]
    .filter(([, r]) => r >= 1 && r <= 10)
    .map(([g, r]) => {
      const k = g + w;
      return r == 1 ? k : k * (1 + r / 30);
    });
  return v.length ? Math.max(...v) : null;
};
export const METRICS = {
  wr: [
    ['e1', 'Geschätztes 1RM', 'kg'],
    ['kg', 'Gewicht', 'kg'],
  ],
  bw: [
    ['r', 'Wiederholungen', 'Wdh.'],
    ['kg', 'Zusatzlast', 'kg'],
    ['e1', 'Geschätztes 1RM', 'kg'],
  ],
  iso: [
    ['s', 'Haltezeit', 's'],
    ['kg', 'Last', 'kg'],
  ],
  jump: [['cm', 'Höhe', 'cm']],
  cardio: [
    ['km', 'Strecke', 'km'],
    ['min', 'Zeit', 'min'],
    ['v', 'Tempo', 'km/h'],
    ['hm', 'Höhenmeter', 'm'],
  ],
};
export const metricsOf = e =>
  METRICS[e.t]
    .filter(([m]) => !(m == 'e1' && e.t == 'bw' && (e.part || e.id[0] == 'o')))
    .filter(([m]) => !(m == 'kg' && isStretch(e)) && !(m == 'hm' && !canClimb(e)))
    .map(x =>
      e.weit && x[0] == 'cm' ? ['cm', 'Weite', 'cm'] : isBand(e) && x[0] == 'kg' ? ['kg', 'Gewicht', 'kg'] : x,
    )
    .concat(e.halt ? [['th', 'Haltezeit je Satz', 's']] : []);
export const valueOfSet = (e, s, m, d) =>
  m == 'th'
    ? (s.r + (s.rR || 0)) * (s.h || 0)
    : m == 'e1'
      ? oneRepMax(e, s, d)
      : m == 'r'
        ? bestReps(s)
        : m == 's'
          ? Math.max(s.s, s.sR || 0)
          : m == 'kg'
            ? Math.max(s.kg, s.kgR ?? s.kg)
            : m == 'v'
              ? s.min > 0 && s.km > 0
                ? (s.km / s.min) * 60
                : null
              : m == 'hm'
                ? s.hm || null
                : s[m];
export const sessionsOf = (id, H = state.hist) =>
  H.flatMap(h =>
    h.items
      .filter(i => i.e == id && workingSets(i).length)
      .map(i => ({ d: h.d, sets: i.sets, id: h.id, i: h.items.indexOf(i) })),
  );
/* With or without holds, the way the exercise was done last. The list has every exercise once, values and records stay apart */
export function lastVariant(id, H = state.hist) {
  const [a, b] = [id, id + '~h'].map(x => sessionsOf(x, H).at(-1));
  return b && !(a?.d >= b.d) ? id + '~h' : id;
}
/* Single sets without a workout do not count as last time. When editing, only what came before this workout counts as "Previous". lastFor converts if exercise e is logged differently now than back then */
export const lastSession = id => {
  const n = state.w?.edit ? state.hist.findIndex(h => h.id == state.w.edit) : -1;
  return sessionsOf(
    id,
    (n < 0 ? state.hist : state.hist.slice(0, n)).filter(h => !h.lose),
  ).at(-1);
};
export const lastFor = e => {
  const l = lastSession(e.id);
  return l && { ...l, sets: convertSets(e, l.sets, e.uni) };
};
/* u: weights converted to separate or together, without it as logged */
export const topValue = (e, sets, m, d, u) => {
  const v = sets
      .filter(s => s.k == 'a')
      .map(s => valueOfSet(e, s, m, d))
      .filter(x => x != null),
    z = isPerSide(sets),
    f = u == null || z == !!u || !['kg', 'e1'].includes(m) ? 1 : z ? sidesFactor(e) : 1 / sidesFactor(e);
  return v.length ? Math.max(...v) * f : null;
};
export const volumeOf = (items, d) =>
  items.reduce((v, i) => v + i.sets.reduce((x, s) => x + (s.k != 'w' ? volumeOfSet(exercise(i.e), s, d) : 0), 0), 0);
/* Longer is not better by itself, and faster only over the same distance */
const NO_RECORD = ['min', 'v'];
export function records(items, before, d) {
  return items.flatMap(it => {
    const e = exercise(it.e),
      old = before.flatMap(h => h.items.filter(x => x.e == it.e).map(x => [x.sets, h.d]));
    if (!old.length) return [];
    return metricsOf(e)
      .filter(([m]) => !NO_RECORD.includes(m))
      .flatMap(([m, l, u]) => {
        const a = topValue(e, it.sets, m, d),
          v = old.map(([s, t]) => topValue(e, s, m, t, isPerSide(it.sets))).filter(x => x != null),
          b = v.length ? Math.max(...v) : null;
        return a != null && b != null && a > b + 0.01 ? [{ e, l, u, v: a, old: b }] : [];
      });
  });
}
/* Period of the charts: every point is the average of the entries in it, applies to all charts (state.per). e = without an average */
export const PERIODS = [
  ['e', 'Einzeln'],
  ['w', 'Woche'],
  ['m', 'Monat'],
];
export const periodLabel = (d, p) =>
  p == 'w'
    ? 'Woche ab ' + formatDate(d, { day: 'numeric', month: 'short' })
    : p == 'm'
      ? formatDate(d, { month: 'long', year: 'numeric' })
      : 'am ' + formatDate(d);
export function averageBy(pts, p) {
  if (p == 'e') return pts;
  const g = new Map();
  pts.forEach(({ d, v }) => {
    const x = parseDate(d);
    if (p == 'm') x.setDate(1);
    else x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    const k = isoDate(x);
    g.set(k, [...(g.get(k) || []), v]);
  });
  return [...g].map(([d, l]) => ({ d, v: l.reduce((a, b) => a + b, 0) / l.length }));
}
export const countSets = h => h.items.reduce((n, i) => n + i.sets.filter(s => s.k != 'w').length, 0);
export const bestSet = (e, sets) => {
  const m = metricsOf(e)[0][0],
    a = sets.filter(s => s.k == 'a');
  return a.reduce((x, s) => (!x || (valueOfSet(e, s, m) ?? 0) > (valueOfSet(e, x, m) ?? 0) ? s : x), null) || sets[0];
};
/* Number of records per workout, same rule as records(), but for the whole list in one pass */
export function recordCounts() {
  const Z = new Map(),
    B = new Map();
  for (const h of state.hist) {
    let n = 0;
    const added = [];
    for (const it of h.items) {
      const e = exercise(it.e),
        b = B.get(it.e);
      for (const [m] of metricsOf(e)) {
        if (NO_RECORD.includes(m)) continue;
        const a = topValue(e, it.sets, m, h.d, 0);
        if (a == null) continue;
        if (b && b[m] != null && a > b[m] + 0.01) n++;
        added.push([it.e, m, a]);
      }
    }
    for (const [e, m, a] of added) {
      const b = B.get(e) || {};
      b[m] = Math.max(b[m] ?? -Infinity, a);
      B.set(e, b);
    }
    Z.set(h, n);
  }
  return Z;
}
export const recordsOf = h => records(h.items, state.hist.slice(0, state.hist.indexOf(h)), h.d);
/* Key figures of the detail page: additionally volume per set and per session */
export const chartMetrics = e =>
  hasLoad(e)
    ? metricsOf(e).concat([
        ['sv', 'Volumen je Satz', 'kg'],
        ['ev', 'Volumen je Einheit', 'kg'],
      ])
    : metricsOf(e);
export const chartValue = (e, sets, m, d, u) =>
  m == 'ev'
    ? volumeOf([{ e: e.id, sets }], d) || null
    : m == 'sv'
      ? Math.max(...sets.filter(s => s.k == 'a').map(s => volumeOfSet(e, s, d))) || null
      : topValue(e, sets, m, d, u);
export const roundedNumber = v => formatNumber(Math.round(v * 10) / 10);
