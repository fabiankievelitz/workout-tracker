import { SHARES, MUSCLE_TREE } from '../data/muscles.js';
import { GEAR } from '../data/equipment.js';
import { HARD_EXERCISES } from '../data/plans.js';
import { daysAgo, parseDate, formatDate } from './format.js';
import { state } from './store.js';
import { allExercises, hasLoad, baseId } from './exercises.js';
import { effort, datedItems, weightedSets } from './muscle-load.js';
import { doneItems } from './workout.js';

/* state.pl = plans {id, n name, w workouts per week, t:[{id, n, items:[{e exercise, n sets}]}]}. state.vl = templates, single workouts in the same form as in a plan. findPlan('vl') wraps them so that editing and starting work the same for both. state.akt = plan on the training page.
 Workouts from a plan remember pl:[plan, workout], which tells what is next.
 WEEK_FULL = sets per week for dark red, below WEEK_SHORT a muscle falls short. Both are guide values */
export const WEEK_FULL = 12;
export const WEEK_SHORT = 5;
/* Muscles that matter for coverage, parts combined. Small and mostly holding muscles are missing, otherwise something would always fall short */
export const WEEK_MUSCLES = Object.entries(MUSCLE_TREE).flatMap(([g, L]) =>
  L.filter(x => !['ti', 'sa', 'bra', 'rota', '_ua', '_hf'].includes(x[0])).map(([k, n, t]) => ({
    g,
    n,
    m: t ? t.map(y => y[0]) : [k],
  })),
);
export const weekMuscles = o =>
  WEEK_MUSCLES.map(x => ({
    ...x,
    v: Math.round((10 * x.m.reduce((a, m) => a + (o[m] ? weightedSets(o[m]) : 0), 0)) / x.m.length) / 10,
  }));
export const shortMuscles = o =>
  weekMuscles(o)
    .filter(x => x.v < WEEK_SHORT)
    .sort((a, b) => a.v - b.v);
/* The same muscles averaged per group, as bars with a line at the guide value. z = with numbers */
export const groupLoads = o =>
  Object.keys(MUSCLE_TREE).map(g => {
    const L = weekMuscles(o).filter(x => x.g == g);
    return { g, v: Math.round((10 * L.reduce((a, x) => a + x.v, 0)) / L.length) / 10 };
  });
/* Muscles that matter and do not occur at all: only an outline on the large figure */
export const missingMuscles = o => new Set(WEEK_MUSCLES.filter(x => !x.m.some(m => o[m])).flatMap(x => x.m));
export const weekWorkouts = () => state.hist.filter(h => h.d >= daysAgo(6) && h.d <= daysAgo(0));
export const weekEffort = () =>
  effort(
    weekWorkouts()
      .flatMap(datedItems)
      .concat(state.w && !state.w.edit ? doneItems() : []),
  );
/* Muscles over time. Periods are whole weeks, counted back from today: 1, 4, 13 or 52, a = everything. n = how many periods back.
 Always counted as an average per week, so that WEEK_FULL and WEEK_SHORT apply everywhere. Breaks count too, the time before the first workout does not */
export const SPAN_WEEKS = { w: 1, m: 4, q: 13, j: 52 };
export const SPAN_NAMES = [
  ['w', 'Woche'],
  ['m', 'Monat'],
  ['q', 'Quartal'],
  ['j', 'Jahr'],
  ['a', 'Alles'],
];
export const daysBetween = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 864e5);
export const historyWeeks = () =>
  state.hist.length ? Math.max(1, Math.floor(daysBetween(state.hist[0].d, daysAgo(0)) / 7) + 1) : 1;
export const spanWeeks = z => SPAN_WEEKS[z] || historyWeeks();
export function timeRange(W, n) {
  const from = daysAgo(7 * W * (n + 1) - 1),
    until = daysAgo(7 * W * n),
    L = state.hist.filter(h => h.d >= from && h.d <= until),
    ab = state.hist[0]?.d > from ? state.hist[0].d : from,
    w = Math.min(W, Math.max(1, (daysBetween(ab, until) + 1) / 7));
  return {
    von: ab,
    bis: until,
    n: L.length,
    kurz: ab > from && W > 1,
    o: effort(
      L.flatMap(datedItems)
        .concat(!n && state.w && !state.w.edit ? doneItems() : [])
        .map(i => ({ ...i, f: 1 / w })),
    ),
  };
}
export const rangeLabel = x => {
  const j = x.von.slice(0, 4) != daysAgo(0).slice(0, 4),
    f = d => formatDate(d, { day: 'numeric', month: 'short', ...(j && { year: 'numeric' }) });
  return `${f(x.von)} bis ${f(x.bis)}`;
};
export function suggestExercises(o, n = 3, except = []) {
  const W = new Set(state.hist.flatMap(h => h.items.map(i => baseId(i.e)))),
    gearOf = e => GEAR[e.id] || [e.k],
    G = new Set(
      allExercises()
        .filter(e => W.has(e.id))
        .flatMap(gearOf),
    ),
    c = {},
    z = {},
    R = [];
  for (const m in o) c[m] = weightedSets(o[m]);
  WEEK_MUSCLES.forEach(x => x.m.forEach(m => (z[m] = 1 / x.m.length)));
  const gap = m => (z[m] ? z[m] * Math.max(0, 1 - (c[m] || 0) / WEEK_SHORT) : 0);
  const L = allExercises().filter(
      e =>
        !e.weg &&
        hasLoad(e) &&
        e.P?.length &&
        !['Mobilität', 'Athletik', 'Cardio'].includes(e.g) &&
        !except.includes(e.id) &&
        (W.has(e.id) || !HARD_EXERCISES.has(e.id)),
    ),
    st = e => [
      [e.P, SHARES.p],
      [e.Q, SHARES.q],
      [e.T, SHARES.t],
    ];
  while (R.length < n) {
    let b = null,
      bp = 0.2;
    for (const e of L) {
      if (R.some(x => x.e == e)) continue;
      let p = 0;
      st(e).forEach(([l, f]) => (l || []).forEach(m => (p += f * gap(m))));
      p -= 0.3 * e.P.filter(m => c[m] > WEEK_FULL).length;
      p *= (W.has(e.id) ? 1.3 : 1) * (gearOf(e).some(k => G.has(k)) ? 1.15 : 1);
      if (p > bp) {
        b = e;
        bp = p;
      }
    }
    if (!b) break;
    R.push({
      e: b,
      m: WEEK_MUSCLES.filter(x => x.m.some(m => [...b.P, ...(b.Q || [])].includes(m) && gap(m) > 0))
        .slice(0, 3)
        .map(x => x.n),
    });
    st(b).forEach(([l, f]) => (l || []).forEach(m => (c[m] = (c[m] || 0) + 3 * f)));
  }
  return R;
}
