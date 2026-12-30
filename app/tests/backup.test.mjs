// Nothing may get lost: a complete export comes back unchanged, and statistics agree with each other
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { core, fill, set } from './storage.mjs';

const full = {
  hist: [
    { id: 'w1', d: '2026-05-04', dur: 60, pl: ['p1', 't1'], note: 'Shoulder felt fine', items: [
      { e: 'bank', sets: [{ k: 'w', kg: 40, r: 10 }, set(80, 8, { rir: 2 }), { k: 'd', kg: 60, r: 10 }] },
      { e: 'khr', sets: [set(30, 10, { kgR: 28, rR: 9 })] }, { e: 'bank~h', sets: [set(60, 5, { h: 3 })] }] },
    { id: 'w2', d: '2026-05-11', dur: 45, items: [
      { e: 'o1', sets: [set(20, 12)] }, { e: 'hueft', sets: [{ k: 'a', kg: 0, s: 40, kgR: 0, sR: 45 }] }, { e: 'box', sets: [{ k: 'a', cm: 60, r: 5 }] },
      { e: 'lauf', sets: [{ k: 'a', min: 30, km: 5, hm: 120 }] }, { e: 'ruderg', sets: [{ k: 'a', min: 20, km: 5, lv: 6 }] }, { e: 'bank', sets: [set(82.5, 8)] }] },
  ],
  own: [{ id: 'o1', n: 'My machine', g: 'Brust', k: 'ma', t: 'wr', uni: 0, z: [8, 12], st: 2.5, tips: [], v: [], P: ['bm'], Q: ['ts'] }],
  bw: [{ d: '2026-05-01', kg: 80 }, { d: '2026-05-10', kg: 80.5 }], gr: [{ d: '2026-05-01', cm: 180 }],
  pl: [{ id: 'p1', n: 'Plan', w: 3, t: [{ id: 't1', n: 'A', items: [{ e: 'bank', n: 3 }, { e: 'o1', n: 2 }] }, { id: 't2', n: 'B', items: [{ e: 'knie', n: 4 }] }] }], akt: 'p1',
  vl: [{ id: 'v1', n: 'Short', items: [{ e: 'klimm', n: 3 }] }], rest: { bank: 120 }, uni: { khr: 1 }, w: null, set: { lang: 'de' },
};
fill({ hist: [], own: [], bw: [], w: null, set: {} });
const store = await core('store'), { planRestore } = await core('backup'), stats = await core('stats'), sets = await core('sets'), { exercise } = await core('exercises');

test('a complete export comes back unchanged', () => {
  const x = planRestore(JSON.stringify(full));
  for (const [k, v] of Object.entries({ neu: full.hist, own: full.own, bw: full.bw, gr: full.gr, pl: full.pl, vl: full.vl, akt: 'p1', rest: full.rest, uni: full.uni, weg: 0, da: 0 })) assert.deepEqual(x[k], v, k);
});
test('an export that was read counts as a backup up to its newest workout', () => {
  const until = hist => { store.setState({ ...store.newState(), hist }); return planRestore(JSON.stringify(full)).until; };
  const other = d => ({ id: 'w9', d, dur: 30, items: [{ e: 'bank', sets: [set(80, 8)] }] });
  assert.equal(until([]), '2026-05-11');
  assert.equal(until([full.hist[0], other('2026-05-20')]), '2026-05-11'); // newer ones are still open
  assert.equal(until([other('2026-05-05')]), null); // in no export
  store.setState(store.newState());
  assert.equal(planRestore('{"hist":[]}').until, null);
});
test('reading the same export twice adds nothing', () => {
  store.setState({ ...store.newState(), ...structuredClone(full) });
  const x = planRestore(JSON.stringify(full));
  assert.deepEqual([x.neu, x.own, x.bw, x.gr, x.pl, x.vl, x.da], [[], [], [], [], [], [], 2]);
});
test('damaged and manipulated exports do no harm', () => {
  for (const t of ['', '[]', '{}', '{"hist":5}', 'null']) assert.throws(() => planRestore(t), /kein Export/);
  store.setState(store.newState());
  const bad = planRestore(JSON.stringify({ hist: [{ id: 'x', d: '2026-02-31', items: [] }, { id: '<b>', d: '2026-02-01', items: [{ e: 'bank', sets: [{}] }] }, null, 7], own: [{ id: '__proto__', n: 'x', t: 'wr' }, { id: 'bank', n: 'x', t: 'wr' }], bw: [{ d: '2026-05-01', kg: 1e9 }, { d: 'x', kg: 80 }], pl: [{ id: 'p', t: 'no' }], vl: [{}], rest: { a: -1, b: 'x' }, uni: [1], akt: 'p' }));
  assert.deepEqual([bad.neu, bad.own, bad.bw, bad.pl, bad.vl, bad.akt, bad.rest], [[], [], [], [], [], null, {}]);
  assert.throws(() => planRestore(JSON.stringify({ hist: [{ id: 'x', d: '2026-02-01', items: [{ e: 'fromthefuture', sets: [{ kg: 1, r: 1 }] }] }] })), /zuerst die App aktualisieren/);
});
test('number of records in the list equals the records of the workout', () => {
  store.setState({ ...store.newState(), ...structuredClone(full) });
  const n = stats.recordCounts();
  assert.deepEqual(store.state.hist.map(h => n.get(h)), store.state.hist.map(h => stats.recordsOf(h).length));
  assert.ok(n.get(store.state.hist[1]) >= 2);
});
test('averages per week and month start on the right day', () => {
  const p = [{ d: '2026-05-04', v: 10 }, { d: '2026-05-10', v: 20 }, { d: '2026-05-11', v: 40 }, { d: '2026-06-01', v: 80 }];
  assert.deepEqual(stats.averageBy(p, 'w'), [{ d: '2026-05-04', v: 15 }, { d: '2026-05-11', v: 40 }, { d: '2026-06-01', v: 80 }]);
  assert.deepEqual(stats.averageBy(p, 'm').map(x => [x.d, Math.round(x.v)]), [['2026-05-01', 23], ['2026-06-01', 80]]);
  assert.equal(stats.averageBy(p, 'e'), p);
});
test('every kind of exercise can be started, entered and shown', () => {
  for (const id of ['bank', 'klimm', 'khr', 'hang', 'hueft', 'box', 'lauf', 'schwimm', 'ruderg', 'bank~h', 'o1']) {
    const e = exercise(id), s = sets.makeSet(e, sets.defaultValues(e));
    for (const [f] of sets.fields(e)) assert.equal(typeof s[f], 'number', id + ' ' + f);
    for (const t of [sets.formatSet(e, s), sets.formatShort(e, s)]) assert.ok(t && !/undefined|NaN|null/.test(t), id + ': ' + t);
    for (const [f] of sets.fields(e)) assert.ok(sets.fields(e).some(x => x[0] == f) && sets.columns(e).length, id);
  }
});
test('switching between together and per side and back changes nothing', () => {
  for (const id of ['khr', 'bank', 'hang']) {
    const e = exercise(id), s = id == 'hang' ? { k: 'a', kg: 0, s: 40 } : set(40, 10);
    assert.deepEqual(sets.convertSets(e, sets.convertSets(e, [s], 1), 0), [s], id);
  }
});
