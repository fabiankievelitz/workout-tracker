// Copies the prototype, the single source of the user interface, into the app, fills in the version and replaces the online font with a local one.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { releaseFile } from './version.mjs';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(app, process.argv[2] == 'web' ? 'web' : 'www'); // web: input for web-app.mjs
const html = readFileSync(join(app, '..', 'prototype', 'index.html'), 'utf8');
const online = /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/;
if (!online.test(html)) throw new Error('Font link not found in the prototype');

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
copyFileSync(join(app, 'node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2'), join(www, 'hanken.woff2'));
copyFileSync(join(app, '..', 'prototype', 'body.js'), join(www, 'body.js'));
copyFileSync(join(app, '..', 'prototype', 'licenses.txt'), join(www, 'licenses.txt'));
for (const d of ['images', 'js', 'styles']) cpSync(join(app, '..', 'prototype', d), join(www, d), { recursive: true });
writeFileSync(join(www, 'js', 'data', 'release.js'), releaseFile());
writeFileSync(join(www, 'index.html'), html.replace(online,
  '<style>@font-face{font-family:"Hanken Grotesk";src:url(hanken.woff2) format("woff2");font-weight:100 900}</style>'));
console.log(www + ' updated');
