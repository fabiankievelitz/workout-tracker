// Data from older versions and settings in pounds. A file of its own, because the core reads its data only once
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { core, fill, set } from './storage.mjs';

fill({
  hist: [{ id: 's1', d: '2025-01-01', dur: 1, items: [] }, { id: 'w5', d: '2026-05-01', dur: 40, pl: ['p1', 't1'], items: [{ e: 'bank', sets: [set(100, 5)] }] }],
  bw: [], own: [], pl: [{ id: 'p1', n: 'Push', w: 1, t: [{ id: 't1', n: 'Push', items: [] }] }], akt: 'p1', vl: [], w: null, set: { einheit: 'lb', lang: 'en' },
});
const { S } = await core('store'), units = await core('units'), { ex } = await core('exercises');

test('invented sample data of early versions is dropped, own workouts stay', () => assert.deepEqual(S.hist.map(h => h.id), ['w5']));
test('a plan with one day becomes a template', () => {
  assert.deepEqual([S.pl.length, S.vl.map(v => v.n), S.akt, S.hist[0].pl], [0, ['Push'], null, ['vl', 't1']]);
});
test('pounds are only a view, stored in kilograms', () => {
  assert.equal(units.KG, 'lb');
  assert.equal(units.rein(225), 102.05828);
  assert.equal(units.kz(units.rein(225)), '225');
});
test('English names of the exercises', () => assert.equal(ex('bank').n, 'Bench Press'));
