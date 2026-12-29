import { ANT, MB } from '../data/muscles.js';
import { GER } from '../data/equipment.js';
import { SCHWER } from '../data/plans.js';
import { ago, day, fd } from './format.js';
import { S } from './store.js';
import { all, load, ohne } from './exercises.js';
import { effort, mitD, wm } from './muscle-load.js';
import { doneItems } from './workout.js';

/* S.pl = plans {id, n name, w workouts per week, t:[{id, n, items:[{e exercise, n sets}]}]}. S.vl = templates, single workouts in the same form as in a plan. plan('vl') wraps them so that editing and starting work the same for both. S.akt = plan on the training page.
 Workouts from a plan remember pl:[plan, workout], which tells what is next.
 VOLLW = sets per week for dark red, below KURZW a muscle falls short. Both are guide values */
export const VOLLW = 12;
export const KURZW = 5;
/* Muscles that matter for coverage, parts combined. Small and mostly holding muscles are missing, otherwise something would always fall short */
export const WM = Object.entries(MB).flatMap(([g, L]) =>
  L.filter(x => !['ti', 'sa', 'bra', 'rota', '_ua', '_hf'].includes(x[0])).map(([k, n, t]) => ({
    g,
    n,
    m: t ? t.map(y => y[0]) : [k],
  })),
);
export const wmW = o =>
  WM.map(x => ({ ...x, v: Math.round((10 * x.m.reduce((a, m) => a + (o[m] ? wm(o[m]) : 0), 0)) / x.m.length) / 10 }));
export const kurz = o =>
  wmW(o)
    .filter(x => x.v < KURZW)
    .sort((a, b) => a.v - b.v);
/* The same muscles averaged per group, as bars with a line at the guide value. z = with numbers */
export const gruppen = o =>
  Object.keys(MB).map(g => {
    const L = wmW(o).filter(x => x.g == g);
    return { g, v: Math.round((10 * L.reduce((a, x) => a + x.v, 0)) / L.length) / 10 };
  });
/* Muscles that matter and do not occur at all: only an outline on the large figure */
export const fehltM = o => new Set(WM.filter(x => !x.m.some(m => o[m])).flatMap(x => x.m));
export const inWoche = () => S.hist.filter(h => h.d >= ago(6) && h.d <= ago(0));
export const woche = () =>
  effort(
    inWoche()
      .flatMap(mitD)
      .concat(S.w && !S.w.edit ? doneItems() : []),
  );
/* Muscles over time. Periods are whole weeks, counted back from today: 1, 4, 13 or 52, a = everything. n = how many periods back.
 Always counted as an average per week, so that VOLLW and KURZW apply everywhere. Breaks count too, the time before the first workout does not */
export const SPAN = { w: 1, m: 4, q: 13, j: 52 };
export const SPL = [
  ['w', 'Woche'],
  ['m', 'Monat'],
  ['q', 'Quartal'],
  ['j', 'Jahr'],
  ['a', 'Alles'],
];
export const tage = (a, b) => Math.round((day(b) - day(a)) / 864e5);
export const alter = () => (S.hist.length ? Math.max(1, Math.floor(tage(S.hist[0].d, ago(0)) / 7) + 1) : 1);
export const wochen = z => SPAN[z] || alter();
export function raum(W, n) {
  const von = ago(7 * W * (n + 1) - 1),
    bis = ago(7 * W * n),
    L = S.hist.filter(h => h.d >= von && h.d <= bis),
    ab = S.hist[0]?.d > von ? S.hist[0].d : von,
    w = Math.min(W, Math.max(1, (tage(ab, bis) + 1) / 7));
  return {
    von: ab,
    bis,
    n: L.length,
    kurz: ab > von && W > 1,
    o: effort(
      L.flatMap(mitD)
        .concat(!n && S.w && !S.w.edit ? doneItems() : [])
        .map(i => ({ ...i, f: 1 / w })),
    ),
  };
}
export const vonBis = x => {
  const j = x.von.slice(0, 4) != ago(0).slice(0, 4),
    f = d => fd(d, { day: 'numeric', month: 'short', ...(j && { year: 'numeric' }) });
  return `${f(x.von)} bis ${f(x.bis)}`;
};
export function vorschlag(o, n = 3, nicht = []) {
  const W = new Set(S.hist.flatMap(h => h.items.map(i => ohne(i.e)))),
    ger = e => GER[e.id] || [e.k],
    G = new Set(
      all()
        .filter(e => W.has(e.id))
        .flatMap(ger),
    ),
    c = {},
    z = {},
    R = [];
  for (const m in o) c[m] = wm(o[m]);
  WM.forEach(x => x.m.forEach(m => (z[m] = 1 / x.m.length)));
  const fehlt = m => (z[m] ? z[m] * Math.max(0, 1 - (c[m] || 0) / KURZW) : 0);
  const L = all().filter(
      e =>
        !e.weg &&
        load(e) &&
        e.P?.length &&
        !['Mobilität', 'Athletik', 'Cardio'].includes(e.g) &&
        !nicht.includes(e.id) &&
        (W.has(e.id) || !SCHWER.has(e.id)),
    ),
    st = e => [
      [e.P, ANT.p],
      [e.Q, ANT.q],
      [e.T, ANT.t],
    ];
  while (R.length < n) {
    let b = null,
      bp = 0.2;
    for (const e of L) {
      if (R.some(x => x.e == e)) continue;
      let p = 0;
      st(e).forEach(([l, f]) => (l || []).forEach(m => (p += f * fehlt(m))));
      p -= 0.3 * e.P.filter(m => c[m] > VOLLW).length;
      p *= (W.has(e.id) ? 1.3 : 1) * (ger(e).some(k => G.has(k)) ? 1.15 : 1);
      if (p > bp) {
        b = e;
        bp = p;
      }
    }
    if (!b) break;
    R.push({
      e: b,
      m: WM.filter(x => x.m.some(m => [...b.P, ...(b.Q || [])].includes(m) && fehlt(m) > 0))
        .slice(0, 3)
        .map(x => x.n),
    });
    st(b).forEach(([l, f]) => (l || []).forEach(m => (c[m] = (c[m] || 0) + 3 * f)));
  }
  return R;
}
