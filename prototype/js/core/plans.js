import { FERTIG } from '../data/plans.js';
import { deutsch } from './language.js';
import { SMAX } from './limits.js';
import { S } from './store.js';
import { ex } from './exercises.js';
import { effort } from './muscle-load.js';

/* plan('fv') = ready-made templates: every workout of the ready-made plans by itself, only to view, start and copy */
export const fvId = (p, t) => p.k + '_' + t.id;
export const plan = id =>
  id == 'vl'
    ? { id, n: '', w: 1, t: S.vl }
    : id == 'fv'
      ? { id, n: '', w: 1, t: FERTIG.flatMap(p => p.t.map(t => ({ id: fvId(p, t), n: deutsch(t.n), items: t.items }))) }
      : S.pl.find(p => p.id == id);
export const tagV = (p, t) => plan(p)?.t.find(x => x.id == t);
export const planItems = p =>
  p.t.flatMap(t =>
    t.items.filter(i => ex(i.e)).map(i => ({ e: i.e, sets: Array(i.n).fill({ k: 'a' }), f: p.w / p.t.length })),
  );
export const planE = p => effort(planItems(p));
/* After the workout of the plan done last comes the next one, at the end it starts over */
export const dran = p => {
  const h = S.hist.findLast(h => h.pl?.[0] == p.id && p.t.some(t => t.id == h.pl[1]));
  return p.t[h ? (p.t.findIndex(t => t.id == h.pl[1]) + 1) % p.t.length : 0];
};
export const zahlW = (h, c) =>
  h.items
    .filter(i => ex(i.e))
    .map(i => ({ e: i.e, n: Math.min(SMAX, i.sets.filter(s => (c ? s.k != 'w' : s.k == 'a')).length || 1) }));
