import { builtIn } from '../data/exercises.js';
import { GROUPS, MUSCLE_NAMES } from '../data/muscles.js';
import { GEAR_NAMES } from '../data/equipment.js';
import { MEASUREMENTS, TYPES } from '../data/labels.js';
import { parseDate, isoDate, byDate, daysAgo } from './format.js';
import { MAX_NAME, MAX_NOTE, MAX_SETS } from './limits.js';
import { settings } from './settings.js';
import { daysBetween } from './week.js';
import { state, isDemo, addThirdLevel, splitSingleDayPlans } from './store.js';
import { baseId } from './exercises.js';
import { baseField, fields } from './sets.js';
import { IMPORT_MODES } from './strong-import.js';

/* What an export would add. Everything from the file is checked and rebuilt, because IDs and numbers later appear unescaped in the page */
export function planRestore(text) {
  let x;
  try {
    x = JSON.parse(text);
  } catch {}
  if (!x || !Array.isArray(x.hist)) throw Error('Das ist kein Export, den die App lesen kann.');
  const L = v => (Array.isArray(v) ? v.filter(y => y && typeof y == 'object') : []),
    O = v => Object.entries(v && typeof v == 'object' ? v : {}),
    z = v => typeof v == 'number' && isFinite(v),
    id = v => typeof v == 'string' && /^[\w~-]{1,60}$/.test(v) && !(v in {}),
    isDay = v => typeof v == 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && isoDate(parseDate(v)) == v,
    str = v => (Array.isArray(v) ? v.filter(m => Object.hasOwn(MUSCLE_NAMES, m)) : []);
  const b = state,
    da = new Set(b.own.map(o => o.id)),
    own = L(x.own)
      .filter(o => id(o.id) && typeof o.n == 'string' && o.n.trim() && Object.hasOwn(TYPES, o.t) && !builtIn(o.id))
      .map(o => ({
        id: o.id,
        n: o.n.trim().slice(0, MAX_NAME),
        g: GROUPS.includes(o.g) ? o.g : 'Athletik',
        k: Object.hasOwn(GEAR_NAMES, o.k) ? o.k : '',
        t: o.t,
        uni: o.uni ? 1 : 0,
        z: Array.isArray(o.z) && o.z.length == 2 && o.z.every(z) ? o.z : o.t == 'iso' ? [30, 60] : [8, 12],
        st: z(o.st) && o.st > 0 ? o.st : 2.5,
        tips: [],
        v: [],
        P: str(o.P),
        Q: str(o.Q),
        ...(o.T && { T: str(o.T) }),
        ...(o.weg && { weg: 1 }),
        ...(builtIn(o.bild) && { bild: o.bild }),
      }))
      .map(addThirdLevel);
  const E = i => builtIn(baseId(i)) || b.own.concat(own).find(o => o.id == baseId(i)),
    toSet = (e, s) => {
      const n = { k: ['w', 'd', 'p'].includes(s.k) ? s.k : 'a' };
      for (const f of ['kg', 'kgR', 'r', 'rR', 'rT', 'rW', 's', 'sR', 'cm', 'min', 'km', 'hm', 'lv', 'rir', 'h'])
        if (z(s[f])) n[f] = s[f];
      for (const [f] of fields(e)) if (f == baseField(f)) n[f] ??= 0;
      return n;
    };
  let dropped = 0;
  const W = L(x.hist)
    .filter(h => !isDemo(h))
    .flatMap(h => {
      const items = L(h.items).filter(i => id(i.e) && L(i.sets).length);
      if (!id(h.id) || !isDay(h.d) || !items.length) {
        dropped++;
        return [];
      }
      if (items.some(i => !E(i.e)))
        throw Error('Die Datei enthält Übungen, die diese Version nicht kennt. Bitte zuerst die App aktualisieren.');
      return [
        {
          id: h.id,
          d: h.d,
          ...(h.lose ? { lose: 1 } : { dur: z(h.dur) ? Math.max(1, Math.round(h.dur)) : 1 }),
          items: items.map(i => ({ e: i.e, sets: L(i.sets).map(s => toSet(E(i.e), s)) })),
          ...(Array.isArray(h.pl) && h.pl.length == 2 && h.pl.every(id) && { pl: h.pl.slice() }),
          ...(typeof h.note == 'string' && h.note.trim() && { note: h.note.trim().slice(0, MAX_NOTE) }),
        },
      ];
    });
  const known = new Set(b.hist.map(h => h.id)),
    inFile = new Set(W.map(h => h.id)),
    newest = W.map(h => h.d)
      .sort()
      .at(-1),
    newWorkouts = [...new Map(W.filter(h => !known.has(h.id)).map(h => [h.id, h])).values()].sort(byDate),
    measured = k => {
      const { f, min, max } = MEASUREMENTS[k],
        days = new Set((b[k] || []).map(y => y.d));
      return [
        ...new Map(
          L(x[k])
            .filter(y => !y.demo && isDay(y.d) && !days.has(y.d) && y[f] >= min && y[f] <= max && z(y[f]))
            .map(y => [y.d, { d: y.d, [f]: y[f] }]),
        ).values(),
      ];
    };
  const clamp = (v, a, b) => (z(v) ? Math.max(a, Math.min(b, Math.round(v))) : a),
    name = v => (typeof v == 'string' && v.trim().slice(0, MAX_NAME)) || 'Plan',
    PL = new Set(['vl', 'fv', ...b.pl.map(p => p.id)]),
    VL = new Set(b.vl.map(v => v.id)),
    tag1 = t => ({
      id: t.id,
      n: name(t.n),
      items: L(t.items)
        .filter(i => id(i.e) && E(i.e))
        .map(i => ({ e: i.e, n: clamp(i.n, 1, MAX_SETS) })),
    }),
    pl = L(x.pl)
      .filter(p => id(p.id) && !PL.has(p.id) && PL.add(p.id))
      .map(p => ({
        id: p.id,
        n: name(p.n),
        w: clamp(p.w, 1, 14),
        t: L(p.t)
          .filter((t, i, a) => id(t.id) && a.findIndex(y => y.id == t.id) == i)
          .slice(0, 14)
          .map(tag1),
      }))
      .filter(p => p.t.length);
  return {
    ...splitSingleDayPlans(
      {
        pl,
        akt: pl.some(p => p.id == x.akt) ? x.akt : null,
        vl: L(x.vl)
          .filter(v => id(v.id) && !VL.has(v.id) && VL.add(v.id))
          .map(tag1),
      },
      newWorkouts,
    ),
    neu: newWorkouts,
    /* The file is a backup up to its newest workout, unless this device has older ones that are not in it */
    until: newest && b.hist.every(h => h.d > newest || inFile.has(h.id)) ? newest : null,
    da: W.length - new Set(newWorkouts.map(h => h.id)).size,
    weg: dropped,
    own: own.filter(o => !da.has(o.id)),
    bw: measured('bw'),
    gr: measured('gr'),
    rest: Object.fromEntries(O(x.rest).filter(([k, v]) => id(k) && z(v) && v >= 0)),
    uni: Object.fromEntries(
      O(x.uni)
        .filter(([k]) => builtIn(k))
        .map(([k, v]) => [k, v ? 1 : 0]),
    ),
    impz: Object.fromEntries(
      O(x.impz)
        .filter(([, v]) => v && (v.z === '' || (id(v.z) && E(v.z))))
        .map(([k, v]) => [
          k,
          { z: v.z, m: Object.hasOwn(IMPORT_MODES, v.m) ? v.m : v.m == 'teile' ? v.m : '', weg: v.weg ? 1 : undefined },
        ]),
    ),
  };
}

/* Reminder of the export: with 5 workouts or more that are in no export, and the last export (settings.export) 30 days ago or more.
   Without any export the first workout counts. "Later" pauses it for 14 days (settings.spaeter). Returns the number of workouts and whether there was an export */
export const REMIND = { workouts: 5, days: 30, pause: 14 };
export function backupReminder() {
  const last = settings.export,
    today = daysAgo(0),
    open = state.hist.filter(h => !last || h.d > last);
  if (!settings.erinnern || open.length < REMIND.workouts || settings.spaeter > today) return null;
  return daysBetween(last || open[0].d, today) >= REMIND.days ? { n: open.length, last } : null;
}
