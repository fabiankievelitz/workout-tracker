import { ex0 } from '../data/exercises.js';
import { GR, ST } from '../data/muscles.js';
import { GRT } from '../data/equipment.js';
import { MESS, TYPES } from '../data/labels.js';
import { day, iso, nachTag } from './format.js';
import { NMAX, NOTL, SMAX } from './limits.js';
import { S, istDemo, stufe3, trennen } from './store.js';
import { ohne } from './exercises.js';
import { bs, fields } from './sets.js';
import { IMPM } from './strong-import.js';

export function sichPlan(text) {
  let x;
  try {
    x = JSON.parse(text);
  } catch {}
  if (!x || !Array.isArray(x.hist)) throw Error('Das ist kein Export, den die App lesen kann.');
  const L = v => (Array.isArray(v) ? v.filter(y => y && typeof y == 'object') : []),
    O = v => Object.entries(v && typeof v == 'object' ? v : {}),
    z = v => typeof v == 'number' && isFinite(v),
    id = v => typeof v == 'string' && /^[\w~-]{1,60}$/.test(v) && !(v in {}),
    tag = v => typeof v == 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && iso(day(v)) == v,
    str = v => (Array.isArray(v) ? v.filter(m => Object.hasOwn(ST, m)) : []);
  const b = S,
    da = new Set(b.own.map(o => o.id)),
    own = L(x.own)
      .filter(o => id(o.id) && typeof o.n == 'string' && o.n.trim() && Object.hasOwn(TYPES, o.t) && !ex0(o.id))
      .map(o => ({
        id: o.id,
        n: o.n.trim().slice(0, NMAX),
        g: GR.includes(o.g) ? o.g : 'Athletik',
        k: Object.hasOwn(GRT, o.k) ? o.k : '',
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
        ...(ex0(o.bild) && { bild: o.bild }),
      }))
      .map(stufe3);
  const E = i => ex0(ohne(i)) || b.own.concat(own).find(o => o.id == ohne(i)),
    satz = (e, s) => {
      const n = { k: ['w', 'd', 'p'].includes(s.k) ? s.k : 'a' };
      for (const f of ['kg', 'kgR', 'r', 'rR', 'rT', 'rW', 's', 'sR', 'cm', 'min', 'km', 'rir', 'h'])
        if (z(s[f])) n[f] = s[f];
      for (const [f] of fields(e)) if (f == bs(f)) n[f] ??= 0;
      return n;
    };
  let weg = 0;
  const W = L(x.hist)
    .filter(h => !istDemo(h))
    .flatMap(h => {
      const items = L(h.items).filter(i => id(i.e) && L(i.sets).length);
      if (!id(h.id) || !tag(h.d) || !items.length) {
        weg++;
        return [];
      }
      if (items.some(i => !E(i.e)))
        throw Error('Die Datei enthält Übungen, die diese Version nicht kennt. Bitte zuerst die App aktualisieren.');
      return [
        {
          id: h.id,
          d: h.d,
          dur: z(h.dur) ? Math.max(1, Math.round(h.dur)) : 1,
          items: items.map(i => ({ e: i.e, sets: L(i.sets).map(s => satz(E(i.e), s)) })),
          ...(Array.isArray(h.pl) && h.pl.length == 2 && h.pl.every(id) && { pl: h.pl.slice() }),
          ...(typeof h.note == 'string' && h.note.trim() && { note: h.note.trim().slice(0, NOTL) }),
        },
      ];
    });
  const hat = new Set(b.hist.map(h => h.id)),
    neu = [...new Map(W.filter(h => !hat.has(h.id)).map(h => [h.id, h])).values()].sort(nachTag),
    mess = k => {
      const { f, min, max } = MESS[k],
        tage = new Set((b[k] || []).map(y => y.d));
      return [
        ...new Map(
          L(x[k])
            .filter(y => !y.demo && tag(y.d) && !tage.has(y.d) && y[f] >= min && y[f] <= max && z(y[f]))
            .map(y => [y.d, { d: y.d, [f]: y[f] }]),
        ).values(),
      ];
    };
  const zahl = (v, a, b) => (z(v) ? Math.max(a, Math.min(b, Math.round(v))) : a),
    name = v => (typeof v == 'string' && v.trim().slice(0, NMAX)) || 'Plan',
    PL = new Set(['vl', 'fv', ...b.pl.map(p => p.id)]),
    VL = new Set(b.vl.map(v => v.id)),
    tag1 = t => ({
      id: t.id,
      n: name(t.n),
      items: L(t.items)
        .filter(i => id(i.e) && E(i.e))
        .map(i => ({ e: i.e, n: zahl(i.n, 1, SMAX) })),
    }),
    pl = L(x.pl)
      .filter(p => id(p.id) && !PL.has(p.id) && PL.add(p.id))
      .map(p => ({
        id: p.id,
        n: name(p.n),
        w: zahl(p.w, 1, 14),
        t: L(p.t)
          .filter((t, i, a) => id(t.id) && a.findIndex(y => y.id == t.id) == i)
          .slice(0, 14)
          .map(tag1),
      }))
      .filter(p => p.t.length);
  return {
    ...trennen(
      {
        pl,
        akt: pl.some(p => p.id == x.akt) ? x.akt : null,
        vl: L(x.vl)
          .filter(v => id(v.id) && !VL.has(v.id) && VL.add(v.id))
          .map(tag1),
      },
      neu,
    ),
    neu,
    da: W.length - new Set(neu.map(h => h.id)).size,
    weg,
    own: own.filter(o => !da.has(o.id)),
    bw: mess('bw'),
    gr: mess('gr'),
    rest: Object.fromEntries(O(x.rest).filter(([k, v]) => id(k) && z(v) && v >= 0)),
    uni: Object.fromEntries(
      O(x.uni)
        .filter(([k]) => ex0(k))
        .map(([k, v]) => [k, v ? 1 : 0]),
    ),
    impz: Object.fromEntries(
      O(x.impz)
        .filter(([, v]) => v && (v.z === '' || (id(v.z) && E(v.z))))
        .map(([k, v]) => [
          k,
          { z: v.z, m: Object.hasOwn(IMPM, v.m) ? v.m : v.m == 'teile' ? v.m : '', weg: v.weg ? 1 : undefined },
        ]),
    ),
  };
}
