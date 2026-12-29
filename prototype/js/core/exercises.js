import { ANTEIL, EX } from '../data/exercises.js';
import { GER } from '../data/equipment.js';
import { S } from './store.js';

export const all = () => EX.concat(S.own);
/* Every exercise with reps also exists with holds: id with the ending ~h, inherits everything but has its own history. h on the set = seconds of holding per rep */
export const HALT = new WeakMap();
export const ohne = id => id.replace(/~h$/, '');
export const ex = id => {
  const b = id && all().find(e => e.id === ohne(id));
  if (!b || b.id == id) return b;
  if (!HALT.has(b))
    HALT.set(
      b,
      Object.assign(Object.create(b), { id, n: b.n + ' mit Halten', kurz: b.n, bild: b.bild || b.id, halt: true }),
    );
  return HALT.get(b);
};
export const kannHalten = e => ['wr', 'bw'].includes(e.t) && !e.teile;
/* Hidden own exercises (weg) are only missing in the selection, workouts and history still know them */
export const benutzt = id =>
  [...S.hist, S.w, S.w?.park, ...S.pl.flatMap(p => p.t), ...S.vl].some(h => h?.items.some(i => ohne(i.e) == id));
export const alle = () =>
  all()
    .filter(e => !e.weg)
    .concat(
      [...new Set(S.hist.flatMap(h => h.items.map(i => i.e)))]
        .filter(id => id.endsWith('~h'))
        .map(ex)
        .filter(e => e && !e.weg),
    );
export const anteil = e => (e.t == 'bw' && ANTEIL[ohne(e.id)]) || 0;
/* Convert to compare entries of both kinds: 15 kg per side are 30 kg together. Not for dumbbells and kettlebells, there the weight of one is given, and not for exercises that are one-sided by nature */
export const UNI0 = new Set(EX.filter(e => e.uni).map(e => e.id));
export const mal = e => {
  const i = ohne(e.id);
  return e.t == 'wr' && !UNI0.has(i) && (GER[i] || [e.k || 'ma']).some(k => ['lh', 'ma', 'ka'].includes(k)) ? 2 : 1;
};
export const load = e => ['wr', 'bw'].includes(e.t);
export const eigen = e => !EX.some(x => x.id == ohne(e.id));
Object.entries(S.uni || {}).forEach(([k, v]) => {
  const e = ex(k);
  if (e) e.uni = v;
});
