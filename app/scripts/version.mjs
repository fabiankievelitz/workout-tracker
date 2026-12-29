// Version number and update notes. Single source: CHANGELOG.md (German twin: CHANGELOG.de.md), the top section is the version of the current code.
// Usage: node app/scripts/version.mjs number | notes | check | new
//   number  prints the version, notes prints the text for the release page
//   check   validates both files: format, descending numbers, same versions and number of lines
//   new     fails if this version is already published (tag exists on GitHub)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = join(import.meta.dirname, '..', '..'), read = p => readFileSync(join(root, p), 'utf8').replaceAll('\r\n', '\n');
const code = v => v.split('.').reduce((s, x, i) => s + x * [10000, 100, 1][i], 0); // same as versionCode in app/android/app/build.gradle

function sections(file) {
  const V = read(file).split(/^## /m).slice(1).map(t => { const [v, ...lines] = t.split('\n'); return [v.trim(), lines.filter(x => x.startsWith('- ')).map(x => x.slice(2).trim())]; });
  if (!V.length) throw new Error(`${file} has no version`);
  V.forEach(([v, lines], i) => {
    if (!/^\d+\.\d{1,2}(\.\d{1,2})?$/.test(v)) throw new Error(`${file}: "${v}" is not a version number like 0.2 or 0.2.1`);
    if (!lines.length) throw new Error(`${file}: version ${v} has no notes`);
    if (i && code(v) >= code(V[i - 1][0])) throw new Error(`${file}: ${V[i - 1][0]} is above ${v} but not higher`);
  });
  return V;
}
/* [[number, [English notes], [German notes]]], newest first */
export function versions() {
  const en = sections('CHANGELOG.md'), de = sections('CHANGELOG.de.md');
  en.forEach(([v, lines], i) => { if (de[i]?.[0] != v || de[i][1].length != lines.length) throw new Error(`CHANGELOG.de.md does not match CHANGELOG.md at version ${v}: same versions and one line per note`); });
  if (de.length != en.length) throw new Error('CHANGELOG.de.md has more versions than CHANGELOG.md');
  return en.map(([v, lines], i) => [v, lines, de[i][1]]);
}
/* prototype/js/data/release.js with version and notes filled in */
export function releaseFile() {
  const V = versions();
  return `export const VERSION = '${V[0][0]}';\nexport const NOTES = ${JSON.stringify(V)};\n`;
}

if (process.argv[1] && import.meta.url == pathToFileURL(process.argv[1]).href) try {
  const what = process.argv[2], [[v, notes]] = versions();
  if (what == 'number') console.log(v);
  else if (what == 'notes') console.log(notes.map(x => '- ' + x).join('\n') + '\n\n**Android:** download the APK below and open it. It replaces an older version, your entries stay. **iPhone:** open <https://workout-tracker.fabiankievelitz.workers.dev> in Safari and add it to the Home Screen.');
  else if (what == 'check') console.log(`Version ${v}, ${notes.length} notes in English and German`);
  else if (what == 'new') {
    if (execFileSync('git', ['ls-remote', '--tags', 'origin', 'v' + v], { cwd: root, encoding: 'utf8' }).trim()) throw new Error(`Version ${v} is already published. Add a section with a higher number at the top of CHANGELOG.md`);
    console.log(`Version ${v} is new`);
  } else throw new Error('Usage: node app/scripts/version.mjs number | notes | check | new');
} catch (e) { console.error((process.env.GITHUB_ACTIONS ? '::error::' : '') + e.message); process.exitCode = 1; }
