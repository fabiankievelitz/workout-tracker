// Takes the pictures of the README (docs/images/) from the built web app, in English and with the invented sample data.
// Usage: npm run readme:images. A single one after npm run web: node scripts/readme-images.mjs <name>
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { startEdge, wait } from './edge.mjs';

const root = join(import.meta.dirname, '..', 'web'), out = join(import.meta.dirname, '..', '..', 'docs', 'images'), only = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (q, a) => {
  const p = new URL(q.url, 'http://x').pathname;
  try { const b = await readFile(join(root, p == '/' ? 'index.html' : p)); a.writeHead(200, { 'Content-Type': TYPES[extname(p) || '.html'] || 'text/plain' }).end(b); } catch { a.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`, sample = await readFile(join(import.meta.dirname, 'sample-data.js'), 'utf8');
const { cdp, js, until, errors, close } = await startEdge();

const day = (d, L) => L.flatMap(([e, kg, r]) => [1, 2, 3].map(n => `2026-10-0${d} 18:00:00,3600,${e},${n},${kg},${r},,,,120\n`)).join('');
const strong = 'Date,Workout Duration (s),Exercise,Set,Weight (kg),Reps,RPE,Distance (m),Duration (s),Rest Timer (s)\n' +
  day(5, [['Bench Press (Barbell)', 80, 8], ['Lateral Raise (Dumbbell)', 12, 12], ['Dead Hang', 0, 30]]) +
  day(7, [['Pull Up', 0, 9], ['Bicep Curl (Dumbbell)', 14, 10], ['Tower stair run', 0, 4]]) + day(9, [['Squat (Barbell)', 100, 5], ['Leg Press', 140, 10]]);

const ready = async () => { if (!await until(`!!document.querySelector('h1') && document.fonts.status == 'loaded'`, 15000)) throw new Error('The app did not start'); };
const reload = async change => { await js(`(() => { const k = 'wt-proto-1', s = JSON.parse(localStorage[k]); (${change})(s); localStorage[k] = JSON.stringify(s); })()`); await cdp('Page.reload'); await wait(700); await ready(); };
/* Presses what a person would: the first visible element with this text or, starting with a dot, bracket or #, this selector */
const tap = async t => {
  const ok = await js(`(() => { const t = ${JSON.stringify(t)}, d = document.querySelector('#dlg'), all = [...(d.open ? d : document).querySelectorAll(/^[.#[]/.test(t) ? t : 'button, a')],
    e = /^[.#[]/.test(t) ? all[0] : all.find(x => x.innerText.trim() == t) || all.find(x => x.innerText.trim().startsWith(t)); e?.click(); return !!e; })()`);
  if (!ok) throw new Error('Nothing to press: ' + t);
  await wait(450);
};
const scroll = t => js(`(() => { const d = document.querySelector('#dlg'), b = d.open ? d.querySelector('.db') : document.querySelector('#main'), h = [...b.querySelectorAll('h2')].find(x => x.innerText.startsWith(${JSON.stringify(t)})); b.scrollTop += h.getBoundingClientRect().top - (d.open ? b.getBoundingClientRect().top + 16 : 40); })()`);
const workout = async () => {
  await tap('Start empty workout');
  for (const n of ['Bench Press', 'Pull-up', 'Barbell Row']) { await js(`(() => { const s = document.querySelector('#dlg input'); s.value = ${JSON.stringify(n)}; s.dispatchEvent(new Event('input', { bubbles: true })); })()`); await wait(400); await tap('#dlg [data-a^="tog:"]'); }
  await tap('.df .pri');
  await reload(`s => { s.w.t = Date.now() - 19 * 6e4; const p = s.w.items[1].sets.filter(x => x.k == 'a'); p[0].r++; }`);
};
const finish = async () => {
  for (const id of await js(`[...document.querySelectorAll('.ck[aria-pressed="false"]')].map(b => b.dataset.a)`)) await tap(`[data-a="${id}"]`);
  await tap('Finish');
  await tap('Finish and save');
};

/* Every picture: its phones, each with the steps before its photo. A new picture starts with fresh data */
const PICTURES = {
  overview: [
    async () => {}, async () => { await workout(); await tap('[data-a="chk:0:0"]'); await tap('[data-a="fld:0:1:kg"]'); }, finish,
    async () => { await fresh(); await tap('Exercises'); await tap('[data-a="info:bank"]'); await tap('How to'); },
  ],
  'log-a-workout': [async () => { await workout(); await tap('[data-a="chk:0:0"]'); await tap('[data-a="fld:0:1:kg"]'); }, async () => tap('[data-a="chk:0:1"]'), finish],
  'muscle-load': [async () => {}, async () => { await tap('[data-a^="woche"]'); await tap('Month'); }, () => scroll('Over time')],
  suggestions: [
    async () => { await tap('Start empty workout'); await js(`document.activeElement?.blur()`); }, async () => { await fresh(); await tap('[data-a="opt"]'); await tap('My goals'); await tap('Strength'); await tap('Alternate upper and lower body'); await tap('Back'); await tap('My goals'); },
    async () => { await fresh(); await tap('Exercises'); await tap('[data-a="info:liege"]'); await tap('How to'); await scroll('Progression'); },
  ],
  progress: [async () => tap('History'), async () => { await tap('Exercises'); await tap('[data-a="info:bank"]'); await tap('History'); }, async () => { await fresh(); await tap('History'); await tap('Calendar'); }],
  exercises: [async () => tap('Exercises'), async () => { await tap('[data-a="info:bank"]'); }, async () => tap('How to')],
  plans: [async () => tap('Choose or create a plan'), async () => tap('Full body, 3 days'), async () => { await fresh(); await tap('[data-a="vorl"]'); }],
  import: [
    async () => { await tap('[data-a="opt"]'); await tap('Data'); },
    async () => { await js(`(() => { const d = new DataTransfer(); d.items.add(new File([${JSON.stringify(strong)}], 'strong.csv')); const i = document.querySelector('#impf'); i.files = d.files; i.dispatchEvent(new Event('change', { bubbles: true })); })()`); await wait(1000); },
    () => scroll('Recogni'),
  ],
};
async function fresh() {
  await js(`localStorage.clear(); ${sample}`);
  await reload(`s => { s.w = null; s.set = { ...s.set, lang: 'en', theme: 'light', fertig: true, erinnern: false }; }`);
}

try {
  await cdp('Emulation.setScrollbarsHidden', { hidden: true });
  for (const [name, phones] of Object.entries(PICTURES)) {
    if (only && name != only) continue;
    await cdp('Emulation.setDefaultBackgroundColorOverride', {});
    await cdp('Emulation.setDeviceMetricsOverride', { width: 360, height: 779, deviceScaleFactor: 4 / 3, mobile: true });
    await cdp('Page.navigate', { url }); await ready(); await fresh();
    const photos = [];
    for (const steps of phones) {
      await steps();
      await js(`document.querySelectorAll('#main [data-off]').forEach(e => (e.hidden = true))`); // progress of the offline download
      await until(`[...document.images].every(i => i.complete)`, 5000); await wait(900);
      photos.push((await cdp('Page.captureScreenshot', { format: 'png' })).result.data);
    }
    /* Next to each other with round corners, on a transparent background */
    const width = photos.length * 520 - 40;
    await cdp('Emulation.setDeviceMetricsOverride', { width, height: 1039, deviceScaleFactor: 1, mobile: false });
    await cdp('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    await cdp('Page.navigate', { url: 'about:blank' }); await wait(200);
    await js(`document.body.style = 'margin:0;display:flex;gap:40px;background:transparent'; document.body.innerHTML = ${JSON.stringify(photos.map(p => `<img src="data:image/png;base64,${p}" style="width:480px;height:1039px;outline:2px solid #7d8a8c;outline-offset:-2px;border-radius:36px">`).join(''))}`);
    await until(`[...document.images].every(i => i.complete)`, 5000); await wait(200);
    const r = await cdp('Page.captureScreenshot', { format: 'webp', quality: 88 });
    await writeFile(join(out, name + '.webp'), Buffer.from(r.result.data, 'base64'));
    console.log('ok', name);
  }
  if (errors.length) throw new Error('Errors in the page: ' + errors.slice(0, 3).join('\n'));
} finally { await close(); server.close(); server.closeAllConnections(); }
