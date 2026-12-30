import { daysAgo, byDate } from './format.js';
import { state } from './store.js';
import { fields, convertSet, formatSet, isPerSide, itemExercise, makeSet, workingSets } from './sets.js';
import { lastFor, lastVariant, sessionsOf } from './stats.js';

/* Single sets without a workout, spread over the day. All of a day are one entry in state.hist with lose: 1 and without a duration.
 They count for muscles, recovery and records, but not as a workout: not for averages per workout, the usual size of a workout or the values from last time */
export const looseToday = () => state.hist.find(h => h.lose && h.d == daysAgo(0));
const looseSets = () => state.hist.filter(h => h.lose);
/* With or without holds like the last single set, otherwise like in the last workout */
export const looseVariant = id =>
  [id, id + '~h'].some(x => sessionsOf(x, looseSets()).length) ? lastVariant(id, looseSets()) : lastVariant(id);
/* First values for a single set: the last single one, otherwise the first working set of the last workout */
export function looseStart(e) {
  const l = sessionsOf(e.id, looseSets()).at(-1);
  if (!l)
    return makeSet(
      e,
      lastFor(e)?.sets.find(s => s.k == 'a'),
    );
  const s = workingSets(l).at(-1);
  return makeSet(e, isPerSide([s]) == !!e.uni ? s : convertSet(e, s, e.uni));
}
/* Adds a set to today, sets with and without separate sides stay apart. Returns the entry of the exercise and how to take the set back */
export function addLoose(id, set) {
  let h = looseToday();
  if (!h) {
    state.hist.push((h = { id: 'x' + Date.now(), d: daysAgo(0), lose: 1, items: [] }));
    state.hist.sort(byDate);
  }
  let it = h.items.find(i => i.e == id && isPerSide(i.sets) == isPerSide([set]));
  if (!it) h.items.push((it = { e: id, sets: [] }));
  it.sets.push(set);
  return {
    it,
    undo: () => {
      it.sets = it.sets.filter(s => s != set);
      if (!it.sets.length) h.items = h.items.filter(i => i != it);
      if (!h.items.length) state.hist = state.hist.filter(x => x != h);
    },
  };
}
/* The last set of an exercise once more. After midnight the list on the screen can still be the one of the day before */
export function repeatLoose(i) {
  const it = (looseToday() || state.hist.findLast(h => h.lose))?.items[i];
  if (!it) return null;
  const { rir, ...s } = workingSets(it).at(-1) || it.sets.at(-1);
  return addLoose(it.e, s);
}
/* Short text of all sets as parts: "8, 8, 7 Wdh.", load and hold only where they change: "12 kg × 10, 10", "14 kg × 8", "3 s halten" */
export function looseText(it) {
  const e = itemExercise(it),
    R = [];
  it.sets.forEach(s => {
    const [, t, side = '', hold = ''] = formatSet(e, s).match(/^(.*?)( je Seite)?(?:, (\d+ s halten))?$/),
      at = t.lastIndexOf(' × '),
      load = at < 0 ? '' : t.slice(0, at),
      v = t.slice(at < 0 ? 0 : at + 3),
      l = R.at(-1);
    if (l && l.load == load && l.side == side && l.hold == hold) l.v.push(v);
    else R.push({ load, side, hold, v: [v] });
  });
  return R.flatMap(({ load, side, hold, v }, i) => [
    load == 'Körpergewicht' ? `${v.join(', ')} Wdh.${side}` : (load && load + ' × ') + v.join(', ') + side,
    ...(hold && hold != R[i + 1]?.hold ? [hold] : []),
  ]);
}
/* Fields for one set: left and right share one, three-part exercises have three */
export const looseFields = e =>
  fields(e)
    .filter(([f]) => !f.endsWith('R'))
    .concat(e.halt ? [['h', 'Halten je Wiederholung in Sekunden', 1]] : []);
