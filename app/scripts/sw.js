/* Offline mode of the web app. web-app.mjs fills in STAND (build hash), KERN (core files) and BILDER (images).
   A new version waits until the app was fully closed or "Update now" was tapped, then all open tabs reload. That way two versions never mix, not even in the middle of a workout */
const STAND = '__STAND__', KERN = __KERN__, BILDER = __BILDER__;
const K = 'kern-' + STAND, B = 'bilder', schluessel = p => p + '?v=' + BILDER[p];
const pfad = url => decodeURIComponent(url.slice(registration.scope.length).split(/[?#]/)[0]) || 'index.html';

/* Some hosts (Cloudflare) redirect index.html to /. Browsers do not accept a redirected response as the start page, so fetch / and otherwise repackage it */
async function kern(c, p) {
  const r = await fetch(p == 'index.html' ? './' : p, { cache: 'reload' });
  if (!r.ok) throw new Error(p + ' ' + r.status);
  await c.put(p, r.redirected ? new Response(await r.blob(), { headers: r.headers }) : r);
}
self.addEventListener('install', e => e.waitUntil(caches.open(K).then(c => Promise.all(KERN.map(p => kern(c, p))))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('kern-') && n != K) await caches.delete(n);
  const c = await caches.open(B), gut = new Set(Object.keys(BILDER).map(p => new URL(schluessel(p), registration.scope).href));
  for (const r of await c.keys()) if (!gut.has(r.url)) {
    // Up to 0.1.1 the images were in bilder/. Keep unchanged ones under the new name instead of loading all of them again
    const neu = r.url.replace(registration.scope + 'bilder/', registration.scope + 'images/');
    if (gut.has(neu) && !await c.match(neu)) await c.put(neu, await c.match(r));
    await c.delete(r);
  }
  await clients.claim();
})()));

async function bild(p) {
  const c = await caches.open(B), da = await c.match(schluessel(p));
  if (da) return da;
  const r = await fetch(p, { cache: 'no-cache' });
  if (r.ok) await c.put(schluessel(p), r.clone()).catch(() => {});
  return r;
}
self.addEventListener('fetch', e => {
  const u = e.request.url;
  if (e.request.method != 'GET' || !u.startsWith(registration.scope)) return;
  const p = pfad(u);
  if (BILDER[p]) e.respondWith(bild(p));
  else if (KERN.includes(p)) e.respondWith(caches.open(K).then(c => c.match(p)).then(r => r || fetch(e.request)));
});

/* Fetch the images bit by bit. The page keeps asking until all are there, so it also continues after an interruption */
let laeuft = null;
async function fuellen() {
  const c = await caches.open(B), da = new Set((await c.keys()).map(r => r.url));
  const offen = Object.keys(BILDER).filter(p => !da.has(new URL(schluessel(p), registration.scope).href));
  await Promise.all([1, 2, 3, 4].map(async () => { while (offen.length) await bild(offen.shift()).catch(() => {}); }));
}
self.addEventListener('message', e => {
  if (e.data == 'update') return self.skipWaiting();
  if (e.data != 'bilder') return;
  e.waitUntil(caches.open(B).then(c => c.keys()).then(k => {
    const gut = new Set(Object.keys(BILDER).map(p => new URL(schluessel(p), registration.scope).href)), da = k.filter(r => gut.has(r.url)).length;
    e.source.postMessage({ da, von: gut.size });
    if (da < gut.size) return laeuft ??= fuellen().catch(() => {}).finally(() => { laeuft = null; });
  }));
});
