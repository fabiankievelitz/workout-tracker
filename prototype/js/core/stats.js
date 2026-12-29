import { day, fd, iso, num } from './format.js';
import { S } from './store.js';
import { anteil, ex, load, mal } from './exercises.js';
import { alsArt, best, work, zwei } from './sets.js';

/* Body weight on a day: last entry up to then, before the first entry the first one, without entries 0 */
export const kgAm = d => (S.bw.findLast(x => x.d <= d) || S.bw[0])?.kg || 0;
/* Volume of a set, both sides together. More help than body weight counts as 0 */
export const setVol = (e, s, d) => {
  if (!load(e)) return 0;
  const k = anteil(e) * kgAm(d),
    v = (g, r) => Math.max(0, k + (g || 0)) * (r || 0);
  return v(s.kg, (s.r || 0) + (s.rT || 0) + (s.rW || 0)) + v(s.kgR ?? s.kg, s.rR);
};
export const ohneKg = items => !S.bw.length && items.some(i => anteil(ex(i.e)));
/* 1RM of the stronger side, for body weight exercises with the weight of day d. None without an entered weight */
export const e1 = (e, s, d) => {
  const w = e.t == 'bw' ? kgAm(d) : 0;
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
  ],
};
export const mets = e =>
  METRICS[e.t]
    .filter(([m]) => !(m == 'e1' && e.t == 'bw' && (e.part || e.id[0] == 'o')))
    .map(x => (e.weit && x[0] == 'cm' ? ['cm', 'Weite', 'cm'] : x))
    .concat(e.halt ? [['th', 'Haltezeit je Satz', 's']] : []);
export const val = (e, s, m, d) =>
  m == 'th'
    ? (s.r + (s.rR || 0)) * (s.h || 0)
    : m == 'e1'
      ? e1(e, s, d)
      : m == 'r'
        ? best(s)
        : m == 's'
          ? Math.max(s.s, s.sR || 0)
          : m == 'kg'
            ? Math.max(s.kg, s.kgR ?? s.kg)
            : s[m];
export const sess = (id, H = S.hist) =>
  H.flatMap(h =>
    h.items
      .filter(i => i.e == id && work(i).length)
      .map(i => ({ d: h.d, sets: i.sets, id: h.id, i: h.items.indexOf(i) })),
  );
/* When editing, only what came before this workout counts as "Previous". lastE converts if exercise e is logged differently now than back then */
export const last = id => {
  const n = S.w?.edit ? S.hist.findIndex(h => h.id == S.w.edit) : -1;
  return sess(id, n < 0 ? S.hist : S.hist.slice(0, n)).at(-1);
};
export const lastE = e => {
  const l = last(e.id);
  return l && { ...l, sets: alsArt(e, l.sets, e.uni) };
};
/* u: weights converted to separate or together, without it as logged */
export const top = (e, sets, m, d, u) => {
  const v = sets
      .filter(s => s.k == 'a')
      .map(s => val(e, s, m, d))
      .filter(x => x != null),
    z = zwei(sets),
    f = u == null || z == !!u || !['kg', 'e1'].includes(m) ? 1 : z ? mal(e) : 1 / mal(e);
  return v.length ? Math.max(...v) * f : null;
};
export const vol = (items, d) =>
  items.reduce((v, i) => v + i.sets.reduce((x, s) => x + (s.k != 'w' ? setVol(ex(i.e), s, d) : 0), 0), 0);
export function records(items, before, d) {
  return items.flatMap(it => {
    const e = ex(it.e),
      old = before.flatMap(h => h.items.filter(x => x.e == it.e).map(x => [x.sets, h.d]));
    if (!old.length) return [];
    return mets(e)
      .filter(([m]) => m != 'min')
      .flatMap(([m, l, u]) => {
        const a = top(e, it.sets, m, d),
          v = old.map(([s, t]) => top(e, s, m, t, zwei(it.sets))).filter(x => x != null),
          b = v.length ? Math.max(...v) : null;
        return a != null && b != null && a > b + 0.01 ? [{ e, l, u, v: a, old: b }] : [];
      });
  });
}
/* Period of the charts: every point is the average of the entries in it, applies to all charts (S.per). e = without an average */
export const PER = [
  ['e', 'Einzeln'],
  ['w', 'Woche'],
  ['m', 'Monat'],
];
export const perL = (d, p) =>
  p == 'w'
    ? 'Woche ab ' + fd(d, { day: 'numeric', month: 'short' })
    : p == 'm'
      ? fd(d, { month: 'long', year: 'numeric' })
      : 'am ' + fd(d);
export function mitteln(pts, p) {
  if (p == 'e') return pts;
  const g = new Map();
  pts.forEach(({ d, v }) => {
    const x = day(d);
    if (p == 'm') x.setDate(1);
    else x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    const k = iso(x);
    g.set(k, [...(g.get(k) || []), v]);
  });
  return [...g].map(([d, l]) => ({ d, v: l.reduce((a, b) => a + b, 0) / l.length }));
}
export const setsN = h => h.items.reduce((n, i) => n + i.sets.filter(s => s.k != 'w').length, 0);
export const bestSet = (e, sets) => {
  const m = mets(e)[0][0],
    a = sets.filter(s => s.k == 'a');
  return a.reduce((x, s) => (!x || (val(e, s, m) ?? 0) > (val(e, x, m) ?? 0) ? s : x), null) || sets[0];
};
/* Number of records per workout, same rule as records(), but for the whole list in one pass */
export function prZahl() {
  const Z = new Map(),
    B = new Map();
  for (const h of S.hist) {
    let n = 0;
    const neu = [];
    for (const it of h.items) {
      const e = ex(it.e),
        b = B.get(it.e);
      for (const [m] of mets(e)) {
        if (m == 'min') continue;
        const a = top(e, it.sets, m, h.d, 0);
        if (a == null) continue;
        if (b && b[m] != null && a > b[m] + 0.01) n++;
        neu.push([it.e, m, a]);
      }
    }
    for (const [e, m, a] of neu) {
      const b = B.get(e) || {};
      b[m] = Math.max(b[m] ?? -Infinity, a);
      B.set(e, b);
    }
    Z.set(h, n);
  }
  return Z;
}
export const prs = h => records(h.items, S.hist.slice(0, S.hist.indexOf(h)), h.d);
/* Key figures of the detail page: additionally volume per set and per session */
export const dMets = e =>
  load(e)
    ? mets(e).concat([
        ['sv', 'Volumen je Satz', 'kg'],
        ['ev', 'Volumen je Einheit', 'kg'],
      ])
    : mets(e);
export const dTop = (e, sets, m, d, u) =>
  m == 'ev'
    ? vol([{ e: e.id, sets }], d) || null
    : m == 'sv'
      ? Math.max(...sets.filter(s => s.k == 'a').map(s => setVol(e, s, d))) || null
      : top(e, sets, m, d, u);
export const dNum = v => num(Math.round(v * 10) / 10);
