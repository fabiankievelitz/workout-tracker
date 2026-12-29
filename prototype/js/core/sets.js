import { KIND } from '../data/labels.js';
import { duo, num, plain } from './format.js';
import { KG, LB, aus, kz, kzs, rein } from './units.js';
import { ex, mal } from './exercises.js';
import { rundG, vorrat } from './equipment.js';

/* Left and right separately or together applies per entry, because some machines allow both. Separate is an entry whose sets have values for the right side.
 e.uni is only the default for the next one. exI is the exercise the way this entry was logged */
export const zwei = sets => sets.some(s => s.rR != null || s.sR != null);
export const mitUni = (e, u) => (!!e.uni == !!u ? e : Object.create(e, { uni: { value: +u } }));
export const exI = it => {
  const e = ex(it.e);
  return e && it.sets.length ? mitUni(e, zwei(it.sets)) : e;
};
export const kannUni = e => ['wr', 'bw', 'iso'].includes(e.t) && !e.teile;
export const gleich = s => (s.kgR ?? s.kg) === s.kg && (s.rR ?? s.r) === s.r && (s.sR ?? s.s) === s.s;
/* Reinterpret an entry: the numbers stay as typed, when separate the right side gets the same ones */
export const seitenW = (e, sets, u) =>
  sets.forEach(s =>
    ['kg', e.t == 'iso' ? 's' : 'r'].forEach(f => {
      if (u) s[f + 'R'] ??= s[f];
      else delete s[f + 'R'];
    }),
  );
export const seitenT = (u, sets, f) =>
  u
    ? f
      ? 'Getrennt, Gewicht halbiert'
      : 'Links und rechts getrennt'
    : !sets.every(gleich)
      ? 'Zusammen geloggt, es gelten die linken Werte'
      : f
        ? 'Zusammen, Gewicht verdoppelt'
        : 'Zusammen geloggt';
export const artSatz = (e, { kgR, rR, sR, ...s }, u) => {
  const f = mal(e),
    k = s.kg;
  return u
    ? { ...s, ...(k != null && { kg: k / f, kgR: k / f }), ...(e.t == 'iso' ? { sR: s.s } : { rR: s.r }) }
    : { ...s, ...(k != null && f > 1 && { kg: k + (kgR ?? k) }) };
};
export const alsArt = (e, sets, u) => (zwei(sets) == !!u ? sets : sets.map(s => artSatz(e, s, u)));
/* Fields of a set. With uni, load, reps and hold time have a second field with the ending R for right, with teile the reps have two more with T and W */
export const bs = f => f.replace(/[RTW]$/, '');
export const mit = (s, f) => ['R', 'T', 'W'].map(x => bs(f) + x).filter(x => s[x] != null);
export const fields = e => {
  const f = [],
    add = (k, u, st, two) => {
      f.push([k, u, st]);
      if (e.uni && two) f.push([k + 'R', u, st]);
    };
  if (['wr', 'bw', 'iso'].includes(e.t)) add('kg', (e.t == 'wr' ? '' : '± ') + KG, e.st || 2.5, 1);
  if (e.t == 'jump') add('cm', 'cm', 5);
  if (e.t == 'cardio') {
    add('min', 'Min.', 1);
    add('km', 'km', 0.5);
  }
  if (e.teile) f.push(...['r', 'rT', 'rW'].map(k => [k, e.teile.join(' / '), 1]));
  else if (['wr', 'bw', 'jump'].includes(e.t)) add('r', 'Wdh.', 1, 1);
  if (e.t == 'iso') add('s', 'Sek.', 5, 1);
  return f;
};
/* Columns of the table: left and right share one */
export const columns = e =>
  fields(e).reduce((a, [f, u]) => {
    f != bs(f) ? a.at(-1).k.push(f) : a.push({ u, k: [f] });
    return a;
  }, []);
/* Next field in the number pad: stays on the same side, only hold times go from left to right */
export function nextField(e, f) {
  if (f == 's' && e.uni) return 'sR';
  if (e.teile && bs(f) == 'r') return { r: 'rT', rT: 'rW' }[f];
  const F = fields(e).map(x => x[0]),
    B = F.filter(x => x == bs(x)),
    n = B[B.indexOf(bs(f)) + 1];
  return n && f != bs(f) && n != 's' && F.includes(n + 'R') ? n + 'R' : n;
}
export const reps = s => (s.rT != null ? [s.r, s.rT, s.rW].map(num).join('/') : duo(s.r, s.rR));
export const loadSig = s => s.kg + '|' + (s.kgR ?? s.kg);
export const eachKg = (s, fn) => {
  for (const f of ['kg', 'kgR']) if (s[f] != null) s[f] = fn(s[f]);
};
export function fmt(e, s) {
  const R = reps(s),
    k = duo(s.kg, s.kgR, e.t == 'wr' ? kz : kzs),
    any = s.kg || s.kgR,
    two = s.rR != null || s.sR != null,
    x = two && gleich(s) ? ' je Seite' : '';
  return (
    {
      wr: () => `${k} ${KG} × ${R}`,
      bw: () => `${any ? k + ' ' + KG : 'Körpergewicht'} × ${R}`,
      iso: () => duo(s.s, s.sR) + ' s' + (any ? ` mit ${k} ${KG}` : ''),
      jump: () => `${s.cm} cm × ${R}`,
      cardio: () => `${num(s.min)} min, ${num(s.km)} km`,
    }[e.t]() +
    x +
    (s.h ? `, ${s.h} s halten` : '')
  );
}
/* For exercises with three parts the sum counts for records */
export const best = s => (s.rT != null ? s.r + s.rT + s.rW : Math.max(s.r || 0, s.rR || 0));
export const low = s => Math.min(s.r, s.rR ?? s.r, s.rT ?? s.r, s.rW ?? s.r);
export const lowS = s => (s.sR != null ? Math.min(s.s, s.sR) : s.s);
export const work = it => it.sets.filter(s => s.k == 'a');
export function blank(e) {
  const z = e.z || [8, 12];
  return {
    wr: {
      kg:
        e.uni || (e.t == 'wr' && vorrat(e))
          ? rundG(e, e.uni ? 8 : LB ? rein(45) : 20, e.st || 2.5)
          : LB
            ? rein(45)
            : 20,
      r: z[0],
    },
    bw: { kg: 0, r: z[0] },
    iso: { kg: 0, s: z[0] },
    jump: { cm: e.weit ? 180 : 50, r: 3 },
    cardio: { min: 20, km: 3 },
  }[e.t];
}
export function mkSet(e, src, k = 'a') {
  const s = { k };
  for (const [f] of fields(e)) s[f] = src?.[f] ?? src?.[bs(f)] ?? blank(e)[bs(f)];
  if (e.halt) s.h = src?.h ?? 3;
  return s;
}
/* Implausibly high weight, mostly a forgotten decimal separator. It is compared with the other workouts and with confirmed sets (ok) in this one.
 Nothing is blocked: a question stays below the set until it is answered or the value is changed. Answer: {v weight, b previous, n suggestion} */
export const maxKg = s => Math.max(s.kg ?? 0, s.kgR ?? s.kg ?? 0);
/* Short form for the "Previous" column */
export function brief(e, s) {
  const R = reps(s),
    T = duo(s.s, s.sR) + ' s',
    k = duo(s.kg || 0, s.kgR, e.t == 'wr' ? kz : kzs);
  return {
    wr: () => `${k} × ${R}`,
    bw: () => (s.rT != null && !s.kg ? R : `${k} × ${R}`),
    iso: () => (s.kg || s.kgR ? `${k} × ${T}` : T),
    jump: () => `${s.cm} × ${R}`,
    cardio: () => `${num(s.min)} / ${num(s.km)}`,
  }[e.t]();
}
export const setName = (it, j) =>
  it.sets[j].k == 'a' ? 'Satz ' + it.sets.slice(0, j + 1).filter(s => s.k == 'a').length : KIND[it.sets[j].k];
export const zahlF = (s, f) => plain(bs(f) == 'kg' ? aus(s[f]) : s[f]);
/* Tapping a finished set first opens the RIR bar, with the bar open it changes the values */
/* Editing a saved workout: runs in the same screen as training. S.w.edit = id in the history, S.w.park = workout running meanwhile.
 For every set o keeps the original and o1 what it looks like filled up: untouched sets are written back unchanged */
export const pur = ({ done, kg0, ask, dt, ok, o, o1, ...s }) => s;
/* Number pad */
export const whole = f => !['kg', 'min', 'km'].includes(bs(f));
