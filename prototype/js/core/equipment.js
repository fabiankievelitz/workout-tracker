import { BANDS, GEAR, KETTLEBELL, MEDICINE_BALL } from '../data/equipment.js';
import { settings } from './settings.js';
import { KG, LB, fromKg, toKg, roundKg, addStep } from './units.js';
import { baseId } from './exercises.js';

/* My equipment, separate lists per unit in settings (plkg, pllb, bakg ...). std is always available to choose, vor applies as long as nothing was changed.
 An empty list means: every weight is possible. Own sizes are only in the list, so deselecting removes them */
export const GEAR_KINDS = {
  pl: {
    n: 'Scheiben',
    ab: 1,
    std: LB ? [45, 35, 25, 10, 5, 2.5, 1.25] : [25, 20, 15, 10, 5, 2.5, 1.25, 0.5, 0.25],
    vor: LB ? 6 : 7,
  },
  ba: { n: 'Stangen', ab: 1, std: LB ? [55, 45, 35, 20] : [25, 20, 15, 10], vor: 4 },
  kh: { n: 'Kurzhanteln', std: [], vor: 0 },
  kb: {
    n: 'Kettlebells',
    std: LB
      ? [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 80]
      : [4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40],
    vor: 0,
  },
  mb: {
    n: 'Medizinbälle',
    std: LB ? [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 25, 30] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15],
    vor: 0,
  },
  bd: {
    n: 'Widerstandsbänder',
    std: LB ? [5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100] : [2.5, 5, 7.5, 10, 15, 20, 25, 30, 40, 50],
    vor: 0,
  },
};
export const ownedWeights = a => settings[a + KG] || GEAR_KINDS[a].std.slice(0, GEAR_KINDS[a].vor);
/* Weights available for an exercise, in the displayed unit and ascending, otherwise null. Goblet squat works with both. Holds and bands also work with 0. For pull-ups the band helps and therefore counts as negative */
export function availableLoads(e) {
  const i = baseId(e.id),
    B = e.t == 'bw' ? ownedWeights('bd') : [],
    L =
      e.t == 'bw'
        ? i == 'klimmband'
          ? B.map(x => -x)
          : BANDS.includes(i)
            ? B
            : []
        : e.t != 'wr' && e.t != 'iso'
          ? []
          : KETTLEBELL.includes(i) || e.k == 'kb'
            ? ownedWeights('kb')
            : MEDICINE_BALL.includes(i)
              ? ownedWeights('mb')
              : i == 'goblet'
                ? [...ownedWeights('kh'), ...ownedWeights('kb')]
                : i == 'russian'
                  ? [...ownedWeights('kh'), ...ownedWeights('kb'), ...ownedWeights('mb')]
                  : GEAR[i]?.includes('kh') || e.k == 'kh'
                    ? ownedWeights('kh')
                    : [];
  return L.length ? [...new Set(e.t == 'wr' ? L : [0, ...L])].sort((a, b) => a - b) : null;
}
/* Next weight up (st > 0) or down. Beyond the last own one it continues in normal steps, with only null is returned then */
export function nextLoad(e, k, st, only) {
  const L = availableLoads(e),
    v = fromKg(k),
    x = L && (st > 0 ? L.find(y => y > v) : L.findLast(y => y < v));
  return x != null ? toKg(x) : L && only ? null : LB ? addStep(k, st) : Math.round((k + st) * 100) / 100;
}
/* Rounded to a weight that exists, with unter only to a lighter one */
export function roundLoad(e, k, st, below) {
  const L = availableLoads(e),
    K = L && (below != null ? L.filter(y => y < fromKg(below)) : L);
  return K?.length
    ? toKg(K.reduce((a, y) => (Math.abs(y - fromKg(k)) < Math.abs(a - fromKg(k)) ? y : a)))
    : roundKg(k, st);
}
/* Plate calculator for the barbell, everything in the displayed unit. settings.stgkg and stglb = chosen bar per exercise, 0 = without. settings.stange used to hold the position in BARS.
 T-bar and landmine are loaded at one end only and do not have it */
export const BARS = LB ? [55, 45, 35, 20, 0] : [25, 20, 15, 10, 0];
export const PLATES = GEAR_KINDS.pl.std;
export const usesPlates = e =>
  e.t == 'wr' && GEAR[baseId(e.id)]?.includes('lh') && !['tbar', 'rotwurf'].includes(baseId(e.id));
export function barWeight(e) {
  const i = baseId(e.id),
    B = ownedWeights('ba'),
    w = settings['stg' + KG]?.[i] ?? BARS[settings.stange?.[i]],
    v = /^(sz|ob)curl$|^skull$|^scottsz$/.test(i) ? (LB ? 20 : 10) : LB ? 45 : 20;
  return w === 0 || B.includes(w) ? w : B.length ? B.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)) : 0;
}
/* As few plates per side as possible. If it does not work out, the next weights below and above. Calculated in quarters so that nothing gets uneven */
export function platesFor(target, bar, P) {
  const Q = P.map(p => Math.round(p * 4)),
    z = (target - bar) * 2,
    max = Math.floor(z) + Math.max(0, ...Q),
    lastPlate = Array(max + 1).fill(-1),
    n = Array(max + 1).fill(1e9);
  n[0] = 0;
  for (let i = 1; i <= max; i++)
    for (const q of Q)
      if (q <= i && n[i - q] + 1 < n[i]) {
        n[i] = n[i - q] + 1;
        lastPlate[i] = q;
      }
  const L = i => {
      const a = [];
      while (i > 0) {
        a.push(lastPlate[i] / 4);
        i -= lastPlate[i];
      }
      return a.sort((x, y) => y - x);
    },
    g = i => bar + i / 2;
  if (z < 0) return { unter: null, ueber: bar };
  let u = Math.floor(z + 1e-6);
  const da = Math.abs(z - Math.round(z)) < 1e-6 && n[Math.round(z)] < 1e9;
  if (da) return { L: L(Math.round(z)) };
  while (n[u] >= 1e9) u--;
  let o = Math.floor(z) + 1;
  while (o <= max && n[o] >= 1e9) o++;
  return { unter: g(u), ueber: o <= max ? g(o) : null };
}
/* One step st up (> 0) or down to a weight the plates allow, null if there is none. From a weight that does not work out it goes to the nearest one that does */
export function nextPlateLoad(v, st, bar, P) {
  const now = platesFor(v, bar, P),
    x = now.L ? platesFor(v + st, bar, P) : now;
  if (x.L) return v + st;
  return st > 0 ? x.ueber : (x.unter ?? (v > bar ? bar : null));
}
