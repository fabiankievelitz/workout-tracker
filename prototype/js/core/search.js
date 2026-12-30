import { ENGLISH } from '../data/english.js';
import { MUSCLE_NAMES } from '../data/muscles.js';
import { GEAR, GEAR_NAMES } from '../data/equipment.js';
import { STRONG_NAMES, SHORT_NAMES } from '../data/strong-names.js';
import { EN, EXERCISES_EN, groupName } from './language.js';
import { baseId } from './exercises.js';

/* Filtered and sorted exercises with number of workouts n, last day d and frequency f (older ones count less). k = section */
/* Every word of the input has to occur, in any order. The search covers the name, other names (English, from Strong, abbreviations), then group, equipment, variations and muscles.
 If there are few exact matches, similar ones are added (typos) */
export const foldText = s => {
  let n = '';
  const o = [];
  s.split('').forEach((c, i) => {
    const l = c.toLowerCase(),
      x = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }[l] ?? l.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    for (const y of x) {
      n += y;
      o.push(i);
    }
  });
  return { s, n, o };
};
export const searchNames = {};
Object.entries(STRONG_NAMES).forEach(([n, id]) =>
  (searchNames[id] ??= []).push(n.replace(/(^|[ (-])[a-z]/g, c => c.toUpperCase())),
);
export const isWordStart = (n, i) => !i || !/[a-z0-9]/.test(n[i - 1]);
/* Exact match [from, to, start of word], starts of words first. One or two letters only count there */
export function findWord(w, n) {
  let x = -1;
  for (let i = n.indexOf(w); i >= 0; i = n.indexOf(w, i + 1)) {
    if (isWordStart(n, i)) return [i, i + w.length, 1];
    if (x < 0) x = i;
  }
  return x < 0 || w.length < 3 ? null : [x, x + w.length, 0];
}
/* Similar match [from, to, errors]: one error from 4 letters on, two from 8. Swapped neighbors count as one. Short words only at the start of a word and with the same first letter */
export function findSimilar(w, n) {
  const m = w.length,
    k = m < 4 ? 0 : m < 8 ? 1 : 2;
  let b = null;
  if (!k) return null;
  for (let i = 0; i <= n.length - m + k; i++) {
    if ((m < 8 && (!isWordStart(n, i) || n[i] != w[0])) || n[i] == ' ') continue;
    let v,
      p = Array.from({ length: m + 1 }, (_, x) => x);
    for (let j = 1; j <= m + k && i + j <= n.length; j++) {
      const c = [j];
      for (let x = 1; x <= m; x++) {
        c[x] = Math.min(p[x] + 1, c[x - 1] + 1, p[x - 1] + (w[x - 1] != n[i + j - 1]));
        if (v && x > 1 && w[x - 1] == n[i + j - 2] && w[x - 2] == n[i + j - 1]) c[x] = Math.min(c[x], v[x - 2] + 1);
      }
      v = p;
      p = c;
      const d = c[m];
      if (d <= k && (!b || d < b[2] || (d == b[2] && i == b[0] && /[a-z0-9]/.test(n[i + j - 1])))) b = [i, i + j, d];
    }
  }
  return b;
}
/* Rate an exercise. grob 0 = only exact matches, 1 = also similar ones, 2 = also if only some of the words occur. r = matches in the name, x = other texts in which the rest was found, p = points, f = sum of the errors */
export function matchExercise(e, W, fuzzy = 0) {
  const id = baseId(e.id),
    B = [EN ? EN.t(e.n) : e.n],
    A = [
      ...(!EXERCISES_EN && ENGLISH.ex[id] ? [englishName(id)] : []),
      ...(searchNames[id] || []),
      SHORT_NAMES[id],
      e.al,
    ].filter(Boolean),
    C = fuzzy
      ? []
      : [
          EN ? EN.t(groupName(e.g)) : groupName(e.g),
          ...(GEAR[id] || [e.k]).map(k => GEAR_NAMES[k]).filter(Boolean),
          ...(e.v || []),
          ...(e.P || []).map(m => MUSCLE_NAMES[m]),
        ],
    T = [...B.map(s => [s, 0]), ...A.map(s => [s, 1]), ...C.map(s => [s, 2])].map(([s, a]) => ({ ...foldText(s), a }));
  let p = 0,
    f = 0,
    unmatched = W;
  const x = [],
    r = [],
    such = (w, y) => {
      const g = findWord(w, y.n);
      if (g) return [g[0], g[1], [g[2] ? 4 : 3, 2, 1][y.a], 0];
      const u = fuzzy && findSimilar(w, y.n);
      return u && [u[0], u[1], [2, 1][y.a] - u[2] / 2, u[2]];
    };
  const take = (y, target) => {
    unmatched = unmatched.filter(w => {
      const g = such(w, y);
      if (!g) return 1;
      target.push([y.o[g[0]], y.o[g[1] - 1] + 1]);
      p += g[2];
      f += g[3];
    });
  };
  take(T[0], r);
  while (unmatched.length) {
    const best = T.slice(1)
      .map(y => {
        const g = unmatched.map(w => such(w, y)).filter(Boolean);
        return { y, v: g.length * 100 + g.reduce((a, z) => a + z[2], 0) };
      })
      .reduce((a, b) => (b.v > a.v ? b : a), { v: 0 });
    if (!best.v) {
      if (fuzzy < 2 || unmatched.length == W.length) return null;
      f += 3 * unmatched.length;
      break;
    }
    const R = [];
    take(best.y, R);
    x.push([best.y.s, R]);
  }
  return { r, x, p: p + (r.some(z => !z[0]) ? 0.5 : 0), f };
}
export const englishName = id => ENGLISH.ex[id].n;
