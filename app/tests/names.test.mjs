// German app with English names. A file of its own, because the language is read only once
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { core, fill, set } from './storage.mjs';

fill({ hist: [{ id: 'w', d: '2026-05-01', dur: 40, items: [{ e: 'bank~h', sets: [set(60, 5, { h: 3 })] }] }], own: [], bw: [], pl: [], vl: [], w: null, set: { lang: 'de', langUe: 'en', langMu: 'en' } });
const { exercise } = await core('exercises'), { groupName, LOCALE, EN } = await core('language'), { WEEK_MUSCLES } = await core('week'), { matchExercise, foldText } = await core('search');
const { MUSCLE_NAMES } = await import('../../prototype/js/data/muscles.js');

test('names are English, the rest of the app stays German', () => {
  assert.deepEqual([exercise('bank').n, exercise('bank~h').n, MUSCLE_NAMES.lat, groupName('Brust')], ['Bench Press', 'Bench Press with hold', 'Lats', 'Chest']);
  assert.deepEqual([exercise('bank').g, LOCALE, EN], ['Brust', 'de-DE', null]); // groups are stored in German
  assert.match(exercise('bank').tips[0], /Schulterblätter/);
  assert.ok(WEEK_MUSCLES.some(x => x.n == 'Quads') && !WEEK_MUSCLES.some(x => x.n == 'Quadrizeps'));
});
test('the search finds both languages', () => {
  for (const s of ['bankdr', 'bench']) assert.ok(matchExercise(exercise('bank'), foldText(s).n.split(' ')), s);
});
