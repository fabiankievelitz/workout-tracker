import { builtIn } from '../data/exercises.js';
import { STRONG_NAMES, STRONG_PATTERNS } from '../data/strong-names.js';
import { setCount } from './format.js';
import { KG, formatKg } from './units.js';
import { MAX_NAME } from './limits.js';
import { state } from './store.js';
import { allExercises, exercise } from './exercises.js';

export function parseCsv(t) {
  const z = [];
  let r = [''],
    q = 0;
  t = t.replace(/^\uFEFF/, '');
  const tr = /^[^\n,;]*;/.test(t) ? ';' : ',';
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c != '"') r[r.length - 1] += c;
      else if (t[i + 1] == '"') {
        r[r.length - 1] += c;
        i++;
      } else q = 0;
    } else if (c == '"') q = 1;
    else if (c == tr) r.push('');
    else if (c == '\n') {
      z.push(r);
      r = [''];
    } else if (c != '\r') r[r.length - 1] += c;
  }
  if (r.length > 1) z.push(r);
  return z;
}
/* Reads a Strong export: one set per row. Returns workouts with the names from Strong */
export function parseStrong(text) {
  const [kopf = [], ...z] = parseCsv(text),
    sp = n => kopf.indexOf(n),
    lb = sp('Weight (lbs)') >= 0,
    K = {
      d: sp('Date'),
      dur: sp('Workout Duration (s)'),
      e: sp('Exercise'),
      k: sp('Set'),
      kg: lb ? sp('Weight (lbs)') : sp('Weight (kg)'),
      r: sp('Reps'),
      rpe: sp('RPE'),
      m: sp('Distance (m)'),
      s: sp('Duration (s)'),
      p: sp('Rest Timer (s)'),
    };
  if ([K.d, K.e, K.k, K.kg, K.r].some(i => i < 0)) throw Error('Das ist kein Strong-Export, den die App lesen kann.');
  const W = new Map(),
    rest = {};
  let dropped = 0;
  for (const x of z.sort((a, b) => (a[K.d] < b[K.d] ? -1 : a[K.d] > b[K.d] ? 1 : 0))) {
    const v = k => (K[k] < 0 ? 0 : +x[K[k]] || 0),
      d = x[K.d] || '',
      n0 = (x[K.e] || '').trim().slice(0, MAX_NAME).trim(),
      n = n0 in {} ? `„${n0}“` : n0 /* like __proto__: not usable as a key */,
      kg = Math.round(v('kg') * (lb ? 0.45359237 : 1) * 100) / 100,
      k = x[K.k];
    if (!/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(d) || !n || !/^(\d+|[WDF])$/.test(k) || !(v('r') || v('s') || v('m'))) {
      dropped++;
      continue;
    }
    const id = 'strong-' + d.replace(/\D/g, '');
    let w = W.get(id);
    if (!w) W.set(id, (w = { id, d: d.slice(0, 10), dur: Math.max(1, Math.round(v('dur') / 60)), items: [] }));
    if (w.items.at(-1)?.n != n) w.items.push({ n, sets: [] });
    const rpe = v('rpe');
    w.items.at(-1).sets.push({
      k: { W: 'w', D: 'd' }[k] || 'a',
      kg,
      r: v('r'),
      s: v('s'),
      km: v('m') / 1000,
      ...(rpe >= 6 ? { rir: Math.min(4, Math.round(10 - rpe)) } : k == 'F' ? { rir: 0 } : {}),
    });
    if (v('p')) rest[n] = v('p');
  }
  return { w: [...W.values()], rest, weg: dropped };
}
/* Plan per name from the file: ziel = exercise here, '' = create an own one (roh), mod = conversion, weg = do not import.
 If something is ambiguous, frage and opt hold the options, and w stays open until one is chosen */
export const importFits = (e, s) =>
  e.t == 'iso' ? s.every(x => x.s) : e.t == 'cardio' ? s.every(x => x.s || x.km) : e.t != 'jump' && s.every(x => x.r);
export const IMPORT_MODES = {
  s1: x => ({ ...x, s: x.r }),
  s10: x => ({ ...x, s: x.r * 10 }),
  plus: x => ({ ...x, kg: Math.abs(x.kg) }),
};
export function planImport(text) {
  const f = parseStrong(text),
    known = new Set(state.hist.map(h => h.id)),
    newWorkouts = f.w.filter(w => !known.has(w.id)),
    L = {};
  newWorkouts.forEach(w => w.items.forEach(i => (L[i.n] ??= []).push(...i.sets)));
  const N = Object.entries(L).map(([n, s]) => {
    const e = builtIn(STRONG_NAMES[n.toLowerCase()]),
      own = state.own.find(o => o.n.toLowerCase() == n.toLowerCase()),
      v = builtIn(STRONG_PATTERNS.find(x => x[0].test(n))?.[1]),
      max = Math.max(...s.map(x => x.kg)),
      min = Math.min(...s.map(x => x.kg)),
      b = e || v,
      t = s.some(x => x.km) ? 'cardio' : s.some(x => x.s) && !s.some(x => x.r) ? 'iso' : max > 0 ? 'wr' : 'bw',
      raw = {
        n: e ? e.n + ' (Wiederholungen)' : n,
        g: b?.g || 'Athletik',
        P: b?.P || [],
        Q: b?.Q || [],
        T: b?.T || [],
        t,
        uni: 0,
        z: t == 'iso' ? [30, 60] : [8, 12],
        st: 2.5,
        tips: [],
        v: [],
        ...(b && { bild: b.id }),
      },
      x = {
        n,
        s: s.length,
        roh: raw,
        geht: allExercises()
          .filter(e => importFits(e, s))
          .map(e => e.id),
        ziel: '',
        mod: '',
      },
      r = s.map(x => x.r),
      repsText = Math.min(...r) == Math.max(...r) ? r[0] : Math.min(...r) + ' bis ' + Math.max(...r),
      da = state.impz?.[n];
    if (e?.t == 'iso' && !importFits(e, s)) {
      x.frage = `In Strong steht nur eine Zahl (${repsText}), keine Zeit. Was bedeutet sie?`;
      x.opt = [
        { l: 'Sekunden', ziel: e.id, mod: 's1' },
        { l: 'Mal 10 Sekunden', ziel: e.id, mod: 's10' },
        { l: 'Wiederholungen', ziel: own?.id || '' },
      ];
    } else if (e?.id == 'dip' && max > 60) {
      x.frage = `Bis ${formatKg(max)} ${KG}: Maschine oder Zusatzgewicht am Körper?`;
      x.opt = [
        { l: 'Dips an der Maschine', ziel: 'dipm' },
        { l: 'Dips mit Zusatzgewicht', ziel: 'dip' },
      ];
    } else if (e?.t == 'bw' && min < 0) {
      x.frage = `In Strong steht ${formatKg(min)} ${KG}. War das Hilfe oder Zusatzgewicht?`;
      x.opt = [
        { l: 'Hilfe, macht es leichter', ziel: e.id },
        { l: 'Zusatzgewicht', ziel: e.id, mod: 'plus' },
      ];
    } else if (e && importFits(e, s)) x.ziel = e.id;
    else if (own && importFits(own, s)) x.ziel = own.id;
    else if (v?.teile && newWorkouts.every(w => w.items.every(i => i.n != n || i.sets.length % 3 == 0))) {
      x.frage = `Hat in Strong ${setCount(s.length)} (${r.join(', ')} Wdh.). Hier hat ein Satz drei Zahlen, für ${v.teile.join(', ')}. Wie sind deine gemeint?`;
      x.opt = [
        { l: 'Drei Zeilen sind ein Satz', ziel: v.id, mod: 'teile' },
        { l: 'Jede Zeile ist ein Satz', ziel: v.id },
        { l: 'Als eigene Übung anlegen', ziel: '' },
      ];
    } else {
      const p = v && importFits(v, s);
      x.frage = p ? 'Selbst benannte Übung. Ist das diese hier?' : 'Diese Übung kennt die App nicht.';
      if (!p) {
        raw.bild = undefined;
        raw.P = [];
        raw.Q = [];
        raw.T = [];
      }
      x.opt = [...(p ? [{ l: v.n, ziel: v.id }] : []), { l: 'Als eigene Übung anlegen', ziel: '' }];
    }
    x.opt?.push({ l: 'Nicht übernehmen', weg: 1 });
    if (da && (da.weg || da.z === '' || exercise(da.z))) {
      const k = x.opt?.findIndex(o => (o.weg ? da.weg : o.ziel == da.z && (o.mod || '') == da.m)) ?? -1;
      if (k >= 0) chooseOption(x, k);
      else {
        if (x.opt) x.w = -1;
        x.ziel = da.z;
        x.mod = da.m;
        x.weg = da.weg;
      }
    }
    return x;
  });
  return { ...f, neu: newWorkouts, ...longWorkouts(newWorkouts), N: N.sort((a, b) => !!b.opt - !!a.opt || b.s - a.s) };
}
/* Forgot to finish: workouts longer than double the usual duration (median). mittel = average of all others, dw = chosen option */
export function longWorkouts(newWorkouts) {
  const da = state.hist.filter(h => !h.lose).map(h => h.dur),
    D = newWorkouts
      .map(w => w.dur)
      .concat(da)
      .sort((a, b) => a - b),
    limit = 2 * D[D.length >> 1],
    ok = D.filter(d => d <= limit);
  return {
    lang: D.length < 4 ? [] : newWorkouts.filter(w => w.dur > limit).map(w => ({ w, alt: w.dur })),
    mittel: Math.round(ok.reduce((a, b) => a + b, 0) / ok.length),
  };
}
export const formatLongTime = m =>
  m >= 2880 ? Math.round(m / 1440) + ' Tage' : m >= 300 ? Math.round(m / 60) + ' Stunden' : m + ' min';
export function chooseOption(x, k) {
  const o = x.opt[k];
  x.w = k;
  x.ziel = o.ziel || '';
  x.mod = o.mod || '';
  x.weg = o.weg;
}
