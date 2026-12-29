import { ex0 } from '../data/exercises.js';
import { KEY, ein } from './settings.js';

/* Do not overwrite unreadable data: the raw text moves to a key of its own and can be saved as a file.
 If even that fails, the old state stays untouched (gesperrt) and the warning about saving is at the top */
export const KEYD = KEY + '-defekt';
export let S;
export let defekt = null;
export let gesperrt = false;
{
  let roh = null;
  try {
    roh = localStorage.getItem(KEY);
    S = JSON.parse(roh);
    if (S && !Array.isArray(S.hist)) throw 0;
  } catch {
    S = null;
    if (roh)
      try {
        const alt = localStorage.getItem(KEYD);
        localStorage.removeItem(KEY);
        localStorage.setItem(KEYD, alt ? alt + '\n\n' + roh : roh);
      } catch {
        gesperrt = true;
        try {
          localStorage.setItem(KEY, roh);
        } catch {}
      }
  }
  try {
    defekt = localStorage.getItem(KEYD);
  } catch {}
}
export const neuS = () => ({ hist: [], own: [], bw: [], gr: [], pl: [], vl: [], rest: {}, w: null });
S = { ...neuS(), ...S };
/* Templates used to be plans with a single workout of the same name. Those become templates, H are the workouts that came from them */
export function trennen(o, H) {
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
trennen(S, [...S.hist, S.w, S.w?.park]);
/* Own exercises from earlier know no stabilizing muscles: take them from the exercise they were made from */
export function stufe3(o) {
  const b = !o.T && o.P?.length && ex0(o.bild);
  if (b && o.P.join() == b.P.join()) Object.assign(o, { Q: b.Q, T: b.T });
  return o;
}
S.own.forEach(stufe3);
/* Earlier versions brought invented sample data. Only that data had the IDs s…, m1 and c1, own workouts start with w. It is dropped at the start and when reading old exports.
 Its body weight was first stored without a mark (demo), then the value in its place counts */
export const istDemo = h => /^(s\d+|m1|c1)$/.test(h.id);
if (S.hist.some(istDemo) || S.bw.some(x => x.demo)) {
  const neu = S.bw.some(x => x.demo),
    B = [80.6, 80.4, 80.7, 80.9, 81.1, 81, 81.4, 81.3, 81.6];
  S = { ...S, hist: S.hist.filter(h => !istDemo(h)), bw: S.bw.filter((x, i) => (neu ? !x.demo : x.kg != B[i])) };
  if (S.w?.edit && istDemo({ id: S.w.edit })) S.w = S.w.park || null;
}
let gespeichert = () => {};
/* f(true) after every save, f(false) when the storage is full */
export const beiSpeichern = f => {
  gespeichert = f;
};
export const save = () => {
  S.rst = rest;
  S.set = ein;
  let ok = !gesperrt;
  if (ok)
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch {
      ok = false;
    }
  gespeichert(ok);
};
export let rest = null;
if (S.rst && S.rst.end > Date.now())
  rest = S.rst; /* syncTimer sets the alarm again on opening, otherwise it is gone after a hard kill */
/* Bring back the whole state, a workout started meanwhile stays */
export const zurueck = b => () => {
  S = { ...b, w: S.w || b.w };
};
export const setRest = v => {
  rest = v;
  return v;
};
export const setS = v => {
  S = v;
  return v;
};
export const setDefekt = v => {
  defekt = v;
  return v;
};
