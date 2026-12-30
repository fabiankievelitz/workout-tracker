// Tests the built web app in a muted, headless Edge: start, offline mode, security policy, version, import.
// Usage: node scripts/web-test.mjs [folder]. Exits with code 1 if something is wrong.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { startEdge, wait as warte } from './edge.mjs';
import { versions } from './version.mjs';

const web = resolve(process.argv[2] || join(import.meta.dirname, '..', 'web'));
if (!existsSync(join(web, 'sw.js'))) { console.error('Web app not found:', web); process.exit(1); }
const ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
// The list in the service worker counts, not the folder: if a file is missing, the download never finishes
const bilder = Object.keys(JSON.parse(readFileSync(join(web, 'sw.js'), 'utf8').match(/BILDER = (\{.*?\})/)[1])).length;

// Like Cloudflare: /index.html redirects to /. Offline mode once failed because of that
let newVersion = false; // pretends that a new version was published
const server = createServer(async (q, a) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p == '/index.html') return a.writeHead(307, { Location: '/' }).end();
  try { let inhalt = await readFile(join(web, p == '/' ? 'index.html' : p));
    if (newVersion && p == '/sw.js') inhalt = String(inhalt).replace(/STAND = '[^']*'/, "STAND = 'new'");
    a.writeHead(200, { 'Content-Type': ART[extname(p) || '.html'] || 'application/octet-stream' }).end(inhalt); }
  catch { a.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${server.address().port}/`;

const { cdp, js, until: bis, errors: seite, close } = await startEdge();
let fehler = 0;
async function ende() { await close(); process.exit(fehler ? 1 : 0); }
setTimeout(() => { console.log('FAILED  timed out'); fehler++; ende(); }, 90000);
const pruefe = (was, gut, sonst = '') => { console.log(gut ? 'ok     ' : 'FAILED ', was, gut ? '' : sonst); if (!gut) fehler++; };

try {
  const tippe = a => js(`(()=>{const d=document.querySelector('#dlg'),b=document.createElement('button');b.dataset.a='${a}';(d.open?d:document.body).append(b);b.click();b.remove()})()`);
  const START = `document.querySelector('#main')?.innerText.includes('Leeres Workout starten')`;

  const phone = language => cdp('Emulation.setUserAgentOverride', { acceptLanguage: language, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' });
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.__csp=[];document.addEventListener('securitypolicyviolation',e=>__csp.push(e.effectiveDirective+' '+e.blockedURI));if(localStorage.home)navigator.standalone=true` });

  await phone('de-AT');
  await cdp('Page.navigate', { url: adresse });
  pruefe('Starts, in German on a German phone', await bis(START, 10000));
  pruefe('Home Screen hint in Safari', await js(`document.body.innerText.includes('Erst zum Home-Bildschirm')`));
  pruefe(`All ${bilder} images stored for offline use`, await bis(`caches.open('bilder').then(c=>c.keys()).then(k=>k.length==${bilder})`, 40000));
  await phone('fr-FR'); await cdp('Page.reload'); await warte(500);
  pruefe('Starts in English on any other phone', await bis(`document.querySelector('#main')?.innerText.includes('Start empty workout')`, 8000), await js('document.body.innerText.slice(0,200)'));
  await js(`localStorage.home=1;localStorage['wt-proto-1']=JSON.stringify({hist:[],own:[],bw:[],gr:[],rest:{},w:null,set:{fertig:true}})`);
  await cdp('Page.reload'); await warte(500);
  pruefe('Opens a second time, older data without a language stays German', await bis(START, 8000));
  pruefe('No violation of the security policy', !(await js('__csp.length')), await js('__csp.join()'));
  pruefe('Connections to other addresses blocked', await js(`fetch('https://example.com/',{mode:'no-cors'}).then(()=>false,()=>true)`));
  pruefe('Foreign script blocked', await js(`(()=>{const s=document.createElement('script');s.textContent='window.__boese=1';document.body.append(s);return!window.__boese})()`));

  const TIP = `document.querySelector('#main').innerText.includes('Jetzt aktualisieren')`, cores = `caches.keys().then(k=>k.filter(x=>x.startsWith('kern-')).join())`;
  const noTip = !(await js(TIP)); newVersion = true; await js(`window.__old=1;navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1)`);
  pruefe('New version: shows "Update now"', noTip && await bis(TIP, 15000)); await warte(1000);
  pruefe('New version does not take over by itself', await js(`window.__old==1&&navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)`));
  await tippe('update');
  pruefe('"Update now" loads the new version', await bis(`!window.__old&&${START}&&!${TIP}`, 10000) && await bis(`${cores}.then(k=>k=='kern-new')`, 5000), await js(cores));

  server.closeAllConnections(); await new Promise(r => server.close(r));
  await cdp('Page.reload'); await warte(500);
  pruefe('Opens without network', await bis(START, 8000));
  await tippe('opt'); await tippe('daten');
  pruefe('Reports "ready for offline use"', await bis(`document.querySelector('#dlg').innerText.includes('Offline bereit')`, 15000));
  await tippe('back'); const [[nummer, , neues]] = versions(); // the stored data makes the app German
  const zeigt = await js(`document.querySelector('#dlg').innerText.includes('Version ${nummer}')`); await tippe('ueber'); await tippe('neu');
  pruefe(`Shows version ${nummer} and the update notes`, zeigt && await js(`document.querySelector('#dlg').innerText.includes(${JSON.stringify(neues.at(-1))})`));
  await tippe('back'); await tippe('liz');
  pruefe('Shows the license texts', await bis(`['SIL OPEN FONT LICENSE', 'Drifty Co.', 'END OF TERMS AND CONDITIONS'].every(x => document.querySelector('#dlg').textContent.includes(x))`, 5000));
  await tippe('back'); await tippe('back'); await tippe('daten');
  const boese = JSON.stringify({ hist: [{ id: 'w1', d: '2026-01-05', dur: 60, items: [{ e: 'o1', sets: [{ k: 'a', kg: 50, r: 5 }] }] }], own: [{ id: 'o1', n: '<img src=x onerror=window.__boese=1>', t: 'wr', g: 'Brust' }] });
  await js(`(()=>{const d=new DataTransfer;d.items.add(new File([${JSON.stringify(boese)}],'x.json'));const i=document.querySelector('#impf');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  await bis(`!!document.querySelector('[data-a=sichdo]')`, 5000); await js(`document.querySelector('[data-a=sichdo]').click()`);
  await cdp('Page.reload'); await warte(500); await bis(START, 8000);
  pruefe('Export imported and still there after a restart', await js(`JSON.parse(localStorage['wt-proto-1']).hist.length==1`));
  await tippe('info:o1'); await warte(300);
  pruefe('Text from files stays text', await js(`document.querySelector('#dlg').innerText.includes('<img')&&!document.querySelector('img[src=x]')&&!window.__boese`));
  await cdp('Page.reload'); await warte(500); await bis(START, 8000);
  for (const fromList of [false, true]) {
    const returnedTo = fromList ? `!!dlg.querySelector('[data-a="fvorl:gk3_t0"]')` : '!dlg.open';
    const restored = await js(`(() => {
      const dlg = document.querySelector('#dlg');
      const tap = (scope, action) => scope.querySelector('[data-a="' + action + '"]').click();
      if (${fromList}) tap(document.querySelector('#main'), 'vorl');
      tap(${fromList ? 'dlg' : "document.querySelector('#main')"}, 'fvorl:gk3_t0');
      tap(dlg, 'vkop:fv:gk3_t0');
      dlg.querySelector('[data-a^="padd:vl:"]').click();
      tap(dlg, 'new');
      const name = ${JSON.stringify(fromList ? 'List exercise' : 'Training exercise')};
      dlg.querySelector('#nn').value = name;
      tap(dlg, 'create');
      tap(dlg, 'undo');
      const state = JSON.parse(localStorage['wt-proto-1']);
      return ${returnedTo} && !state.vl.length && state.own.some(exercise => exercise.n === name);
    })()`);
    pruefe(`Undo template copy returns to ${fromList ? 'the templates list' : 'training'} and keeps the custom exercise`, restored);
    if (fromList) await tippe('back');
  }
  // The workout imported above, saved as a template
  await tippe('vsave:w1'); await tippe('vdo:w1');
  await tippe('ptag:vl:' + await js(`JSON.parse(localStorage['wt-proto-1']).vl.at(-1).id`)); await tippe('undo');
  pruefe('Undo a template saved from a workout closes it', await js(`!document.querySelector('#dlg').open&&!JSON.parse(localStorage['wt-proto-1']).vl.length`));
  await tippe('start'); await warte(300); await tippe('tog:bank'); await tippe('addpick'); await warte(300); await tippe('chk:0:0');
  pruefe('Workout: checking off a set starts the rest', await bis(`/\\d:\\d\\d/.test(document.querySelector('[data-rt]')?.textContent||'')`, 5000));
  pruefe('No errors in the page', !seite.length, seite[0]);
} catch (e) { console.log('FAILED  test aborted:', e.message); fehler++; }
await ende();
