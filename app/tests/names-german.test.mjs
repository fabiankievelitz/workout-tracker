// English app with German names
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { core, fill } from './storage.mjs';

fill({ hist: [], own: [], bw: [], pl: [], vl: [], w: null, set: { lang: 'en', langUe: 'de', langMu: 'de' } });
const { exercise, allExercises } = await core('exercises'), { EN, groupName } = await core('language');
const { GROUPS, MUSCLE_NAMES } = await import('../../prototype/js/data/muscles.js');

test('the translation leaves German names alone, also inside other texts', () => {
  const names = [...allExercises().map(e => e.n), ...GROUPS.map(groupName), ...Object.values(MUSCLE_NAMES)];
  assert.deepEqual(names.filter(n => EN.t(n) != n), []);
  assert.equal(EN.t('Bankdrücken entfernt'), 'Bankdrücken removed');
  assert.equal(EN.t(exercise('bank~h').n), 'Bankdrücken mit Halten');
  assert.match(exercise('bank').tips[0], /shoulder blades/);
});
