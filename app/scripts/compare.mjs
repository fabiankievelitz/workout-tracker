// Checks that a rebuild of the code changes nothing: opens an older version and the working copy, taps through both
// in the same random but repeatable way and compares page, saved data, styles and pictures after every step.
// Usage: node scripts/compare.mjs [older version, default origin/main] [steps, default 250] [start of the random numbers, default 1]
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { startEdge, wait } from './edge.mjs';

const [ref = 'origin/main', steps = 250, seed = 1] = process.argv.slice(2);
const root = join(import.meta.dirname, '..', '..'), out = join(import.meta.dirname, '..', 'compare');
const old = mkdtempSync(join(tmpdir(), 'workout-old-'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8' };
const sample = readFileSync(join(import.meta.dirname, 'sample-data.js'), 'utf8');
const strong = `Date,Workout Duration (s),Exercise,Set,Weight (kg),Reps,RPE,Distance (m),Duration (s),Rest Timer (s)
2026-05-04 18:00:00,3720,Bench Press (Barbell),1,80,8,,,,120
2026-05-04 18:00:00,3720,Bench Press (Barbell),2,80,7,9,,,120
2026-05-04 18:00:00,3720,Made-up Exercise,1,20,12,,,,
2026-05-06 18:00:00,2700,Pull Up,1,0,9,,,,
2026-05-06 18:00:00,2700,Plank,1,0,0,,,60,
2026-05-08 18:00:00,900000,Hip Flexor Machine,1,30,12,,,,
2026-05-08 18:00:00,900000,Rotation,1,10,15,,,,
2026-05-11 18:00:00,3000,Squat (Barbell),1,100,5,8,,,180
`;

// Clock, timers and random numbers only move when the test says so. The clock survives a reload.
// Photos of exercises are invisible in the pictures: scaling them gives slightly different pixels every time. Which photo it is, the page comparison sees
const FREEZE = `(()=>{const RD=Date,key='__now';let now=+(sessionStorage.getItem(key)||new RD(2026,5,17,10,0,0).getTime()),nr=0,rnd=7;const T=new Map;
class FD extends RD{constructor(...a){a.length?super(...a):super(now)}static now(){return now}}window.Date=FD;
Math.random=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647};
window.setTimeout=(f,ms=0,...a)=>{T.set(++nr,{f,a,at:now+Math.max(0,+ms||0)});return nr};
window.setInterval=(f,ms=0,...a)=>{T.set(++nr,{f,a,at:now+ +ms,every:Math.max(50,+ms)});return nr};
window.__frame=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>setTimeout(()=>f(now),16);window.cancelAnimationFrame=i=>clearTimeout(i);
window.clearTimeout=window.clearInterval=i=>{T.delete(i)};
window.__tick=ms=>{const end=now+ms;for(;;){let k,t;for(const[i,x]of T)if(x.at<=end&&(!t||x.at<t.at)){k=i;t=x}if(!t)break;now=Math.max(now,t.at);if(t.every)t.at+=t.every;else T.delete(k);t.f(...t.a)}now=end;sessionStorage.setItem(key,now)};
const an=Element.prototype.animate;Element.prototype.animate=function(k,o){return an.call(this,k,{...(typeof o=='object'?o:{}),duration:0,delay:0})};
addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}img[src^="images/"]{opacity:0!important}';document.head.append(s)})})();`;

// Chooses the next step from what is on the page: actions used least so far first, so that the walk gets around
const WALK = `window.__walk=(r,used)=>{const q=n=>Math.floor(r()*n),box=document.querySelector('#dlg').open?document.querySelector('#dlg'):document.querySelector('#app'),
 seen=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0},NOT=['export','defex','impf','notif','empty','leeren'];
 const btn=[...box.querySelectorAll('[data-a]'),...document.querySelectorAll('#toast [data-a]')].filter(e=>!e.disabled&&seen(e)&&!NOT.includes(e.dataset.a.split(':')[0])),
  field=[...box.querySelectorAll('input:not([type=file]),select,textarea')].filter(e=>!e.disabled&&seen(e)),rows=box.id=='app'?[...box.querySelectorAll('.sr')].filter(seen):[],heads=box.id=='app'?[...box.querySelectorAll('.blk .hd')].filter(seen):[];
 const p=(e,t,x,y)=>e.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y})),k=r();
 if(box.id=='dlg'){used._in=(used._in||0)+1;if(used._in>5&&r()<.25){for(let i=0;i<9&&box.open;i++)box.querySelector('[data-a=back],[data-a=shut]')?.click();used._in=0;return'close dialogs'}}else used._in=0;
 if(field.length&&k<.18){const e=field[q(field.length)];
  if(e.type=='checkbox'){e.click();return'check '+(e.id||e.dataset.ein)}
  if(e.tagName=='SELECT')e.selectedIndex=q(e.options.length);else e.value=e.type=='date'?'2026-06-1'+q(8):[String(q(120)),'82,5','Test <b>&','press',''][q(5)];
  e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return'field '+(e.id||Object.keys(e.dataset))+' = '+e.value}
 if(rows.length&&k>.96){const e=rows[q(rows.length)],b=e.getBoundingClientRect(),y=b.top+b.height/2;p(e,'pointerdown',300,y);p(document,'pointermove',280,y);p(document,'pointermove',q(2)?60:250,y);p(document,'pointerup',60,y);return'swipe a set'}
 if(heads.length>1&&k>.93){const e=heads[q(heads.length)],b=e.getBoundingClientRect(),y=b.top+9;p(e,'pointerdown',120,y);__tick(400);const to=q(700);p(document,'pointermove',120,to);__tick(50);p(document,'pointerup',120,to);return'drag an exercise'}
 if(!btn.length)return'nothing to tap';
 const n=e=>{const[a,b]=e.dataset.a.split(':');return(used[a]||0)+(['back','shut'].includes(a)?3:0)+(['discard','wdel','edits','editx','save','saveall'].includes(a)?4:0)},same={};btn.forEach(e=>{const a=e.dataset.a.split(':')[0];same[a]=(same[a]||0)+1});const w=btn.map(e=>1/(1+n(e))**4/same[e.dataset.a.split(':')[0]]);let x=r()*w.reduce((a,b)=>a+b);
 const e=btn[w.findIndex(v=>(x-=v)<=0)]||btn[0],a=e.dataset.a;used[a.split(':')[0]]=(used[a.split(':')[0]]||0)+1;e.click();return'tap '+a};
window.__state=()=>{const v=[...document.querySelectorAll('input:not([type=file]),select,textarea')].map(e=>e.type=='checkbox'?e.checked:e.value);
 return{page:document.querySelector('#app').outerHTML+'\\n'+document.querySelector('#dlg').outerHTML+'\\n'+document.querySelector('#toast').outerHTML+'\\n'+document.documentElement.outerHTML.match(/<html[^>]*>/)[0],fields:JSON.stringify([v,document.activeElement?.dataset?.a||document.activeElement?.id]),saved:JSON.stringify({...localStorage})}}`;

// Pixels of a screenshot (PNG with 8 bits per channel)
function pixels(b64) {
  const b = Buffer.from(b64, 'base64'), w = b.readUInt32BE(16), h = b.readUInt32BE(20), n = b[25] == 6 ? 4 : 3, parts = [];
  for (let i = 8; i < b.length;) { const l = b.readUInt32BE(i); if (b.toString('latin1', i + 4, i + 8) == 'IDAT') parts.push(b.subarray(i + 8, i + 8 + l)); i += l + 12; }
  const raw = inflateSync(Buffer.concat(parts)), row = w * n, px = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) for (let x = 0, f = raw[y * (row + 1)]; x < row; x++) {
    const A = x < n ? 0 : px[y * row + x - n], B = y ? px[(y - 1) * row + x] : 0, C = x < n || !y ? 0 : px[(y - 1) * row + x - n], p = A + B - C, a = Math.abs(p - A), c = Math.abs(p - B), d = Math.abs(p - C);
    px[y * row + x] = raw[y * (row + 1) + 1 + x] + [0, A, B, (A + B) >> 1, a <= c && a <= d ? A : c <= d ? B : C][f];
  }
  return [px, w, h, n];
}
// Scaled images vary by a trace at their edges from run to run. So blocks of 6 x 6 pixels are compared by their average
function samePicture(a, b) {
  if (a == b) return true; if (!a || !b) return false;
  const [x, w, h, n] = pixels(a), [y, w2, h2] = pixels(b); if (w != w2 || h != h2) return false;
  for (let v = 0; v + 6 <= h; v += 6) for (let u = 0; u + 6 <= w; u += 6) for (let c = 0; c < 3; c++) {
    let d = 0; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const k = ((v + j) * w + u + i) * n + c; d += x[k] - y[k]; }
    if (Math.abs(d) / 36 > 4) return false;
  }
  return true;
}

const FIXED = ['tab:train', 'start', 'tog:bank', 'tog:hang', 'tog:curl', 'addpick', 'add:0:a', 'add:0:a', 'fld:0:0:kg', 'key:9', 'key:9', 'key:9', 'key:ok', 'chk:0:0', 'aendern:0:0', 'key:8', 'key:0', 'key:ok', 'chk:0:0', 'chk:0:1', 'rs:10', 'rs:0',
  'uni:2', 'link:1', 'menu:1', 'mv:1:1', 'back', 'finish', 'save', 'mset:bm', 'back', 'tab:hist', 'hs:cal', 'mon:-1', 'mon:1', 'hs:me', 'mess:bw:2026-06-17', 'back', 'malle:bw', 'info:curl', 'dtab:log', 'back',
  'new', 'back', 'tab:lib', 'plaene', 'fertig:ok4', 'pnimm:ok4', 'back', 'back', 'tab:train', 'neu', 'back', 'opt', 'leeren', 'empty', 'undo', 'tab:hist'];

// Style and position of every element, one line each, so that the first difference names the element.
// Variables (--x) only count through what uses them
const STYLE = `(()=>{const L=[];for(const e of document.querySelectorAll('html,body,#app,#app *,#dlg,#dlg *,#toast,#toast *')){if(e.closest('svg')&&e.tagName!='svg')continue;const b=e.getBoundingClientRect(),h=t=>{let v=0;for(let i=0;i<t.length;i++)v=v*31+t.charCodeAt(i)|0;return v};
 L.push(e.tagName+'.'+(e.getAttribute('class')||'')+' '+(e.dataset.a||e.id)+' '+[b.x,b.y,b.width,b.height].map(v=>v.toFixed(1))+' '+['','::before','::after'].map(p=>{const c=getComputedStyle(e,p);if(p&&c.content=='none')return'';return h([...c].filter(k=>!k.startsWith('--')).sort().map(k=>c.getPropertyValue(k)).join(';'))}))}return L.join('\\n')})()`;

async function walk(folder, lang, dark) {
  const server = createServer(async (q, a) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    try { const body = await readFile(join(folder, p == '/' ? 'index.html' : p)); a.writeHead(200, { 'Content-Type': TYPES[extname(p) || '.html'] || 'application/octet-stream' }).end(body); } catch { a.writeHead(404).end(); } });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const { cdp, js, until, errors, close } = await startEdge(), log = [], used = {};
  try {
    await cdp('Emulation.setFocusEmulationEnabled', { enabled: true });
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
    await cdp('Network.enable'); await cdp('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*'] });
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: FREEZE + WALK + (lang ? sample + `;if(!sessionStorage.lang){sessionStorage.lang=1;const s=JSON.parse(localStorage['wt-proto-1']);s.set={...s.set,lang:'${lang}',fertig:true};localStorage['wt-proto-1']=JSON.stringify(s)}` : '') });
    await cdp('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
    const ready = `document.readyState=='complete'&&!!document.querySelector('#main')?.children.length`;
    let rnd = +seed * 7919 + (lang ? lang.charCodeAt(0) : 3); const r = () => (rnd = rnd * 48271 % 2147483647) / 2147483647;
    // Images arrive at different times, so photograph until nothing moves any more
    const still = async () => { let a, b = ''; for (let i = 0; i < 25; i++) { a = (await cdp('Page.captureScreenshot', { format: 'png' })).result?.data; if (a == b && i > 1) break; b = a; await wait(60); } return a; };
    const note = async step => {
      if (/ein:(lang|einheit)|reload|liz/.test(step)) await wait(400); // the page reloads or fetches a file
      await until(ready, 8000); await js(`__tick(700)`); await js(`new Promise(r=>__frame(()=>__frame(r)))`);
      const s = await js('__state()');
      log.push({ step, ...s, style: log.length % 3 ? null : await js(STYLE), picture: log.length % 3 ? null : await still(), errors: errors.length });
    };
    if (!await until(ready, 8000)) return { log, used, errors: [...errors, 'The app does not start'] };
    await note('start');
    for (let i = 0; i < +steps; i++) {
      const N = Array.from({ length: 12 }, r); // the same numbers for both versions
      const step = await js(`(async()=>{const N=${JSON.stringify(N)};let i=0;return __walk(()=>N[i++%N.length],window.__used=${JSON.stringify(used)})})()`);
      Object.assign(used, await js('window.__used').catch(() => null) || {}); if (step.startsWith('tap ')) { const a = step.slice(4).split(':')[0]; used[a] = Math.max(used[a] || 0, 1); }
      await note(step);
    }
    // Files: our own export and one from Strong
    await js(`(()=>{const D=document.querySelector('#dlg');for(let i=0;i<9&&D.open;i++){const b=D.querySelector('[data-a=back],[data-a=shut]');if(!b)break;b.click()}})()`); await note('close dialogs');
    for (const [name, text] of [['strong.csv', strong], ['export.json', JSON.stringify({ hist: [{ id: 'x1', d: '2026-02-03', dur: 40, items: [{ e: 'bank', sets: [{ k: 'a', kg: 60, r: 8 }] }] }], own: [{ id: 'o7', n: 'Test <b>', t: 'wr', g: 'Brust' }], bw: [{ d: '2026-02-03', kg: 81 }] })]]) {
      await js(`(()=>{const d=new DataTransfer;d.items.add(new File([${JSON.stringify(text)}],'${name}'));let i=document.querySelector('#impf');for(const a of ['opt','daten']){if(i)break;const b=document.createElement('button'),D=document.querySelector('#dlg');b.dataset.a=a;(D.open?D:document.body).append(b);b.click();b.remove();i=document.querySelector('#impf')}i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))})()`);
      await wait(400); await note('open ' + name);
      await js(`document.querySelector('[data-a=impdo],[data-a=sichdo]')?.click()`); await note('save ' + name);
    }
    // What chance rarely reaches, starting without an open workout
    await js(`(()=>{const k='wt-proto-1',s=JSON.parse(localStorage[k]);s.w=null;s.rst=null;window.addEventListener('pagehide',()=>localStorage[k]=JSON.stringify(s));location.reload()})()`); await note('reload without workout');
    for (const a of FIXED) { await js(`(()=>{const d=document.querySelector('#dlg'),b=document.createElement('button');b.dataset.a='${a}';(d.open?d:document.body).append(b);b.click();b.remove()})()`); await note('do ' + a); }
    await js(`window.dispatchEvent(new Event('pagehide'))`); await cdp('Page.reload'); await wait(300); await note('reload');
    return { log, used, errors };
  } finally { await close(); server.close(); server.closeAllConnections(); }
}

const KEYS = ['step', 'page', 'fields', 'saved', 'style', 'picture'], differs = (x, y, k) => k == 'picture' ? !samePicture(x[k], y?.[k]) : x[k] != y?.[k];
let bad = 0; const all = new Set();
try {
  execFileSync('tar', ['-x', '-C', old], { input: execFileSync('git', ['archive', ref, 'prototype'], { cwd: root, maxBuffer: 1e9 }) });
  rmSync(out, { recursive: true, force: true });
  // German light and English dark with sample data, and the empty app from its very first start
  await Promise.all([['de', 0], ['en', 1], ['', 0]].map(async ([lang, dark]) => {
    const [a, b] = await Promise.all([walk(join(old, 'prototype'), lang, dark), walk(join(root, 'prototype'), lang, dark)]), name = lang || 'empty';
    delete a.used._in; Object.keys(a.used).forEach(x => all.add(x));
    if (process.env.STEPS) console.log(name + ':', a.log.map(x => x.step).join(' | '));
    const i = a.log.findIndex((x, i) => KEYS.some(k => differs(x, b.log[i], k)));
    // An error both versions have is an old one: worth an issue, but not caused by the rebuild
    const text = x => x.errors.map(e => e.split('\n')[0]).join('\n');
    if (text(a) != text(b)) { bad++; console.log('FAILED ', name, 'errors differ, older:', a.errors.length, a.errors[0] || '', 'new:', b.errors.length, b.errors[0] || ''); }
    else if (a.errors.length) { const k = a.log.findIndex(x => x.errors); console.log('note   ', name, 'error in both versions:', a.errors[0].split('\n')[0], '- after:', a.log.slice(Math.max(0, k - 6), k + 1).map(x => x.step).join(' | ')); }
    if (i < 0) return console.log('ok     ', name, `${a.log.length} steps identical, ${a.log.filter(x => x.picture).length} pictures, ${Object.keys(a.used).length} different actions`);
    bad++; const k = KEYS.find(k => differs(a.log[i], b.log[i], k)), x = a.log[i][k] || '', y = b.log[i]?.[k] || '';
    console.log('FAILED ', name, `step ${i} (${a.log[i].step}): ${k} differs. Before that:`, a.log.slice(Math.max(0, i - 4), i).map(x => x.step).join(' | '));
    let p = 0; while (p < x.length && x[p] == y[p]) p++;
    if (k == 'picture') { mkdirSync(out, { recursive: true }); writeFileSync(join(out, name + '-old.png'), Buffer.from(x, 'base64')); writeFileSync(join(out, name + '-new.png'), Buffer.from(y, 'base64')); console.log('  pictures in app/compare/'); }
    else console.log('  old:', x.slice(Math.max(0, p - 80), p + 160), '\n  new:', y.slice(Math.max(0, p - 80), p + 160));
  }));
  console.log(`${all.size} different actions used`);
} finally { rmSync(old, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
process.exit(bad ? 1 : 0);
