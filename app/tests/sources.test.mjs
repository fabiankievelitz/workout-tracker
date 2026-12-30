// docs/exercise-sources.md has one row per exercise, its letters match the lists in the two documents behind it
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { EXERCISES } from '../../prototype/js/data/exercises.js';

const doc = name => readFileSync(join(import.meta.dirname, '..', '..', 'docs', name), 'utf8').replaceAll('\r', '');
const rows = [...doc('exercise-sources.md').matchAll(/^\| [^|]+ \| `(\w+)` \| (\S) \| ([^|]+) \| (\S) \| ([^|]+) \|$/gm)].map(([, id, muscles, , cues]) => ({ id, muscles, cues }));
/** The IDs in the line below a bullet that starts with this text */
const ids = (text, start) => text.split('\n- **' + start)[1].split('\n')[1].trim().split(' ').sort();
const rated = (column, letter) => rows.filter(r => r[column] == letter).map(r => r.id).sort();

test('every exercise has exactly one row with its sources', () => {
  assert.deepEqual(rows.map(r => r.id).sort(), EXERCISES.map(e => e.id).sort());
});
test('the letters match the other two documents', () => {
  const muscles = doc('muscle-contributions.md'), technique = doc('exercise-technique.md');
  for (const [letter, start] of [['A', 'A,'], ['B', 'B,'], ['C', 'C,'], ['S', 'Stretches'], ['–', 'No measurement']]) assert.deepEqual(rated('muscles', letter), ids(muscles, start), 'muscles ' + letter);
  for (const letter of ['A', 'B']) assert.deepEqual(rated('cues', letter), ids(technique, letter + ','), 'cues ' + letter);
});
