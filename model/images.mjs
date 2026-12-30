// Draws the images of the app from the 3D figure: the steps of every exercise (prototype/images/) and the muscle map (prototype/body.js).
// Call: node model/images.mjs [exercises to try out]   Needs Edge or Chrome (otherwise give the path in BROWSER)
import { spawn } from 'node:child_process'; import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { dirname, join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HIER = dirname(fileURLToPath(import.meta.url)), ZIEL = join(HIER, '..', 'prototype'), tmp = mkdtempSync(join(tmpdir(), 'figur-')), port = 9400 + process.pid % 3000;
const wahl = process.argv.slice(2), url = f => pathToFileURL(f).href;
for (const m of ['', '-open']) writeFileSync(join(tmp, `x${m}.html`), `<!DOCTYPE html><meta charset=utf-8>${[`figure-model${m}.js`, 'poses.js', 'figure.js'].map(f => `<script src="${url(join(HIER, f))}"></script>`).join('')}`);
const p = spawn(process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--mute-audio', '--ignore-gpu-blocklist', `--remote-debugging-port=${port}`, `--user-data-dir=${join(tmp, 'p')}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0, l; i < 60 && !l; i++) { await wait(200); l = await fetch(`http://127.0.0.1:${port}/json`).catch(() => null); }
const seite = async adresse => {
  const z = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(adresse)}`, { method: 'PUT' }).then(r => r.json()), ws = new WebSocket(z.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const op = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data); op.get(d.id)?.(d); };
  const ev = async x => { const r = (await new Promise(r => { op.set(++id, r); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { returnByValue: true, awaitPromise: true, expression: `(async()=>{${x}})()` } })); })).result; if (!r || r.exceptionDetails) { p.kill(); throw Error(r?.exceptionDetails.exception.description); } return r.result.value; };
  for (let i = 0; i < 100 && !(await ev(`return document.readyState=='complete'&&location.href!='about:blank'`)); i++) await wait(100);
  return ev;
};
const figur = async offen => {
  const ev = await seite(url(join(tmp, `x${offen ? '-open' : ''}.html`)));
  await ev(`for(let i=0;i<100&&!window.FIGUR?.kann('bank');i++)await new Promise(r=>setTimeout(r,100));window.neu=(b,h)=>{const c=document.createElement('canvas');c.width=b;c.height=h;return{c,f:FIGUR.neu(c)}};
   window.klein=(c,b,h,grund)=>{const z=document.createElement('canvas');z.width=b;z.height=h;const x=z.getContext('2d',{willReadFrequently:true});if(grund){x.fillStyle=grund;x.fillRect(0,0,b,h)}x.imageSmoothingQuality='high';x.drawImage(c,0,0,b,h);return z}`); return ev;
};
// Which muscles work is only stated in the app (P, Q and T of the exercise)
const { EXERCISES } = await import('../prototype/js/data/exercises.js'), alle = Object.fromEntries(EXERCISES.map(e => [e.id, [e.P || [], e.Q || [], e.T || []]]));
const ev = await figur(false), posen = await ev(`return Object.fromEntries(Object.entries(FIGUR.posen).map(([i,p])=>[i,[!!p.offen,p.zeig.map(z=>z[0]).join(''),p.zeig.map(z=>z[1]),p.mini]]))`);
for (const i in posen) if (i.includes('_')) alle[i] = alle[i.split('_')[0]]; // Steps of a progression: exercise_step, muscles as in the exercise
const ohne = Object.keys(alle).filter(i => !posen[i]); if (ohne.length) console.log('Ohne Stellung in poses.js:', ohne.join(', '));
const liste = Object.keys(alle).filter(i => posen[i] && (!wahl.length || wahl.includes(i)));
const datei = u => Buffer.from(u.split(',')[1], 'base64'), foto = {}; let summe = 0; mkdirSync(join(ZIEL, 'images'), { recursive: true });
// All images of an exercise have the same size and height, so that the figure is large and does not jump. Sideways each is centered on figure and equipment without the shadow, so that it stands above its caption. Plus a small square thumbnail
const zeichnen = async (ev, i) => {
  const [h, k, ...z] = await ev(`window.G??=neu(1680,2100);const g=G;g.f.uebung('${i}',${JSON.stringify(alle[i][0])},${JSON.stringify(alle[i][1])},${JSON.stringify(alle[i][2])});const kasten=L=>{let x0=9e9,y0=9e9,x1=0,y1=0;for(const c of L){const d=c.getContext('2d').getImageData(0,0,1680,2100).data;for(let y=0;y<2100;y+=3)for(let x=0;x<1680;x+=3)if(d[(y*1680+x)*4]<238){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}return[x0-24,y0-24,x1-x0+48,y1-y0+48]};
   const L=${JSON.stringify([...new Set(posen[i][1])])}.map(u=>{g.f.bild(u);return klein(g.c,1680,2100,'#fff')}),P=FIGUR.posen['${i}'],frei=P.frei;P.frei=1;const X=${JSON.stringify([...new Set(posen[i][1])])}.map(u=>{g.f.bild(u);const q=kasten([klein(g.c,1680,2100,'#fff')]);return q[0]+q[2]/2});P.frei=frei;const breit=(c,x)=>{const q=kasten([c]);return 2*Math.max(x-q[0],q[0]+q[2]-x)},aus=(c,x0,y0,b,B,H)=>{const z=document.createElement('canvas');z.width=B;z.height=H;const x=z.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,B,H);x.imageSmoothingQuality='high';x.drawImage(c,-x0*B/b,-y0*B/b,1680*B/b,2100*B/b);return z.toDataURL('image/webp',.86)};
   const[,y0,,h]=kasten(L),b=Math.max(h*.62,...L.map((c,n)=>breit(c,X[n])));const H=Math.round(840*h/b);const w=${[...new Set(posen[i][1])].indexOf(posen[i][3])},M=L[w],q=kasten([M]),s=Math.max(breit(M,X[w]),q[3]);return[H,aus(M,X[w]-s/2,q[1]-(s-q[3])/2,s,132,132),...L.map((c,n)=>aus(c,X[n]-b/2,y0,b,840,H))]`);
  foto[i] = [h, posen[i][1], posen[i][2]]; const F = [...new Set(posen[i][1])]; [k, ...z].forEach((u, n) => { if (!n && i.includes('_')) return; const d = datei(u); writeFileSync(join(ZIEL, 'images', `${i}${n ? '-' + F[n - 1] : ''}.webp`), d); summe += d.length; });
};
const topf = [false, true].map(o => liste.filter(i => posen[i][0] == o));
await Promise.all([0, 0, 1].map(async (o, n) => { if (!topf[o].length) return; const s = o ? await figur(true) : n ? await figur(false) : ev; for (let i; i = topf[o].shift();) await zeichnen(s, i); }));
const ende = async () => { p.kill(); await wait(200); process.exit(0); };
if (wahl.length) { console.log(liste.length, 'Übungen neu gezeichnet. Höhen und Muskelkarte bleiben, dafür ohne Auswahl aufrufen'); await ende(); }
// Muscle map: front and back next to each other. form = light and shadow without color, muskel = number per pixel (63 = none)
const k = await ev(`const B=440,H=960,g=neu(B*2,H*2),aus=[];for(const seite of[0,1]){g.f.uebung('karte',[],[]);if(seite)g.f.dreh(180,0);const w=g.f.winkel();g.f.bild(0,{modus:1});const form=klein(g.c,B,H);
  const best=new Uint8Array(B*H).fill(20),nr=new Uint8Array(B*H).fill(63);FIGUR.muskeln.forEach((m,i)=>{g.f.uebung('karte',[m],[]);if(seite)g.f.dreh(180,0);g.f.bild(0,{modus:2});const d=klein(g.c,B,H).getContext('2d').getImageData(0,0,B,H).data;for(let p=0;p<nr.length;p++){if(d[p*4]>best[p]){best[p]=d[p*4];nr[p]=i}}});aus.push({form,nr})}
 const F=document.createElement('canvas'),N=document.createElement('canvas');F.width=N.width=B*2;F.height=N.height=H;const n=N.getContext('2d'),I=n.createImageData(B*2,H);aus.forEach((a,s)=>{F.getContext('2d').drawImage(a.form,s*B,0);for(let y=0;y<H;y++)for(let x=0;x<B;x++){const p=y*B+x,q=(y*B*2+x+s*B)*4;I.data[q]=I.data[q+1]=I.data[q+2]=a.nr[p];I.data[q+3]=255}});n.putImageData(I,0,0);
 return{b:B*2,h:H,muskeln:FIGUR.muskeln,form:F.toDataURL('image/webp',.88),muskel:N.toDataURL('image/png')}`);
const kopf = '/* Created by model/images.mjs, do not edit by hand. BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan; Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0; MakeHuman (CC0). This file is licensed under CC-BY-SA 4.0. */\n';
writeFileSync(join(ZIEL, 'body.js'), kopf + 'window.KARTE=' + JSON.stringify(k) + ';\n/* Exercises with images: height at a width of 840, images in the order of the steps, their names */\nwindow.FOTO=' + JSON.stringify(Object.fromEntries(liste.filter(i => !i.includes('_')).map(i => [i, foto[i]]))) + ';\n'); console.log(liste.length, 'Übungen,', Math.round(summe / 1024), 'KB, Karte', Math.round(JSON.stringify(k).length / 1024), 'KB');
await ende();
