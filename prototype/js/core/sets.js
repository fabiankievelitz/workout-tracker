import { SET_KINDS } from '../data/labels.js';
import { formatPair, formatNumber, formatTime, inputNumber } from './format.js';
import { state } from './store.js';
import { KG, LB, fromKg, formatKg, signedKg, toKg } from './units.js';
import { baseId, exercise, isBand, isStretch, sidesFactor } from './exercises.js';
import { roundLoad, availableLoads } from './equipment.js';

/* Left and right separately or together applies per entry, because some machines allow both. Separate is an entry whose sets have values for the right side.
 e.uni is only the default for the next one. itemExercise is the exercise the way this entry was logged */
export const isPerSide = sets => sets.some(s => s.rR != null || s.sR != null);
export const withSides = (e, u) => (!!e.uni == !!u ? e : Object.create(e, { uni: { value: +u } }));
export const itemExercise = it => {
  const e = exercise(it.e);
  if (e?.t == 'cardio') {
    const f = ['hm', 'lv'].find(k => it.sets.some(s => s[k] != null));
    return f && canClimb(e) && f != climbField(e) ? Object.create(e, { climb: { value: f } }) : e;
  }
  return e && it.sets.length ? withSides(e, isPerSide(it.sets)) : e;
};
export const canSplitSides = e => ['wr', 'bw', 'iso'].includes(e.t) && !e.teile;
export const sidesEqual = s => (s.kgR ?? s.kg) === s.kg && (s.rR ?? s.r) === s.r && (s.sR ?? s.s) === s.s;
/* Reinterpret an entry: the numbers stay as typed, when separate the right side gets the same ones */
export const setSides = (e, sets, u) =>
  sets.forEach(s =>
    ['kg', e.t == 'iso' ? 's' : 'r'].forEach(f => {
      if (u) s[f + 'R'] ??= s[f];
      else delete s[f + 'R'];
    }),
  );
export const sidesText = (u, sets, f) =>
  u
    ? f
      ? 'Getrennt, Gewicht halbiert'
      : 'Links und rechts getrennt'
    : !sets.every(sidesEqual)
      ? 'Zusammen geloggt, es gelten die linken Werte'
      : f
        ? 'Zusammen, Gewicht verdoppelt'
        : 'Zusammen geloggt';
export const convertSet = (e, { kgR, rR, sR, ...s }, u) => {
  const f = sidesFactor(e),
    k = s.kg;
  return u
    ? { ...s, ...(k != null && { kg: k / f, kgR: k / f }), ...(e.t == 'iso' ? { sR: s.s } : { rR: s.r }) }
    : { ...s, ...(k != null && f > 1 && { kg: k + (kgR ?? k) }) };
};
export const convertSets = (e, sets, u) => (isPerSide(sets) == !!u ? sets : sets.map(s => convertSet(e, s, u)));
/* Difficulty in cardio: meters climbed (hm) or incline on foot and level on machines (lv), nothing in the water. Outdoors the meters are known, on a treadmill or exercise bike the other.
   state.climb remembers the choice per exercise, an entry keeps what it was logged with (climb on the exercise from itemExercise) */
export const canClimb = e => e.t == 'cardio' && !['schwimm', 'ruderg', 'cross'].includes(baseId(e.id));
export const climbField = e =>
  !canClimb(e) ? 'lv' : (e.climb ?? state.climb?.[e.id] ?? (['lauf', 'gehen', 'rad'].includes(e.id) ? 'hm' : 'lv'));
export const levelUnit = e => ({ lauf: 'Steig. %', gehen: 'Steig. %', schwimm: '' })[baseId(e.id)] ?? 'Stufe';
/* Fields of a set. With uni, load, reps and hold time have a second field with the ending R for right, with teile the reps have two more with T and W */
export const baseField = f => f.replace(/[RTW]$/, '');
export const linkedFields = (s, f) => ['R', 'T', 'W'].map(x => baseField(f) + x).filter(x => s[x] != null);
export const fields = e => {
  const f = [],
    add = (k, u, st, two) => {
      f.push([k, u, st]);
      if (e.uni && two) f.push([k + 'R', u, st]);
    };
  if (['wr', 'bw', 'iso'].includes(e.t) && !isStretch(e))
    add('kg', (e.t == 'wr' || isBand(e) ? '' : '± ') + KG, e.st || 2.5, 1);
  if (e.t == 'jump') add('cm', 'cm', 5);
  if (e.t == 'cardio') {
    add('min', 'Min.', 1);
    add('km', 'km', 0.5);
    if (climbField(e) == 'hm') add('hm', 'Höhe m', 10);
    else if (levelUnit(e)) add('lv', levelUnit(e), levelUnit(e) == 'Stufe' ? 1 : 0.5);
  }
  if (e.teile) f.push(...['r', 'rT', 'rW'].map(k => [k, e.teile.join(' / '), 1]));
  else if (['wr', 'bw', 'jump'].includes(e.t)) add('r', 'Wdh.', 1, 1);
  if (e.t == 'iso') add('s', 'Sek.', 5, 1);
  return f;
};
/* Columns of the table: left and right share one */
export const columns = e =>
  fields(e).reduce((a, [f, u]) => {
    f != baseField(f) ? a.at(-1).k.push(f) : a.push({ u, k: [f] });
    return a;
  }, []);
/* Next field in the number pad: stays on the same side, only hold times go from left to right */
export function nextField(e, f) {
  if (f == 's' && e.uni) return 'sR';
  if (e.teile && baseField(f) == 'r') return { r: 'rT', rT: 'rW' }[f];
  const F = fields(e).map(x => x[0]),
    B = F.filter(x => x == baseField(x)),
    n = B[B.indexOf(baseField(f)) + 1];
  return n && f != baseField(f) && n != 's' && F.includes(n + 'R') ? n + 'R' : n;
}
export const formatReps = s => (s.rT != null ? [s.r, s.rT, s.rW].map(formatNumber).join('/') : formatPair(s.r, s.rR));
export const loadKey = s => s.kg + '|' + (s.kgR ?? s.kg);
export const eachKg = (s, fn) => {
  for (const f of ['kg', 'kgR']) if (s[f] != null) s[f] = fn(s[f]);
};
/* Speed the way it is usual for the sport: km/h on wheels, otherwise the time per distance. Empty without a distance */
export function formatPace(e, s) {
  if (!(s.min > 0 && s.km > 0)) return '';
  const id = baseId(e.id),
    per = m => `${formatTime(((s.min * 60) / s.km / 1000) * m)} min/${m == 1000 ? 'km' : m + ' m'}`;
  return ['rad', 'cross'].includes(id)
    ? `${formatNumber(Math.round((s.km / s.min) * 600) / 10)} km/h`
    : per({ schwimm: 100, ruderg: 500 }[id] || 1000);
}
export function formatSet(e, s) {
  const R = formatReps(s),
    k = formatPair(s.kg, s.kgR, e.t == 'wr' || isBand(e) ? formatKg : signedKg),
    any = s.kg || s.kgR,
    two = s.rR != null || s.sR != null,
    x = two && sidesEqual(s) ? ' je Seite' : '';
  return (
    {
      wr: () => `${k} ${KG} × ${R}`,
      bw: () => `${any ? k + ' ' + KG : isBand(e) ? 'Band' : 'Körpergewicht'} × ${R}`,
      iso: () => formatPair(s.s, s.sR) + ' s' + (any ? ` mit ${k} ${KG}` : ''),
      jump: () => `${s.cm} cm × ${R}`,
      cardio: () =>
        [
          `${formatNumber(s.min)} min`,
          s.km && `${formatNumber(s.km)} km`,
          formatPace(e, s),
          s.hm && `${formatNumber(s.hm)} Höhenmeter`,
          s.lv && (levelUnit(e) == 'Stufe' ? `Stufe ${formatNumber(s.lv)}` : `${formatNumber(s.lv)} % Steigung`),
        ]
          .filter(Boolean)
          .join(', '),
    }[e.t]() +
    x +
    (s.h ? `, ${s.h} s halten` : '')
  );
}
/* For exercises with three parts the sum counts for records */
export const bestReps = s => (s.rT != null ? s.r + s.rT + s.rW : Math.max(s.r || 0, s.rR || 0));
export const lowestReps = s => Math.min(s.r, s.rR ?? s.r, s.rT ?? s.r, s.rW ?? s.r);
export const shortestHold = s => (s.sR != null ? Math.min(s.s, s.sR) : s.s);
export const workingSets = it => it.sets.filter(s => s.k == 'a');
export function defaultValues(e) {
  const z = e.z || [8, 12];
  return {
    wr: {
      kg:
        e.uni || (e.t == 'wr' && availableLoads(e))
          ? roundLoad(e, e.uni ? 8 : LB ? toKg(45) : 20, e.st || 2.5)
          : LB
            ? toKg(45)
            : 20,
      r: z[0],
    },
    bw: { kg: 0, r: z[0] },
    iso: { kg: 0, s: z[0] },
    jump: { cm: e.weit ? 180 : 50, r: 3 },
    cardio: { min: 20, km: 3, hm: 0, lv: 0 },
  }[e.t];
}
export function makeSet(e, src, k = 'a') {
  const s = { k };
  for (const [f] of fields(e)) s[f] = src?.[f] ?? src?.[baseField(f)] ?? defaultValues(e)[baseField(f)];
  if (e.halt) s.h = src?.h ?? 3;
  return s;
}
/* Implausibly high weight, mostly a forgotten decimal separator. It is compared with the other workouts and with confirmed sets (ok) in this one.
 Nothing is blocked: a question stays below the set until it is answered or the value is changed. Answer: {v weight, b previous, n suggestion} */
export const maxKg = s => Math.max(s.kg ?? 0, s.kgR ?? s.kg ?? 0);
/* Short form for the "Previous" column */
export function formatShort(e, s) {
  const R = formatReps(s),
    T = formatPair(s.s, s.sR) + ' s',
    k = formatPair(s.kg || 0, s.kgR, e.t == 'wr' || isBand(e) ? formatKg : signedKg);
  return {
    wr: () => `${k} × ${R}`,
    bw: () => (s.rT != null && !s.kg ? R : `${k} × ${R}`),
    iso: () => (s.kg || s.kgR ? `${k} × ${T}` : T),
    jump: () => `${s.cm} × ${R}`,
    cardio: () =>
      [s.min, s.km, s.hm || s.lv]
        .filter((x, i) => i < 2 || x)
        .map(formatNumber)
        .join(' / '),
  }[e.t]();
}
export const setName = (it, j) =>
  it.sets[j].k == 'a' ? 'Satz ' + it.sets.slice(0, j + 1).filter(s => s.k == 'a').length : SET_KINDS[it.sets[j].k];
export const fieldText = (s, f) => inputNumber(baseField(f) == 'kg' ? fromKg(s[f]) : s[f]);
/* Tapping a finished set first opens the RIR bar, with the bar open it changes the values */
/* Editing a saved workout: runs in the same screen as training. state.w.edit = id in the history, state.w.park = workout running meanwhile.
 For every set o keeps the original and o1 what it looks like filled up: untouched sets are written back unchanged */
export const plainSet = ({ done, kg0, ask, dt, ok, o, o1, ...s }) => s;
/* Number pad */
export const isWhole = f => !['kg', 'min', 'km', 'lv'].includes(baseField(f));
