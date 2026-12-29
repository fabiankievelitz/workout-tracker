// Turns app/web (filled by copy-web.mjs) into an installable web app for iPhone and other browsers:
// manifest, icons, page head and a service worker for offline use. Usage: npm run web
import { readFileSync, writeFileSync, readdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url)), app = join(hier, '..'), web = join(app, 'web');
const hash = (...d) => { const h = createHash('sha256'); d.forEach(x => h.update(x)); return h.digest('hex').slice(0, 12); };
const lies = p => readFileSync(join(web, p));

const symbole = ['icon-180.png', 'icon-192.png', 'icon-512.png'];
symbole.forEach(s => copyFileSync(join(app, 'web-icons', s), join(web, s)));

writeFileSync(join(web, 'manifest.webmanifest'), JSON.stringify({
  id: './', name: 'Workout-Tracker', short_name: 'Workout', lang: 'de', start_url: './', scope: './', display: 'standalone',
  background_color: '#ffffff', theme_color: '#ffffff',
  icons: [192, 512].flatMap(n => ['any', 'maskable'].map(purpose => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose })))
}, null, 1));

const kopf = `<title>Workout-Tracker</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#ffffff">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Workout">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<script>
/* light-dark() carries all colors. Without it the app would be unreadable */
if(!window.CSS||!CSS.supports('color','light-dark(red,red)'))addEventListener('load',function(){document.body.innerHTML='<p style="padding:24px;font:18px sans-serif">Dieser Browser ist zu alt. Auf dem iPhone braucht die App iOS 17.5 oder neuer.<br><br>This browser is too old. On iPhone the app needs iOS 17.5 or later.</p>'});
else if('serviceWorker'in navigator)addEventListener('load',function(){
 /* Keep asking until all images are there: every 2 s while it makes progress, otherwise every 10 s */
 var sw=navigator.serviceWorker,alt=-1,uhr;
 function frag(){clearTimeout(uhr);uhr=setTimeout(frag,10000);sw.ready.then(function(r){r.active.postMessage('bilder')})}
 sw.addEventListener('message',function(e){var d=e.data;if(!d||!d.von)return;window.OFFLINE=d;dispatchEvent(new Event('offlinestand'));
  clearTimeout(uhr);if(d.da<d.von)uhr=setTimeout(frag,d.da>alt?2000:10000);alt=d.da});
 window.OFFLINE={da:0,von:0};dispatchEvent(new Event('offlinestand'));
 /* A loaded new version waits: tell the app. After "Update now" it takes over and every open tab reloads. Without a controller it is the first visit */
 var lief=!!sw.controller,zuletzt=Date.now();
 sw.addEventListener('controllerchange',function(){if(lief)location.reload();lief=true});
 sw.register('sw.js').then(function(r){
  function bereit(){if(!r.waiting||!sw.controller||window.UPDATE)return;window.UPDATE=function(){if(r.waiting)r.waiting.postMessage('update')};dispatchEvent(new Event('updatebereit'))}
  function neu(){var n=r.installing;if(n)n.addEventListener('statechange',bereit)}
  bereit();neu();r.addEventListener('updatefound',neu);
  /* An app from the Home Screen often stays open for days: look for a new version when it comes back, at most once an hour */
  document.addEventListener('visibilitychange',function(){if(document.visibilityState=='visible'&&Date.now()-zuletzt>36e5){zuletzt=Date.now();r.update().catch(function(){})}});
 }).catch(function(){});frag();addEventListener('online',frag);
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})});
</script>`;
const html = String(lies('index.html')), titel = /<title>[^<]*<\/title>/;
if (!titel.test(html)) throw new Error('Title not found in the prototype');
writeFileSync(join(web, 'index.html'), html.replace(titel, () => kopf).replace(/<meta name="claude:search"[^>]*>\n?/, ''));

// The browser only allows our own scripts (by hash) and connections to our own address. Injected code could neither run nor fetch or send data
const seite = String(lies('index.html')).replaceAll('\r\n', '\n');
const hashes = [...seite.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
if (hashes.length != 1) throw new Error('Script for the security policy not found');
const regel = `default-src 'none'; script-src 'self' ${hashes.join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'`;
if (!seite.includes('<meta charset="utf-8">')) throw new Error('Page head not found');
writeFileSync(join(web, 'index.html'), seite.replace('<meta charset="utf-8">', m => `${m}\n<meta http-equiv="Content-Security-Policy" content="${regel}">`));

const dateien = d => readdirSync(join(web, d), { recursive: true, withFileTypes: true }).filter(x => x.isFile()).map(x => join(x.parentPath, x.name).slice(web.length + 1).replaceAll('\\', '/')).sort();
const kern = ['index.html', 'body.js', 'licenses.txt', 'hanken.woff2', 'manifest.webmanifest', ...symbole, ...dateien('js'), ...dateien('styles')];
const bilder = Object.fromEntries(dateien('images').map(p => [p, hash(lies(p))]));
const sw = readFileSync(join(hier, 'sw.js'), 'utf8');
writeFileSync(join(web, 'sw.js'), sw.replace('__STAND__', hash(sw, ...kern.map(lies))).replace('__KERN__', () => JSON.stringify(kern)).replace('__BILDER__', () => JSON.stringify(bilder)));
console.log(`Web app in app/web: ${kern.length} core files, ${Object.keys(bilder).length} images`);
