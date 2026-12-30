// The lists of exercises, images, plans and translations have to fit together
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { core, fill } from './storage.mjs';

fill({ hist: [], own: [], bw: [], pl: [], vl: [], w: null, set: { lang: 'de' } });
const { EXERCISES, builtIn } = await import('../../prototype/js/data/exercises.js'), { GROUPS, MUSCLE_NAMES, MUSCLE_TREE, MUSCLE_VOLUME } = await import('../../prototype/js/data/muscles.js');
const { GEAR, GEAR_NAMES } = await import('../../prototype/js/data/equipment.js'), { TYPES } = await import('../../prototype/js/data/labels.js'), { READY_PLANS, HARD_EXERCISES, FIRST_TEMPLATES } = await import('../../prototype/js/data/plans.js');
const { PROGRESSIONS, PROGRESSION_STEPS, VARIANTS } = await import('../../prototype/js/data/progressions.js'), { STRONG_NAMES } = await import('../../prototype/js/data/strong-names.js'), { ENGLISH } = await import('../../prototype/js/data/english.js');
const prototype = join(import.meta.dirname, '..', '..', 'prototype'), images = new Set(readdirSync(join(prototype, 'images')));
const { findTemplate } = await core('plans');
const none = (L, what) => assert.deepEqual([...L], [], what);

test('exercises: ids once, known type, group, equipment and muscles', () => {
  const ids = EXERCISES.map(e => e.id);
  none(ids.filter((x, i) => ids.indexOf(x) != i), 'ids used twice');
  none(EXERCISES.filter(e => !Object.hasOwn(TYPES, e.t) || !GROUPS.includes(e.g) || !e.n?.trim()).map(e => e.id), 'type, group or name');
  none(EXERCISES.flatMap(e => [...(e.P || []), ...(e.Q || []), ...(e.T || [])].filter(m => !MUSCLE_NAMES[m]).map(m => e.id + ' ' + m)), 'unknown muscles');
  none(EXERCISES.filter(e => ['wr', 'bw'].includes(e.t) && !e.P?.length).map(e => e.id), 'strength exercises without a main muscle');
  none(Object.keys(GEAR).filter(id => !builtIn(id)), 'equipment for unknown exercises');
  none(Object.values(GEAR).flat().filter(k => !GEAR_NAMES[k]), 'unknown equipment');
});
test('names of exercises are unique in both languages', () => {
  for (const names of [EXERCISES.map(e => e.n), EXERCISES.map(e => ENGLISH.ex[e.id]?.n)]) none(names.filter((n, i) => names.indexOf(n) != i));
});
test('muscles: tree, names and volumes cover the same ones', () => {
  const inTree = Object.values(MUSCLE_TREE).flat().flatMap(x => (x[2] ? x[2].map(y => y[0]) : [x[0]])).sort();
  assert.deepEqual(inTree, Object.keys(MUSCLE_NAMES).sort());
  assert.deepEqual(Object.keys(MUSCLE_VOLUME).sort(), inTree);
});
test('every image the app asks for exists, and none is left over', () => {
  const window = {}; new Function('window', readFileSync(join(prototype, 'body.js'), 'utf8') + ';window.FOTO ??= typeof FOTO == "undefined" ? undefined : FOTO')(window);
  const steps = PROGRESSIONS.flat().map(i => (PROGRESSION_STEPS[i]?.[2] || i + '-a') + '.webp');
  const wanted = new Set([...Object.entries(window.FOTO).flatMap(([id, [, keys, names]]) => { assert.equal(keys.length, names.length, id); return [id + '.webp', ...[...keys].map(k => `${id}-${k}.webp`)]; }), ...steps]);
  none(EXERCISES.filter(e => !window.FOTO[e.bild || e.id]).map(e => e.id), 'without images');
  none([...wanted].filter(f => !images.has(f)), 'missing');
  none([...images].filter(f => f.endsWith('.webp') && !wanted.has(f)), 'left over');
});
test('plans, progressions and names from Strong only use exercises that exist', () => {
  none(READY_PLANS.flatMap(p => p.t.flatMap(t => t.items)).filter(i => !builtIn(i.e) || !(i.n > 0)).map(i => i.e));
  none(FIRST_TEMPLATES.filter(id => !findTemplate('fv', id)));
  none([...HARD_EXERCISES, ...VARIANTS.flat(), ...Object.values(STRONG_NAMES)].filter(id => !builtIn(String(id).split('_')[0])));
  none(PROGRESSIONS.flat().filter(id => !builtIn(id.split('_')[0]) && !PROGRESSION_STEPS[id]));
});
test('English: every exercise with as many cues and variations as in German', () => {
  none(EXERCISES.filter(e => !ENGLISH.ex[e.id]).map(e => e.id), 'not translated');
  none(EXERCISES.filter(e => (e.tips || []).length != ENGLISH.ex[e.id].tips.length || (e.v || []).length != ENGLISH.ex[e.id].v.length).map(e => e.id), 'another number');
  none(Object.keys(ENGLISH.ex).filter(id => !builtIn(id)), 'translation of unknown exercises');
});
test('English: no text translated in two ways, placeholders kept', () => {
  const src = readFileSync(join(prototype, 'js/data/english.js'), 'utf8').replaceAll('\r', ''), txt = src.slice(src.indexOf('const TXT = `') + 13); // from the first text on
  const seen = new Map(), twice = [], holes = [];
  for (const l of txt.slice(0, txt.indexOf('`;')).split('\n')) {
    const i = l.indexOf(' = '), [a, b] = [l.slice(0, i), l.slice(i + 3)];
    if (seen.has(a)) twice.push(a + (seen.get(a) == b ? ' (same)' : ''));
    if ((a.match(/\{\}/g) || []).length != (b.match(/\{\}/g) || []).length) holes.push(a);
    seen.set(a, b);
  }
  none(twice); none(holes);
});
