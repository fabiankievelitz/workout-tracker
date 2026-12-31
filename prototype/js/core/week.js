import { SHARES, MUSCLE_TREE, MUSCLE_VOLUME } from '../data/muscles.js';
import { GEAR } from '../data/equipment.js';
import { HARD_EXERCISES } from '../data/plans.js';
import { daysAgo, parseDate, formatDate, clone } from './format.js';
import { state } from './store.js';
import { allExercises, exercise, hasLoad, isOwn, baseId } from './exercises.js';
import { BEST_DAYS, effort, datedItems, volumeShare, weightedSets } from './muscle-load.js';
import { countSets } from './stats.js';
import { doneItems } from './workout.js';
import { bodyPart, focusSets, focusTest, focusWeight, goal, todaysParts } from './goals.js';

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
/* The same in volume: share of the best week so far, 0 to 1. R from bestVolumes */
export const groupVolumes = (o, R) =>
  Object.keys(MUSCLE_TREE).map(g => {
    const L = WEEK_MUSCLES.filter(x => x.g == g);
    return {
      g,
      v: L.reduce((a, x) => a + x.m.reduce((b, m) => b + volumeShare(o, R, m), 0) / x.m.length, 0) / L.length,
    };
  });
/* Muscles that matter and do not occur at all: only an outline on the large figure */
export const missingMuscles = o => new Set(WEEK_MUSCLES.filter(x => !x.m.some(m => o[m])).flatMap(x => x.m));
export const weekWorkouts = () => state.hist.filter(h => h.d >= daysAgo(6) && h.d <= daysAgo(0));
/* Single sets spread over the day are not a workout */
export const realWorkouts = L => L.filter(h => !h.lose);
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
    n: realWorkouts(L).length,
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
/* Only suggested if you already do them: hard exercises and own ones, which often double an existing one */
const onlyIfDone = e => HARD_EXERCISES.has(e.id) || isOwn(e);
/* Exercises by how much they fill the gaps in o, the best first. m() = the muscles it helps */
function suggestions(o, except = []) {
  const W = new Set(state.hist.flatMap(h => h.items.map(i => baseId(i.e)))),
    gearOf = e => GEAR[e.id] || [e.k],
    G = new Set(
      allExercises()
        .filter(e => W.has(e.id))
        .flatMap(gearOf),
    ),
    inFocus = focusTest(),
    c = {},
    z = {};
  for (const m in o) c[m] = weightedSets(o[m]);
  WEEK_MUSCLES.forEach(x => x.m.forEach(m => (z[m] = 1 / x.m.length)));
  const gap = m =>
    z[m] ? focusWeight(inFocus(m)) * z[m] * Math.max(0, 1 - (c[m] || 0) / focusSets(WEEK_SHORT, inFocus(m))) : 0;
  return allExercises()
    .filter(
      e =>
        !e.weg &&
        hasLoad(e) &&
        e.P?.length &&
        !['Mobilität', 'Athletik', 'Cardio'].includes(e.g) &&
        !except.includes(e.id) &&
        (W.has(e.id) || !onlyIfDone(e)),
    )
    .map(e => {
      let p = 0;
      [
        [e.P, SHARES.p],
        [e.Q, SHARES.q],
        [e.T, SHARES.t],
      ].forEach(([l, f]) => (l || []).forEach(m => (p += f * gap(m))));
      p -= 0.3 * e.P.filter(m => c[m] > focusSets(WEEK_FULL, inFocus(m))).length;
      p *= (W.has(e.id) ? 1.3 : 1) * (gearOf(e).some(k => G.has(k)) ? 1.15 : 1);
      return {
        e,
        p,
        m: () =>
          WEEK_MUSCLES.filter(x => x.m.some(m => [...e.P, ...(e.Q || [])].includes(m) && gap(m) > 0))
            .slice(0, 3)
            .map(x => x.n),
      };
    })
    .sort((a, b) => b.p - a.p);
}
/* n exercises for the gaps in o, each counted with 3 sets before the next is chosen */
export function suggestExercises(o, n = 3, except = []) {
  const R = [],
    sum = clone(o);
  while (R.length < n) {
    const b = suggestions(sum, [...except, ...R.map(x => x.e.id)])[0];
    if (!(b?.p > 0.2)) break;
    R.push({ e: b.e, m: b.m() });
    [
      [b.e.P, 'p'],
      [b.e.Q, 'q'],
      [b.e.T, 't'],
    ].forEach(([l, k]) => (l || []).forEach(m => ((sum[m] ??= { p: 0, q: 0, t: 0 })[k] += 3)));
  }
  return R;
}
/* Weight of a muscle: cube root of its volume. With the volume itself the legs would always win, and one large muscle (leg extension)
 would count more than several smaller ones (bench press). Parts share the weight of their muscle */
const MUSCLE_WEIGHT = Object.fromEntries(
  WEEK_MUSCLES.flatMap(x => {
    const v = Math.cbrt(x.m.reduce((a, m) => a + MUSCLE_VOLUME[m], 0));
    return x.m.map(m => [m, v / x.m.length]);
  }),
);
/* All muscles of an exercise with their shares */
const allShares = e =>
  [
    [e.P, SHARES.p],
    [e.Q, SHARES.q],
    [e.T, SHARES.t],
  ].flatMap(([l, f]) => (l || []).map(m => [m, f]));
/* Only those that matter for the week, without small and mostly holding ones */
const shares = e => allShares(e).filter(([m]) => MUSCLE_WEIGHT[m]);
/* Size of an exercise: how much muscle works, each with its share. Many and large muscles make it high, so a squat is far above a curl */
export const exerciseSize = e => shares(e).reduce((a, [m, f]) => a + f * MUSCLE_WEIGHT[m], 0);
/* Similarity of two exercises from 0 to 1: how far the same muscles work with the same shares */
export function similarity(a, b) {
  const load = e => Object.fromEntries(shares(e).map(([m, f]) => [m, f * MUSCLE_WEIGHT[m]])),
    dot = (x, y) => Object.keys(x).reduce((s, m) => s + x[m] * (y[m] || 0), 0),
    [x, y] = [load(a), load(b)];
  return dot(x, y) / Math.sqrt(dot(x, x) * dot(y, y)) || 0;
}
const SIMILAR = 0.8;
/* Recovery. How tired a muscle still is, 0 to 1: TIRED_SETS weighted hard sets tire it fully, TIRED_DAYS = what is left of that after 0, 1 and 2 days.
 After hard sets strength is mostly back after 48 hours, in the squat after up to 72 (https://pubmed.ncbi.nlm.nih.gov/28965198, https://pubmed.ncbi.nlm.nih.gov/30779596) */
const TIRED_SETS = 3;
const TIRED_DAYS = [1, 0.8, 0.4];
/* Small and mostly holding muscles recover faster here. Our own assumption: studies on arms and legs do not show it (docs/decisions.md) */
const TIRED_DAYS_SMALL = [1, 0.6, 0.2];
/* The same within the workout, so that muscles alternate: what is left right after an exercise, after one other and after two or more others */
const TIRED_EXERCISES = [1, 0.7, 0.5];
/* past = sets of the last days, items = exercises of this workout in their order */
export function tiredMuscles(past, items = []) {
  const t = {},
    add = (I, left, small = left) => {
      const o = effort(I);
      for (const m in o)
        t[m] = Math.min(
          1,
          (t[m] || 0) + (MUSCLE_WEIGHT[m] ? left : small) * Math.min(1, weightedSets(o[m]) / TIRED_SETS),
        );
    };
  TIRED_DAYS.forEach((left, n) =>
    add(
      past.filter(i => i.d == daysAgo(n)),
      left,
      TIRED_DAYS_SMALL[n],
    ),
  );
  items.forEach((i, n) => add([i], TIRED_EXERCISES[Math.min(items.length - 1 - n, 2)]));
  return t;
}
/* 1 = rested. The most tired muscle limits the exercise, small ones too, assisting ones only with their share */
const rested = (S, tired) => Math.min(1, ...S.map(([m, f]) => 1 - f * (tired[m] || 0)));
export const freshness = (e, tired) => rested(allShares(e), tired);
/* Too tired to be recommended. Small muscles rule an exercise out later, before that they only lower its score */
const tooTired = (e, tired) => rested(shares(e), tired) < 0.5 || freshness(e, tired) < 0.3;
/* Recommendations while adding to a workout. past = sets of the week, items = exercises of this workout, allowed = limits the choice.
 Score = what of the exercise is still open this week / size ^ late. late grows with the sets of this workout: at the start large exercises win,
 toward the end small ones that fill a gap. The exercise you do most counts three times, the others in proportion. Tired muscles lower the score, less than half recovered it is left out (small muscles: less than 30 %).
 The goal in the settings changes the numbers, muscles in focus count more, and a split leaves only the parts whose turn it is (goals.js) */
export function recommend(past, items, n = 8, allowed = () => true) {
  const G = goal(),
    inFocus = focusTest(),
    parts = todaysParts(items),
    o = effort([...past, ...items]),
    open = Object.fromEntries(
      Object.keys(MUSCLE_WEIGHT).map(m => [
        m,
        Math.max(0, 1 - (o[m] ? weightedSets(o[m]) : 0) / focusSets(G.sets, inFocus(m))),
      ]),
    ),
    close = e => shares(e).forEach(([m, f]) => (open[m] *= 1 - f)),
    used = new Set(items.map(i => baseId(i.e))),
    times = {},
    from = daysAgo(BEST_DAYS),
    usual = realWorkouts(state.hist)
      .slice(-10)
      .map(countSets)
      .sort((a, b) => a - b),
    done = items.reduce((a, i) => a + i.sets.filter(s => s.k != 'w').length, 0) / (usual[usual.length >> 1] || 15),
    late = G.small[0] + (G.small[1] - G.small[0]) * Math.min(1, done),
    tired = tiredMuscles(past, items),
    R = [];
  state.hist.forEach(h => {
    if (h.d >= from) new Set(h.items.map(i => baseId(i.e))).forEach(id => (times[id] = (times[id] || 0) + 1));
  });
  const most = Math.max(5, ...Object.values(times));
  items.forEach(i => close(exercise(i.e)));
  const L = allExercises().filter(
    e =>
      !e.weg &&
      hasLoad(e) &&
      e.P?.length &&
      !['Mobilität', 'Athletik', 'Cardio'].includes(e.g) &&
      !used.has(e.id) &&
      allowed(e) &&
      (!parts || ['', ...parts].includes(bodyPart(e))) &&
      (times[e.id] || !onlyIfDone(e)),
  );
  while (R.length < n) {
    const C = L.filter(e => !R.includes(e))
      .map(e => {
        const size = exerciseSize(e),
          gain = shares(e).reduce((a, [m, f]) => a + f * MUSCLE_WEIGHT[m] * focusWeight(inFocus(m)) * open[m], 0),
          often = times[e.id] || 0,
          fresh = freshness(e, tired);
        return {
          e,
          held: fresh < rested(shares(e), tired),
          often: often * fresh,
          fits: !tooTired(e, tired) && gain > 0.2 * size,
          p: fresh * (gain / size ** late) * (1 + (G.often * often) / most),
        };
      })
      .filter(x => x.fits)
      .sort((a, b) => b.p - a.p);
    if (!C.length) break;
    /* The best one stands for its kind: if you do a similar exercise more often, that one is suggested, unless a tired small muscle holds it back (held) */
    const best = C.filter(x => x == C[0] || (!x.held && similarity(x.e, C[0].e) >= SIMILAR)).sort(
      (a, b) => b.often - a.often || b.p - a.p,
    )[0].e;
    R.push(best);
    close(best);
  }
  return R;
}
