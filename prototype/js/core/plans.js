import { READY_PLANS } from '../data/plans.js';
import { translated } from './language.js';
import { MAX_SETS } from './limits.js';
import { state } from './store.js';
import { exercise } from './exercises.js';
import { effort } from './muscle-load.js';

/* findPlan('fv') = ready-made templates: every workout of the ready-made plans by itself, only to view, start and copy */
export const readyId = (p, t) => p.k + '_' + t.id;
export const findPlan = id =>
  id == 'vl'
    ? { id, n: '', w: 1, t: state.vl }
    : id == 'fv'
      ? {
          id,
          n: '',
          w: 1,
          t: READY_PLANS.flatMap(p => p.t.map(t => ({ id: readyId(p, t), n: translated(t.n), items: t.items }))),
        }
      : state.pl.find(p => p.id == id);
export const findTemplate = (p, t) => findPlan(p)?.t.find(x => x.id == t);
export const planItems = p =>
  p.t.flatMap(t =>
    t.items.filter(i => exercise(i.e)).map(i => ({ e: i.e, sets: Array(i.n).fill({ k: 'a' }), f: p.w / p.t.length })),
  );
export const planEffort = p => effort(planItems(p));
/* After the workout of the plan done last comes the next one, at the end it starts over */
export const nextTemplate = p => {
  const h = state.hist.findLast(h => h.pl?.[0] == p.id && p.t.some(t => t.id == h.pl[1]));
  return p.t[h ? (p.t.findIndex(t => t.id == h.pl[1]) + 1) % p.t.length : 0];
};
export const setCounts = (h, c) =>
  h.items
    .filter(i => exercise(i.e))
    .map(i => ({ e: i.e, n: Math.min(MAX_SETS, i.sets.filter(s => (c ? s.k != 'w' : s.k == 'a')).length || 1) }));
