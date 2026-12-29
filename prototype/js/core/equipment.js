import { GER, KBU, MBU } from '../data/equipment.js';
import { ein } from './settings.js';
import { KG, LB, aus, rein, rndK, umSt } from './units.js';
import { ohne } from './exercises.js';

/* My equipment, separate lists per unit in ein (plkg, pllb, bakg ...). std is always available to choose, vor applies as long as nothing was changed.
 An empty list means: every weight is possible. Own sizes are only in the list, so deselecting removes them */
export const ART = {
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
export const hab = a => ein[a + KG] || ART[a].std.slice(0, ART[a].vor);
/* Weights available for an exercise, in the displayed unit and ascending, otherwise null. Goblet squat works with both. Holds and bands also work with 0. For pull-ups the band helps and therefore counts as negative */
export function vorrat(e) {
  const i = ohne(e.id),
    B = e.t == 'bw' ? hab('bd') : [],
    L =
      e.t == 'bw'
        ? i == 'klimmband'
          ? B.map(x => -x)
          : i == 'rotband' || i == 'bandgang'
            ? B
            : []
        : e.t != 'wr' && e.t != 'iso'
          ? []
          : KBU.includes(i)
            ? hab('kb')
            : MBU.includes(i)
              ? hab('mb')
              : i == 'goblet'
                ? [...hab('kh'), ...hab('kb')]
                : i == 'russian'
                  ? [...hab('kh'), ...hab('kb'), ...hab('mb')]
                  : GER[i]?.includes('kh') || e.k == 'kh'
                    ? hab('kh')
                    : [];
  return L.length ? [...new Set(e.t == 'wr' ? L : [0, ...L])].sort((a, b) => a - b) : null;
}
/* Next weight up (st > 0) or down. Beyond the last own one it continues in normal steps, with nur null is returned then */
export function naechst(e, k, st, nur) {
  const L = vorrat(e),
    v = aus(k),
    x = L && (st > 0 ? L.find(y => y > v) : L.findLast(y => y < v));
  return x != null ? rein(x) : L && nur ? null : LB ? umSt(k, st) : Math.round((k + st) * 100) / 100;
}
/* Rounded to a weight that exists, with unter only to a lighter one */
export function rundG(e, k, st, unter) {
  const L = vorrat(e),
    K = L && (unter != null ? L.filter(y => y < aus(unter)) : L);
  return K?.length ? rein(K.reduce((a, y) => (Math.abs(y - aus(k)) < Math.abs(a - aus(k)) ? y : a))) : rndK(k, st);
}
/* Plate calculator for the barbell, everything in the displayed unit. ein.stgkg and stglb = chosen bar per exercise, 0 = without. ein.stange used to hold the position in STANGEN.
 T-bar and landmine are loaded at one end only and do not have it */
export const STANGEN = LB ? [55, 45, 35, 20, 0] : [25, 20, 15, 10, 0];
export const PLATTEN = ART.pl.std;
export const hatSch = e => e.t == 'wr' && GER[ohne(e.id)]?.includes('lh') && !['tbar', 'rotwurf'].includes(ohne(e.id));
export function stange(e) {
  const i = ohne(e.id),
    B = hab('ba'),
    w = ein['stg' + KG]?.[i] ?? STANGEN[ein.stange?.[i]],
    v = /^(sz|ob)curl$|^skull$|^scottsz$/.test(i) ? (LB ? 20 : 10) : LB ? 45 : 20;
  return w === 0 || B.includes(w) ? w : B.length ? B.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)) : 0;
}
/* As few plates per side as possible. If it does not work out, the next weights below and above. Calculated in quarters so that nothing gets uneven */
export function scheiben(ziel, bar, P) {
  const Q = P.map(p => Math.round(p * 4)),
    z = (ziel - bar) * 2,
    max = Math.floor(z) + Math.max(0, ...Q),
    von = Array(max + 1).fill(-1),
    n = Array(max + 1).fill(1e9);
  n[0] = 0;
  for (let i = 1; i <= max; i++)
    for (const q of Q)
      if (q <= i && n[i - q] + 1 < n[i]) {
        n[i] = n[i - q] + 1;
        von[i] = q;
      }
  const L = i => {
      const a = [];
      while (i > 0) {
        a.push(von[i] / 4);
        i -= von[i];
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
