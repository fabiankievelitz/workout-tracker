import { BODY_PARTS, FOCUS, FOCUS_GROUPS, GOALS, SPLITS } from '../data/goals.js';
import { SHARES } from '../data/muscles.js';
import { settings } from './settings.js';
import { state } from './store.js';
import { exercise } from './exercises.js';

export const goal = () => GOALS[settings.ziel] || GOALS.muskel;
export const split = () => SPLITS[settings.split] || SPLITS.ganz;
export const focusGroups = () => (settings.fokus || []).filter(k => FOCUS_GROUPS[k]);
/* Anything different from the start values */
export const hasGoals = () => goal() != GOALS.muskel || split() != SPLITS.ganz || focusGroups().length > 0;
/* Test for a muscle in focus */
export const focusTest = () => {
  const S = new Set(focusGroups().flatMap(k => FOCUS_GROUPS[k][1].split(' ')));
  return m => S.has(m);
};
/* Weekly sets after which a muscle counts as done, and how much it counts */
export const focusSets = (n, inFocus) => (inFocus ? n * FOCUS.sets : n);
export const focusWeight = inFocus => (inFocus ? FOCUS.weight : 1);
/* The part of the body an exercise trains most, nothing for abdominal exercises */
export function bodyPart(e) {
  const c = {};
  [
    [e.P, SHARES.p],
    [e.Q, SHARES.q],
    [e.T, SHARES.t],
  ].forEach(([l, f]) => (l || []).forEach(m => (c[BODY_PARTS[m] || ''] = (c[BODY_PARTS[m] || ''] || 0) + f)));
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
}
const partOf = i => {
  const e = exercise(i.e);
  return e?.P?.length ? bodyPart(e) : '';
};
/* The day of the split most exercises of a workout belong to */
function dayOf(items, days) {
  const n = days.map(d => items.filter(i => d.includes(partOf(i))).length),
    most = Math.max(...n);
  return most ? n.indexOf(most) : -1;
}
/* Parts whose turn it is. In a workout with exercises they decide, in an empty one the day that was longest ago. Nothing without a split */
export function todaysParts(items) {
  const { days } = split();
  if (!days) return null;
  let n = dayOf(items, days);
  if (n < 0) {
    const last = days.map(() => '');
    state.hist.forEach(h => {
      if (h.lose) return;
      const d = dayOf(h.items, days);
      if (d >= 0 && h.d > last[d]) last[d] = h.d;
    });
    n = last.indexOf(last.slice().sort()[0]);
  }
  return days[n];
}
