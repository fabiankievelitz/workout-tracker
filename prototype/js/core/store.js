import { builtIn } from '../data/exercises.js';
import { STORAGE_KEY, settings } from './settings.js';

/* Do not overwrite unreadable data: the raw text moves to a key of its own and can be saved as a file.
 If even that fails, the old state stays untouched (locked) and the warning about saving is at the top */
export const DAMAGED_KEY = STORAGE_KEY + '-defekt';
export let state;
export let damaged = null;
export let locked = false;
{
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    state = JSON.parse(raw);
    if (state && !Array.isArray(state.hist)) throw 0;
  } catch {
    state = null;
    if (raw)
      try {
        const before = localStorage.getItem(DAMAGED_KEY);
        localStorage.removeItem(STORAGE_KEY);
        localStorage.setItem(DAMAGED_KEY, before ? before + '\n\n' + raw : raw);
      } catch {
        locked = true;
        try {
          localStorage.setItem(STORAGE_KEY, raw);
        } catch {}
      }
  }
  try {
    damaged = localStorage.getItem(DAMAGED_KEY);
  } catch {}
}
export const newState = () => ({ hist: [], own: [], bw: [], gr: [], pl: [], vl: [], rest: {}, w: null });
state = { ...newState(), ...state };
/* Templates used to be plans with a single workout of the same name. Those become templates, H are the workouts that came from them */
export function splitSingleDayPlans(o, H) {
  const V = o.pl.filter(p => p.t.length == 1 && p.n == p.t[0].n);
  if (!V.length) return o;
  const ids = new Set(V.map(p => p.id));
  o.pl = o.pl.filter(p => !ids.has(p.id));
  o.vl = o.vl.concat(V.map(p => p.t[0]));
  if (ids.has(o.akt)) o.akt = null;
  H.forEach(h => {
    if (h?.pl && ids.has(h.pl[0])) h.pl = ['vl', h.pl[1]];
  });
  return o;
}
splitSingleDayPlans(state, [...state.hist, state.w, state.w?.park]);
/* Own exercises from earlier know no stabilizing muscles: take them from the exercise they were made from */
export function addThirdLevel(o) {
  const b = !o.T && o.P?.length && builtIn(o.bild);
  if (b && o.P.join() == b.P.join()) Object.assign(o, { Q: b.Q, T: b.T });
  return o;
}
state.own.forEach(addThirdLevel);
/* A test version before 0.3.1 kept sets spread over the day as entries without a duration. They become normal workouts with the average duration */
if (state.hist.some(h => h.lose)) {
  const D = state.hist.filter(h => h.dur > 0).map(h => h.dur),
    avg = Math.round(D.reduce((a, b) => a + b, 0) / D.length) || 60;
  [...state.hist, state.w, state.w?.park].forEach(h => {
    if (!h?.lose) return;
    delete h.lose;
    h.dur = avg;
  });
}
/* Earlier versions brought invented sample data. Only that data had the IDs s…, m1 and c1, own workouts start with w. It is dropped at the start and when reading old exports.
 Its body weight was first stored without a mark (demo), then the value in its place counts */
export const isDemo = h => /^(s\d+|m1|c1)$/.test(h.id);
if (state.hist.some(isDemo) || state.bw.some(x => x.demo)) {
  const migrated = state.bw.some(x => x.demo),
    B = [80.6, 80.4, 80.7, 80.9, 81.1, 81, 81.4, 81.3, 81.6];
  state = {
    ...state,
    hist: state.hist.filter(h => !isDemo(h)),
    bw: state.bw.filter((x, i) => (migrated ? !x.demo : x.kg != B[i])),
  };
  if (state.w?.edit && isDemo({ id: state.w.edit })) state.w = state.w.park || null;
}
let onSaved = () => {};
/* f(true) after every save, f(false) when the storage is full */
export const onSave = f => {
  onSaved = f;
};
export const save = () => {
  state.rst = rest;
  state.set = settings;
  let ok = !locked;
  if (ok)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      ok = false;
    }
  onSaved(ok);
};
export let rest = null;
if (state.rst && state.rst.end > Date.now())
  rest = state.rst; /* syncTimer sets the alarm again on opening, otherwise it is gone after a hard kill */
/* Bring back the whole state, a workout started meanwhile stays */
export const restoreState = b => () => {
  state = { ...b, w: state.w || b.w };
};
export const setRest = v => {
  rest = v;
  return v;
};
export const setState = v => {
  state = v;
  return v;
};
export const setDamaged = v => {
  damaged = v;
  return v;
};
