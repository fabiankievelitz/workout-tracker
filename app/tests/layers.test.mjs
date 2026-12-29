// data < core < ui < pages: a layer only knows itself and the ones below. ui parts reach pages through ui/registry.js
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const js = join(import.meta.dirname, '..', '..', 'prototype', 'js'), layers = ['data', 'core', 'ui', 'pages'];
const files = layers.flatMap(l => readdirSync(join(js, l)).map(f => [l, f, readFileSync(join(js, l, f), 'utf8')]));

test('no layer imports from a higher one', () => {
  const wrong = files.flatMap(([l, f, text]) => [...text.matchAll(/from '\.\.\/(\w+)\//g)].filter(m => layers.indexOf(m[1]) > layers.indexOf(l)).map(m => `${l}/${f} imports from ${m[1]}/`));
  assert.deepEqual(wrong, []);
});
test('data and core do not touch the page', () => {
  assert.deepEqual(files.filter(([l, , text]) => ['data', 'core'].includes(l) && /\b(document\.|innerHTML|querySelector)/.test(text)).map(([l, f]) => l + '/' + f), ['data/english.js']); // translates the page itself
});
