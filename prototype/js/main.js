import './data/strong-names.js';
import { ex0 } from './data/exercises.js';
import { ANT, GR, MB, ST } from './data/muscles.js';
import { GER, GRT } from './data/equipment.js';
import { MESS, TYPES } from './data/labels.js';
import { FERTIG, FV0 } from './data/plans.js';
import { FAM, STEIG, STUFE } from './data/progressions.js';
import { NEU, VERSION } from './data/release.js';
import { ein } from './core/settings.js';
import { DZ, EN, LOC, deutsch } from './core/language.js';
import { ago, clone, day, esc, fd, iso, mmss, nS, nW, nachTag, neuId, num, prTxt } from './core/format.js';
import { KG, LB, aus, kz, mu, mz, rein, sgn, signed, umSt } from './core/units.js';
import { NMAX, NOTL, SMAX } from './core/limits.js';
import { beiSpeichern, KEYD, S, defekt, rest, save, setDefekt, setRest, setS, zurueck } from './core/store.js';
import { HALT, all, alle, anteil, benutzt, eigen, ex, kannHalten, load, mal, ohne } from './core/exercises.js';
import {
  artSatz,
  brief,
  bs,
  columns,
  eachKg,
  exI,
  fields,
  fmt,
  kannUni,
  loadSig,
  mit,
  mitUni,
  mkSet,
  nextField,
  pur,
  seitenT,
  seitenW,
  setName,
  whole,
  zahlF,
  zwei,
} from './core/sets.js';
import {
  PER,
  bestSet,
  dMets,
  dNum,
  dTop,
  last,
  lastE,
  mitteln,
  ohneKg,
  perL,
  prZahl,
  prs,
  sess,
  setsN,
  vol,
} from './core/stats.js';
import { VOLL, effort, kgT, mitD, nachV, vBest, vT, wm } from './core/muscle-load.js';
import { ART, PLATTEN, hab, hatSch, naechst, rundG, scheiben, stange, vorrat } from './core/equipment.js';
import {
  KURZW,
  SPAN,
  SPL,
  VOLLW,
  WM,
  alter,
  fehltM,
  gruppen,
  inWoche,
  kurz,
  raum,
  tage,
  vonBis,
  vorschlag,
  woche,
  wochen,
} from './core/week.js';
import { dran, fvId, plan, planE, planItems, tagV, zahlW } from './core/plans.js';
import {
  addItem,
  blocks,
  canRir,
  closed,
  dauer,
  doneItems,
  doneN,
  editItem,
  editNeu,
  editSets,
  group,
  haltS,
  notizZu,
  openS,
  pause,
  prev,
  reorder,
  restSec,
  rirNeu,
  spaet,
  suggest,
  tidy,
  zuviel,
} from './core/workout.js';
import { IMPM, impOpt, impPlan, lange } from './core/strong-import.js';
import { sichPlan } from './core/backup.js';
import { falten, passt } from './core/search.js';
import { IOS, LOSE, TIMER } from './core/platform.js';

document.documentElement.lang = EN ? 'en' : 'de';
function thema() {
  const r = document.documentElement;
  if (ein.theme == 'auto') delete r.dataset.theme;
  else r.dataset.theme = ein.theme;
  window.Capacitor?.Plugins?.SystemBars?.setStyle({
    style: { auto: 'DEFAULT', light: 'LIGHT', dark: 'DARK' }[ein.theme],
  }).catch(() => {});
  const [red, green, blue] = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', `rgb(${red},${green},${blue})`);
  window.Capacitor?.isNativePlatform?.() &&
    window.Capacitor.Plugins.Appearance?.background({ red, green, blue }).catch(() => {});
}
thema();
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', thema);
const $ = s => document.querySelector(s);
beiSpeichern(ok => {
  $('#voll').hidden = ok;
});
let tab = 'train';
let stack = [];
let pick = new Set();
let q = '';
let grp = '';
let met = {};
let month = new Date();
let sel = null;
let sw = null;
let pad = null;
let lastSet = null;
let undo = null;
let beeped = false;
let ac = null;
month.setDate(1);
let timerEnd = null;
/* Web app: state of loading for use without a network, comes from web-app.mjs. In Safari itself it does not count, the Home Screen loads separately */
const offl = fertig => {
  const o = window.OFFLINE;
  return !o || LOSE
    ? ''
    : o.von && o.da >= o.von
      ? fertig
        ? 'Offline bereit: Alles ist auf diesem Gerät gespeichert.'
        : ''
      : `Lädt für offline: ${o.von ? Math.floor((o.da / o.von) * 100) : 0} %. Bitte mit Internet geöffnet lassen.`;
};
addEventListener('offlinestand', () =>
  document.querySelectorAll('[data-off]').forEach(e => {
    const t = offl(e.dataset.off);
    if (e.dataset.t != t) {
      e.dataset.t = t;
      e.textContent = t;
    }
  }),
);
function syncTimer() {
  const end = rest && rest.end > Date.now() ? rest.end : null;
  if (!TIMER || end === timerEnd || (!end && rest)) return;
  timerEnd = end;
  (end ? TIMER.start({ endAt: end, englisch: !!EN, glocke: ein.glocke, impuls: ein.impuls }) : TIMER.cancel()).catch(
    e => toast('Pausen-Alarm nicht verfügbar: ' + (e.message || e)),
  );
}
/* Notifications: the question comes once, when the first rest is running. still = Android shows none, then the timer shows the way there */
let still = false;
async function alarm(frag) {
  if (!TIMER) return;
  try {
    let { notifications: an, neu } = await TIMER.check();
    if (!an && frag && neu) {
      an = (await TIMER.prepare()).notifications;
      if (an) {
        timerEnd = null;
        syncTimer();
      }
    }
    if (still == an) {
      still = !an;
      if (stack.at(-1)?.t == 'timer') sheet();
    }
  } catch {}
}
function check(i, j) {
  const w = S.w,
    it = w.items[i],
    e = ex(it.e),
    s = it.sets[j];
  w.act = i;
  pad = null;
  if (sw?.s == s) stopSw();
  if (s.done) {
    s.done = false;
    delete s.ask;
    if (rest && rest.dt === s.dt) setRest(null);
    delete s.dt;
    return;
  }
  s.done = true;
  s.dt = Date.now();
  w.items.forEach(x =>
    x.sets.forEach(y => {
      if (y.ask) ein.rir = 1;
      delete y.ask;
    }),
  );
  if (load(e) && s.k != 'w') s.ask = 1;
  lastSet = s;
  /* A changed weight also applies to following sets that nobody has adjusted yet */
  if (s.k == 'a' && s.kg != null && loadSig(s) != s.kg0) {
    it.sets.slice(j + 1).forEach(x => {
      if (!x.done && x.k == 'a' && loadSig(x) == x.kg0) {
        x.kg = s.kg;
        if (s.kgR != null) x.kgR = s.kgR;
        x.kg0 = loadSig(x);
      }
    });
    s.kg0 = loadSig(s);
  }
  if (w.edit) return;
  const nx = it.sets[j + 1],
    k = nx && !nx.done ? nx.k : '';
  let sec = restSec(it, j);
  if (s.k != 'w' && k != 'd' && k != 'p') {
    const o = group(i).find(x => x != i && openS(w.items[x]) && doneN(w.items[x]) < doneN(it));
    if (o != null) {
      sec = 0;
      toast('Ohne Pause weiter: ' + ex(w.items[o].e).n);
    }
  }
  if (sec) startRest(sec, s);
  else setRest(null);
}
const zuFrage = (it, s, i, j) => {
  const z = zuviel(it, s);
  return z
    ? `<div class="tip" data-fk="z${kid(s)}" role="status"><p><b>${kz(z.v)} ${KG}, stimmt das?</b></p>${z.b > 0 ? `<p class="sm">Bisher höchstens ${kz(z.b)} ${KG}.</p>` : ''}<div class="row" style="gap:18px">${z.n ? btn(`komma:${i}:${j}`, `${kz(z.n)} ${KG} nehmen`, 'txt') : btn(`aendern:${i}:${j}`, 'Ändern', 'txt')}${btn(`stimmt:${i}:${j}`, 'Stimmt so', 'txt')}</div></div>`
    : '';
};
function setKind(it, j, k) {
  const e = exI(it),
    s = it.sets[j],
    p = it.sets[j - 1];
  if (s.k == k) return;
  s.k = k;
  delete s.ask;
  if (s.done) return;
  const src =
      it.sets.slice(0, j).findLast(x => x.k == 'a') ||
      it.sets.find(x => x != s && x.k == 'a') ||
      lastE(e)?.sets.find(x => x.k == 'a') ||
      s,
    n = mkSet(e, k == 'd' && p && p.k != 'w' ? p : src, k);
  if (k == 'w') eachKg(n, v => (e.t == 'bw' ? 0 : rundG(e, v / 2, 2.5)));
  if (k == 'd')
    eachKg(n, v => (e.t == 'bw' ? (vorrat(e) ? naechst(e, v, -10) : umSt(v, -10)) : rundG(e, v * 0.8, e.st || 2.5, v)));
  if (k == 'p') for (const f of ['r', 'rR', 'rT', 'rW']) if (n[f] != null) n[f] = 3;
  Object.assign(s, n, { kg0: loadSig(n) });
  if (p && p == lastSet && p.done && !S.w.edit) {
    if (k == 'd') setRest(null);
    if (k == 'p') startRest(15, p);
  }
}
function delSet(it, s) {
  const j = it.sets.indexOf(s);
  if (j < 0) return;
  if (sw?.s == s) sw = null;
  it.sets.splice(j, 1);
  render();
  toast('Satz gelöscht', () => it.sets.splice(j, 0, s));
}
function startRest(s, set) {
  setRest({ end: Date.now() + s * 1000, len: s, dt: set.dt });
  beeped = false;
  alarm(1);
  ton();
}
/* Browsers only allow sound after a tap, and the iPhone stops it once the app was in the background.
 Not in the Android app: RestBell rings there, and an open audio channel would count as playing music */
function ton() {
  if (TIMER) return;
  try {
    ac = ac || new (window.AudioContext || webkitAudioContext)();
    if (ac.state != 'running') ac.resume().catch(() => {});
  } catch {}
}
if (!TIMER) {
  document.addEventListener('click', () => {
    if (rest) ton();
  });
  document.addEventListener('visibilitychange', () => {
    if (rest && ac && document.visibilityState == 'visible') ton();
  });
}
/* Bell in the browser. In the app the system plays the same bell, also on a locked phone */
function beep() {
  if (TIMER) return;
  if (ein.impuls) navigator.vibrate?.(450);
  if (!ein.glocke) return;
  try {
    const n = ac.currentTime;
    for (const [s, l] of [
      [0, 0.85],
      [0.24, 1],
    ])
      [
        [1, 1, 4.2],
        [1.006, 0.5, 4.2],
        [2.03, 0.55, 5.5],
        [2.74, 0.45, 7],
        [4.12, 0.25, 10],
        [5.43, 0.14, 15],
      ].forEach(([f, v, d]) => {
        const o = ac.createOscillator(),
          g = ac.createGain(),
          a = n + s,
          e = s ? a + 6 / d : n + 0.24;
        o.frequency.value = 940 * f;
        g.gain.setValueAtTime(0.15 * v * l, a);
        g.gain.exponentialRampToValueAtTime(0.15 * v * l * Math.exp(-d * (e - a)), e);
        o.connect(g).connect(ac.destination);
        o.start(a);
        o.stop(e);
      });
  } catch {}
}
function stopSw() {
  if (!sw) return;
  sw.s[sw.f] = Math.max(1, Math.round((Date.now() - sw.t) / 1000));
  sw = null;
}
/* Create own exercises and import the workouts */
function impDo(p) {
  const alt = S,
    b = S,
    own = [...S.own],
    rest = { ...S.rest },
    impz = { ...S.impz },
    Z = {};
  p.N.forEach((x, i) => {
    let id = x.ziel;
    if (!x.weg && !id) {
      id = 'o' + Date.now() + i;
      own.push({ id, ...x.roh });
    }
    impz[x.n] = { z: id || '', m: x.mod, weg: x.weg };
    if (x.weg) return;
    Z[x.n] = { id, m: IMPM[x.mod] || (s => s), t: x.mod == 'teile' };
    if (p.rest[x.n] && rest[id] == null) rest[id] = p.rest[x.n];
  });
  const E = id => own.find(o => o.id == id) || ex0(id),
    satz = (e, s) => ({
      k: s.k,
      ...{
        wr: { kg: s.kg, r: s.r },
        bw: { kg: s.kg, r: s.r },
        iso: { kg: s.kg, s: s.s },
        cardio: { min: Math.round(s.s / 6) / 10, km: s.km },
      }[e.t],
      ...(e.uni ? (e.t == 'iso' ? { sR: s.s } : { rR: s.r }) : e.teile ? { rT: s.rT ?? s.r, rW: s.rW ?? s.r } : {}),
      ...(s.rir != null && { rir: s.rir }),
    });
  const dazu = p.neu
    .map(w => ({
      id: w.id,
      d: w.d,
      dur: w.dur,
      items: w.items
        .filter(i => Z[i.n])
        .map(i => ({
          e: Z[i.n].id,
          sets: (Z[i.n].t
            ? i.sets.flatMap((s, k, a) => (k % 3 ? [] : [{ ...s, rT: a[k + 1].r, rW: a[k + 2].r }]))
            : i.sets
          ).map(s => satz(E(Z[i.n].id), Z[i.n].m(s))),
        })),
    }))
    .filter(w => w.items.length);
  setS({ ...b, hist: b.hist.concat(dazu).sort(nachTag), own, rest, impz });
  render();
  toast(nW(dazu.length) + ' übernommen', zurueck(alt));
}
/* Everything from the file is checked and rebuilt, because IDs and numbers later appear unescaped in the page */
let sich = null;
/* What is already here wins. Rest times and left/right are also only added where nothing is set yet */
function sichDo(p) {
  const alt = S,
    b = S,
    U = Object.entries(p.uni)
      .filter(([k]) => !(k in (b.uni || {})))
      .map(([k, v]) => [ex0(k), ex0(k).uni, v]);
  setS({
    ...b,
    hist: b.hist.concat(p.neu).sort(nachTag),
    pl: b.pl.concat(p.pl),
    vl: b.vl.concat(p.vl.filter(v => !b.vl.some(y => y.id == v.id))),
    akt: b.akt || p.akt,
    own: b.own.concat(p.own),
    rest: { ...p.rest, ...b.rest },
    uni: { ...p.uni, ...b.uni },
    impz: { ...p.impz, ...b.impz },
    bw: (b.bw || []).concat(p.bw).sort(nachTag),
    gr: (b.gr || []).concat(p.gr).sort(nachTag),
  });
  U.forEach(([e, , v]) => (e.uni = v));
  render();
  toast(p.neu.length ? nW(p.neu.length) + ' übernommen' : 'Export übernommen', () => {
    zurueck(alt)();
    U.forEach(([e, v]) => (e.uni = v));
  });
}
let imp = null;
const impNeu = () => {
  const y = D.querySelector('.db').scrollTop;
  sheet();
  D.querySelector('.db').scrollTop = y;
};
/* prototype/images and body.js, created by model/images.mjs. FOTO: height at a width of 840, sequence of the images, their names. Own exercises have none or show those of another one with bild */
const FO = e => window.FOTO?.[e.bild || e.id];
const bildK = e =>
  FO(e)
    ? `<img src="images/${e.bild || e.id}.webp" width="132" height="132" loading="lazy" alt="">`
    : `<b aria-hidden="true">${esc(e.n[0].toUpperCase())}</b>`;
const klein = (e, a = '') => `<span class="th"${a && ` data-a="${a}"`}>${bildK(e)}</span>`;
const klickBild = e =>
  FO(e) ? `<button class="th" data-a="info:${e.id}" aria-label="${esc(e.n)} öffnen">${bildK(e)}</button>` : klein(e);
/* Steps of an exercise in images, tapping opens the large view. klein = strip in one row, for the overview of an exercise you have already done */
const bildU = (e, k) => `images/${e.bild || e.id}-${k}.webp`;
const bilder = (e, klein) => {
  const f = FO(e);
  if (!f) return '';
  const n = f[1].length;
  return `<div class="mov ${klein ? 'streif' : n < 2 ? 'eins' : n == 3 ? 'two drei' : 'two'}"${klein ? ` style="--n:${n}"` : ''}>${[...f[1]].map((k, i) => `<button data-a="bild:${e.id}:${i}" aria-label="${f[2][i] || 'Bild'} vergrößern"><img src="${bildU(e, k)}" width="840" height="${f[0]}" alt="${f[2][i] || 'Ausführung'}">${n < 2 ? '' : `<span class="sm mut">${n > 2 && !e.teile ? i + 1 + '. ' : ''}${f[2][i]}</span>`}</button>`).join('')}</div>`;
};
/* Large view: swiping turns the page, two fingers or a double tap zoom */
let gv = { z: 1, x: 0, y: 0 };
let gp = new Map();
let g0 = null;
let gTap = 0;
const gvSetz = (z, x, y) => {
  const b = D.querySelector('.gv'),
    c = (v, l) => Math.max(l * (1 - z), Math.min(0, v));
  z = Math.max(1, Math.min(5, z));
  gv = { z, x: c(x, b.clientWidth), y: c(y, b.clientHeight) };
  b.firstElementChild.style.transform = `translate(${gv.x}px,${gv.y}px) scale(${z})`;
};
const gvZeig = i => {
  const s = stack.at(-1);
  if (!s.id) return;
  const n = FO(ex(s.id))[1].length;
  s.i = (i + n) % n;
  D.querySelectorAll('.gv img').forEach((b, k) => b.classList.toggle('on', k == s.i));
  D.querySelectorAll('[data-a^="gvz:"]').forEach((b, k) => b.setAttribute('aria-pressed', k == s.i));
};
function gvAb(ev) {
  const b = ev.target.closest?.('.gv');
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.setPointerCapture(ev.pointerId);
  gp.set(ev.pointerId, [ev.clientX - r.x, ev.clientY - r.y]);
  gvStart(ev);
}
/* Starting position for every finger that is added or lifted */
function gvStart(ev) {
  const P = [...gp.values()],
    m = k => P.reduce((a, p) => a + p[k], 0) / P.length;
  g0 = P.length
    ? {
        ...gv,
        mx: m(0),
        my: m(1),
        d: P[1] ? Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) : 0,
        t: P.length > 1 || gp.zwei ? 0 : ev.timeStamp,
      }
    : null;
  gp.zwei = P.length > 1 || (P.length && gp.zwei);
}
function gvZug(ev) {
  if (!gp.has(ev.pointerId) || !g0) return;
  const b = D.querySelector('.gv');
  if (!b) {
    gp.clear();
    return;
  }
  const r = b.getBoundingClientRect();
  gp.set(ev.pointerId, [ev.clientX - r.x, ev.clientY - r.y]);
  const P = [...gp.values()],
    m = k => P.reduce((a, p) => a + p[k], 0) / P.length;
  if (P[1]) {
    const z = Math.max(1, Math.min(5, (g0.z * Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1])) / (g0.d || 1)));
    gvSetz(z, m(0) - ((g0.mx - g0.x) * z) / g0.z, m(1) - ((g0.my - g0.y) * z) / g0.z);
  } else if (g0.z > 1) gvSetz(g0.z, g0.x + m(0) - g0.mx, g0.y + m(1) - g0.my);
}
function gvAuf(ev) {
  const p = gp.get(ev.pointerId);
  if (!p) return;
  const g = g0;
  gp.delete(ev.pointerId);
  if (ev.type == 'pointerup' && g?.t && D.querySelector('.gv')) {
    const dx = p[0] - g.mx,
      dy = p[1] - g.my;
    if (Math.hypot(dx, dy) < 10) {
      if (ev.timeStamp - gTap < 350) {
        gTap = 0;
        gv.z > 1 ? gvSetz(1, 0, 0) : gvSetz(2.5, p[0] * -1.5, p[1] * -1.5);
      } else gTap = ev.timeStamp;
    } else if (gv.z == 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
      gvZeig(stack.at(-1).i + (dx < 0 ? 1 : -1));
  }
  gvStart(ev);
}
/* Muscle map: image of the figure from the front and back (body.js), every muscle is colored here. fill(m) returns the color or 'um' for an outline, plain is the small version, 2 the medium one */
let KB = null;
const KC = new Map();
const UMR = [75, 87, 92];
function kLaden() {
  const K = window.KARTE;
  if (!K) return;
  const l = u =>
      new Promise((ok, no) => {
        const b = new Image();
        b.onload = () => ok(b);
        b.onerror = no;
        b.src = u;
      }),
    d = (b, s) => {
      const c = document.createElement('canvas');
      c.width = K.b / s;
      c.height = K.h / s;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = b.glatt;
      x.imageSmoothingQuality = 'high';
      x.drawImage(b, 0, 0, c.width, c.height);
      return x.getImageData(0, 0, c.width, c.height);
    };
  Promise.all([l(K.form), l(K.muskel)])
    .then(([f, m]) => {
      f.glatt = true;
      m.glatt = false;
      KB = [1, 4, 2].map(s => ({ f: d(f, s), m: d(m, s) }));
      render();
      if (D.open) sheet();
    })
    .catch(console.error);
}
const RGB = new Map();
const rgb = (c, k) => {
  k += c;
  if (!RGB.has(k)) {
    const p = document.createElement('i');
    p.style.color = c;
    document.body.append(p);
    const x = document.createElement('canvas').getContext('2d');
    x.fillStyle = getComputedStyle(p).color;
    p.remove();
    x.fillRect(0, 0, 1, 1);
    RGB.set(k, x.getImageData(0, 0, 1, 1).data);
  }
  return RGB.get(k);
};
/* Small figures in lists are expensive, so they are made after the page is drawn, one after another */
const KW = new Map();
let kwT = 0;
function kNach() {
  kwT = 0;
  for (const [id, f] of KW) {
    KW.delete(id);
    const b = document.querySelector(`img[data-kn="${id}"]`);
    if (!b) continue;
    b.src = f();
    b.removeAttribute('data-kn');
    break;
  }
  if (KW.size) kwT = setTimeout(kNach);
}
let kwN = 0;
function bodyMap(fill, act, label, plain) {
  const cls = plain ? '' : ` class="karte" role="img" aria-label="${label}"${act ? ` data-karte="${act}"` : ''}`,
    box = `viewBox="0 0 880 960"`;
  if (!KB) return `<svg ${box}${plain ? ' aria-hidden="true"' : cls}></svg>`;
  const g = plain == 2 ? 2 : plain ? 1 : 0,
    cs = KARTE.muskeln.map(m => fill(m) || ''),
    art =
      getComputedStyle(document.documentElement).getPropertyValue('--m1') +
      matchMedia('(prefers-color-scheme:dark)').matches +
      document.documentElement.dataset.theme,
    key = g + cs.join() + art;
  const mal = () => {
    let u = KC.get(key);
    if (u) return u;
    const { f, m } = KB[g],
      C = cs.map(c => c && c != 'um' && rgb(c, art)),
      o = new ImageData(f.width, f.height),
      a = f.data,
      z = o.data,
      R = [-16, 16, -16 * f.width, 16 * f.width];
    for (let p = 0; p < z.length; p += 4) {
      const n = m.data[p],
        s = a[p] / 255;
      let c = C[n];
      if (cs[n] == 'um' && R.some(r => m.data[p + r] != n)) c = UMR;
      z[p + 3] = a[p + 3];
      for (let d = 0; d < 3; d++) z[p + d] = c ? c[d] * Math.min(1, s * 1.12) : a[p];
    }
    const c = document.createElement('canvas');
    c.width = f.width;
    c.height = f.height;
    c.getContext('2d').putImageData(o, 0, 0);
    u = c.toDataURL('image/webp', 0.92);
    const V = [...KC.keys()].filter(k => k[0] == g);
    if (V.length >= (g == 1 ? 400 : 20)) KC.delete(V[0]);
    KC.set(key, u);
    return u;
  };
  if (plain && !KC.has(key)) {
    KW.set(++kwN, mal);
    kwT ||= setTimeout(kNach);
    return `<img data-kn="${kwN}" width="70" height="76" alt="">`;
  }
  const u = mal();
  return plain
    ? `<img src="${u}" alt="">`
    : `<span class="kw"><img src="${u}"${cls}></span>` +
        '<span class="vh sm mut"><span>vorn</span><span>hinten</span></span>';
}
/* Which muscle lies under the finger, with some tolerance */
function kTipp(b, x, y) {
  const r = b.getBoundingClientRect(),
    m = KB[0].m,
    X = ((x - r.x) / r.width) * m.width,
    Y = ((y - r.y) / r.height) * m.height;
  for (const q of [0, 8, 16])
    for (let i = 0; i < (q ? 8 : 1); i++) {
      const n =
          m.data[4 * (Math.round(Y + q * Math.sin(i * 0.785)) * m.width + Math.round(X + q * Math.cos(i * 0.785)))],
        k = KARTE.muskeln[n];
      if (k && ST[k]) return k;
    }
}
/* Tint and outline the tapped muscle on the map, front and back, left and right, plus everything on the page that belongs to it (data-m). Tapping again or next to it clears the selection */
function kWahl(b, m) {
  const w = b.parentNode,
    t = $('#mn');
  w._t ??= t.innerHTML;
  w.querySelector('canvas')?.remove();
  const aus = !m || w.dataset.m == m;
  for (const x of b.closest('.db').querySelectorAll('[data-m]:not(.kw)'))
    x.classList.toggle('hi', !aus && x.dataset.m.split(' ').includes(m));
  if (aus) {
    delete w.dataset.m;
    t.innerHTML = w._t;
    return;
  }
  w.dataset.m = m;
  A[b.dataset.karte](m);
  const q = KB[0].m,
    B = q.width,
    H = q.height,
    nr = KARTE.muskeln.indexOf(m),
    neu = () => {
      const c = document.createElement('canvas');
      c.width = B;
      c.height = H;
      return [c, c.getContext('2d', { willReadFrequently: true })];
    },
    F = [10, 152, 163];
  const [roh, x] = neu(),
    I = x.createImageData(B, H);
  for (let p = 0; p < I.data.length; p += 4) if (q.data[p] == nr) I.data[p + 3] = 255;
  x.putImageData(I, 0, 0);
  /* Smooth the shape so that the edge does not fray */
  const [form, y] = neu();
  y.filter = 'blur(3px)';
  y.drawImage(roh, 0, 0);
  const G = y.getImageData(0, 0, B, H);
  for (let p = 0; p < G.data.length; p += 4) {
    for (let d = 0; d < 3; d++) G.data[p + d] = F[d];
    G.data[p + 3] = Math.max(0, Math.min(255, (G.data[p + 3] - 90) * 6));
  }
  y.filter = 'none';
  y.putImageData(G, 0, 0);
  const [c, z] = neu();
  for (let i = 0; i < 24; i++) z.drawImage(form, 7 * Math.cos((i * Math.PI) / 12), 7 * Math.sin((i * Math.PI) / 12));
  z.globalCompositeOperation = 'destination-out';
  z.drawImage(form, 0, 0);
  z.globalCompositeOperation = 'source-over';
  z.globalAlpha = 0.35;
  z.drawImage(form, 0, 0);
  w.append(c);
}
function muscles(e) {
  const A = e.P || [],
    B = e.Q || [],
    C = e.T || [];
  const g = (a, l, c) =>
    a.length
      ? `<div class="mg"><span class="lab">${l}</span><div>${a.map(x => `<button class="${c}" data-a="mwahl:${x}" data-m="${x}">${ST[x]}</button>`).join('')}</div></div>`
      : '';
  return (
    bodyMap(
      m => (A.includes(m) ? 'var(--m1)' : B.includes(m) ? 'var(--m2)' : C.includes(m) ? 'var(--m3)' : ''),
      'mus',
      'Muskelkarte: ' +
        A.concat(B, C)
          .map(x => ST[x])
          .join(', '),
    ) +
    `<p id="mn" class="sm mut" style="text-align:center" aria-live="polite">Muskel antippen, um den Namen zu sehen</p>${g(A, 'Hauptmuskeln', 'm1') || '<p class="mut">Keine Muskeln angegeben</p>'}${g(B, 'Unterstützend', 'm2')}${g(C, 'Stabilisierend', 'm3')}`
  );
}
const HEAT = [
  [0, '--m0'],
  [0.25, '--m3'],
  [0.6, '--m2'],
  [1, '--m1'],
];
const farbe = x => {
  const w = Math.min(1, x),
    i = HEAT.findIndex(x => w <= x[0]) || 1,
    [a, A] = HEAT[i - 1],
    [b, B] = HEAT[i];
  return `color-mix(in srgb,var(${B}) ${Math.round((100 * (w - a)) / (b - a))}%,var(${A}))`;
};
const heat =
  (o, voll = VOLL) =>
  m =>
    o[m] ? farbe(wm(o[m]) / voll) : '';
/* Switch between sets and volume. Plans and templates have no weights and therefore only sets */
const massW = () =>
  `<div class="seg" role="group" aria-label="Belastung messen in" style="margin:4px 0 10px">${[
    ['s', 'Sätze'],
    ['v', 'Volumen'],
  ]
    .map(([k, l]) => btn('mass:' + k, l, '', `aria-pressed="${ein.bel == k}"`))
    .join('')}</div>`;
function vKarte(o, { je, label, mitte }) {
  const R = vBest(je),
    L = Object.entries(o)
      .filter(x => x[1].v >= 0.5)
      .sort((a, b) => vT(o, R, b[0]) - vT(o, R, a[0]) || b[1].v - a[1].v),
    A1 = L.filter(x => x[1].p),
    A2 = L.filter(x => !x[1].p),
    N = Object.keys(o).filter(m => o[m].v < 0.5),
    best = je == 'w' ? 'deine beste Woche' : 'dein bestes Workout';
  const U = je == 'w' ? fehltM(o) : null;
  return (
    bodyMap(m => (o[m] ? farbe(vT(o, R, m)) : U?.has(m) ? 'um' : ''), 'mset', label.replace('Sätzen', 'Volumen')) +
    `<div id="mn" class="sm" style="text-align:center;min-height:44px" aria-live="polite"><span class="mut">Muskel antippen, um die Übungen zu sehen</span></div><div class="row sm mut" style="margin:6px 0 10px">nichts<span class="scale null${U ? ' um' : ''}"></span>wenig<span class="scale"></span><span>${best}</span></div><p class="sm mut">${je == 'w' ? 'Volumen ist Gewicht mal Wiederholungen. Jeder Muskel wird mit seiner eigenen bisher besten Woche verglichen, denn Beine bewegen immer mehr als Schultern.' : 'Volumen ist Gewicht mal Wiederholungen. Jeder Muskel wird mit seinem eigenen bisher besten Workout verglichen, denn Beine bewegen immer mehr als Schultern.'} <span>${`Unterstützend zählt ${num(ANT.q)}, stabilisierend ${num(ANT.t)}.`}</span></p>${mitte}` +
    (A1.length
      ? `<div class="mg"><span class="lab">Direkt trainiert, umgerechnetes Volumen</span>${A1.map(([m, x]) => `<button class="mz" data-a="mwahl:${m}" data-m="${m}"><span class="row"><b>${ST[m]}</b><span class="sm mut">${kgT(x.v)} · ${Math.round(100 * vT(o, R, m))} %</span></span><span class="bal"><i style="width:${100 * vT(o, R, m)}%"></i></span></button>`).join('')}</div>`
      : '') +
    (A2.length
      ? `<div class="mg"><span class="lab">Nur mitgearbeitet, umgerechnetes Volumen</span><div>${A2.map(([m, x]) => `<button class="${x.q ? 'm2' : 'm3'}" data-a="mwahl:${m}" data-m="${m}">${ST[m]} · ${kgT(x.v)}</button>`).join('')}</div></div>`
      : '') +
    (N.length
      ? `<div class="mg"><span class="lab">Trainiert, aber ohne Volumen</span><p class="sm mut" style="margin-bottom:8px">Halteübungen und Übungen ohne Gewicht haben kein Volumen.</p><div>${N.map(m => `<button class="m3" data-a="mwahl:${m}" data-m="${m}">${ST[m]}</button>`).join('')}</div></div>`
      : '')
  );
}
/* Muscle map of a workout with a list: directly trained ones as bars, the others small below. Numbers are converted sets */
function mKarte(
  o,
  {
    voll = VOLL,
    label = 'Muskeln nach Sätzen in diesem Workout',
    leer = 'Noch keine Sätze abgehakt. Aufwärmsätze zählen nicht.',
    mitte = '',
    je = '',
  } = {},
) {
  if (je && Object.keys(o).length) {
    const u = massW();
    if (nachV()) return u + vKarte(o, { je, label, mitte });
    return u + mKarte(o, { voll, label, leer, mitte, kg: 1 });
  }
  const kg = arguments[1]?.kg;
  const L = Object.entries(o).sort((a, b) => wm(b[1]) - wm(a[1])),
    top = Math.max(voll, ...L.map(x => wm(x[1]))),
    A1 = L.filter(x => x[1].p),
    A2 = L.filter(x => !x[1].p),
    i = n => `<i style="width:${(100 * n) / top}%"></i>`;
  const U = voll == VOLLW && L.length ? fehltM(o) : null,
    hz = heat(o, voll);
  return (
    bodyMap(m => hz(m) || (U?.has(m) ? 'um' : ''), 'mset', label) +
    `<div id="mn" class="sm" style="text-align:center;min-height:44px" aria-live="polite"><span class="mut">${L.length ? 'Muskel antippen, um die Übungen zu sehen' : leer}</span></div>` +
    (L.length
      ? `<div class="row sm mut" style="margin:6px 0 10px">nichts<span class="scale null${U ? ' um' : ''}"></span>wenig<span class="scale"></span>ab ${voll} Sätzen</div><p class="sm mut">${`Ein Satz zählt für Hauptmuskeln 1, unterstützend ${num(ANT.q)}, stabilisierend ${num(ANT.t)}.`}${kg ? '</p><p class="sm mut">Lockere Sätze zählen weniger, gemessen an Gewicht und Wiederholungen deiner besten Leistung in den 90 Tagen davor.' : ''}</p>` +
        mitte
      : '') +
    (A1.length
      ? `<div class="mg"><span class="lab">Direkt trainiert, umgerechnete Sätze</span>${A1.map(([m, x]) => `<button class="mz" data-a="mwahl:${m}" data-m="${m}"><span class="row"><b>${ST[m]}</b><span class="sm mut"><span>${nS(wm(x))}</span>${kg && x.v >= 0.5 ? ` · ${kgT(x.v)}` : ''}</span></span><span class="bal">${i(x.p)}${i(x.q * ANT.q)}${i(x.t * ANT.t)}</span></button>`).join('')}</div>`
      : '') +
    (A2.length
      ? `<div class="mg"><span class="lab">Nur mitgearbeitet, umgerechnete Sätze</span><div>${A2.map(([m, x]) => `<button class="${x.q ? 'm2' : 'm3'}" data-a="mwahl:${m}" data-m="${m}">${ST[m]} · ${num(wm(x))}</button>`).join('')}</div></div>`
      : '')
  );
}
/* w = what the average stands for, empty for single entries */
const wert = (v, u, l, w) =>
  `<b>${num(v >= 1000 ? Math.round(v) : Math.round(v * 10) / 10)} ${u}</b><span class="sm mut">${w ? `<span>${w}</span> · ` : ''}<span>${l}</span></span>`;
/* Round steps of the axis: 1, 2, 2.5 or 5 times a power of ten, at most three intervals */
const schritt = d => [1, 2, 2.5, 5, 10].map(x => x * 10 ** Math.floor(Math.log10(d / 3))).find(x => d / x <= 3 + 1e-9);
/* oben = selection of the measure, bal = bars from zero for amounts, otherwise a line for values such as weight, where zero says nothing.
 Bars are on the time axis, a week without an entry stays empty. The last 30 entries are shown, for bars the last 30 weeks or months */
function chart(pts, u, id, { oben = '', was = 'Durchschnitt', bal } = {}) {
  pts = pts.map(p => ({ ...p, v: mz(p.v, u) }));
  u = mu(u);
  if (pts.length < 2) return oben + '<p class="mut">Der Verlauf erscheint ab zwei Einträgen.</p>';
  const per = S.per || 'w',
    w = per == 'e' ? '' : was,
    wahl = `<div class="per" role="group" aria-label="Durchschnitt je Zeitraum">${PER.map(([k, l]) => btn('per:' + k, l, '', `aria-pressed="${k == per}"`)).join('')}</div>`;
  pts = mitteln(pts, per);
  if (pts.length < 2)
    return (
      oben +
      `<p class="cr">${wert(pts[0].v, u, perL(pts[0].d, per), w)}</p><p class="mut">Das Diagramm erscheint ab zwei ${per == 'w' ? 'Wochen' : 'Monaten'} mit Einträgen.</p>` +
      wahl
    );
  const nr = (p, i) =>
      per == 'w' ? Math.round(tage(pts[0].d, p.d) / 7) : per == 'm' ? 12 * p.d.slice(0, 4) + +p.d.slice(5, 7) : i,
    N = pts.map(nr),
    z = N.at(-1);
  pts = bal ? pts.filter((p, i) => z - N[i] < 30) : pts.slice(-30);
  const n0 = z - N.filter(x => z - x < 30)[0] + 1;
  const W = Math.min(480, innerWidth) - (id == 'ex' ? 32 : 48),
    H = 180,
    B = H - 24,
    v = pts.map(p => p.v),
    t = pts.map(p => +day(p.d)),
    lo = Math.min(...v),
    hi = Math.max(...v),
    st = schritt(bal ? hi : hi - lo || 1);
  let a = bal ? 0 : Math.floor(lo / st + 1e-9) * st,
    b = Math.ceil(hi / st - 1e-9) * st;
  if (a == b) {
    a -= st;
    b += st;
  }
  const T = Array.from({ length: Math.round((b - a) / st) + 1 }, (_, i) => a + i * st),
    L = Math.max(...T.map(k => num(k).length)) * 7.3 + 10,
    f = (W - L) / n0,
    g = Math.min(40, f * 0.76),
    Y = k => B - ((k - a) / (b - a)) * (B - 8),
    X = i =>
      bal
        ? L + (n0 - 1 - z + N[N.length - pts.length + i] + 0.5) * f
        : L + 6 + ((t[i] - t[0]) / (t.at(-1) - t[0] || 1)) * (W - L - 12),
    saeule = (x, h) => {
      const r = Math.min(4, g / 2, h);
      return `<path class="ba" d="M${x - g / 2} ${B}v${r - h}q0 ${-r} ${r} ${-r}h${g - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`;
    },
    dat = d => fd(d, per == 'm' ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });
  return `${oben}<p id="${id}r" class="cr" aria-live="polite">${wert(v.at(-1), u, perL(pts.at(-1).d, per), w)}</p><svg class="ch" data-id="${id}" data-u="${u}" data-w="${w}" data-p="${esc(JSON.stringify(pts.map((p, i) => [Math.round(X(i)), Math.round(Y(p.v)), p.v, perL(p.d, per)])))}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf, ${pts.length} ${{ e: 'Einträge', w: 'Wochen', m: 'Monate' }[per]}">
 ${T.map(m => `<path d="M${L} ${Y(m)}H${W}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(m) + 4.5}" text-anchor="end">${num(m)}</text>`).join('')}
 ${
   bal
     ? v
         .map((k, i) => saeule(X(i), B - Y(k)))
         .join('')
         .replace(/class="ba"(?!.*class="ba")/, 'class="ba an"')
     : `<polyline points="${v.map((k, i) => X(i) + ',' + Y(k)).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path class="cx" stroke="var(--mut)" stroke-dasharray="3 3"/><circle class="dot" cx="${X(v.length - 1)}" cy="${Y(v.at(-1))}" r="5" fill="var(--ac)" stroke="var(--bg)" stroke-width="2"/>`
 }
 <text x="${L}" y="${H - 4}">${dat(pts[0].d)}</text><text x="${W}" y="${H - 4}" text-anchor="end">${dat(pts.at(-1).d)}</text></svg>${wahl}`;
}
const M = $('#main');
const btn = (a, t, c = 'sec', x = '') => `<button class="${c}" data-a="${a}" ${x}>${t}</button>`;
const OK =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-label="erledigt"><path d="M4 10.5l4 4 8-9"/></svg>';
const notizTxt = h =>
  h.note?.trim()
    ? `<p translate="no" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(h.note.trim())}</p>`
    : '';
/* Name of a workout: the one from the plan, otherwise the two groups with the most sets */
function wName(h) {
  const v = h.pl && tagV(...h.pl);
  if (v) return esc(v.n);
  const c = {};
  h.items.forEach(i => {
    const g = ex(i.e)?.g;
    if (g) c[g] = (c[g] || 0) + i.sets.length;
  });
  return (
    Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(x => x[0])
      .join(' & ') || 'Workout'
  );
}
const kpis = h => {
  const v = Math.round(vol(h.items, h.d));
  return `<span class="kpi"><span><small>Dauer</small><b>${h.dur} <i>min</i></b></span>${v ? `<span><small>Volumen</small><b>${num(Math.round(aus(v)))} <i>${KG}</i></b></span>` : ''}<span><small>Sätze</small><b>${setsN(h)}</b></span></span>`;
};
const wCard = (h, p) => {
  return `<button class="card" data-a="wo:${h.id}"><span class="row" style="align-items:flex-start"><span class="grow"><span class="ct">${wName(h)}</span><span class="cd">${fd(h.d, { weekday: 'long', day: 'numeric', month: 'long' })}</span>${p ? `<span class="prb">${IC.cup}${prTxt(p)}</span>` : ''}</span><span class="mini">${bodyMap(heat(effort(mitD(h))), '', '', true)}</span></span>${kpis(h)}
 <span class="xl">${h.items
   .slice(0, 5)
   .map(i => {
     const e = ex(i.e);
     return e
       ? `<span><span>${i.sets.filter(s => s.k != 'w').length}×</span><span>${esc(e.n)}</span><span>${fmt(e, bestSet(e, i.sets))}</span></span>`
       : '';
   })
   .join(
     '',
   )}${h.items.length > 5 ? `<span><span></span><span class="mut">und ${h.items.length - 5} weitere</span><span></span></span>` : ''}</span>${h.note?.trim() ? `<span class="nz sm mut" translate="no">${esc(h.note.trim())}</span>` : ''}</button>`;
};
/* A set as a row: number, values, RIR */
const setLine = (e, it, j) => {
  const s = it.sets[j];
  return `<div class="st ${s.k == 'w' ? 'w' : ''}"><span title="${setName(it, j)}">${s.k == 'a' ? setName(it, j).slice(5) : { w: 'A', d: 'D', p: 'RP' }[s.k]}</span><span>${fmt(e, s)}</span><span class="sm mut">${s.k == 'w' ? 'Aufwärmen' : s.rir != null ? 'RIR ' + (s.rir == 4 ? '4+' : s.rir) : ''}</span></div>`;
};
const wZeile = (h, p) =>
  `<button class="zl" data-a="wo:${h.id}"><span>${bodyMap(heat(effort(mitD(h))), '', '', true)}</span><span><b>${wName(h)}</b><br><span class="sm mut"><span>${fd(h.d, { weekday: 'short', day: 'numeric', month: 'short' })}</span> · ${h.dur} min · <span>${nS(setsN(h))}</span></span></span>${p ? `<span class="prb" role="img" aria-label="${prTxt(p)}">${IC.cup}${p}</span>` : '<span></span>'}</button>`;
/* Latest workouts, ten at first: short rows on the training page, cards in the history */
const wEin = (h, p) => (tab == 'train' ? wZeile : wCard)(h, p);
const wMehr = () =>
  S.hist.length > hn ? btn('more', 'Weitere anzeigen', 'sec', 'style="width:100%;margin-top:8px"') : '';
const wList = () => {
  const Z = prZahl();
  return S.hist.length
    ? `<div id="wl" class="${tab == 'train' ? 'vl' : ''}">${S.hist
        .slice(-hn)
        .reverse()
        .map(h => wEin(h, Z.get(h)))
        .join('')}</div>${wMehr()}`
    : '<p class="mut">Noch keine Workouts.</p>';
};
/* The cards come in the background, a few per frame. If the page is redrawn meanwhile, all of them are already included there */
function mehr(b) {
  if (b.disabled) return;
  const Z = prZahl(),
    L = S.hist.slice(-hn - 20, -hn).reverse(),
    f = document.activeElement == b;
  hn += 20;
  b.disabled = true;
  b.textContent = 'Lädt …';
  let erste;
  const weiter = () => {
    if (!b.isConnected) return;
    if (!L.length) {
      b.disabled = false;
      b.textContent = 'Weitere anzeigen';
      if (S.hist.length <= hn) b.remove();
      if (f) erste?.focus({ preventScroll: true });
      return;
    }
    const W = $('#wl');
    W.insertAdjacentHTML(
      'beforeend',
      L.splice(0, 3)
        .map(h => wEin(h, Z.get(h)))
        .join(''),
    );
    erste ??= W.children[hn - 20];
    requestAnimationFrame(() => setTimeout(weiter));
  };
  requestAnimationFrame(() => setTimeout(weiter));
}
const kopf = (t, x = '') =>
  `<div class="row sp" ${x}><h1>${t}</h1><button class="mo zr" data-a="opt" aria-label="Einstellungen">${IC.zahn}</button></div>`;
function vStart() {
  const vp = vPlan();
  return `${kopf('Training')}${vp || vWoche(1)}
 ${LOSE ? `<div class="tip" style="margin-top:16px"><p class="sm"><b>Erst zum Home-Bildschirm hinzufügen.</b> <span>Tippe in Safari auf Teilen, dann auf „Zum Home-Bildschirm“. Öffne sie dort einmal mit Internet, danach läuft sie auch ohne Netz, und deine Einträge sind besser vor dem automatischen Löschen durch Safari geschützt.</span></p><p class="sm">Einträge von hier kommen dort nicht automatisch an. Nimm sie mit „Export speichern“ und „Export einlesen“ mit.</p></div>` : ''}
 ${defekt ? `<div class="tip" style="margin-top:16px"><p class="sm"><b>Deine bisherigen Daten sind nicht lesbar.</b> Sie sind als Kopie aufgehoben, nichts davon wurde überschrieben.</p><div class="row" style="gap:16px">${btn('defex', 'Kopie speichern', 'txt', 'style="padding:0"')}${btn('defweg', 'Kopie löschen', 'txt', 'style="padding:0"')}</div></div>` : ''}${vp ? vWoche() : ''}${vVorl()}<p class="sm mut" data-off="" style="margin-top:8px">${offl()}</p>${S.hist.length ? `<h2>Zuletzt</h2>${wList()}` : ''}`;
}
const IC = {
  auf: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  ab: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  swap: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4L4 7.5 7.5 11M4 7.5h16M16.5 13l3.5 3.5-3.5 3.5M20 16.5H4"/></svg>',
  halt: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10M7 21h10M8 3v3.5c0 2.5 4 3.5 4 5.5s-4 3-4 5.5V21M16 3v3.5c0 2.5-4 3.5-4 5.5s4 3 4 5.5V21"/></svg>',
  vor: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  cup: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h4v3.5a4.5 4.5 0 0 1-4.6 4.5A5.5 5.5 0 0 1 13 15.9V18h3.5v3h-9v-3H11v-2.1A5.5 5.5 0 0 1 7.6 13 4.500 4.500 0 0 1 3 8.500V5h4zM5 7v1.500A2.500 2.500 0 0 0 7 11V7zm12 0v4a2.500 2.500 0 0 0 2-2.500V7z"/></svg>',
  bin: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>',
  zahn: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.7"/><circle cx="8" cy="17" r="2.7"/></svg>',
  clock:
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5"/></svg>',
  more: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>',
  link: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  hide: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  del: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5h12v14H8l-6-7zM11.5 9.5l5 5M16.5 9.5l-5 5"/></svg>',
  next: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
};
/* Motion: every element with data-fk glides from its old to its new place when redrawn, new ones fade in */
const ids = new WeakMap();
let nid = 0;
const kid = o => {
  if (!ids.has(o)) ids.set(o, ++nid);
  return ids.get(o);
};
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const EASE = { duration: 190, easing: 'cubic-bezier(.2,.7,.3,1)' };
const anim = (el, k, o = EASE) => (calm.matches || !el ? null : el.animate(k, o));
const spots = () => {
  const m = new Map();
  M.querySelectorAll('[data-fk]').forEach(e => {
    if (e.offsetParent) m.set(e.dataset.fk, e.getBoundingClientRect().top);
  });
  return m;
};
function glide(old) {
  if (!old.size || calm.matches) return;
  const c = v => Math.max(-innerHeight, Math.min(innerHeight, v)),
    E = [...M.querySelectorAll('[data-fk]')]
      .filter(e => e.offsetParent)
      .map(e => ({
        e,
        k: e.dataset.fk,
        t: e.getBoundingClientRect().top,
        p: e.parentElement.closest('[data-fk]')?.dataset.fk,
      })),
    D = new Map(E.map(x => [x.k, old.has(x.k) ? c(old.get(x.k) - x.t) : null]));
  E.forEach(({ e, k, p }) => {
    const d = D.get(k),
      pd = p ? D.get(p) : 0;
    if (d == null) {
      if (pd != null) anim(e, { opacity: [0, 1] });
    } else {
      const y = d - (pd || 0);
      if (Math.abs(y) > 0.5) anim(e, { transform: [`translateY(${y}px)`, 'none'] });
    }
  });
}
const pop = s => {
  const r = M.querySelector(`[data-fk="s${kid(s)}"]`);
  if (!r || !s.done) return;
  anim(
    r.querySelector('.ck'),
    { transform: ['scale(.75)', 'scale(1.12)', 'none'] },
    { duration: 240, easing: 'ease-out' },
  );
  anim(r.querySelector('.sr'), {
    backgroundColor: [
      getComputedStyle(document.body).backgroundColor,
      getComputedStyle(r.querySelector('.sr')).backgroundColor,
    ],
  });
};
const pzTxt = e => (pause(e) ? mmss(pause(e)) : 'Aus');
const rirRow = (s, a) =>
  `<div class="rir" data-fk="r${kid(s)}" role="group" aria-label="Wiederholungen in Reserve"><span class="sm mut">RIR</span>${[0, 1, 2, 3, 4].map(r => `<button data-a="${a}:${r}" aria-pressed="${s.rir === r}">${r == 4 ? '4+' : r}</button>`).join('')}</div>`;
/* Replace an exercise: the same kind keeps all values, otherwise only the reps, because the weights mean something different */
function swapEx(i, id, txt) {
  const w = S.w,
    it = w.items[i],
    alt = exI(it),
    e = ohne(id) == ohne(it.e) ? mitUni(ex(id), alt.uni) : ex(id);
  if (id == it.e) return;
  const b = clone(it);
  if (sw && it.sets.includes(sw.s)) stopSw();
  const gl = e.t == alt.t,
    l = lastE(e)?.sets.filter(s => s.k == 'a');
  it.e = id;
  it.sets = it.sets.map((s, j) => {
    const q = !s.done && l?.length ? l[Math.min(j, l.length - 1)] : gl ? s : s.r != null ? { r: s.r, rR: s.rR } : {},
      k = load(e) ? s.k : 'a';
    return {
      ...mkSet(e, q, k),
      ...(s.done && { done: true }),
      ...(s.dt && { dt: s.dt }),
      ...(load(e) && s.rir != null && { rir: s.rir }),
    };
  });
  w.act = i;
  pad = null;
  render();
  toast(txt || gl ? txt || 'Übung ersetzt' : 'Ersetzt, bitte Werte prüfen', () => {
    it.e = b.e;
    it.sets = b.sets;
  });
}
function editEnd(w) {
  pick.clear();
  tab = w.von?.tab || 'hist';
  if (!w.von) hs = 'wo';
  stack = w.von?.stack || [];
  render();
  sheet();
  if (w.von && D.open) D.querySelector('.db').scrollTop = w.von.y;
}
/* Seconds for all open sets, without open ones for all. 0 turns holds off */
function setHalt(i, h) {
  const it = S.w.items[i],
    e = ex(it.e);
  if (!h) {
    if (e.halt) swapEx(i, ohne(e.id), 'Ohne Halten');
    return;
  }
  if (!e.halt) swapEx(i, e.id + '~h', `${h} s halten je Wiederholung`);
  const o = it.sets.filter(s => !s.done);
  (o.length ? o : it.sets).forEach(s => (s.h = h));
  S.w.act = i;
  render();
}
const askFirst = (i, j) => {
  if (S.w.edit) return false;
  const it = S.w.items[i],
    s = it.sets[j];
  if (!canRir(s, ex(it.e)) || s.ask) return false;
  A.ask(i, j);
  return true;
};
function vSet(it, i, j, e, G, l, cols) {
  const s = it.sets[j],
    nm = setName(it, j),
    pv = prev(it, j, l),
    end = G.at(-1).k.at(-1);
  G.forEach(g => g.k.forEach(f => (s[f] ??= s[bs(f)])));
  if (typeof s.kg0 != 'string') s.kg0 = loadSig(s);
  const cell = (f, u) => {
      const on = pad?.s == s && pad.f == f,
        run = sw?.s == s && sw.f == f;
      return `<button class="f ${String(on && pad.buf != null ? pad.buf : zahlF(s, f)).length > 4 ? 'lg' : ''} ${on ? 'on' : ''} ${on && pad.buf == null ? 'fresh' : ''}" data-a="fld:${i}:${j}:${f}" aria-label="${nm}, ${e.teile && bs(f) == 'r' ? 'Wdh. ' + e.teile[['r', 'rT', 'rW'].indexOf(f)] : u}${s[bs(f) + 'R'] != null && G.some(g => g.k.includes(bs(f) + 'R')) ? (f == bs(f) ? ' links' : ' rechts') : ''}: ${zahlF(s, f)}"><span${run ? ' id="swt"' : ''}>${run ? mmss((Date.now() - sw.t) / 1000) : on && pad.buf != null ? pad.buf : zahlF(s, f)}</span>${f == end && s.done && s.rir != null && !s.ask ? `<small>RIR ${s.rir == 4 ? '4+' : s.rir}</small>` : ''}</button>`;
    },
    cells = G.map(g =>
      g.k.length > 1 ? `<span class="pr">${g.k.map(f => cell(f, g.u)).join('')}</span>` : cell(g.k[0], g.u),
    ).join('');
  return `<div class="sw" data-fk="s${kid(s)}" data-i="${i}" data-j="${j}"><div class="bin">${IC.bin}<span>Löschen</span></div><div class="sr tb ${s.done ? 'done' : ''}" ${canRir(s, e) ? `data-a="ask:${i}:${j}"` : ''} style="${cols}">
  <button class="no ${s.k != 'a' ? 'k' : ''}" data-a="set:${i}:${j}" aria-label="${nm}, Art ändern">${s.k == 'a' ? nm.slice(5) : { w: 'Aufw.', d: 'Drop', p: 'R-P' }[s.k]}</button>
  ${pv ? `<button class="pv" data-a="prev:${i}:${j}" aria-label="Werte vom letzten Mal übernehmen: ${fmt(e, pv)}">${brief(e, pv)}</button>` : '<span class="pv">–</span>'}${cells}
  ${S.w.edit ? `<button class="ck weg" data-a="delset:${i}:${j}" aria-label="${nm} löschen">${IC.bin}</button>` : `<button class="ck" data-a="chk:${i}:${j}" aria-pressed="${!!s.done}" aria-label="${nm} erledigt">${OK}</button>`}</div></div>${s.ask && s.done ? rirRow(s, `rir:${i}:${j}`) + (rirNeu() ? `<p class="sm mut" data-fk="e${kid(s)}" style="padding:0 0 8px">Wie viele Wiederholungen wären noch gegangen?</p>` : '') : ''}${zuFrage(it, s, i, j)}${restLine(it, i, j)}`;
}
function vItem(it, i) {
  const e = exI(it),
    l = lastE(e),
    d = doneN(it),
    n = it.sets.filter(s => s.k == 'a').length,
    th = `${klein(e)}`;
  if (closed(it, i))
    return `<div class="item" data-fk="i${kid(it)}" data-it="${i}"><div class="hr"><button class="hd" data-a="act:${i}" aria-expanded="false">${klein(e, 'info:' + e.id)}<span class="grow"><b>${esc(e.kurz || e.n)}</b><br><span class="sm mut">${d} von ${n} Sätzen${e.halt ? `, ${haltS(it)} s halten` : ''}</span></span><span style="color:var(--ac)">${OK}</span></button></div></div>`;
  const G = columns(e),
    cols = `grid-template-columns:var(--e) minmax(0,1fr) ${G.map(g => (g.k.length > 2 ? 'var(--pr3)' : g.k.length > 1 ? 'var(--pr)' : 'minmax(64px,.9fr)')).join(' ')} var(--e)`,
    sg = !d && suggest(e),
    fa = it.sets.find(s => s.k == 'a');
  return `<div class="item" data-fk="i${kid(it)}" data-it="${i}"><div class="hr"><button class="hd" data-a="info:${e.id}">${th}<span class="grow"><b>${esc(e.kurz || e.n)}</b>${e.halt && it.sets.length ? `<br><span class="sm mut">${haltS(it)} s halten</span>` : ''}</span></button>${S.w.edit ? '' : `<button class="pz" data-a="pz:${i}" aria-label="Pause: ${pzTxt(e)}, ändern">${IC.clock}${pzTxt(e)}</button>`}<button class="mo" data-a="menu:${i}" aria-label="Mehr zu ${esc(e.n)}">${IC.more}</button></div>
 <div class="bd">${sg && fa ? `<div class="tip" data-fk="t${kid(it)}"><div class="row sp"><b>Steigern auf ${e.t == 'wr' ? kz(sg.kg) + ' ' + KG : sgn(sg.kg)}?</b>${fa.kg === sg.kg ? '<span class="sm">übernommen</span>' : btn(`take:${i}:${sg.kg}`, 'Übernehmen', 'txt')}</div><p class="sm">${sg.why}</p></div>` : ''}
 ${it.sets.length ? `<div class="tb th0" data-fk="h${kid(it)}" style="${cols}"><span>Satz</span><span>Zuletzt</span>${G.map(g => `<span>${g.u}</span>`).join('')}<span></span></div>` : ''}${it.sets.map((s, j) => vSet(it, i, j, e, G, l, cols)).join('')}
 <div class="adds" data-fk="a${kid(it)}">${btn(`add:${i}:a`, '+ Satz')}${load(e) ? btn(`add:${i}:w`, '+ Aufwärmsatz') : ''}</div></div></div>`;
}
const lkBtn = (i, on) =>
  `<button class="lk" data-fk="l${kid(S.w.items[i])}" data-a="${on ? 'unlink' : 'link'}:${i}" aria-pressed="${on}" aria-label="${on ? 'Supersatz lösen' : 'Mit der Übung darüber zum Supersatz verbinden'}">${IC.link}${on ? 'Supersatz' : ''}</button>`;
function vLive() {
  const w = S.w;
  if (w.edit) w.items.forEach(i => i.sets.forEach(s => (s.done = true)));
  const D = doneItems(),
    bl = blocks();
  return `${w.edit ? `<div class="top row sp"><div><h1 style="font-size:var(--f5)">Bearbeiten</h1></div>${btn('editx', 'Abbrechen', 'txt')}${btn('edits', 'Speichern')}</div><div class="edh"><label><span class="sm mut">Datum</span><input class="in" type="date" data-ed="d" value="${w.d}" max="${iso(new Date())}"></label><label><span class="sm mut">Dauer in Minuten</span><input class="in" inputmode="numeric" data-ed="dur" value="${w.dur}"></label></div>` : `<div class="top row sp"><div><h1 id="clock">${mmss((Date.now() - w.t) / 1000)}</h1></div>${btn('finish', 'Beenden')}</div>`}
 <div class="live"><div><span class="sm mut">Volumen</span><b>${num(Math.round(aus(vol(D, w.edit ? w.d : ago(0)))))} ${KG}</b></div><div><span class="sm mut">Sätze</span><b>${D.reduce((n, i) => n + i.sets.filter(s => s.k != 'w').length, 0)}</b></div><button data-a="body" aria-label="Trainierte Muskeln ansehen">${bodyMap(heat(effort()), '', '', true)}</button></div>
 <div id="live">${bl.map((b, n) => `${n && !(closed(w.items[b[0]], b[0]) && closed(w.items[b[0] - 1], b[0] - 1)) ? lkBtn(b[0], false) : ''}<div class="blk ${b.length > 1 ? 'ss' : ''}">${b.map((i, k) => (k ? lkBtn(i, true) : '') + vItem(w.items[i], i)).join('')}</div>`).join('') || '<p class="mut" style="padding:24px 0">Noch leer. Wähl die erste Übung aus, deine letzten Werte sind dann schon eingetragen.</p>'}</div><div data-fk="end" style="margin-top:16px">${btn('pick', 'Übung hinzufügen', w.items.length ? 'sec' : 'pri', 'style="width:100%"')}${w.edit ? '' : `<div style="margin-top:18px">${notizTxt(w)}${btn('notiz', w.note?.trim() ? 'Notiz ändern' : 'Notiz hinzufügen', 'txt', 'style="padding:0"')}</div>`}${w.edit ? btn('wdel', 'Workout löschen', 'txt', 'style="width:100%;margin-top:14px;color:var(--del)"') : ''}</div>`;
}
/* Selection of a list. Dumbbells can be entered as a series, from, to, step */
const geraetW = a => {
  const L = hab(a),
    A = ART[a],
    f = (id, t) =>
      `<input class="in" id="g${id}" inputmode="decimal" autocomplete="off" placeholder="${t}" aria-label="${A.n}: ${t}" style="min-width:0${a == 'kh' ? ';padding:0 8px' : ''}">`;
  return `<div class="chips wrapc">${[...new Set(A.std.concat(L))]
    .sort((x, y) => (A.ab ? y - x : x - y))
    .map(p => btn(`gt:${a}:${p}`, num(p), 'chip', `aria-pressed="${L.includes(p)}"`))
    .join(
      '',
    )}</div><div class="row" style="gap:8px;margin-top:4px">${a == 'kh' ? f(a, 'von') + f('bis', 'bis') + f('st', 'Schritt') : f(a, 'Andere in ' + KG)}${btn('gadd:' + a, 'Hinzufügen', 'sec')}</div>`;
};
const gSetz = (a, n) => {
  ein[a + KG] = n;
  save();
  if (!stack.length) return;
  const y = D.querySelector('.db').scrollTop;
  sheet();
  D.querySelector('.db').scrollTop = y;
};
const SFARBE = LB
  ? { 45: '#2f6fc4', 35: '#e0b21c', 25: '#3a9a56', 10: '#e8e8e6' }
  : { 25: '#cf3a34', 20: '#2f6fc4', 15: '#e0b21c', 10: '#3a9a56', 5: '#e8e8e6' };
function schBild(L) {
  let x = 64;
  const t = L.map(p => {
    const h = Math.max(38, Math.min(120, 44 + Math.sqrt(p / PLATTEN[0]) * 76)),
      b = p >= PLATTEN[0] * 0.35 ? 22 : 15,
      s = `<rect x="${x}" y="${65 - h / 2}" width="${b}" height="${h}" rx="4" fill="${SFARBE[p] || '#8b9296'}" stroke="#0005"/>`;
    x += b + 3;
    return s;
  }).join('');
  return `<svg viewBox="0 0 ${Math.max(300, x + 40)} 130" style="width:100%;max-height:150px;display:block;margin:6px 0 2px" aria-hidden="true"><rect y="61" width="56" height="8" fill="#9aa1a5"/><rect x="52" y="52" width="9" height="26" rx="2" fill="#9aa1a5"/><rect x="60" y="58" width="${x - 28}" height="14" rx="3" fill="#b9bfc2"/>${t}</svg>`;
}
/* link: as long as both sides are equal, the right side follows while typing on the left */
const openPad = (it, s, f) => {
  pad = {
    it,
    s,
    f,
    buf: null,
    old: s[f],
    link: f == bs(f) && mit(s, f).length > 0 && mit(s, f).every(x => s[x] === s[f]),
  };
};
function vPad() {
  $('#nav').style.display = pad ? 'none' : '';
  const P = $('#pad'),
    was = P.firstElementChild;
  if (!pad) {
    P.innerHTML = '';
    if (was && !calm.matches) {
      const g = was;
      g.classList.add('ghost');
      g.inert = true;
      P.parentElement.append(g);
      anim(g, { transform: ['none', 'translateY(100%)'] })
        .finished.catch(() => {})
        .then(() => g.remove());
    }
    return;
  }
  const e = exI(pad.it),
    f = pad.f,
    end = !nextField(e, f),
    run = sw?.s == pad.s && sw.f == f,
    k = (v, t, c = '', l = '') =>
      `<button class="${c}" data-a="key:${v}" ${l ? `aria-label="${l}"` : ''}>${t}</button>`;
  const low =
    f[0] == 's'
      ? k('sw', run ? 'Stopp' : IC.clock.replace(/"17"/g, '"26"'), 'x', run ? 'Stoppuhr anhalten' : 'Stoppuhr starten')
      : whole(f)
        ? '<span></span>'
        : bs(f) == 'kg' && e.t != 'wr'
          ? `<div class="two">${k('c', DZ, 'x', 'Komma')}${k('pm', '±', 'x', 'Vorzeichen wechseln')}</div>`
          : bs(f) == 'kg' && hatSch(e)
            ? `<div class="two">${k('c', DZ, 'x', 'Komma')}${k('sch', SCHI, 'x', 'Scheiben ausrechnen')}</div>`
            : k('c', DZ, 'x', 'Komma');
  P.innerHTML = `<div class="pad" role="group" aria-label="Ziffernblock">${k(1, 1) + k(2, 2) + k(3, 3) + k('hide', IC.hide, 'x', 'Ziffernblock ausblenden') + k(4, 4) + k(5, 5) + k(6, 6) + k('up', '+', 'x', 'erhöhen') + k(7, 7) + k(8, 8) + k(9, 9) + k('dn', '−', 'x', 'verringern') + low + k(0, 0) + k('bs', IC.del, 'x', 'löschen') + (end ? k('ok', OK.replace(/"20"/g, '"26"').replace('erledigt', 'Satz fertig'), 'go') : k('next', IC.next, 'go', 'nächstes Feld'))}</div>`;
  if (!was) anim(P.firstElementChild, { transform: ['translateY(100%)', 'none'] });
}
const SCHI =
  '<svg viewBox="0 0 26 26" width="26" height="26" fill="currentColor" aria-hidden="true"><rect x="1" y="12" width="24" height="2"/><rect x="4" y="8" width="3" height="10" rx="1"/><rect x="8" y="4" width="3.5" height="18" rx="1"/><rect x="14.5" y="4" width="3.5" height="18" rx="1"/><rect x="19" y="8" width="3" height="10" rx="1"/></svg>';
function showField() {
  document.querySelector('.f.on')?.closest('.sw').scrollIntoView({ block: 'nearest' });
}
function key(k) {
  const { s, f, it } = pad,
    e = exI(it),
    run = sw?.s == s && sw.f == f,
    min = bs(f) == 'kg' && e.t != 'wr' ? -300 : 0;
  if (k == 'hide') {
    pad = null;
    return render();
  }
  if (k == 'sch') {
    if (run) stopSw();
    return open('schb', { i: S.w.items.indexOf(it), j: it.sets.indexOf(s), f });
  }
  if (k == 'ok') {
    const was = s.done;
    if (was) {
      if (run) stopSw();
      pad = null;
    } else check(S.w.items.indexOf(it), it.sets.indexOf(s));
    render();
    if (!was) pop(s);
    return;
  }
  if (k == 'next') {
    if (run) stopSw();
    openPad(it, s, nextField(e, f));
    render();
    return showField();
  }
  if (k == 'sw') {
    if (run) stopSw();
    else {
      stopSw();
      sw = { s, f, t: Date.now() };
      setRest(null);
    }
    pad.link = false;
    pad.buf = null;
    pad.old = s[f];
    return render();
  }
  if (run) sw = null;
  if (k == 'up' || k == 'dn') {
    const st = fields(e).find(x => x[0] == f)[2];
    s[f] = Math.max(
      min,
      bs(f) == 'kg' ? naechst(e, s[f], k == 'up' ? st : -st) : Math.round((s[f] + (k == 'up' ? st : -st)) * 100) / 100,
    );
    pad.buf = null;
    pad.old = s[f];
  } else if (k == 'pm') {
    s[f] = -s[f] || 0;
    pad.old = s[f];
    if (pad.buf) pad.buf = zahlF(s, f);
  } else {
    let b = pad.buf ?? '';
    if (k == 'bs') b = b.slice(0, -1);
    else if (k == 'c') b = b.includes(DZ) ? b : (b || '0') + DZ;
    else b = b == '0' ? k : b + k;
    if (!/^[−-]?\d{0,4}([.,]\d{0,2})?$/.test(b)) return;
    pad.buf = b;
    const v = parseFloat(b.replace(',', '.').replace('−', '-'));
    s[f] = isNaN(v) ? pad.old : bs(f) == 'kg' ? rein(v) : v;
  }
  if (pad.link) for (const x of mit(s, f)) s[x] = s[f];
  render();
}
const cat = h => [...new Set(h.items.map(i => ({ iso: 'm', jump: 'a', cardio: 'c' })[ex(i.e)?.t] || 'k'))];
const MK = {
  k: x => `<circle cx="${x}" cy="4" r="3.5" fill="var(--ac)"/>`,
  m: x => `<circle cx="${x}" cy="4" r="2.8" fill="none" stroke="var(--ac)" stroke-width="1.5"/>`,
  a: x => `<path d="M${x - 4} 7.5L${x} .5L${x + 4} 7.5Z" fill="var(--ac)"/>`,
  c: x => `<rect x="${x - 4}" y="2.5" width="8" height="3" fill="var(--ac)"/>`,
};
const marks = c =>
  `<svg viewBox="0 0 ${c.length * 10} 8" width="${c.length * 10}" aria-hidden="true">${c.map((k, i) => MK[k](i * 10 + 5)).join('')}</svg>`;
let hs = 'wo';
let hm = 'v';
let hn = 10;
const HM = [
  ['v', 'Volumen', h => vol(h.items, h.d), 'kg'],
  ['s', 'Sätze', setsN, 'Sätze'],
  ['d', 'Dauer', h => h.dur, 'min'],
];
/* Body weight or height: chart, entry for today, history to tap */
function messKarte(k, txt) {
  const m = MESS[k],
    L = S[k] || [],
    R = L.slice().reverse(),
    n = messAlle[k] ? R.length : 5;
  return `<div class="card"><h2 style="margin-top:0">${m.n}</h2>${
    L.length > 1 || k == 'bw'
      ? chart(
          L.map(x => ({ d: x.d, v: x[m.f] })),
          m.f,
          k,
        )
      : ''
  }<div class="row" style="margin-top:8px"><input class="in" id="${k}in" inputmode="decimal" placeholder="Heute in ${mu(m.f)}" aria-label="${m.n} heute in ${mu(m.f)}">${btn('mheute:' + k, 'Eintragen')}</div>
 ${R.slice(0, n)
   .map((x, i) => {
     const v = R[i + 1],
       u = v ? Math.round((mz(x[m.f], m.f) - mz(v[m.f], m.f)) * 10) / 10 : 0;
     return `<button class="li" data-a="mess:${k}:${x.d}"><span class="grow">${fd(x.d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>${u ? `<span class="sm mut">${signed(u)}</span>` : ''}<b>${num(mz(x[m.f], m.f))} ${mu(m.f)}</b></button>`;
   })
   .join('')}
 <div class="row sp">${btn('mess:' + k, 'Anderer Tag', 'txt')}${R.length > 5 ? btn('malle:' + k, messAlle[k] ? 'Weniger anzeigen' : `Alle ${R.length} anzeigen`, 'txt') : ''}</div>${txt ? `<p class="sm mut" style="margin-top:6px">${txt}</p>` : ''}</div>`;
}
let messAlle = {};
/* Set the value for a day, alt is the day of the edited entry. An existing entry on the same day is replaced */
function messSetz(k, d, roh, alt) {
  const m = MESS[k],
    w = Math.round(parseFloat(String(roh).replace(',', '.')) * 10) / 10,
    v = m.f == 'kg' ? rein(w) : w;
  if (!(v >= m.min && v <= m.max)) {
    toast(`Bitte ${m.n} in ${mu(m.f)} eingeben`);
    return;
  }
  if (!d || d > ago(0)) {
    toast('Bitte ein Datum bis heute wählen');
    return;
  }
  const b = S[k] || [],
    da = b.some(x => x.d == d && d != alt);
  S[k] = b
    .filter(x => x.d != d && x.d != alt)
    .concat({ d, [m.f]: v })
    .sort((x, y) => (x.d < y.d ? -1 : 1));
  if (da) toast('Eintrag an diesem Tag ersetzt', () => (S[k] = b));
  return true;
}
function vHist() {
  const y = month.getFullYear(),
    m = month.getMonth(),
    n = new Date(y, m + 1, 0).getDate(),
    off = (new Date(y, m, 1).getDay() + 6) % 7,
    by = {};
  S.hist.forEach(h => (by[h.d] = by[h.d] || []).push(h));
  const days = Array.from({ length: n }, (_, i) => {
    const d = iso(new Date(y, m, i + 1)),
      h = by[d];
    return h
      ? `<button class="has ${sel == d ? 'sel' : ''}" data-a="sel:${d}">${i + 1}${marks([...new Set(h.flatMap(cat))])}</button>`
      : `<div class="mut">${i + 1}</div>`;
  }).join('');
  const m0 = HM.find(x => x[0] == hm),
    pts = S.hist.map(h => ({ d: h.d, v: m0[2](h) })).filter(p => p.v > 0);
  const top = `${kopf('Verlauf')}<div class="seg" style="margin:14px 0 18px">${[
    ['wo', 'Workouts'],
    ['cal', 'Kalender'],
    ['me', 'Körper'],
  ]
    .map(([k, l]) => btn('hs:' + k, l, '', `aria-pressed="${hs == k}"`))
    .join('')}</div>`;
  if (hs == 'wo')
    return (
      top +
      `<div class="card">${chart(pts, m0[3], 'hv', { bal: 1, was: 'Durchschnitt je Workout', oben: `<div class="chips">${HM.map(([k, l]) => btn('hm:' + k, l, 'chip', `aria-pressed="${hm == k}"`)).join('')}</div>` })}${hm == 'v' && ohneKg(S.hist.flatMap(h => h.items)) ? `<p class="sm mut" style="margin-top:10px">Klimmzüge, Liegestütze und Ähnliches zählen hier noch ohne dein Körpergewicht.</p>${btn('hs:me', 'Körpergewicht eintragen', 'txt')}` : ''}</div>
 ${S.hist.length ? btn('woche:m', 'Muskeln im Verlauf', 'sec', 'style="width:100%"') : ''}
 <h2>Workouts</h2>${wList()}`
    );
  if (hs == 'cal')
    return (
      top +
      `<div class="card"><div class="row sp">${btn('mon:-1', 'Zurück', 'txt')}<b>${month.toLocaleDateString(LOC, { month: 'long', year: 'numeric' })}</b>${btn('mon:1', 'Weiter', 'txt')}</div>
 <div class="cal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => `<span class="sm mut">${d}</span>`).join('')}${'<div></div>'.repeat(off)}${days}</div>
 <div class="row wrap sm mut" style="gap:4px 14px;margin-top:6px">${[
   ['k', 'Kraft'],
   ['m', 'Halten'],
   ['a', 'Athletik'],
   ['c', 'Cardio'],
 ]
   .map(([k, l]) => `<span class="row" style="gap:5px">${marks([k])}${l}</span>`)
   .join('')}</div></div>
 ${sel && by[sel] ? by[sel].map(wCard).join('') : '<p class="sm mut">Tag antippen, um das Workout zu sehen.</p>'}`
    );
  return (
    top +
    `${messKarte('bw', 'Zählt beim Volumen von Klimmzügen, Dips, Liegestützen und Ähnlichem mit, je Workout mit dem Gewicht von damals, und beim geschätzten 1RM.')}${messKarte('gr')}`
  );
}
const SORT = [
  ['oft', 'Meine zuerst'],
  ['neu', 'Zuletzt gemacht'],
  ['lang', 'Lange nicht gemacht'],
  ['anz', 'Am häufigsten'],
  ['az', 'Name A bis Z'],
];
const WO = [
  ['ja', 'Schon gemacht'],
  ['nein', 'Noch nie'],
  ['own', 'Eigene Übungen'],
];
let FI = {};
const leer = () => {
  q = grp = '';
  FI = {};
};
const gBalken = (o, z) =>
  `<span class="gs${z ? ' gz' : ''}" style="--z:${(100 * KURZW) / VOLLW}%"${z ? '' : ' aria-hidden="true"'}>${gruppen(o)
    .map(
      x =>
        `<span class="gb${x.v < KURZW ? ' ku' : ''}"><span>${x.g}</span><i><b style="width:${Math.min(100, (100 * x.v) / VOLLW)}%"></b></i>${z ? `<span class="r">${num(x.v)}</span>` : ''}</span>`,
    )
    .join(
      '',
    )}<span class="gb gm"><i style="visibility:hidden;height:0"></i><span style="margin:0;transform:none;display:block"><span>${nS(KURZW)}</span></span></span></span>`;
/* Table: one row per muscle, one column per week or block, oldest on the left. Tapping opens that period. Everything is divided so coarsely that at most 16 columns remain */
function mVerlauf(z, n) {
  const A = alter(),
    b = z == 'j' ? 4 : z == 'a' ? [1, 4, 13].find(x => A / x <= 16) || 52 : 1,
    N = z == 'w' ? 8 : z == 'a' ? Math.ceil(A / b) : SPAN[z] / b,
    ab = z == 'w' ? n : n * N,
    K = Array.from({ length: N }, (_, i) => ab + i)
      .filter(i => i * b < A)
      .reverse();
  if (K.length < 2)
    return '<h2>Im Verlauf</h2><p class="sm mut">Ab der zweiten Woche siehst du hier, wie sich deine Muskeln entwickeln.</p>';
  const V = nachV() && vBest('w'),
    R = K.map(i => ({ i, ...raum(b, i) })),
    ziel = { 1: 'w', 4: 'm', 13: 'q', 52: 'j' }[b],
    wert = (o, x) =>
      x.m.some(m => o[m])
        ? x.m.reduce((a, m) => a + (o[m] ? (V ? vT(o, V, m) : wm(o[m]) / VOLLW) : 0), 0) / x.m.length
        : null,
    kurzD = d => fd(d, b < 13 ? { day: 'numeric', month: 'short' } : { month: 'short', year: 'numeric' });
  return `<h2>Im Verlauf</h2><p class="sm mut" style="margin-bottom:10px">${{ 1: 'Jede Spalte ist eine Woche.', 4: 'Jede Spalte sind vier Wochen.', 13: 'Jede Spalte sind drei Monate.', 52: 'Jede Spalte ist ein Jahr.' }[b]} Antippen öffnet sie.</p><div class="mt"><div class="mn">${WM.map(x => `<span>${x.n}</span>`).join('')}</div>${R.map(
    k =>
      `<button data-a="mzeit:${ziel}:${k.i}" aria-label="${vonBis(k)}, ${nW(k.n)}" ${z == 'w' && k.i == n ? 'aria-current="true"' : ''}>${WM.map(
        x => {
          const v = wert(k.o, x);
          return `<i${v != null ? ` style="background:${farbe(v)}"` : ''}></i>`;
        },
      ).join('')}</button>`,
  ).join(
    '',
  )}</div><div class="row sp sm mut" style="margin-top:6px"><span>${kurzD(R[0].von)}</span><span>${kurzD(R.at(-1).bis)}</span></div>`;
}
const mListe = L => L.map(n => `<span>${n}</span>`).join(', ');
/* What falls short and which exercises fit. a(id) = button behind the suggestion, without a no suggestions */
function luecken(o, nicht, a) {
  const L = kurz(o),
    V = L.length && a ? vorschlag(o, 3, nicht) : [];
  return (
    `<h2>Muskelgruppen</h2><p class="sm mut" style="margin-bottom:8px">Sätze pro Woche, Durchschnitt der großen Muskeln. Der Strich ist der Richtwert.</p>${gBalken(o, 1)}` +
    (L.length
      ? `<h2>Kommt zu kurz</h2><p class="sm mut" style="margin-bottom:8px">${`Unter ${KURZW} umgerechneten Sätzen pro Woche. Ein Richtwert, kein Muss.`}</p><div class="mg" style="margin:0"><div>${L.map(x => `<span class="kz"><span>${x.n}</span> · ${num(x.v)}</span>`).join('')}</div></div>${V.length ? `<p class="lab" style="margin-top:16px">Dazu passt</p>${V.map(v => vZeile(v, a(v.e.id))).join('')}` : ''}`
      : '<div class="tip" style="margin-top:16px"><b>Alle großen Muskeln sind abgedeckt.</b></div>')
  );
}
const vZeile = (v, b) =>
  `<div class="li">${klickBild(v.e)}<span class="grow"><b>${esc(v.e.n)}</b><br><span class="sm mut">${mListe(v.m)}</span></span>${b}</div>`;
const kurzT = t => {
  const L = t.items.filter(i => ex(i.e));
  return L.length
    ? `${L.length} ${L.length == 1 ? 'Übung' : 'Übungen'}, ${nS(L.reduce((a, i) => a + i.n, 0))}`
    : 'Noch leer';
};
const planKarte = (p, o) =>
  `<h2>Muskeln pro Woche</h2>${mKarte(o, {
    voll: VOLLW,
    label: 'Muskeln nach Sätzen pro Woche in diesem Plan',
    leer: 'Füg Übungen hinzu, dann siehst du hier, was der Plan abdeckt.',
    mitte: p.k
      ? ''
      : planItems(p).length
        ? luecken(
            o,
            p.t.flatMap(t => t.items.map(i => i.e)),
            id => btn(`pvor:${p.id}:${id}`, '+ 3 Sätze', 'txt'),
          )
        : '',
  })}`;
/* Templates, last used at the top, otherwise the newest. Tap the name to view and change */
const vlListe = () =>
  S.vl
    .map((v, i) => [v, S.hist.findLastIndex(h => h.pl?.[0] == 'vl' && h.pl[1] == v.id), i])
    .sort((a, b) => b[1] - a[1] || b[2] - a[2])
    .map(x => x[0]);
const vlZeile = v =>
  `<div class="li"><button class="grow" data-a="ptag:vl:${v.id}"><b>${esc(v.n)}</b><br><span class="sm mut">${kurzT(v)}</span></button>${v.items.length ? btn('pstart:vl:' + v.id, 'Starten', 'sec') : ''}</div>`;
const fvZeile = id => {
  const v = tagV('fv', id);
  return `<div class="li"><button class="grow" data-a="fvorl:${id}"><b>${esc(v.n)}</b><br><span class="sm mut">${kurzT(v)}</span></button>${btn('pstart:fv:' + id, 'Starten', 'sec')}</div>`;
};
const zeile = (a, t, s = '') =>
  `<button class="li" data-a="${a}"><span class="grow"><b>${t}</b>${s ? `<br><span class="sm mut">${s}</span>` : ''}</span>${IC.vor}</button>`;
const VLN = 4;
const vVorl = () =>
  `<div class="row sp" style="margin:24px 0 4px"><h2 style="margin:0">Vorlagen</h2>${btn('vneu', '+ Neue', 'txt', 'aria-label="Neue Vorlage"')}</div>${S.vl.length ? '' : '<p class="sm mut" style="margin-bottom:8px">Ein einzelnes Workout, das du mit einem Tippen startest. Nimm eine fertige Vorlage, stell eine zusammen oder speichere ein gemachtes Workout.</p>'}<div class="vl">${(S.vl.length ? vlListe().slice(0, VLN).map(vlZeile) : FV0.map(fvZeile)).join('')}${zeile('vorl', S.vl.length ? 'Meine und fertige Vorlagen' : 'Alle fertigen Vorlagen')}</div><div class="vl" style="margin-top:8px">${zeile('plaene', S.pl.length ? 'Meine und fertige Pläne' : 'Plan auswählen oder anlegen', S.pl.length ? '' : 'Mehrere Workouts für die ganze Woche, der Reihe nach.')}</div>`;
/* Training page: main card with the last seven days, with a plan its next workout comes before it */
const leerB = c => btn('start', 'Leeres Workout starten', c, c == 'pri' ? '' : 'style="width:100%;margin-top:8px"');
function vPlan() {
  const p = plan(S.akt),
    t = p && p.t.length && dran(p);
  if (!t) return '';
  return `<div class="haupt"><span class="sm mut">Als Nächstes aus <span>${esc(p.n)}</span></span><span class="hl" style="margin-bottom:8px">${esc(t.n)}</span><span class="xl" style="border:0;padding:0">${
    t.items
      .filter(i => ex(i.e))
      .map(i => `<span><span>${i.n}×</span><span>${esc(ex(i.e).n)}</span><span></span></span>`)
      .join('') || '<span class="mut">Noch leer</span>'
  }</span>${t.items.length ? btn(`pstart:${p.id}:${t.id}`, 'Workout starten', 'pri') : ''}<div class="row sp" style="margin:4px 0 -8px">${btn('plan:' + p.id, 'Plan ansehen', 'txt')}${p.t.length > 1 ? btn(`pwahl:${p.id}`, 'Anderes Workout', 'txt') : ''}</div></div>${leerB('sec')}`;
}
/* mit = start button in the card. The sentence names the groups furthest below the guide value, if all are above it, single muscles */
function vWoche(mit) {
  if (!S.hist.length)
    return mit
      ? `<div class="haupt"><span class="hl" style="margin:0 0 8px">Bereit für dein erstes Workout</span><p class="mut">Nach dem ersten Workout siehst du hier Volumen, Rekorde und trainierte Muskeln. Deine Eingaben werden auf diesem Gerät gespeichert.</p>${leerB('pri')}</div>`
      : '';
  const o = woche(),
    n = inWoche().length,
    G = gruppen(o)
      .filter(x => x.v < KURZW)
      .sort((a, b) => a.v - b.v)
      .map(x => x.g),
    L = (G.length ? G : kurz(o).map(x => x.n)).slice(0, 3).map(x => `<span>${x}</span>`);
  return `<div class="haupt"${mit ? '' : ' style="margin-top:24px"'}><button class="hw" data-a="woche"><span class="row sp sm mut"><span><span>Letzte 7 Tage</span>, <span>${nW(n)}</span></span>${IC.vor}</span>${n && L.length ? `<span class="hl kl">Zeit für ${L.length > 1 ? L.slice(0, -1).join(', ') + ' und ' + L.at(-1) : L[0]}</span>` : `<span class="hl">${n ? 'Alles gut abgedeckt' : 'Zeit für dein nächstes Workout'}</span>`}<span class="hz">${gBalken(o)}<span>${bodyMap(heat(o, VOLLW), '', '', 2)}</span></span></button>${mit ? leerB('pri') : ''}</div>`;
}
/* Start a workout with ready exercises, weights and reps come from last time */
function mitUeb(L, pl) {
  if (S.w) {
    shut();
    tab = 'train';
    render();
    toast(S.w.edit ? 'Erst die offene Bearbeitung speichern oder abbrechen' : 'Erst das laufende Workout beenden');
    return;
  }
  L = L.filter(i => ex(i.e));
  if (!L.length) {
    toast('Hier sind noch keine Übungen');
    return;
  }
  undo = null;
  $('#toast').hidden = true;
  pick.clear();
  leer();
  S.w = { t: Date.now(), items: [], act: 0, ...(pl && { pl }) };
  L.forEach(({ e, n }) => {
    addItem(e);
    const s = S.w.items.at(-1).sets;
    while (s.length < n) s.push(mkSet(ex(e), s.at(-1)));
    s.length = n;
  });
  tab = 'train';
  shut();
  render();
  M.scrollTop = 0;
}
function planNeu() {
  const y = D.querySelector('.db')?.scrollTop || 0;
  render();
  sheet();
  const b = D.querySelector('.db');
  if (b) b.scrollTop = y;
}
/* Number with minus and plus */
const stell = (a, v, min, max) =>
  `<span class="stell">${btn(a + ':-1', '−', '', `aria-label="Weniger" ${v <= min ? 'disabled' : ''}`)}<b>${v}</b>${btn(a + ':1', '+', '', `aria-label="Mehr" ${v >= max ? 'disabled' : ''}`)}</span>`;
/* Suggestions at the top of the selection: in a workout based on the last 7 days, in a plan on what it lacks */
function vorPick() {
  const p = stack.at(-1);
  if (!p || p.swap != null || (!p.tag && (!S.w || S.w.edit))) return '';
  const vl = p.tag?.[0] == 'vl',
    I =
      p.tag && !vl
        ? planItems(plan(p.tag[0]))
        : inWoche()
            .flatMap(mitD)
            .concat(vl ? planItems({ w: 1, t: [tagV(...p.tag)] }) : S.w.items),
    o = effort(I),
    da = vl ? tagV(...p.tag).items : p.tag ? plan(p.tag[0]).t.flatMap(t => t.items) : S.w.items;
  if (!Object.keys(o).length) return '';
  const V = vorschlag(
    o,
    3,
    da.map(i => ohne(i.e)),
  );
  return V.length
    ? `<h2 style="margin:14px 0 4px">${p.tag && !vl ? 'Fehlt in deinem Plan' : 'Passt zu deiner Woche'}</h2>${V.map(
        ({ e, m }) => {
          const on = pick.has(e.id);
          return `<div class="li">${klickBild(e)}<button class="grow" data-a="tog:${e.id}" aria-pressed="${on}"><b>${esc(e.n)}</b><br><span class="sm mut">${mListe(m)}</span></button>${on ? `<span style="color:var(--ac)">${OK}</span>` : ''}${btn('info:' + e.id, 'Info', 'txt')}</div>`;
        },
      ).join('')}`
    : '';
}
/* Chosen muscle of the group and its strands */
const mAst = () => (MB[grp] || []).find(x => x[0] == FI.mus || x[2]?.some(y => y[0] == FI.mus));
const mIds = () => {
  const a = mAst();
  return a?.[0] == FI.mus && a[2] ? a[2].map(y => y[0]) : [FI.mus];
};
const FNAM = { ger: v => GRT[v], wo: v => WO.find(x => x[0] == v)[1] };
const woerter = () => [
  ...new Set(
    falten(q)
      .n.split(/[^a-z0-9]+/)
      .filter(Boolean),
  ),
];
/* Text with highlighted matches. translate=no so that the translation leaves the fragments alone */
function hell(s, R) {
  let i = 0,
    h = '';
  R.slice()
    .sort((a, b) => a[0] - b[0])
    .forEach(([a, b]) => {
      a = Math.max(a, i);
      if (b <= a) return;
      h += esc(s.slice(i, a)) + `<mark>${esc(s.slice(a, b))}</mark>`;
      i = b;
    });
  return `<span class="tn" translate="no">${h + esc(s.slice(i))}</span>`;
}
/* Filtered and sorted exercises with number of workouts n, last day d and frequency f (older ones count less). k = section, z = matches of the search.
 In a search the best match is at the top, the chosen sorting only decides ties */
function treffer() {
  const Q = woerter(),
    W = {},
    so = S.sort || 'oft',
    A = (a, b) => a.e.n.localeCompare(b.e.n, LOC);
  S.hist.forEach(h =>
    new Set(h.items.map(i => i.e)).forEach(id => {
      const w = (W[id] ??= { n: 0, d: '', f: 0 });
      w.n++;
      if (h.d > w.d) w.d = h.d;
      w.f += Math.exp((+day(h.d) - Date.now()) / 864e5 / 30);
    }),
  );
  const X = FI.mus ? mIds() : 0;
  let L = alle()
    .filter(
      e =>
        (!grp || X || e.g == grp) &&
        (!FI.ger || (GER[ohne(e.id)] || [e.k]).includes(FI.ger)) &&
        (!X || [...(e.P || []), ...(e.Q || [])].some(m => X.includes(m))) &&
        (!FI.wo || (FI.wo == 'own' ? eigen(e) : !!W[e.id] == (FI.wo == 'ja'))),
    )
    .map(e => ({
      e,
      n: 0,
      d: '',
      f: 0,
      ...W[e.id],
      k: X ? +!(e.P || []).some(m => X.includes(m)) : so == 'az' ? 0 : +!W[e.id],
    }));
  const ord = (a, b) =>
    a.k - b.k ||
    { oft: b.f - a.f, anz: b.n - a.n, neu: b.d.localeCompare(a.d), lang: !a.d - !b.d || a.d.localeCompare(b.d) }[so] ||
    0 ||
    A(a, b);
  if (!q.trim()) return L.sort(ord);
  if (!Q.length) return [];
  const ja = [],
    rest = [];
  L.sort(ord).forEach(x => {
    const z = passt(x.e, Q);
    z ? ja.push({ ...x, k: 0, z }) : rest.push(x);
  });
  ja.sort((a, b) => b.z.p - a.z.p);
  if (ja.length > 2) return ja;
  const nahe = g => rest.map(x => ({ ...x, k: 1, z: passt(x.e, Q, g) })).filter(x => x.z);
  let N = nahe(1);
  if (!N.length && !ja.length && Q.length > 1) N = nahe(2);
  return ja.concat(N.sort((a, b) => a.z.f - b.z.f || b.z.p - a.z.p).slice(0, 8));
}
function lib(sel) {
  const s = q.trim(),
    r = treffer(),
    genau = r.some(x => !x.z || !x.k),
    t = s
      ? ['Treffer', 'Ähnliche Treffer']
      : FI.mus
        ? ['Als Hauptmuskel', 'Unterstützend']
        : S.sort == 'az'
          ? ['Übungen']
          : ['Deine Übungen', r[0]?.k ? 'Übungen' : 'Weitere Übungen'];
  return (
    (sel && !s && !grp && !Object.values(FI).some(Boolean) ? vorPick() : '') +
    (s && r.length && !genau ? '<p class="mut" style="margin-top:14px">Kein genauer Treffer.</p>' : '') +
    r
      .map(({ e, n, k, z }, i) => {
        const l = last(e.id),
          on = pick.has(e.id) && stack.at(-1)?.swap == null;
        return `${i == 0 || k != r[i - 1].k ? `<h2 style="margin:${i ? 28 : 14}px 0 4px">${t[k]}</h2>` : ''}<div class="li">${klickBild(e)}<button class="grow" data-a="${sel ? 'tog' : 'info'}:${e.id}" ${sel ? `aria-pressed="${on}"` : ''}><b>${z ? hell(EN ? EN.t(e.n) : e.n, z.r) : esc(e.n)}</b><br><span class="sm mut">${z?.x.length ? z.x.map(y => hell(...y)).join(' · ') + ' · ' : ''}<span>${S.sort == 'anz' && n ? nW(n) + ', ' : ''}${l ? `zuletzt ${fmt(e, l.sets.filter(s => s.k == 'a')[0])}, ${fd(l.d, { day: 'numeric', month: 'short' })}` : e.g}</span></span></button>${sel ? (on ? `<span style="color:var(--ac)">${OK}</span>` : '') + btn('info:' + e.id, 'Info', 'txt') : ''}</div>`;
      })
      .join('') +
    `<div style="padding:16px 0">${r.length ? '' : '<p class="mut" style="margin-bottom:10px">Nichts gefunden.</p>'}${btn('new', s && !genau ? `„${esc(s)}“ anlegen` : 'Eigene Übung anlegen')}</div>`
  );
}
const chipW = (a, L, v) =>
  `<div class="chips wrapc">${L.map(([k, l]) => btn(a + k, l, 'chip', `aria-pressed="${v == k}"`)).join('')}</div>`;
/* Group, below it its muscles, below them their parts. Tapping a chosen one again goes back one level */
const stufen = () => {
  const a = mAst(),
    z = (L, n, k, an) =>
      `<div class="chips${k ? ' fein' : ''}" data-roll="${k}" role="group" aria-label="${n}">${L.map(([m, l]) => btn((k ? 'mf:' : 'grp:') + m, l, 'chip', `aria-pressed="${an(m)}"`)).join('')}</div>`;
  return (
    z(
      GR.map(g => [g, g]),
      'Muskelgruppe',
      0,
      g => g == grp,
    ) +
    (MB[grp] ? z(MB[grp], 'Muskel eingrenzen', 1, m => m == a?.[0]) : '') +
    (a?.[2]
      ? z(
          a[2].filter(([m]) => all().some(e => [...(e.P || []), ...(e.Q || [])].includes(m))),
          'Teil des Muskels',
          2,
          m => m == FI.mus,
        )
      : '')
  );
};
const filt = () => {
  const L = Object.entries(FI).filter(x => x[1] && x[0] != 'mus'),
    so = S.sort && S.sort != 'oft';
  return `<div class="row"><input class="in grow" id="q" type="search" maxlength="${NMAX}" placeholder="Übung suchen" aria-label="Übung suchen" value="${esc(q)}">${btn('filt', 'Filter' + (L.length ? ` (${L.length})` : ''), 'sec')}</div><div style="margin:6px 0">${stufen()}</div>${L.length || so ? `<div class="row wrap" style="gap:8px">${L.map(([k, v]) => btn(`fs:${k}:${v}`, FNAM[k](v) + ' ✕', 'chip', `aria-pressed="true" aria-label="Filter ${FNAM[k](v)} entfernen"`)).join('')}${so ? btn('filt', 'Sortiert: ' + SORT.find(x => x[0] == S.sort)[1], 'txt') : ''}</div>` : ''}`;
};
const vLib = () => `${kopf('Übungen', 'style="margin-bottom:14px"')}${filt()}<div id="lib">${lib()}</div>`;
const KGFEHLT = 'Trag dein Körpergewicht unter Verlauf, Körper ein, bis dahin zählt nur die Last.';
const TABS = [
  ['sum', 'Übersicht'],
  ['log', 'Verlauf'],
  ['how', 'Ausführung'],
];
const varianten = e =>
  [...new Set(FAM.filter(f => f.includes(ohne(e.id))).flat())].filter(id => id != ohne(e.id)).map(ex0);
const stBild = i => STUFE[i][2] || i + '-a';
const stUeb = i => ex0(i.split('_')[0]);
/* w: there is a harder step */
const wannWeiter = (e, L, w) => {
  const z = e.z;
  return e.g == 'Mobilität' && e.t == 'iso' && !L.length
    ? 'Erst länger halten, dann etwas weiter in die Dehnung gehen. Sie darf ziehen, aber nicht wehtun.'
    : e.t == 'cardio'
      ? 'Erst länger, dann schneller. Immer nur eins davon auf einmal steigern.'
      : e.t == 'jump'
        ? 'Höher oder weiter springen statt mehr Wiederholungen. Aufhören, sobald die Sprünge schlechter werden.'
        : !z
          ? ''
          : e.t == 'iso'
            ? `Wenn du in allen Sätzen ${z[1]} s sauber hältst, nimm etwas Gewicht dazu${w ? ' oder geh eine Stufe weiter' : ''}. Danach reichen wieder ${z[0]} s.`
            : `Wenn du in allen Sätzen ${z[1]} saubere Wiederholungen schaffst und noch 1 bis 2 mehr gingen, nimm etwas mehr Gewicht${w ? ' oder geh eine Stufe weiter' : ''}. Danach reichen wieder ${z[0]}.`;
};
const steigerung = e => {
  const id = ohne(e.id),
    L = STEIG.filter(l => l.some(i => i.split('_')[0] == id)),
    w = wannWeiter(
      e,
      L,
      L.some(l => l.at(-1).split('_')[0] != id || l.at(-1) != id),
    );
  if (!w && !L.length) return '';
  return `<h2>Steigerung</h2><p>${w}</p>${L.map(
    l =>
      `<ol class="stf">${l
        .map((i, k) => {
          const s = STUFE[i],
            x = stUeb(i),
            da = i == id,
            n = `<span class="nr">${k + 1}</span>`;
          return `<li${da ? ' aria-current="step"' : ''}>${s ? `<button class="li" data-a="stufe:${i}">${n}<span class="th gr"><img src="images/${stBild(i)}.webp" loading="lazy" alt=""></span><span class="grow"><b>${x.id == id ? s[0] : esc(x.n)}</b>${x.id == id ? '' : `<br><span class="sm">${s[0]}</span>`}<br><span class="sm mut">${s[1]}</span></span></button>` : `<${da ? 'div' : 'button'} class="li"${da ? '' : ` data-a="info:${i}"`}>${n}<span class="th gr"><img src="${bildU(x, FO(x)[1].includes('b') ? 'b' : FO(x)[1][0])}" loading="lazy" alt=""></span><span class="grow"><b>${esc(x.n)}</b>${da ? '<br><span class="sm" style="color:var(--ac)">Diese Übung</span>' : ''}</span></${da ? 'div' : 'button'}>`}</li>`;
        })
        .join('')}</ol>`,
  ).join('')}`;
};
/* Records and curve of an exercise are shown the way it was logged last, other entries are converted */
const artU = h => !!h.length && zwei(h.at(-1).sets);
const artTxt = (e, h) =>
  mal(e) > 1 && h.some(x => zwei(x.sets) != artU(h))
    ? `<p class="sm mut" style="margin:8px 0">${artU(h) ? 'Gewichte je Seite, zusammen geloggte zählen halb.' : 'Gewichte zusammen, je Seite geloggte zählen doppelt.'}</p>`
    : '';
const TAB = {
  sum: (e, h) => `<div class="lo">${bilder(e, h.length)}</div>
 <h2>Rekorde</h2>${artTxt(e, h)}${
   h.length
     ? `<div class="tiles">${dMets(e)
         .map(([k, l, u]) => {
           const b = h
             .map(s => ({ d: s.d, v: dTop(e, s.sets, k, s.d, artU(h)) }))
             .filter(x => x.v != null)
             .reduce((a, x) => (!a || x.v > a.v ? x : a), null);
           return b
             ? `<div><span class="lab">${l}</span><b>${dNum(mz(b.v, u))} ${mu(u)}</b><small>${fd(b.d, { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>`
             : '';
         })
         .join('')}</div>`
     : '<p class="mut">Noch nicht trainiert. Rekorde erscheinen nach dem ersten gespeicherten Workout.</p>'
 }${anteil(e) ? `<p class="sm mut" style="margin-top:10px">Volumen: ${anteil(e) == 1 ? 'Körpergewicht' : `etwa ${Math.round(anteil(e) * 100)} % deines Körpergewichts`} plus Last.${S.bw.length ? '' : ' ' + KGFEHLT}</p>` : ''}
 <h2>Muskeln</h2>${muscles(e)}`,
  log: (e, h) => {
    if (!h.length) return '<p class="mut" style="padding:24px 0">Noch keine Einheiten mit dieser Übung.</p>';
    const M = dMets(e),
      m = M.find(x => x[0] == met[e.id]) || M[0],
      um = !S.w?.edit && kannUni(e) && h.some(x => zwei(x.sets) != !!e.uni),
      pts = h.map(s => ({ d: s.d, v: dTop(e, s.sets, m[0], s.d, artU(h)) })).filter(p => p.v != null);
    return `${chart(pts, m[2], 'ex', { was: 'Durchschnitt je Workout', oben: M.length > 1 ? `<div class="chips">${M.map(x => btn(`met:${e.id}:${x[0]}`, x[1], 'chip', `aria-pressed="${x == m}"`)).join('')}</div>` : '' })}${artTxt(e, h)}<h2>Workouts</h2>${h
      .slice()
      .reverse()
      .map(
        s =>
          `<section class="card ses" ${S.w?.edit ? '' : `data-a="edit:${s.id}:${s.i}"`}><div class="row sp" style="margin-bottom:8px"><span><b class="ct">${fd(s.d, { day: 'numeric', month: 'long' })}</b><span class="cd">${fd(s.d, { weekday: 'long' })}, ${s.d.slice(0, 4)}</span></span>${dTop(e, s.sets, 'ev', s.d) ? `<span class="r"><span class="lab">Volumen</span><b>${num(Math.round(aus(dTop(e, s.sets, 'ev', s.d))))} ${KG}</b></span>` : ''}</div>${s.sets.map((x, j) => setLine(e, s, j)).join('')}${S.w?.edit ? '' : `<div class="row sp">${btn(`edit:${s.id}:${s.i}`, 'Bearbeiten', 'txt')}${um ? btn(`hu:${s.id}:${s.i}`, zwei(s.sets) ? 'Zusammenlegen' : 'Links/rechts trennen', 'txt') : ''}</div>`}</section>`,
      )
      .join('')}`;
  },
  how: e => `${bilder(e)}${e.halt ? '<p style="margin-top:14px"><b>Mit Halten:</b> bei jeder Wiederholung an der schwersten Stelle halten, ohne die Spannung zu verlieren.</p>' : ''}${e.t == 'iso' && FO(e) ? '<p class="sm mut" style="text-align:center;margin-top:6px">Position halten</p>' : ''}
 ${e.tips?.length ? `<h2>So geht es</h2><ol class="steps">${e.tips.map(t => `<li>${t}</li>`).join('')}</ol>` : ''}${steigerung(e)}${
   varianten(e).length
     ? `<h2>Varianten</h2>${varianten(e)
         .map(
           x =>
             `<button class="li" data-a="info:${x.id}">${klein(x)}<span class="grow"><b>${esc(x.n)}</b><br><span class="sm mut">${(x.P || []).map(m => ST[m]).join(', ')}</span></span></button>`,
         )
         .join('')}`
     : ''
 }${e.v?.length ? `<h2>Kleine Abwandlungen</h2><p>${e.v.join(', ')}</p>` : ''}${kannHalten(e) && !e.halt ? '<p class="sm mut" style="margin-top:14px">Auch mit Halten (Iso) möglich: im Workout über das Menü ⋮ der Übung.</p>' : ''}${kannHalten(e) && (e.halt || sess(e.id + '~h').length) ? btn('info:' + (e.halt ? ohne(e.id) : e.id + '~h'), e.halt ? 'Zur Übung ohne Halten' : 'Zur Übung mit Halten', 'sec', 'style="width:100%;margin-top:14px"') : ''}`,
};
const PZ = [0, 30, 60, 90, 120, 150, 180, 240, 300];
const head = (t, x = '') =>
  `<div class="dh"><h2 id="dt" tabindex="-1">${t}</h2>${x}${btn('back', stack.length > 1 ? 'Zurück' : 'Schließen', 'txt')}</div>`;
/* Hint about an identical name, blocks nothing */
function doppelt(n, id) {
  const f = s =>
      falten(s)
        .n.replace(/[^a-z0-9]+/g, ' ')
        .trim(),
    x = f(n),
    e = x && all().find(o => o.id != id && (f(o.n) == x || (EN && f(EN.t(o.n)) == x)));
  if (!e) return '';
  const N = esc(EN ? EN.t(e.n) : e.n);
  return e.weg
    ? `<p style="margin-top:6px">„${N}“ gibt es schon, ist aber ausgeblendet.</p>${btn('oshow:' + e.id, 'Wieder einblenden', 'txt', 'style="padding:0"')}`
    : `<p style="margin-top:6px">„${N}“ gibt es schon.</p>`;
}
const ja = (k, l) =>
  `<label class="row" style="min-height:48px"><input type="checkbox" data-ein="${k}" ${ein[k] ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--ac)">${l}</label>`;
const spracheW = () =>
  chipW(
    'ein:lang:',
    [
      ['auto', 'System'],
      ['de', 'Deutsch'],
      ['en', 'English'],
    ],
    ein.lang,
  );
const themaW = () =>
  chipW(
    'ein:theme:',
    [
      ['auto', 'System'],
      ['light', 'Hell'],
      ['dark', 'Dunkel'],
    ],
    ein.theme,
  );
const einheitW = () =>
  chipW(
    'ein:einheit:',
    [
      ['kg', 'Kilogramm'],
      ['lb', 'Pfund (lb)'],
    ],
    ein.einheit,
  );
const pauseW = () =>
  `<label class="sm mut" for="ep">Pause, wenn für die Übung nichts eingestellt ist</label><select class="in" id="ep" data-ein="pause" style="margin:6px 0">${PZ.map(p => `<option value="${p}" ${p == ein.pause ? 'selected' : ''}>${p ? mmss(p) : 'Aus'}</option>`).join('')}</select><p class="sm mut">Halteübungen bleiben bei 1:00, Cardio ohne Pause.</p>${ja('glocke', 'Glocke am Ende der Pause')}${TIMER || navigator.vibrate ? ja('impuls', 'Vibration am Ende der Pause') : ''}`;
/* Setup on the first start in three steps, all optional and changeable later. einr = open, closing it counts as done */
let einr = false;
const START = ['Willkommen', 'Über dich', 'Beim Training'];
const messW = k => {
  const m = MESS[k],
    x = S[k].at(-1);
  return `<label class="sm mut" for="s${k}" style="display:block;margin-top:14px">${m.n} in ${mu(m.f)}</label><input class="in" id="s${k}" inputmode="decimal" autocomplete="off" value="${x ? num(mz(x[m.f], m.f)) : ''}" style="margin-top:6px">`;
};
const DLG = {
  start: ({ n = 0 }) =>
    head(START[n]) +
    `<div class="db"><p class="sm mut">Schritt ${n + 1} von 3</p>${[
      () => `<h2>Sprache</h2>${spracheW()}<h2>Gewicht</h2>${einheitW()}<h2>Aussehen</h2>${themaW()}`,
      () =>
        `${messW('gr')}${messW('bw')}<p class="sm mut" style="margin-top:14px">Beides ist freiwillig. Dein Gewicht zählt beim Volumen von Klimmzügen, Dips, Liegestützen und Ähnlichem mit. Den Verlauf findest du später unter Verlauf, Körper.</p>`,
      () =>
        `<h2>Pause</h2>${pauseW()}<h2>Im Workout</h2>${ja('wach', 'Bildschirm anlassen')}<h2>Du kommst von Strong?</h2><p class="sm mut" style="margin-bottom:10px">In Strong: Einstellungen, Daten exportieren. Die CSV-Datei hier auswählen.</p><input type="file" id="impf" hidden>${btn('impf', 'Strong-Datei auswählen')}`,
    ][
      n
    ]()}</div><div class="df">${btn('stweiter', n < 2 ? 'Weiter' : 'Loslegen', 'pri')}${n < 2 ? btn('stende', 'Überspringen', 'txt', 'style="width:100%;margin-top:6px"') : '<p class="sm mut" style="text-align:center;margin-top:10px">Alles lässt sich später in den Einstellungen ändern.</p>'}</div>`,
  opt: () => {
    return (
      head('Einstellungen') +
      `<div class="db"><h2 style="margin-top:6px">Sprache</h2>${spracheW()}
 <h2>Gewicht</h2>${einheitW()}
 <h2>Meine Geräte</h2><p class="sm mut" style="margin-bottom:10px">Scheiben, Stangen, Kurzhanteln, Kettlebells, Medizinbälle und Bänder, die du hast.</p>${btn('geraet', 'Gewichte auswählen', 'sec', 'style="width:100%"')}
 <h2>Aussehen</h2>${themaW()}
 <h2>Pause</h2>${pauseW()}
 <h2>Im Workout</h2>${ja('wach', 'Bildschirm anlassen')}
 <h2>Daten</h2><div class="row wrap">${btn('export', 'Export speichern')}${btn('impf', 'Export einlesen')}${btn('leeren', 'Alles löschen')}</div><p class="sm mut" style="margin-top:10px">Der Export ist deine Sicherung. Beim Einlesen kommt dazu, was hier fehlt, Vorhandenes bleibt unverändert.</p>${TIMER ? '<p class="sm mut" style="margin-top:8px">Android sichert deine Daten zusätzlich verschlüsselt im Google-Konto, wenn die Sicherung am Handy eingeschaltet ist und eine Displaysperre eingerichtet ist.</p>' : '<p class="sm mut" style="margin-top:8px">Deine Daten liegen nur auf diesem Gerät. Speichere regelmäßig einen Export.</p>'}<p class="sm mut" data-off="1" style="margin-top:8px">${offl(1)}</p>
 <h2>Aus anderer App übernehmen</h2><p class="sm mut" style="margin-bottom:10px">Strong: Einstellungen, Daten exportieren. Die CSV-Datei hier auswählen, vor dem Speichern siehst du, was übernommen wird.</p><input type="file" id="impf" hidden>${btn('impf', 'Strong-Datei auswählen')}
 <h2>Über die App</h2><p>Version ${VERSION || '–'}</p>${NEU.length ? btn('neu', 'Was ist neu', 'sec', 'style="width:100%;margin:10px 0 14px"') : ''}<p class="sm mut">Figur: Muskeln nach Z-Anatomy, The open source atlas of anatomy (CC BY-SA 4.0) und BodyParts3D, The Database Center for Life Science (CC BY-SA 2.1 Japan), angepasst. Körper aus MakeHuman (CC0).</p>${btn('ki', 'Hinweis zu KI', 'sec', 'style="width:100%;margin-top:14px"')}${btn('liz', 'Lizenzen', 'sec', 'style="width:100%;margin-top:10px"')}</div>`
    );
  },
  schb: ({ i, j, f }) => {
    const it = S.w.items[i],
      e = ex(it.e),
      v = aus(it.sets[j][f]),
      bar = stange(e),
      P = hab('pl'),
      x = scheiben(v, bar, P),
      Z = x.L && [...new Set(x.L)].map(p => [x.L.filter(y => y == p).length, p]);
    return (
      head('Scheiben') +
      `<div class="db"><p class="sm mut">${esc(e.n)}</p><p class="gr">${num(v)} ${KG}</p>${
        x.L
          ? schBild(x.L) +
            (Z.length
              ? `<p class="sm mut">Auf jede Seite</p><p style="font-size:var(--f4);font-weight:600">${Z.map(([n, p]) => `${n} × ${num(p)}`).join(', ')}</p>`
              : '<p>Nur die Stange.</p>')
          : `<div class="tip" style="margin-top:10px"><b>${x.unter == null ? 'Leichter als die Stange.' : 'Geht mit deinen Scheiben nicht genau.'}</b><div class="row wrap" style="gap:18px">${[
              x.unter,
              x.ueber,
            ]
              .filter(y => y != null)
              .map(y => btn('schn:' + y, `${num(y)} ${KG} nehmen`, 'txt'))
              .join('')}</div></div>`
      }
 <span class="lab" style="margin-top:18px">Stange für diese Übung</span><div class="chips wrapc">${hab('ba')
   .slice()
   .sort((a, b) => b - a)
   .concat(0)
   .map(s => btn('schs:' + s, s ? `${num(s)} ${KG}` : 'Ohne', 'chip', `aria-pressed="${s == bar}"`))
   .join('')}</div>
 <span class="lab" style="margin-top:14px">Meine Scheiben</span>${geraetW('pl')}${btn('geraet', 'Meine Stangen ändern', 'txt', 'style="padding:0;margin-top:8px"')}</div>`
    );
  },
  geraet: () =>
    head('Meine Geräte') +
    `<div class="db"><p class="sm mut">Tipp an, was du hast, oder trag es ein. Alles in ${KG}.</p>${[
      ['pl', 'Damit rechnet die Hantel-Taste im Ziffernblock aus, was auf die Stange kommt.'],
      ['ba', 'Welche Stange du nimmst, wählst du dort je Übung.'],
      ['kh', 'Gewicht einer Hantel. Mehrere auf einmal: von 2 bis 30, Schritt 2.'],
      ['kb', ''],
      ['mb', ''],
      [
        'bd',
        'Kraft laut Aufdruck. Steht dort ein Bereich, nimm immer denselben Wert, zum Beispiel die Mitte. Beim Klimmzug zählt das Band als Hilfe, also mit Minus.',
      ],
    ]
      .map(
        ([a, t]) =>
          `<h2>${ART[a].n}</h2>${t ? `<p class="sm mut" style="margin-bottom:10px">${t}</p>` : ''}${geraetW(a)}`,
      )
      .join(
        '',
      )}<p class="sm mut" style="margin-top:18px">Außer bei Scheiben und Stangen springen Plus und Minus zum nächsten Gewicht, das du hast. Auch Steigerungen, Aufwärm- und Drop-Sätze richten sich danach. Ohne Eintrag ist jedes Gewicht möglich, und eintippen kannst du immer alles.</p></div>`,
  notiz: ({ id }) =>
    head('Notiz') +
    `<div class="db"><textarea class="in" id="nt" data-note maxlength="${NOTL}" rows="6" translate="no" aria-label="Notiz zum Workout" style="height:auto;padding:10px 12px;resize:none;font:inherit">${esc(notizZu(id)?.note || '')}</textarea></div><div class="df">${btn('ntok', 'Fertig', 'pri')}</div>`,
  neu: () =>
    head('Was ist neu') +
    `<div class="db">${NEU.map(([v, en, de], i) => `<h2${i ? '' : ' style="margin-top:6px"'}>Version ${v}</h2><ul translate="no">${(EN ? en : de).map(x => `<li style="margin-top:6px">${esc(x)}</li>`).join('')}</ul>`).join('')}</div>`,
  liz: ({ txt }) =>
    head('Lizenzen') +
    `<div class="db"><p class="sm" translate="no" style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:8px">${esc(txt)}</p></div>`,
  ki: () =>
    head('Hinweis zu KI') +
    `<div class="db"><p style="margin-top:8px">Diese App ist mit Hilfe von KI (Claude von Anthropic) entstanden. Idee, Vorgaben und Auswahl kommen von einem Menschen.</p><h2>Mit KI gemacht</h2><ul style="padding-left:20px"><li style="margin-top:6px">Programmcode und Gestaltung der App</li><li style="margin-top:6px">Texte zu den Übungen, auch Tipps, Steigerungen und die englische Übersetzung</li><li style="margin-top:6px">Fertige Pläne und Vorschläge für Übungen</li><li style="margin-top:6px">Zuordnung der Muskeln zu den Übungen und wie viel ein Satz jeweils zählt</li><li style="margin-top:6px">Haltungen und Bewegungen der Figur. Die Bilder sind aus einem 3D-Modell berechnet, nicht von einem Bildgenerator erzeugt</li></ul><h2>Nicht mit KI gemacht</h2><p style="margin-top:8px">Muskeln, Knochen und Körper der Figur stammen aus den offenen Modellen, die unter "Über die App" genannt sind. Sie wurden mit KI-Hilfe angepasst.</p><h2>Bitte beachten</h2><p style="margin-top:8px">Die KI hat für die Übungen Studien und Fachquellen ausgewertet. Trainer oder Ärzte haben die Inhalte nicht geprüft, Fehler sind möglich.</p><p style="margin-top:8px">Die App ersetzt keine medizinische Beratung. Bei Schmerzen aufhören und bei Beschwerden ärztlich abklären lassen.</p><p style="margin-top:8px">In der App selbst läuft keine KI.</p></div>`,
  filt: () => {
    const n = treffer().length;
    return (
      head('Filtern und sortieren') +
      `<div class="db"><span class="lab">Sortieren</span>${chipW('fs:sort:', SORT, S.sort || 'oft')}<span class="lab">Gerät</span>${chipW('fs:ger:', Object.entries(GRT), FI.ger)}<span class="lab">Trainiert</span>${chipW('fs:wo:', WO, FI.wo)}</div><div class="df">${btn('back', n == 1 ? '1 Übung zeigen' : n + ' Übungen zeigen', 'pri')}${btn('fs0', 'Zurücksetzen', 'txt', 'style="width:100%;margin-top:6px"')}</div>`
    );
  },
  stufe: ({ st }) => {
    const s = STUFE[st];
    gv = { z: 1, x: 0, y: 0 };
    gp.clear();
    return (
      head(esc(stUeb(st).n)) +
      `<div class="gv"><div><img src="images/${stBild(st)}.webp" class="on" alt="${s[0]}" draggable="false"></div></div><div class="df"><b>${s[0]}</b><p style="margin-top:4px">${s[1]}</p></div>`
    );
  },
  bild: ({ id, i }) => {
    const e = ex(id),
      f = FO(e);
    gv = { z: 1, x: 0, y: 0 };
    gp.clear();
    return (
      head(esc(e.n)) +
      `<div class="gv"><div>${[...f[1]].map((k, j) => `<img src="${bildU(e, k)}" class="${j == i ? 'on' : ''}" alt="${f[2][j] || 'Ausführung'}" draggable="false">`).join('')}</div></div><div class="df">${f[1].length > 1 ? `<div class="chips wrapc" style="justify-content:center;padding:0 0 8px">${f[2].map((l, j) => btn('gvz:' + j, (e.teile ? '' : j + 1 + '. ') + l, 'chip', `aria-pressed="${j == i}"`)).join('')}</div>` : ''}<p class="sm mut" style="text-align:center">Doppelt tippen oder mit zwei Fingern vergrößern${f[1].length > 1 ? ', wischen zum Blättern' : ''}</p></div>`
    );
  },
  pick: p =>
    head(p.swap != null ? 'Ersetzen durch' : 'Übung wählen') +
    `<div class="db">${filt()}<div id="lib">${lib(true)}</div></div>${p.swap != null ? '' : `<div class="df">${btn('addpick', pick.size ? `${pick.size} ${pick.size > 1 ? 'Übungen' : 'Übung'} hinzufügen` : 'Übungen antippen', 'pri', pick.size ? '' : 'disabled style="opacity:.5"')}</div>`}`,
  info: s => {
    const e = ex(s.id),
      h = sess(s.id),
      k = (s.tab ??= h.length ? 'sum' : 'how');
    return (
      head(esc(e.n)) +
      `<div class="tabs" role="tablist">${TABS.map(([x, l]) => btn('dtab:' + x, l, '', `role="tab" aria-selected="${x == k}"`)).join('')}</div><div class="db" role="tabpanel">${TAB[k](e, h)}${eigen(e) ? (e.weg ? `<p class="sm mut" style="margin-top:20px">Diese Übung ist ausgeblendet und fehlt in der Auswahl.</p>${btn('oshow:' + ohne(e.id), 'Wieder einblenden', 'sec', 'style="width:100%;margin-top:8px"')}` : '') + btn('new:' + ohne(e.id), 'Übung bearbeiten', 'sec', 'style="width:100%;margin-top:14px"') : ''}</div>`
    );
  },
  /* At the top how the exercise is logged, below what only concerns this workout. Moving leaves the menu open so that it can go several places */
  menu: ({ i }) => {
    const it = S.w.items[i],
      e = exI(it),
      bl = blocks(),
      b = bl.findIndex(x => x.includes(+i)),
      n = bl.length,
      h = kannHalten(e) && it.sets.length,
      mv = (d, t, ic, aus) => `<button class="sec" data-a="mv:${i}:${d}" ${aus ? 'disabled' : ''}>${ic}${t}</button>`;
    return (
      head(esc(e.n)) +
      `<div class="db me">
 ${kannUni(e) || h ? '<span class="lab">So wird geloggt</span>' : ''}${
   kannUni(e)
     ? `<div class="seg" role="group" aria-label="Links und rechts">${[
         ['Zusammen', 0],
         ['Je Seite getrennt', 1],
       ]
         .map(([t, u]) => btn(`uni:${i}:${u}`, t, '', `aria-pressed="${!!e.uni == !!u}"`))
         .join('')}</div>`
     : ''
 }
 ${h ? `<button class="li" data-a="halt:${i}">${IC.halt}<span class="grow">Halten (Iso)</span><span class="mut">${e.halt ? haltS(it) + ' s' : 'Ohne'}</span>${IC.vor}</button>` : ''}
 <span class="lab">${n > 1 ? `Im Workout, Platz ${b + 1} von ${n}` : 'In diesem Workout'}</span>${n > 1 ? `<div class="row" style="gap:8px;margin-bottom:4px">${mv(-1, 'Nach oben', IC.auf, !b)}${mv(1, 'Nach unten', IC.ab, b == n - 1)}</div>` : ''}
 <button class="li" data-a="swap:${i}">${IC.swap}<span class="grow">Übung ersetzen</span>${IC.vor}</button><button class="li" style="color:var(--del)" data-a="del:${i}">${IC.bin}Übung entfernen</button></div>`
    );
  },
  timer: () =>
    head('Pause') +
    `<div class="db"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="none" stroke="var(--soft)" stroke-width="7"/><circle id="ring" cx="50" cy="50" r="45" fill="none" stroke="var(--ac)" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:${1 - share()}"/></svg><div><b role="timer" data-rt>${mmss(Math.ceil(left()))}</b><span class="mut">von ${mmss(rest?.len || 0)}</span></div></div>
 <div class="seg" style="background:none;gap:8px">${btn('rs:-10', '−10 s')}${btn('rs:10', '+10 s')}</div><div style="margin-top:8px">${btn('rs:0', 'Überspringen', 'pri')}</div>${still ? `<div class="tip" style="margin-top:14px"><p class="sm"><span>Benachrichtigungen sind aus. Bei gesperrtem Handy siehst du das Pausenende nicht.</span>${ein.glocke ? ' <span>Die Glocke kommt trotzdem.</span>' : ''}</p>${btn('notif', 'In Android einschalten', 'txt', 'style="padding:0"')}</div>` : ''}${TIMER ? '' : '<p class="sm mut" style="margin-top:14px">Das Pausenende meldet sich nur, solange die App offen und der Bildschirm an ist.</p>'}</div>`,
  halt: ({ i }) => {
    const it = S.w.items[i],
      e = ex(it.e),
      h = e.halt ? haltS(it) : 0;
    return (
      head('Halten je Wiederholung') +
      `<div class="db"><p class="sm mut" style="margin-bottom:12px">Bei jeder Wiederholung an der schwersten Stelle halten, beim Liegestütz zum Beispiel unten. ${esc(e.kurz || e.n)} mit Halten hat eigene letzte Werte und Rekorde.</p><div class="grid">${[0, 1, 2, 3, 5, 10].map(s => btn(`hset:${i}:${s}`, s ? s + ' s' : 'Ohne', 'sec', `aria-pressed="${s == h}"`)).join('')}</div>${h ? `<div class="row sp" style="margin-top:14px">${btn(`hset:${i}:${Math.max(1, h - 1)}:1`, '−1 s')}<b style="font-size:var(--f5)">${h} s</b>${btn(`hset:${i}:${h + 1}:1`, '+1 s')}</div>` : ''}</div>`
    );
  },
  rest: ({ i }) => {
    const e = ex(S.w.items[i].e),
      p = pause(e);
    return (
      head('Pause nach dem Satz') +
      `<div class="db"><p class="sm mut" style="margin-bottom:12px">Gilt ab jetzt immer für ${esc(e.n)}.</p><div class="grid">${PZ.map(s => btn(`pzs:${i}:${s}`, s ? mmss(s) : 'Aus', 'sec', `aria-pressed="${s == p}"`)).join('')}</div><div class="row sp" style="margin-top:14px">${btn(`pzd:${i}:-15`, '−15 s')}<b style="font-size:var(--f5)">${pzTxt(e)}</b>${btn(`pzd:${i}:15`, '+15 s')}</div></div>`
    );
  },
  set: ({ i, j }) => {
    const it = S.w.items[i],
      s = it.sets[j],
      e = ex(it.e);
    return (
      head(setName(it, j)) +
      `<div class="db">${
        load(e)
          ? [
              ['a', 'Arbeitssatz'],
              ['w', 'Aufwärmsatz'],
              ['d', 'Drop-Satz'],
              ['p', 'Rest-Pause'],
            ]
              .map(
                ([k, t]) =>
                  `<button class="li" data-a="kind:${i}:${j}:${k}" aria-pressed="${s.k == k}"><span class="grow">${t}</span>${s.k == k ? `<span style="color:var(--ac)">${OK}</span>` : ''}</button>`,
              )
              .join('')
          : ''
      }${load(e) && s.done && s.k != 'w' ? `${rirRow(s, `rir:${i}:${j}`)}` : ''}<button class="li" style="color:var(--del);border:0" data-a="delset:${i}:${j}">${IC.bin}Satz löschen</button></div>`
    );
  },
  woche: ({ z = 'w', n = 0 }) => {
    const W = wochen(z),
      x = raum(W, n),
      t = mVerlauf(z, n),
      da = Object.keys(x.o).length,
      pf = (d, l, p, aus) => btn(`mzeit:${z}:${d}`, p, 'pf', `aria-label="${l}" ${aus ? 'disabled' : ''}`);
    return (
      head('Muskeln') +
      `<div class="db"><div class="seg" role="group" aria-label="Zeitraum">${SPL.map(([k, l]) => btn(`mzeit:${k}:0`, l, '', `aria-pressed="${k == z}"`)).join('')}</div><div class="row sp" style="margin:10px 0 4px">${z == 'a' ? '<span></span>' : pf(n + 1, 'Früher', '‹', (n + 1) * W >= alter())}<span style="text-align:center"><b>${n ? vonBis(x) : { w: 'Letzte 7 Tage', m: 'Letzte 4 Wochen', q: 'Letzte 3 Monate', j: 'Letzte 12 Monate', a: 'Seit dem ersten Workout' }[z]}</b><br><span class="sm mut">${n ? '' : `<span>${vonBis(x)}</span>, `}<span>${nW(x.n)}</span></span></span>${z == 'a' ? '<span></span>' : pf(n - 1, 'Später', '›', !n)}</div>${z == 'w' ? '' : `<p class="sm mut" style="text-align:center">${nachV() ? 'Volumen' : 'Sätze'} im Durchschnitt je Woche${x.kurz && z != 'a' ? ', gerechnet ab deinem ersten Workout' : ''}</p>`}
 ${mKarte(x.o, { je: 'w', voll: VOLLW, label: 'Muskeln nach Sätzen je Woche in diesem Zeitraum', leer: z == 'w' && !n ? 'In den letzten 7 Tagen gibt es noch kein Workout.' : 'In diesem Zeitraum gibt es kein Workout.', mitte: t + luecken(x.o, [], n ? null : id => btn('info:' + id, 'Info', 'txt')) })}${da ? '' : t}</div>`
    );
  },
  plaene: () =>
    head('Pläne') +
    `<div class="db">${S.pl.map(p => `<button class="li" data-a="plan:${p.id}"><span class="grow"><b>${esc(p.n)}</b><br><span class="sm mut">${p.t.length == 1 ? '1 Workout' : p.t.length + ' Workouts'}${p.id == S.akt ? '<span>, auf der Trainingsseite</span>' : ''}</span></span>${p.id == S.akt ? `<span style="color:var(--ac)">${OK}</span>` : ''}</button>`).join('') || '<p class="mut">Ein Plan besteht aus mehreren Workouts für die ganze Woche. Du siehst dabei, welche Muskeln er abdeckt.</p>'}${btn('pneu', 'Eigenen Plan anlegen', 'sec', 'style="width:100%;margin-top:14px"')}
 <h2>Fertige Pläne</h2><p class="sm mut">Zum Übernehmen und Anpassen.</p>${FERTIG.map(p => `<button class="li" data-a="fertig:${p.k}"><span class="grow"><b>${p.n}</b><br><span class="sm mut">${p.d}</span></span></button>`).join('')}</div>`,
  fertig: ({ k }) => {
    const p = FERTIG.find(x => x.k == k);
    return (
      head(p.n) +
      `<div class="db"><p class="mut">${p.d}</p>${p.t.map(t => `<h2>${t.n}</h2><span class="xl" style="border:0;padding:0">${t.items.map(i => `<span><span>${i.n}×</span><span>${esc(ex(i.e).n)}</span><span></span></span>`).join('')}</span>`).join('')}${planKarte(p, planE(p))}</div><div class="df">${btn('pnimm:' + k, 'Plan übernehmen', 'pri')}</div>`
    );
  },
  plan: ({ id }) => {
    const p = plan(id),
      an = S.akt == id;
    return (
      head(esc(p.n)) +
      `<div class="db"><label><span class="sm mut">Name</span><input class="in" data-pn="${id}" maxlength="${NMAX}" value="${esc(p.n)}"></label>
 <h2>Workouts</h2>${p.t.map((t, i) => `<div class="li"><button class="grow" data-a="ptag:${id}:${t.id}"><b>${esc(t.n)}</b><br><span class="sm mut">${kurzT(t)}</span></button>${i ? btn(`phoch:${id}:${t.id}`, '↑', 'txt', 'aria-label="Nach oben schieben" style="width:44px"') : ''}${t.items.length ? btn(`pstart:${id}:${t.id}`, 'Starten', 'txt') : ''}</div>`).join('')}${p.t.length < 14 ? btn('ptneu:' + id, '+ Workout', 'sec', 'style="width:100%;margin-top:12px"') : ''}
 <div class="row sp" style="margin-top:18px"><span class="grow"><b>Workouts pro Woche</b><br><span class="sm mut">Bestimmt, wie viele Sätze zusammenkommen</span></span>${stell('pwo:' + id, p.w, 1, 14)}</div>
 ${btn('pakt:' + id, an ? 'Nicht mehr auf der Trainingsseite zeigen' : 'Auf der Trainingsseite zeigen', an ? 'sec' : 'pri', 'style="width:100%;margin-top:18px"')}${planKarte(p, planE(p))}
 ${btn('pweg:' + id, 'Plan löschen', 'txt', 'style="width:100%;margin-top:22px;color:var(--del)"')}</div>`
    );
  },
  vorl: () =>
    head('Vorlagen') +
    `<div class="db">${vlListe().map(vlZeile).join('') || '<p class="mut">Noch keine eigenen Vorlagen.</p>'}<h2>Fertige Vorlagen</h2><p class="sm mut">Die Workouts aus den fertigen Plänen, einzeln zum Starten.</p>${FERTIG.map(p => `<p class="lab" style="margin-top:18px">${p.n.replace(/, \d+ Tage$/, '')}</p>${p.k == 'zh3' ? `<p class="sm mut">${p.d}</p>` : ''}${p.t.map(t => fvZeile(fvId(p, t))).join('')}`).join('')}</div><div class="df">${btn('vneu', 'Neue Vorlage', 'pri')}</div>`,
  fvorl: ({ p, g }) => {
    const v = tagV(p, g);
    return (
      head(esc(v.n)) +
      `<div class="db"><span class="xl" style="border:0;padding:0">${v.items.map(i => `<span><span>${i.n}×</span><span>${esc(ex(i.e).n)}</span><span></span></span>`).join('')}</span><p class="sm mut" style="margin-top:12px">Gewicht und Wiederholungen übernimmt die App beim Start von deinem letzten Mal.</p>${btn(`vkop:fv:${g}`, 'Zu meinen Vorlagen, zum Anpassen', 'sec', 'style="width:100%;margin-top:14px"')}<h2>Muskeln in diesem Workout</h2>${mKarte(effort(planItems({ w: 1, t: [v] })), { label: 'Muskeln nach Sätzen in diesem Workout' })}</div><div class="df">${btn('pstart:fv:' + g, 'Workout starten', 'pri')}</div>`
    );
  },
  ptag: ({ p, g: t }) => {
    const x = tagV(p, t),
      P = plan(p),
      vl = p == 'vl';
    return (
      head(esc(x.n)) +
      `<div class="db"><label><span class="sm mut">Name</span><input class="in" data-pn="${p}:${t}" maxlength="${NMAX}" value="${esc(x.n)}"></label>
 <h2>Übungen und Sätze</h2>${
   x.items
     .map((i, k) => {
       const e = ex(i.e);
       return e
         ? `<div class="li pu">${klickBild(e)}<span class="grow"><b>${esc(e.n)}</b><span class="row" style="gap:4px;margin-top:2px">${stell(`psatz:${p}:${t}:${k}`, i.n, 0, SMAX)}${k ? btn(`pueb:${p}:${t}:${k}`, '↑', 'txt', 'aria-label="Nach oben schieben" style="width:44px"') : ''}</span></span></div>`
         : '';
     })
     .join('') || '<p class="mut">Noch leer.</p>'
 }${btn(`padd:${p}:${t}`, 'Übung hinzufügen', 'sec', 'style="width:100%;margin-top:12px"')}
 <p class="sm mut" style="margin-top:12px">Gewicht und Wiederholungen übernimmt die App beim Start von deinem letzten Mal.</p>
 ${x.items.length ? `<h2>Muskeln in diesem Workout</h2>${mKarte(effort(planItems({ w: 1, t: [x] })), { label: 'Muskeln nach Sätzen in diesem Workout' })}` : ''}
 ${vl ? btn('vweg:' + t, 'Vorlage löschen', 'txt', 'style="width:100%;margin-top:14px;color:var(--del)"') : x.items.length ? btn(`vkop:${p}:${t}`, 'Auch als Vorlage speichern', 'sec', 'style="width:100%;margin-top:14px"') : ''}${!vl && P.t.length > 1 ? btn(`ptweg:${p}:${t}`, 'Aus dem Plan entfernen', 'txt', 'style="width:100%;margin-top:14px;color:var(--del)"') : ''}</div>${x.items.length ? `<div class="df">${btn(`pstart:${p}:${t}`, 'Workout starten', 'pri')}</div>` : ''}`
    );
  },
  pwahl: ({ id }) =>
    head('Welches Workout?') +
    `<div class="db">${plan(id)
      .t.filter(t => t.items.length)
      .map(
        t =>
          `<button class="li" data-a="pstart:${id}:${t.id}"><span class="grow"><b>${esc(t.n)}</b><br><span class="sm mut">${kurzT(t)}</span></span></button>`,
      )
      .join('')}</div>`,
  vsave: ({ id }) => {
    const h = S.hist.find(x => x.id == id),
      P = S.pl.filter(p => p.t.length < 14);
    return (
      head('Als Vorlage speichern') +
      `<div class="db"><label><span class="sm mut">Name</span><input class="in" id="vn" maxlength="${NMAX}" value="${deutsch(wName(h))}"></label><p class="sm mut" style="margin-top:10px">Gespeichert werden die Übungen und die Zahl der Sätze.</p>${P.length ? `<h2>Oder in einen Plan aufnehmen</h2>${P.map(p => `<button class="li" data-a="vdo:${id}:${p.id}"><b class="grow">${esc(p.n)}</b></button>`).join('')}` : ''}</div><div class="df">${btn('vdo:' + id, 'Vorlage speichern', 'pri')}</div>`
    );
  },
  body: () => head('Trainierte Muskeln') + `<div class="db">${mKarte(effort(), { je: 'h' })}</div>`,
  imp: () => {
    const p = imp,
      offen = p.N.filter(x => x.opt && x.w == null).length + (p.lang.length && p.dw == null ? 1 : 0),
      F = p.N.filter(x => x.opt),
      K = p.N.filter(x => !x.opt),
      saetze = p.N.reduce((a, x) => a + x.s, 0),
      da = p.w.length - p.neu.length,
      dat = w => fd(w.d, { day: 'numeric', month: 'long', year: 'numeric' });
    const wahl = (x, i) =>
      `<select class="in" data-imp="${i}" aria-label="Übung für ${esc(x.n)}">${x.opt ? `<option value="?" ${x.w == -1 ? '' : 'selected'}>Andere Übung wählen</option>` : `<option value="">Als eigene Übung anlegen</option><option value="!">Nicht übernehmen</option>`}${GR.map(
        g => [g, all().filter(e => e.g == g && x.geht.includes(e.id))],
      )
        .filter(y => y[1].length)
        .map(
          ([g, l]) =>
            `<optgroup label="${g}">${l.map(e => `<option value="${e.id}" ${(x.opt ? x.w == -1 : !x.weg) && e.id == x.ziel ? 'selected' : ''}>${esc(e.n)}</option>`).join('')}</optgroup>`,
        )
        .join('')}</select>`;
    const zeile = (x, y = '') =>
      `<div class="imp"><span><b>${esc(x.n)}</b><span class="sm mut">${nS(x.s)}</span></span>${y}${wahl(x, p.N.indexOf(x))}</div>`;
    return (
      head('Aus Strong übernehmen') +
      `<div class="db">${
        p.neu.length
          ? `<div class="tiles" style="grid-template-columns:repeat(3,1fr)"><div><small>Workouts</small><b>${p.neu.length}</b></div><div><small>Sätze</small><b>${saetze}</b></div><div><small>Übungen</small><b>${p.N.length}</b></div></div>
 <p class="sm mut" style="margin-top:12px">${dat(p.neu[0])} bis ${dat(p.neu.at(-1))}. ${da ? nW(da) + ' schon vorhanden, werden übersprungen. ' : ''}${p.weg ? `${p.weg} Zeilen ohne lesbaren Satz ausgelassen. ` : ''}Pausenzeiten je Übung werden übernommen, wo du hier noch keine eingestellt hast.</p>
 ${
   F.length || p.lang.length
     ? `<h2>Bitte entscheiden (${F.length + !!p.lang.length})</h2>${p.lang.length ? `<div class="imp"><span><b>Ungewöhnlich lange Dauer</b><span class="sm mut">${nW(p.lang.length)}</span></span><p class="sm mut">Vermutlich nicht beendet. Deine anderen Workouts dauern im Schnitt ${p.mittel} min. Einzelne Werte kannst du unten ändern.</p><div class="chips wrapc">${[`Durchschnitt nehmen (${p.mittel} min)`, 'So lassen'].map((l, k) => btn('impd:' + k, l, 'chip', `aria-pressed="${p.dw == k}"`)).join('')}</div>${p.lang.map(({ w, alt }, i) => `<label class="dau"><span>${fd(w.d)}<span class="sm mut"> · in Strong ${lange(alt)}</span></span><input class="in" inputmode="numeric" data-dauer="${i}" value="${w.dur}" aria-label="Dauer in Minuten, ${fd(w.d)}"><span class="sm mut">min</span></label>`).join('')}</div>` : ''}${F.map(
         x => {
           const i = p.N.indexOf(x);
           return zeile(
             x,
             `<p class="sm mut">${esc(x.frage)}</p><div class="chips wrapc">${x.opt.map((o, k) => btn(`impo:${i}:${k}`, esc(o.l), 'chip', `aria-pressed="${x.w == k}"`)).join('')}</div>`,
           );
         },
       ).join('')}`
     : ''
 }
 ${K.length ? `<h2>Erkannt (${K.length})</h2><p class="sm mut">Stimmt etwas nicht, wähle die richtige Übung aus.</p>${K.map(x => zeile(x)).join('')}` : ''}`
          : `<p>${p.w.length ? 'Alle Workouts aus dieser Datei sind schon da.' : 'In der Datei steht kein Workout.'}</p>`
      }</div><div class="df">${p.neu.length ? btn('impdo', offen ? `Noch ${offen} zu entscheiden` : nW(p.neu.length) + ' übernehmen', 'pri', offen ? 'disabled style="opacity:.5"' : '') : btn('back', 'Fertig', 'pri')}</div>`
    );
  },
  sich: () => {
    const p = sich,
      n = p.neu.length,
      k = p.bw.length + p.gr.length,
      dat = w => fd(w.d, { day: 'numeric', month: 'long', year: 'numeric' }),
      was = n + k + p.own.length + p.pl.length + p.vl.length;
    return (
      head('Export einlesen') +
      `<div class="db">${was ? `<div class="tiles" style="grid-template-columns:repeat(3,1fr)"><div><small>Workouts</small><b>${n}</b></div><div><small>Körperwerte</small><b>${k}</b></div><div><small>Übungen</small><b>${p.own.length}</b></div></div>${n ? `<p class="sm mut" style="margin-top:12px">${dat(p.neu[0])} bis ${dat(p.neu.at(-1))}.</p>` : ''}` : '<p>Alles aus dieser Datei ist schon da.</p>'}
 ${p.vl.length ? `<p class="sm mut" style="margin-top:8px">${p.vl.length == 1 ? 'Dazu 1 Vorlage.' : `Dazu ${p.vl.length} Vorlagen.`}</p>` : ''}${p.pl.length ? `<p class="sm mut" style="margin-top:8px">${p.pl.length == 1 ? 'Dazu 1 Plan.' : `Dazu ${p.pl.length} Pläne.`}</p>` : ''}${p.da ? `<p class="sm mut" style="margin-top:8px">${nW(p.da)} schon vorhanden, unverändert.</p>` : ''}${p.weg ? `<p class="sm mut" style="margin-top:8px">${nW(p.weg)} nicht lesbar, ausgelassen.</p>` : ''}</div><div class="df">${was ? btn('sichdo', n ? nW(n) + ' übernehmen' : 'Übernehmen', 'pri') : btn('back', 'Fertig', 'pri')}</div>`
    );
  },
  leeren: () => {
    const n = S.hist.length;
    return (
      head('Alles löschen?') +
      `<div class="db"><p>${n ? nW(n) + ' und alle' : 'Alle'} Einträge zu Körpergewicht und Größe werden gelöscht.${S.w ? ' Auch das laufende Workout.' : ''}</p><p class="sm mut" style="margin-top:8px">Eigene Übungen, Pläne, Vorlagen, Pausenzeiten und Einstellungen bleiben.</p></div><div class="df">${btn('empty', n ? nW(n) + ' löschen' : 'Einträge löschen', 'pri', 'style="background:var(--del);color:light-dark(#fff,#1c0705)"')}${btn('export', 'Vorher Export speichern', 'txt', 'style="width:100%;margin-top:6px"')}</div>`
    );
  },
  new: ({ id }) => {
    const e = S.own.find(o => o.id == id),
      da = e && benutzt(id),
      n = (e ? e.n : q.trim()).slice(0, NMAX),
      w = (a, b) => (a == b ? 'selected' : '');
    return (
      head(e ? 'Übung bearbeiten' : 'Eigene Übung') +
      `<div class="db"><p class="sm mut">Name</p><input class="in" id="nn" maxlength="${NMAX}" aria-label="Name" value="${esc(n)}"><div id="nd" class="sm" role="status">${doppelt(n, id)}</div><p class="sm mut" style="margin-top:12px">Was wird erfasst?</p><select class="in" id="nt" aria-label="Was wird erfasst?" ${da ? 'disabled' : ''}>${Object.entries(
        TYPES,
      )
        .map(([k, l]) => `<option value="${k}" ${w(k, e?.t)}>${l}</option>`)
        .join(
          '',
        )}</select>${da ? '<p class="sm mut" style="margin-top:4px">Fest, weil die Übung schon in Workouts vorkommt.</p>' : ''}<p class="sm mut" style="margin-top:12px">Gruppe</p><select class="in" id="ng" aria-label="Gruppe">${GR.map(g => `<option value="${g}" ${w(g, e ? e.g : grp)}>${g}</option>`).join('')}</select><p class="sm mut" style="margin-top:12px">Gerät</p><select class="in" id="nk" aria-label="Gerät"><option value="">Keine Angabe</option>${Object.entries(
        GRT,
      )
        .map(([k, l]) => `<option value="${k}" ${w(k, e?.k)}>${l}</option>`)
        .join(
          '',
        )}</select><label class="row" style="min-height:48px;margin-top:8px"><input type="checkbox" id="nu" ${e?.uni ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--ac)">Links und rechts getrennt</label></div><div class="df">${btn('create', e ? 'Speichern' : 'Anlegen', 'pri')}${e && !(da && e.weg) ? btn('odel:' + id, da ? 'Übung ausblenden' : 'Übung löschen', 'txt', 'style="width:100%;margin-top:6px;color:var(--del)"') + (da ? '<p class="sm mut" style="text-align:center">Alte Workouts und der Verlauf bleiben.</p>' : '') : ''}</div>`
    );
  },
  mess: ({ k, d }) => {
    const m = MESS[k],
      x = (S[k] || []).find(x => x.d == d);
    return (
      head(m.n) +
      `<div class="db"><p class="sm mut">Datum</p><input class="in" type="date" id="md" value="${d || ago(0)}" max="${ago(0)}"><p class="sm mut" style="margin-top:12px">${m.n} in ${mu(m.f)}</p><input class="in" id="mv" inputmode="decimal" value="${x ? num(mz(x[m.f], m.f)) : ''}"></div><div class="df">${btn('msave', 'Speichern', 'pri')}${x ? btn('mdel', 'Eintrag löschen', 'txt', 'style="width:100%;margin-top:6px"') : ''}</div>`
    );
  },
  weg: () =>
    head('Änderungen speichern?') +
    `<div class="db"><p>Du hast dieses Workout geändert.</p></div><div class="df">${btn('edits', 'Speichern', 'pri')}${btn('editx', 'Verwerfen', 'txt', 'style="width:100%;margin-top:6px"')}</div>`,
  end: () => {
    const w = S.w,
      L = w.items.flatMap(i => i.sets),
      da = L.some(s => s.done),
      n = L.filter(s => !s.done).length,
      zu = w.items.flatMap(i => i.sets.map(s => [ex(i.e), zuviel(i, s)])).filter(x => x[1]),
      sp = spaet(),
      W = 'style="width:100%;margin-top:6px"';
    return (
      head('Workout beenden?') +
      `<div class="db"><p>${da ? (n ? (n == 1 ? '1 offener Satz wird nicht gespeichert.' : `${n} offene Sätze werden nicht gespeichert.`) : 'Alle Sätze sind erledigt.') : 'Noch kein Satz erledigt, es wird nichts gespeichert.'}</p>${sp ? '<p style="margin-top:8px">Dein letzter Satz ist schon länger her. Wann war das Workout zu Ende?</p>' : ''}${zu.length ? `<div class="tip" style="margin-top:12px"><b>Bitte prüfen</b>${zu.map(([e, z]) => `<p class="sm">${esc(e.n)}: ${kz(z.v)} ${KG}</p>`).join('')}</div>` : ''}</div>
 <div class="df">${!da ? btn('back', 'Weiter trainieren', 'pri') : sp ? btn('save:1', `Beim letzten Satz, ${dauer(sp)} min`, 'pri') + btn('save', `Erst jetzt, ${dauer(Date.now())} min`, 'sec', W) : btn('save', 'Beenden und speichern', 'pri')}${da && n ? btn('saveall', 'Alle abhaken und speichern', 'sec', W) : ''}${btn('discard', 'Workout verwerfen', 'txt', W)}</div>`
    );
  },
  /* A saved workout. Directly after finishing (neu) the records first, the first one large, then numbers and figure, edit and repeat in the menu. From the history the buttons are at the top, there you rather want to do something */
  wo: ({ id, neu }) => {
    const h = S.hist.find(x => x.id == id),
      rec = prs(h),
      r = neu && rec[0],
      o = effort(mitD(h)),
      da = h.note?.trim(),
      kg = ohneKg(h.items) ? `<p class="sm mut">${KGFEHLT}</p>` : '',
      zeig = rec
        .map(
          x =>
            `<div class="pr1"><span>${IC.cup.replace('width="15" height="15"', 'width="30" height="30"')}</span><span><b>${esc(x.e.n)}</b><span class="sm mut">${x.l}</span></span><span class="r"><b>${dNum(mz(x.v, x.u))} ${mu(x.u)}</b><span class="sm mut">bisher ${dNum(mz(x.old, x.u))}</span></span></div>`,
        )
        .join(''),
      ueb = `<h2>Übungen</h2>${h.items
        .map(i => {
          const e = ex(i.e);
          return e
            ? `<div class="card" data-m="${[...(e.P || []), ...(e.Q || []), ...(e.T || [])].join(' ')}"><button class="row" data-a="info:${e.id}" style="margin-bottom:8px;text-align:left;width:100%">${klein(e)}<b class="ct">${esc(e.n)}</b></button>${i.sets.map((s, j) => setLine(e, i, j)).join('')}</div>`
            : '';
        })
        .join('')}`;
    if (neu) {
      const kn = `<div style="margin-top:16px">${notizTxt(h)}<div class="row" style="gap:8px;margin-top:8px">${btn('notiz:' + h.id, da ? 'Notiz ändern' : 'Notiz', 'sec', 'style="flex:1"')}${btn('vsave:' + h.id, 'Als Vorlage', 'sec', 'style="flex:1"')}</div></div>`;
      return (
        head('Workout geschafft', btn('womenu:' + h.id, IC.more, 'mo', 'aria-label="Mehr zu diesem Workout"')) +
        `<div class="db"><p class="gr">${wName(h)}</p>${
          r
            ? `<div class="sieg"><span class="g">${IC.cup.replace('width="15" height="15"', 'width="20" height="20"')}<span>${rec.length > 1 ? rec.length + ' neue Rekorde' : 'Neuer Rekord'}</span></span><span><b>${esc(r.e.n)}</b><br><span class="sm mut"><span>${r.l}</span><br><span>bisher ${dNum(mz(r.old, r.u))}</span></span></span><span class="w">${dNum(mz(r.v, r.u))} <i>${mu(r.u)}</i></span>${rec
                .slice(1)
                .map(
                  x =>
                    `<span class="nn"><span><b>${esc(x.e.n)}</b><br><span class="sm mut">${x.l}</span></span><span class="r"><b>${dNum(mz(x.v, x.u))} ${mu(x.u)}</b><br><span class="sm mut">bisher ${dNum(mz(x.old, x.u))}</span></span></span>`,
                )
                .join('')}</div>`
            : ''
        }<div class="big">${kpis(h)}</div>${kg}
 ${Object.keys(o).length ? `<h2>Trainierte Muskeln</h2>${mKarte(o, { je: 'h', mitte: kn })}` : kn}
 ${ueb}</div><div class="df">${btn('back', 'Fertig', 'pri')}</div>`
      );
    }
    return (
      head('Workout') +
      `<div class="db"><p class="gr">${wName(h)}</p><span class="cd">${fd(h.d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><div class="big">${kpis(h)}</div>${kg}<div class="row" style="gap:8px;margin-top:16px">${btn('nochmal:' + h.id, 'Wiederholen', 'sec', 'style="flex:1"')}${btn('vsave:' + h.id, 'Als Vorlage', 'sec', 'style="flex:1"')}</div>${btn('edit:' + h.id, 'Workout bearbeiten', 'sec', 'style="width:100%;margin-top:8px"')}
 ${da ? `<h2>Notiz</h2>${notizTxt(h)}${btn('notiz:' + h.id, 'Notiz ändern', 'txt', 'style="padding:0"')}` : btn('notiz:' + h.id, 'Notiz hinzufügen', 'txt', 'style="width:100%;margin-top:8px"')}
 <h2>Rekorde</h2>${zeig || '<p class="mut">Diesmal keine neuen Bestwerte.</p>'}
 ${Object.keys(o).length ? `<h2>Trainierte Muskeln</h2>${mKarte(o, { je: 'h' })}` : ''}
 ${ueb}</div>`
    );
  },
  womenu: ({ id }) =>
    head(wName(S.hist.find(x => x.id == id))) +
    `<div class="db">${[
      ['edit', 'Workout bearbeiten'],
      ['nochmal', 'Wiederholen'],
    ]
      .map(([a, t]) => `<button class="li" data-a="${a}:${id}">${t}</button>`)
      .join('')}</div>`,
};
const D = $('#dlg');
const toastPl = () => {
  (D.open ? D : document.body).append($('#toast'));
  place();
};
/* Redrawing replaces all buttons. So that screen reader and keyboard stay in place, the button used last (same data-a) gets the focus back.
 fok applies to the page, every open dialog remembers its own. fv = frame only when using the keyboard */
let fok;
let fv = false;
const fokus = (box, k) => {
  const e = k && [...box.querySelectorAll('[data-a]')].find(x => x.dataset.a == k);
  e?.focus({ preventScroll: true, focusVisible: fv });
  return !!e;
};
function fokusSeite(a) {
  const drin = a?.closest?.('#app'),
    n = drin && a.id && $('#' + a.id);
  if (n) {
    if (n != a && a.type == 'text') {
      n.value = a.value;
      n.focus({ preventScroll: true });
      n.setSelectionRange(a.selectionStart, a.selectionEnd);
    } else n.focus({ preventScroll: true });
    return;
  }
  const k = (drin && a.dataset.a) || fok;
  if (k && !fokus($('#app'), k)) $('#main').focus({ preventScroll: true });
}
function sheet() {
  document.body.append($('#toast'));
  if (!stack.length) {
    if (D.open) {
      D.close();
      fokusSeite(document.activeElement);
    }
    return;
  }
  const s = stack.at(-1);
  D.className = [
    'menu',
    'womenu',
    'halt',
    'rest',
    'set',
    'end',
    'weg',
    'timer',
    'mess',
    'filt',
    'leeren',
    'sich',
    'pwahl',
    'vsave',
    'schb',
    'notiz',
  ].includes(s.t)
    ? 'short'
    : '';
  D.innerHTML = DLG[s.t](s);
  if (!D.open) D.showModal();
  if (!fokus(D, s.fok)) $('#dt').focus({ preventScroll: true });
  toastPl();
  edges();
}
const open = (t, o = {}) => {
  if (pad) {
    pad = null;
    render();
  }
  stack.push({ t, ...o });
  sheet();
};
D.addEventListener('close', () => {
  if (einrAuf) {
    einrAuf = false;
    sheet();
    return;
  }
  if (einr) {
    einr = false;
    ein.fertig = true;
    save();
    if (!S.w) render();
  }
  toastPl();
  if (stack.length && !D.open) {
    stack = [];
    render();
  }
});
D.addEventListener('click', e => {
  if (e.target == D) D.close();
});
/* The back button goes back one step in the setup instead of ending it. Without a touch before, the browser closes it anyway, then it opens again right away */
let einrAuf = false;
D.addEventListener('cancel', e => {
  if (einr && stack.length > 1) {
    e.preventDefault();
    einrAuf = !e.defaultPrevented;
    back();
  }
});
const NI = Object.fromEntries(
  Object.entries({
    train: 'M7.500 5v14M16.500 5v14M3.200 8.500v7M20.800 8.500v7M7.500 12h9',
    hist: 'M5 19v-6M12 19V5M19 19v-9',
    lib: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  }).map(([k, d]) => [
    k,
    `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k == 'hist' ? 2.6 : 2.2}" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`,
  ]),
);
/* The exercise touched last stays in place when redrawing, even if something above it collapses */
function render(at) {
  const fa = document.activeElement,
    m = $('#main'),
    y = m.scrollTop,
    k = tab + !!S.w + (S.w?.edit || ''),
    pos = i => m.querySelector(`[data-it="${i}"]`)?.getBoundingClientRect().top;
  if (pad && !(tab == 'train' && S.w?.items.some(i => i.sets.includes(pad.s)))) pad = null;
  const same = m.dataset.k == k && tab == 'train' && S.w,
    old = same ? spots() : new Map();
  M.getAnimations({ subtree: true }).forEach(a => a.cancel());
  const i = at?.i ?? S.w?.act,
    p0 = at?.top ?? pos(i);
  m.innerHTML = tab == 'train' ? (S.w ? vLive() : vStart()) : tab == 'hist' ? vHist() : vLib();
  vPad();
  m.scrollTop = m.dataset.k == k ? y : 0;
  if (m.dataset.k == k && tab == 'train' && p0 != null) {
    const p1 = pos(i);
    if (p1 != null) m.scrollTop += p1 - p0;
  }
  m.dataset.k = k;
  glide(old);
  edges();
  $('#nav').innerHTML = [
    ['train', S.w ? (S.w.edit ? 'Bearbeiten' : 'Workout läuft') : 'Training'],
    ['hist', 'Verlauf'],
    ['lib', 'Übungen'],
  ]
    .map(([k, l]) => btn('tab:' + k, NI[k] + `<span>${l}</span>`, '', tab == k ? 'aria-current="page"' : ''))
    .join('');
  vRest();
  if (!D.open) fokusSeite(fa);
  save();
  wach();
}
/* Rest: a fixed bar at the bottom, the same on all pages. It is only built when the rest starts, after that only time and line move on */
const left = () => (rest ? Math.max(0, (rest.end - Date.now()) / 1000) : 0);
const share = () => (rest ? Math.min(1, left() / rest.len) : 0);
function vRest() {
  syncTimer();
  const r = $('#rest');
  if (!rest) {
    const f = r.contains(document.activeElement);
    r.innerHTML = '';
    if (f) M.focus({ preventScroll: true });
    place();
    return;
  }
  const neu = !r.firstElementChild;
  if (neu)
    r.innerHTML = `<div class="rest" role="group" aria-label="Pause"><i></i>${btn('rs:-10', '−10', 'sec', 'aria-label="10 Sekunden weniger"')}<button class="zt" data-a="timer"><b role="timer" data-rt></b></button>${btn('rs:10', '+10', 'sec', 'aria-label="10 Sekunden mehr"')}${btn('rs:0', 'Überspringen', 'pri')}</div>`;
  restZ();
  place();
  if (!neu) return;
  anim(r.firstElementChild, { transform: ['translateY(60%)', 'none'], opacity: [0, 1] });
  /* The bar takes space at the bottom, the set just completed should stay visible including RIR */
  const s = tab == 'train' && S.w?.items.flatMap(i => i.sets).find(s => s.dt && s.dt === rest.dt);
  if (s)
    (M.querySelector(`[data-fk="r${kid(s)}"]`) || M.querySelector(`[data-fk="s${kid(s)}"]`))?.scrollIntoView({
      block: 'nearest',
    });
}
/* Remaining time in bar and dialog */
function restZ() {
  const t = mmss(Math.ceil(left())),
    p = $('.rest i'),
    o = $('#ring');
  document.querySelectorAll('[data-rt]').forEach(b => (b.textContent = t));
  if (p) p.style.transform = `scaleX(${share()})`;
  if (o) o.style.strokeDashoffset = 1 - share();
}
let tick = 0;
function restTick() {
  if (!rest) return;
  const s = left(),
    n = Math.ceil(s);
  if (s > 0) {
    restZ();
    if (n <= 2 && n != tick && !TIMER && ein.impuls) navigator.vibrate?.(30);
    tick = n;
    return;
  }
  tick = 0;
  if (!beeped) {
    beeped = true;
    beep();
  }
  if (ges) return; /* Redrawing would break off a running gesture */
  setRest(null);
  timerEnd = null;
  if (stack.at(-1)?.t == 'timer') back();
  render();
  toast('Pause vorbei, weiter geht es');
}
function restLine(it, i, j) {
  if (S.w.edit) return '';
  const s = it.sets[j],
    g = group(i),
    n = g.at(-1) == i || s.k == 'w' ? restSec(it, j) : 0;
  return n ? `<div class="rl" data-fk="p${kid(s)}">${n != pause(ex(it.e)) ? `<span>${mmss(n)}</span>` : ''}</div>` : '';
}
/* Keep the screen on during a workout. The system releases the lock as soon as the app goes to the background, request it again after that */
let licht = null;
async function wach() {
  const an = !!(S.w && !S.w.edit && ein.wach && document.visibilityState == 'visible');
  if (an == !!licht) return;
  if (!an) {
    const l = licht;
    licht = null;
    l.release?.().catch(() => {});
    return;
  }
  licht = {};
  try {
    const l = await navigator.wakeLock.request('screen');
    licht = l;
    l.addEventListener('release', () => {
      if (licht == l) licht = null;
    });
  } catch {
    licht = null;
  }
}
document.addEventListener('visibilitychange', () => {
  wach();
  if (S.w && document.visibilityState == 'visible') alarm();
});
if (S.w) alarm();
/* Messages are above the rest bar and the number pad */
/* Small windows have their buttons at the very bottom: message above instead of on top of them */
const place = () => {
  const f = D.open && D.querySelector('.df');
  $('#toast').style.bottom =
    (f
      ? f.offsetHeight + parseFloat(getComputedStyle(D).paddingBottom)
      : D.open && D.className == 'short'
        ? Math.min(D.offsetHeight, innerHeight - 90)
        : innerHeight - $('#main').getBoundingClientRect().bottom) +
    12 +
    'px';
};
/* With undo 10 s. A message without a button does not replace it, it is shown above meanwhile */
let tt;
let tu = 0;
function toast(t, u) {
  const e = $('#toast'),
    n = Date.now(),
    dazu = !u && undo && !e.hidden;
  if (dazu) {
    e.querySelector('.neu')?.remove();
    e.firstElementChild.insertAdjacentHTML('afterbegin', `<span class="neu">${esc(t)}</span>`);
  } else {
    undo = u;
    e.innerHTML = `<span>${esc(t)}</span>${u ? btn('undo', 'Rückgängig', '') : '<span style="height:44px"></span>'}`;
  }
  tu = u ? n + 1e4 : dazu ? Math.max(tu, n + 5e3) : n + 5e3;
  e.hidden = false;
  toastPl();
  clearTimeout(tt);
  tt = setTimeout(() => {
    e.hidden = true;
    undo = null;
  }, tu - n);
}
const back = () => {
  if (stack.pop()?.tag) pick.clear();
  sheet();
};
const shut = () => {
  stack = [];
  sheet();
};
/* Back button on Android: true if the app itself closed something */
window.appBack = () => {
  if (stack.length) {
    back();
    return true;
  }
  if (pad) {
    pad = null;
    render();
    return true;
  }
  if (tab != 'train') {
    A.tab('train');
    return true;
  }
  if (S.w?.edit) {
    editNeu() ? open('weg') : A.editx();
    return true;
  }
  return false;
};
/* Refresh the list and the open dialog after a change of filter */
/* Redraw after a choice, the rows stay where they were sideways. New rows start on the left */
function rollen() {
  const w = () => (stack.length ? D : M),
    P = [...w().querySelectorAll('[data-roll]')].map(x => x.scrollLeft),
    n = P.length;
  stack.length ? sheet() : render();
  w()
    .querySelectorAll('[data-roll]')
    .forEach((x, i) => {
      if (i < n && (i < 2 || n == 3)) x.scrollLeft = P[i];
      x.querySelector('[aria-pressed=true]') &&
        (() => {
          const c = x.querySelector('[aria-pressed=true]'),
            l = c.offsetLeft - x.offsetLeft;
          if (l < x.scrollLeft) x.scrollLeft = l - 16;
          else if (l + c.offsetWidth > x.scrollLeft + x.clientWidth)
            x.scrollLeft = l + c.offsetWidth - x.clientWidth + 16;
        })();
    });
}
function filtNeu() {
  if (tab == 'lib') render();
  if (!stack.length) return;
  const y = D.querySelector('.db').scrollTop;
  sheet();
  D.querySelector('.db').scrollTop = y;
}
async function datei(name, data, was) {
  if (TIMER)
    try {
      const x = await window.Capacitor.Plugins.Export.save({ name, data });
      if (x.saved) toast(was + ' gespeichert');
    } catch (e) {
      toast(was + ' nicht gespeichert: ' + (e.message || e));
    }
  else {
    if (IOS)
      try {
        const f = new File([data], name, { type: name.endsWith('.json') ? 'application/json' : 'text/plain' });
        if (navigator.canShare?.({ files: [f] })) {
          await navigator.share({ files: [f] });
          toast(was + ' weitergegeben');
          return;
        }
      } catch (e) {
        if (e.name == 'AbortError') return;
      } /* Share menu, including "Save to Files" */
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
    toast(was + ' gespeichert');
  }
}
const A = {
  woche: z => open('woche', { z: z || 'w', n: 0 }),
  mzeit: (z, n) => {
    Object.assign(stack.at(-1), { z, n: +n });
    sheet();
  },
  plaene: () => open('plaene'),
  plan: id => open('plan', { id }),
  fertig: k => open('fertig', { k }),
  ptag: (p, t) => open('ptag', { p, g: t }),
  pwahl: id => open('pwahl', { id }),
  pneu: () => {
    const p = {
      id: neuId('p'),
      n: deutsch('Mein Plan'),
      w: 1,
      t: [{ id: neuId('t'), n: deutsch('Workout A'), items: [] }],
    };
    S.pl.push(p);
    S.akt ??= p.id;
    stack.push({ t: 'plan', id: p.id });
    planNeu();
  },
  pnimm: k => {
    const f = FERTIG.find(x => x.k == k),
      b = S.akt,
      p = {
        id: neuId('p'),
        n: deutsch(f.n),
        w: f.w,
        t: f.t.map((t, i) => ({ id: neuId('t' + i), n: deutsch(t.n), items: clone(t.items) })),
      };
    S.pl.push(p);
    S.akt = p.id;
    stack = [{ t: 'plaene' }, { t: 'plan', id: p.id }];
    render();
    sheet();
    D.querySelector('.db').scrollTop = 0;
    toast('Plan übernommen', () => {
      S.pl = S.pl.filter(x => x != p);
      S.akt = b;
      stack = stack.filter(s => s.t == 'plaene');
    });
  },
  ptneu: id => {
    const p = plan(id),
      t = { id: neuId('t'), n: deutsch('Workout ' + String.fromCharCode(65 + p.t.length)), items: [] };
    if (p.w == p.t.length) p.w++;
    p.t.push(t);
    stack.push({ t: 'ptag', p: id, g: t.id });
    planNeu();
  },
  phoch: (id, t) => {
    const L = plan(id).t,
      i = L.findIndex(x => x.id == t);
    L.splice(i - 1, 0, ...L.splice(i, 1));
    planNeu();
  },
  pwo: (id, d) => {
    const p = plan(id);
    p.w = Math.max(1, Math.min(14, p.w + +d));
    planNeu();
  },
  pakt: id => {
    S.akt = S.akt == id ? null : id;
    planNeu();
    toast(S.akt ? 'Steht jetzt auf der Trainingsseite' : 'Nicht mehr auf der Trainingsseite');
  },
  pweg: id => {
    const b = S.pl,
      a = S.akt;
    S.pl = b.filter(p => p.id != id);
    if (a == id) S.akt = null;
    stack.pop();
    render();
    sheet();
    toast('Plan gelöscht', () => {
      S.pl = b;
      S.akt = a;
    });
  },
  ptweg: (id, t) => {
    const p = plan(id),
      b = p.t,
      w = p.w;
    p.t = b.filter(x => x.id != t);
    if (p.w == b.length) p.w--;
    stack.pop();
    planNeu();
    toast('Workout entfernt', () => {
      p.t = b;
      p.w = w;
    });
  },
  psatz: (p, t, k, d) => {
    const x = tagV(p, t),
      i = x.items[k];
    i.n = Math.min(SMAX, i.n + +d);
    if (i.n < 1) {
      i.n = 1;
      const b = x.items;
      x.items = b.filter(y => y != i);
      planNeu();
      toast('Übung entfernt', () => {
        x.items = b;
      });
      return;
    }
    planNeu();
  },
  pueb: (p, t, k) => {
    const L = tagV(p, t).items;
    L.splice(k - 1, 0, ...L.splice(+k, 1));
    planNeu();
  },
  padd: (p, t) => {
    pick.clear();
    leer();
    open('pick', { tag: [p, t] });
  },
  pvor: (id, e) => {
    const t = plan(id).t.reduce((a, b) =>
        b.items.reduce((n, i) => n + i.n, 0) < a.items.reduce((n, i) => n + i.n, 0) ? b : a,
      ),
      i = { e, n: 3 };
    t.items.push(i);
    planNeu();
    toast(`Hinzugefügt zu: ${t.n}`, () => {
      t.items = t.items.filter(x => x != i);
    });
  },
  pstart: (p, t) => mitUeb(tagV(p, t).items, [p, t]),
  nochmal: id => {
    const h = S.hist.find(x => x.id == id);
    mitUeb(zahlW(h), h.pl);
  },
  vsave: id => open('vsave', { id }),
  vdo: (id, p) => {
    const h = S.hist.find(x => x.id == id),
      n = $('#vn').value.trim().slice(0, NMAX) || deutsch('Workout'),
      t = { id: neuId('t'), n, items: zahlW(h) },
      P = p && plan(p);
    if (!P) {
      S.vl.push(t);
      stack.pop();
      render();
      sheet();
      toast('Vorlage gespeichert', () => {
        S.vl = S.vl.filter(x => x != t);
      });
      return;
    }
    const w = P.w;
    if (P.w == P.t.length) P.w++;
    P.t.push(t);
    stack.pop();
    stack.push({ t: 'plan', id: P.id });
    render();
    sheet();
    toast(`Hinzugefügt zu: ${P.n}`, () => {
      P.t = P.t.filter(x => x != t);
      P.w = w;
    });
  },
  vorl: () => open('vorl'),
  vneu: () => {
    const t = { id: neuId('t'), n: deutsch('Meine Vorlage'), items: [] };
    S.vl.push(t);
    stack.push({ t: 'ptag', p: 'vl', g: t.id });
    planNeu();
  },
  vkop: (p, t) => {
    const x = tagV(p, t),
      v = { id: neuId('t'), n: x.n, items: clone(x.items) };
    S.vl.push(v);
    const f = p == 'fv';
    if (f) {
      stack.pop();
      stack.push({ t: 'ptag', p: 'vl', g: v.id });
    }
    planNeu();
    if (f) D.querySelector('.db').scrollTop = 0;
    toast('Vorlage gespeichert', () => {
      S.vl = S.vl.filter(y => y != v);
      if (f) stack = stack.filter(s => s.g != v.id);
    });
  },
  fvorl: g => open('fvorl', { p: 'fv', g }),
  vweg: t => {
    const b = S.vl;
    S.vl = b.filter(x => x.id != t);
    stack.pop();
    planNeu();
    toast('Vorlage gelöscht', () => {
      S.vl = b;
    });
  },
  schn: v => {
    const { i, j, f } = stack.at(-1),
      it = S.w.items[i],
      s = it.sets[j];
    s[f] = rein(+v);
    if (f == 'kg' && s.kgR != null) s.kgR = s.kg;
    render();
    sheet();
  },
  schs: n => {
    const e = ex(S.w.items[stack.at(-1).i].e);
    ein['stg' + KG] = { ...ein['stg' + KG], [ohne(e.id)]: +n };
    save();
    sheet();
  },
  geraet: () => open('geraet'),
  gt: (a, p) => {
    const L = hab(a),
      da = L.includes(+p);
    gSetz(a, da ? L.filter(x => x != p) : L.concat(+p));
    if (da && !ART[a].std.includes(+p)) toast(`${num(+p)} ${KG} entfernt`, () => gSetz(a, hab(a).concat(+p)));
  },
  gadd: a => {
    const z = i => parseFloat($('#g' + i)?.value.replace(',', '.')),
      v = z(a),
      b = z('bis'),
      t = z('st'),
      ok = x => x >= 0.25 && x <= 200 && Number.isInteger(x * 4),
      N = [v];
    if (!ok(v) || (!isNaN(b) && (!ok(b) || b < v)) || (!isNaN(t) && !ok(t))) {
      toast(`Bitte Gewichte von ${num(0.25)} bis 200 in Schritten von ${num(0.25)} eingeben`);
      $('#g' + a).focus();
      return;
    }
    if (b > v) for (let x = v + (t || (LB ? 5 : 2)); x <= b && N.length < 100; x += t || (LB ? 5 : 2)) N.push(x);
    gSetz(a, [...new Set(hab(a).concat(N))]);
  },
  notiz: id => {
    open('notiz', { id: id || null });
    $('#nt').focus();
  },
  ntok: () => {
    const h = notizZu(stack.at(-1).id);
    if (h && !h.note?.trim()) delete h.note;
    back();
    render();
  },
  opt: () => open('opt'),
  stweiter: () => {
    const n = stack.at(-1).n || 0;
    if (n == 1) {
      const alt = { gr: S.gr, bw: S.bw };
      for (const k of ['gr', 'bw']) {
        const v = $('#s' + k).value.trim(),
          x = S[k].at(-1);
        if (v && (!x || v != num(mz(x[MESS[k].f], MESS[k].f))) && !messSetz(k, ago(0), v, ago(0))) {
          Object.assign(S, alt);
          $('#s' + k).focus();
          return;
        }
      }
      save();
    }
    $('#toast').hidden = true;
    n < 2 ? open('start', { n: n + 1 }) : shut();
  },
  stende: () => shut(),
  /* The language is part of names and numbers, so the page reloads for it and opens the settings again */
  ein: (k, v) => {
    if (ein[k] == v) return;
    ein[k] = v;
    save();
    if (k == 'lang' || k == 'einheit') {
      if (!einr)
        try {
          sessionStorage.setItem('opt', 1);
        } catch {}
      location.reload();
      return;
    }
    thema();
    const y = D.querySelector('.db').scrollTop;
    render();
    sheet();
    D.querySelector('.db').scrollTop = y;
  },
  bild: (id, i) => open('bild', { id, i: +i }),
  stufe: st => open('stufe', { st }),
  gvz: i => gvZeig(+i),
  filt: () => open('filt'),
  ki: () => open('ki'),
  liz: () =>
    fetch('licenses.txt')
      .then(r => (r.ok ? r.text() : Promise.reject()))
      .then(txt => open('liz', { txt }))
      .catch(() => toast('Lizenzen konnten nicht geladen werden')),
  neu: () => open('neu'),
  fs: (k, v) => {
    if (k == 'sort') {
      S.sort = v;
      save();
    } else FI[k] = FI[k] == v ? '' : v;
    filtNeu();
  },
  fs0: () => {
    FI = { mus: FI.mus };
    S.sort = 'oft';
    save();
    filtNeu();
  },
  mus: m => {
    $('#mn').innerHTML = '<b style="color:var(--ink)">' + ST[m] + '</b>';
  },
  mwahl: m => {
    const k = $('#dlg [data-karte]');
    kWahl(k, m);
    k.parentNode.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  },
  mset: m => {
    const s = stack.at(-1),
      h = S.hist.find(h => h.id == s.id),
      o =
        s.t == 'ptag' || s.t == 'fvorl'
          ? effort(planItems({ w: 1, t: [tagV(s.p, s.g)] }))
          : s.t == 'woche'
            ? raum(wochen(s.z), s.n).o
            : s.t == 'plan'
              ? planE(plan(s.id))
              : s.t == 'fertig'
                ? planE(FERTIG.find(p => p.k == s.k))
                : effort(h && mitD(h)),
      x = o[m],
      B = new Map();
    x?.by.forEach(([n, c, f, v, a]) => {
      const y = B.get(n + f) || [n, 0, f, 0, 0];
      y[1] += c;
      y[3] += v;
      y[4] += a;
      B.set(n + f, y);
    });
    const zt = x => Math.round(x * 10) / 10;
    $('#mn').innerHTML =
      `<b>${ST[m]}</b><br>${x ? [...B.values()].map(([n, c, f, v, a]) => `<span>${esc(n)}: ${nS(zt(a))}${{ q: ' unterstützend', t: ' stabilisierend' }[f] || ''}</span>${zt(a) != zt(c) ? ` <span>${`(zählt wie ${num(zt(c))})`}</span>` : ''}${v >= 0.5 ? `, ${kgT(v)}` : ''}`).join('<br>') : `<span class="mut">${{ woche: s.z == 'w' && !s.n ? 'in den letzten 7 Tagen nicht trainiert' : 'in diesem Zeitraum nicht trainiert', plan: 'in diesem Plan nicht trainiert', fertig: 'in diesem Plan nicht trainiert' }[s.t] || 'in diesem Workout ' + (h || s.t == 'ptag' || s.t == 'fvorl' ? '' : 'noch ') + 'nicht trainiert'}</span>`}`;
    $('#mn').scrollIntoView({ block: 'nearest' });
  },
  mass: k => {
    ein.bel = k;
    save();
    const y = D.querySelector('.db').scrollTop;
    sheet();
    D.querySelector('.db').scrollTop = y;
  },
  body: () => open('body'),
  tab: k => {
    if (tab != k) hn = 10;
    tab = k;
    leer();
    render();
  },
  start: () => {
    undo = null;
    $('#toast').hidden = true;
    S.w = { t: Date.now(), items: [], act: 0 };
    pick.clear();
    leer();
    render();
    open('pick');
    wach();
  },
  notif: () => TIMER?.openSettings(),
  pick: () => {
    leer();
    open('pick');
  },
  swap: i => {
    leer();
    stack = [];
    open('pick', { swap: +i });
  },
  tog: id => {
    const z = stack.at(-1)?.swap;
    if (z != null) {
      shut();
      swapEx(z, id);
      return;
    }
    pick.has(id) ? pick.delete(id) : pick.add(id);
    const y = D.querySelector('.db').scrollTop;
    sheet();
    D.querySelector('.db').scrollTop = y;
  },
  addpick: () => {
    const z = stack.at(-1).tag;
    if (z) {
      tagV(...z).items.push(...[...pick].map(e => ({ e, n: ex(e).t == 'cardio' ? 1 : 3 })));
      pick.clear();
      stack.pop();
      planNeu();
      return;
    }
    const n = S.w.items.length;
    pick.forEach(addItem);
    pick.clear();
    if (S.w.edit && S.w.items.length > n) S.w.act = n;
    shut();
    render();
    if (n) $(`[data-it="${n}"]`)?.scrollIntoView({ block: 'start' });
  },
  info: id => open('info', { id }),
  dtab: k => {
    const s = stack.at(-1);
    if (!s || s.tab == k) return;
    const o = TABS.findIndex(x => x[0] == s.tab),
      n = TABS.findIndex(x => x[0] == k);
    s.tab = k;
    sheet();
    D.querySelector('.db').scrollTop = 0;
    anim(D.querySelector('.db'), { transform: [`translateX(${n > o ? 24 : -24}px)`, 'none'], opacity: [0, 1] });
    D.querySelector('[aria-selected=true]').focus({ preventScroll: true, focusVisible: false });
  },
  menu: i => open('menu', { i: +i }),
  new: id => open('new', id ? { id } : {}),
  finish: () => open('end'),
  back,
  grp: g => {
    grp = grp == g ? '' : g;
    FI.mus = '';
    rollen();
  },
  mf: m => {
    const a = mAst();
    FI.mus = FI.mus == m ? (a[0] == m ? '' : a[0]) : m;
    rollen();
  },
  per: p => {
    S.per = p;
    if (!stack.length) {
      render();
      return;
    }
    A.met();
    save();
  },
  met: (id, m) => {
    if (id) met[id] = m;
    const y = D.querySelector('.db').scrollTop,
      x = D.querySelector('.chips')?.scrollLeft;
    sheet();
    D.querySelector('.db').scrollTop = y;
    if (x) D.querySelector('.chips').scrollLeft = x;
  },
  act: i => {
    S.w.act = +i;
    render();
  },
  set: (i, j) => askFirst(i, j) || open('set', { i: +i, j: +j }),
  ask: (i, j) => {
    const s = S.w.items[i].sets[j],
      on = !s.ask;
    S.w.act = +i;
    pad = null;
    S.w.items.forEach(x => x.sets.forEach(y => delete y.ask));
    if (on) s.ask = 1;
    render();
  },
  fld: (i, j, f) => {
    if (askFirst(i, j)) return;
    const it = S.w.items[i],
      s = it.sets[j];
    S.w.act = +i;
    if (pad?.s != s || pad.f != f) openPad(it, s, f);
    render();
    showField();
  },
  key: k => {
    if (pad) key(k);
  },
  chk: (i, j) => {
    const s = S.w.items[i].sets[j];
    check(+i, +j);
    render();
    pop(s);
  },
  prev: (i, j) => {
    if (askFirst(i, j)) return;
    const it = S.w.items[i],
      e = exI(it),
      s = it.sets[j],
      p = prev(it, +j, lastE(e));
    S.w.act = +i;
    if (sw?.s == s) sw = null;
    if (pad?.s == s) pad = null;
    for (const [f] of fields(e)) s[f] = p[f] ?? p[bs(f)] ?? s[f];
    render();
  },
  stimmt: (i, j) => {
    S.w.items[i].sets[j].ok = 1;
    render();
  },
  aendern: (i, j) => {
    const it = S.w.items[i];
    S.w.act = +i;
    openPad(it, it.sets[j], 'kg');
    render();
    showField();
  },
  /* Add the decimal separator afterwards, also in the open sets that took over the wrong weight */
  komma: (i, j) => {
    const it = S.w.items[i],
      s = it.sets[j],
      alt = loadSig(s);
    S.w.act = +i;
    it.sets
      .filter(x => x == s || (!x.done && loadSig(x) == alt))
      .forEach(x => {
        eachKg(x, v => (v > 40 ? Math.round(v * 10) / 100 : v));
        x.kg0 = loadSig(x);
      });
    render();
  },
  rir: (i, j, r) => {
    const s = S.w.items[i].sets[j];
    s.rir = s.rir === +r ? undefined : +r;
    delete s.ask;
    ein.rir = 1;
    render();
    if (stack.length) sheet();
  },
  kind: (i, j, k) => {
    S.w.act = +i;
    setKind(S.w.items[i], +j, k);
    shut();
    render();
  },
  take: (i, k) => {
    S.w.act = +i;
    S.w.items[i].sets.forEach(s => {
      if (s.k == 'a' && !s.done) {
        eachKg(s, () => +k);
        s.kg0 = loadSig(s);
      }
    });
    render();
  },
  add: (i, k) => {
    S.w.act = +i;
    const it = S.w.items[i],
      e = exI(it),
      a = it.sets,
      w = a.filter(s => s.k == 'a');
    if (k == 'a') a.push(mkSet(e, w.at(-1)));
    else {
      const n = a.findIndex(s => !s.done && s.k == 'a'),
        s = mkSet(e, w[0], 'w');
      eachKg(s, v => (e.t == 'bw' ? 0 : rundG(e, v / 2, 2.5)));
      a.splice(n < 0 ? a.length : n, 0, s);
    }
    render();
  },
  rs: d => {
    d = +d;
    if (!rest) return;
    const auf = stack.at(-1)?.t == 'timer';
    if (d && rest.end + d * 1000 > Date.now()) {
      rest.end += d * 1000;
      rest.len = Math.max(rest.len + d, left());
      if (auf) sheet();
    } else {
      setRest(null);
      if (auf) back();
    }
    vRest();
    save();
  },
  timer: () => rest && open('timer'),
  pz: i => open('rest', { i: +i }),
  halt: i => {
    shut();
    open('halt', { i: +i });
  },
  hset: (i, h, offen) => {
    if (offen) {
      setHalt(+i, +h);
      sheet();
    } else {
      shut();
      setHalt(+i, +h);
    }
  },
  pzs: (i, s) => {
    S.rest[ex(S.w.items[i].e).id] = +s;
    shut();
    render();
  },
  pzd: (i, d) => {
    const e = ex(S.w.items[i].e);
    S.rest[e.id] = Math.max(0, pause(e) + +d);
    render();
    sheet();
  },
  link: i => {
    const a = S.w.items[i - 1],
      b = S.w.items[i],
      o = b.g,
      g = a.g || 'g' + Date.now();
    a.g = g;
    S.w.items.forEach(x => {
      if (x == b || (o && x.g == o)) x.g = g;
    });
    render();
    toast('Supersatz: Pause erst nach der Runde');
  },
  unlink: i => {
    const g = S.w.items[i].g,
      n = 'g' + Date.now();
    S.w.items.forEach((x, j) => {
      if (x.g == g && j >= i) x.g = n;
    });
    tidy();
    render();
  },
  /* In the running workout the app remembers the choice for next time. Suggested weights are converted, typed and completed ones stay. When editing, the choice only applies to this entry, and all numbers stay */
  uni: (i, x) => {
    const it = S.w.items[i],
      e = ex(it.e),
      u = exI(it).uni ? 0 : 1;
    if (x != null && +x != u) return;
    const v = !!e.uni,
      neu = S.w.edit ? [] : it.sets.filter(s => !s.done && loadSig(s) == s.kg0),
      fest = it.sets.filter(s => !neu.includes(s)),
      setz = (s, x) =>
        ['kg', 'kgR', 'r', 'rR', 's', 'sR', 'kg0'].forEach(k => {
          if (x[k] == null) delete s[k];
          else s[k] = x[k];
        }),
      merk = x => {
        if (S.w.edit) return;
        e.uni = +x;
        if (!S.own.includes(e)) (S.uni ??= {})[e.id] = +x;
      };
    if (sw && it.sets.includes(sw.s)) stopSw();
    const R = it.sets.map(s => [s, { ...s }]),
      t = seitenT(u, fest, neu.length && mal(e) > 1);
    merk(u);
    seitenW(e, fest, u);
    neu.forEach(s => {
      setz(s, artSatz(e, s, u));
      s.kg0 = loadSig(s);
    });
    shut();
    render();
    toast(t, () => {
      merk(v);
      R.forEach(([s, x]) => setz(s, x));
    });
  },
  /* The same with one tap in the history of the exercise */
  hu: (id, i) => {
    const it = S.hist.find(x => x.id == id).items[i],
      alt = clone(it.sets),
      u = !zwei(alt);
    seitenW(ex(it.e), it.sets, u);
    render();
    A.met();
    toast(seitenT(u, alt), () => {
      it.sets = alt;
    });
  },
  mv: (i, d) => {
    const bl = blocks(),
      b = bl.findIndex(x => x.includes(+i)),
      it = S.w.items[i];
    bl.splice(b + +d, 0, ...bl.splice(b, 1));
    reorder(bl);
    i = stack.at(-1).i = S.w.items.indexOf(it);
    render({ i, top: 150 });
    sheet();
    D.querySelector(`[data-a="mv:${i}:${d}"]:enabled`)?.focus({ preventScroll: true });
  },
  del: i => {
    stopSw();
    const w = S.w,
      c = w.items[w.act],
      x = w.items[i],
      G = w.items.map(y => [y, y.g]);
    w.items.splice(i, 1);
    tidy();
    w.act = w.items.indexOf(c);
    shut();
    render();
    toast('Übung entfernt', () => {
      const c = w.items[w.act];
      w.items.splice(i, 0, x);
      G.forEach(([y, g]) => (g ? (y.g = g) : delete y.g));
      w.act = w.items.indexOf(c);
    });
  },
  delset: (i, j) => {
    const it = S.w.items[i];
    S.w.act = +i;
    shut();
    delSet(it, it.sets[j]);
  },
  undo: () => {
    undo?.();
    undo = null;
    $('#toast').hidden = true;
    render();
    if (stack.length) {
      const y = D.querySelector('.db')?.scrollTop;
      sheet();
      const b = D.querySelector('.db');
      if (b && y) b.scrollTop = y;
    }
  },
  odel: id => {
    const e = S.own.find(o => o.id == id),
      da = benutzt(id);
    pick.delete(id);
    if (da) e.weg = 1;
    else S.own = S.own.filter(o => o != e);
    stack.splice(-2);
    sheet();
    render();
    toast(da ? 'Übung ausgeblendet' : 'Übung gelöscht', () => {
      if (da) delete e.weg;
      else S.own.push(e);
    });
  },
  oshow: id => {
    delete S.own.find(o => o.id == id).weg;
    stack.at(-1).t == 'new' ? back() : sheet();
    render();
    toast('Übung wieder in der Auswahl');
  },
  create: () => {
    const n = $('#nn').value.trim().slice(0, NMAX);
    if (!n) {
      $('#nn').focus();
      return;
    }
    const t = $('#nt').value,
      uni = $('#nu').checked && !['cardio', 'jump'].includes(t) ? 1 : 0,
      z0 = t == 'iso' ? [30, 60] : [8, 12],
      e = S.own.find(o => o.id == stack.at(-1).id);
    if (e) {
      Object.assign(e, { n, g: $('#ng').value, k: $('#nk').value, uni, ...(t != e.t && { t, z: z0 }) });
      HALT.delete(e);
      back();
      render();
      return;
    }
    const id = 'o' + Date.now();
    S.own.push({ id, n, g: $('#ng').value, k: $('#nk').value, t, uni, z: z0, st: 2.5, tips: [], v: [] });
    leer();
    const z = stack.at(-2)?.swap;
    if (((S.w && tab == 'train') || stack.at(-2)?.tag) && z == null) pick.add(id);
    back();
    if (z != null) A.tog(id);
    else render();
  },
  /* i = number of the exercise when coming from the history of an exercise. von remembers what was open, afterwards it goes back there */
  edit: (id, i) => {
    const h = S.hist.find(x => x.id == id),
      von = i != null ? { tab, stack: clone(stack), y: D.querySelector('.db')?.scrollTop || 0 } : undefined;
    if (S.w?.edit) {
      shut();
      tab = 'train';
      render();
      toast('Erst die offene Bearbeitung speichern oder abbrechen');
      return;
    }
    undo = null;
    $('#toast').hidden = true;
    stopSw();
    pick.clear();
    S.w = {
      t: Date.now(),
      edit: id,
      d: h.d,
      dur: h.dur,
      items: h.items.map(editItem),
      act: i != null ? +i : null,
      park: S.w,
      von,
    };
    tab = 'train';
    shut();
    render();
    M.scrollTop = 0;
    if (i > 0) $(`[data-it="${i}"]`)?.scrollIntoView({ block: 'start' });
  },
  edits: () => {
    stopSw();
    const w = S.w,
      items = w.items.map(i => ({ e: i.e, sets: editSets(i) })).filter(i => i.sets.length);
    if (!items.length) {
      toast('Ein Workout braucht mindestens einen Satz');
      return;
    }
    let h = S.hist.find(x => x.id == w.edit);
    const alt = h && clone(h);
    if (!h) S.hist.push((h = { id: w.edit }));
    Object.assign(h, { d: w.d, dur: w.dur, items });
    S.hist.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    S.w = w.park || null;
    pad = null;
    editEnd(w);
    toast(
      'Änderungen gespeichert',
      alt &&
        (() => {
          Object.assign(h, alt);
          S.hist.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
        }),
    );
  },
  wdel: () => {
    stopSw();
    const w = S.w,
      h = S.hist.find(x => x.id == w.edit);
    S.hist = S.hist.filter(x => x != h);
    S.w = w.park || null;
    pad = null;
    editEnd({});
    toast(
      'Workout gelöscht',
      h &&
        (() => {
          S.hist.push(h);
          S.hist.sort(nachTag);
        }),
    );
  },
  editx: () => {
    stopSw();
    const w = S.w,
      neu = editNeu();
    S.w = w.park || null;
    pad = null;
    editEnd(w);
    if (neu)
      toast('Änderungen verworfen', () => {
        S.w = w;
        tab = 'train';
        shut();
      });
  },
  saveall: () => {
    S.w.items.forEach(i => i.sets.forEach(s => (s.done = true)));
    A.save(1);
  },
  save: frueh => {
    stopSw();
    const w = S.w,
      dur = dauer((frueh && spaet()) || Date.now()),
      items = w.items.map(i => ({ e: i.e, sets: i.sets.filter(s => s.done).map(pur) })).filter(i => i.sets.length);
    if (!items.length) {
      A.discard();
      return;
    }
    setRest(null);
    S.w = null;
    const h = {
      id: 'w' + w.t,
      d: iso(new Date(w.t)),
      dur,
      items,
      ...(w.pl && { pl: w.pl }),
      ...(w.note?.trim() && { note: w.note.trim() }),
    };
    S.hist.push(h);
    S.hist.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    stack = [];
    render();
    open('wo', { id: h.id, neu: 1 });
  },
  discard: () => {
    const b = S.w;
    stopSw();
    S.w = null;
    setRest(null);
    shut();
    render();
    toast('Workout verworfen', () => (S.w = b));
  },
  hs: k => {
    hs = k;
    render();
    M.scrollTop = 0;
  },
  hm: k => {
    hm = k;
    render();
  },
  more: () => mehr(M.querySelector('[data-a=more]')),
  wo: id => open('wo', { id }),
  womenu: id => open('womenu', { id }),
  mon: d => {
    month.setMonth(month.getMonth() + +d);
    sel = null;
    render();
  },
  sel: d => {
    sel = sel == d ? null : d;
    render();
  },
  mheute: k => {
    if (messSetz(k, ago(0), $('#' + k + 'in').value, ago(0))) render();
  },
  mess: (k, d) => open('mess', { k, d }),
  malle: k => {
    messAlle[k] = !messAlle[k];
    render();
  },
  msave: () => {
    const { k, d } = stack.at(-1);
    if (messSetz(k, $('#md').value, $('#mv').value, d)) {
      back();
      render();
    }
  },
  mdel: () => {
    const { k, d } = stack.at(-1),
      b = S[k];
    S[k] = b.filter(x => x.d != d);
    back();
    render();
    toast('Eintrag gelöscht', () => (S[k] = b));
  },
  export: () => datei(`workout-tracker-${iso(new Date())}.json`, JSON.stringify(S, null, 1), 'Export'),
  defex: () => datei(`workout-tracker-defekt-${iso(new Date())}.txt`, defekt, 'Kopie'),
  defweg: () => {
    const b = defekt;
    localStorage.removeItem(KEYD);
    setDefekt(null);
    render();
    toast('Kopie gelöscht', () => {
      localStorage.setItem(KEYD, b);
      setDefekt(b);
    });
  },
  leeren: () => open('leeren'),
  sichdo: () => {
    const p = sich;
    shut();
    sichDo(p);
  },
  impf: () => $('#impf').click(),
  impd: k => {
    imp.dw = +k;
    imp.lang.forEach(x => (x.w.dur = +k ? x.alt : imp.mittel));
    impNeu();
  },
  impo: (i, k) => {
    impOpt(imp.N[i], +k);
    impNeu();
  },
  impdo: () => {
    const p = imp;
    stack = [];
    sheet();
    impDo(p);
  },
  empty: () => {
    ein.fertig = true;
    const b = S;
    setS({
      hist: [],
      own: S.own,
      bw: [],
      gr: [],
      rest: S.rest,
      uni: S.uni,
      per: S.per,
      pl: S.pl,
      akt: S.akt,
      vl: S.vl,
      w: null,
    });
    setRest(null);
    sel = null;
    shut();
    render();
    toast('Alles gelöscht', zurueck(b));
  },
};
let ges = null;
let noClick = 0;
/* The back gesture of Android is at the right edge. The app excludes set rows there, at most 200 dp:
   first those of the current exercise, then other visible ones */
const EDGES = TIMER ? window.Capacitor.Plugins.EdgeSwipe : null;
let edgeT;
let edgeSent = '[]';
function edges() {
  if (!EDGES) return;
  clearTimeout(edgeT);
  edgeT = setTimeout(() => {
    const rows = [];
    if (S.w && tab == 'train' && !D.open) {
      const lo = M.querySelector('.top').getBoundingClientRect().bottom,
        hi = M.getBoundingClientRect().bottom;
      let left = 200;
      [...M.querySelectorAll('.sr')]
        .map(e => ({ b: e.getBoundingClientRect(), a: e.parentNode.dataset.i == S.w.act }))
        .sort((x, y) => y.a - x.a)
        .forEach(({ b }) => {
          const o = Math.max(b.top, lo),
            u = Math.min(b.bottom, hi);
          if (u - o > 20 && u - o <= left + 0.5) {
            left -= u - o;
            rows.push([Math.round(o * devicePixelRatio), Math.round(u * devicePixelRatio)]);
          }
        });
    }
    const k = JSON.stringify(rows);
    if (k == edgeSent) return;
    edgeSent = k;
    EDGES.set({ rows, width: Math.round(44 * devicePixelRatio) }).catch(() => {
      edgeSent = '';
    });
  }, 200);
}
M.addEventListener('scroll', edges, { passive: true });
addEventListener('resize', edges);
D.addEventListener('close', edges);
M.addEventListener('pointerdown', ev => {
  noClick = 0;
  if (ges || !ev.isPrimary || ev.button || !S.w || tab != 'train') return;
  const hd = ev.target.closest('.hd'),
    el = ev.target == M ? document.elementFromPoint(ev.clientX - 12, ev.clientY) : ev.target,
    sr = el?.closest('.sr') /* at the very edge you hit the scroll bar */,
    g = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, cy: ev.clientY, hd, sr };
  if (hd) {
    g.m = 'wait';
    g.t = setTimeout(() => {
      if (ges == g) dragStart(g);
    }, 350);
    ges = g;
  } else if (sr) {
    g.m = 'maybe';
    ges = g;
  }
});
document.addEventListener('pointermove', ev => {
  const g = ges;
  if (!g || ev.pointerId != g.id) return;
  const dx = ev.clientX - g.x,
    dy = ev.clientY - g.y;
  if (g.m == 'wait') {
    if (Math.hypot(dx, dy) > 10) {
      clearTimeout(g.t);
      ges = null;
    }
  } else if (g.m == 'maybe') {
    if (dx > 10 || (Math.abs(dy) > 10 && Math.abs(dy) >= -dx)) ges = null;
    else if (dx < -10) {
      g.m = 'swipe';
      g.w = g.sr.offsetWidth;
    }
  } else if (g.m == 'drag') g.cy = ev.clientY;
  if (ges?.m == 'swipe') {
    const d = Math.min(0, dx + 10),
      b = g.sr.parentNode;
    g.arm = -d > g.w * 0.38;
    g.sr.style.transform = `translateX(${d}px)`;
    b.querySelector('.bin').style.width = -d + 'px';
    b.classList.toggle('arm', g.arm);
  }
});
/* Do not scroll during a gesture */
document.addEventListener(
  'touchmove',
  e => {
    if ((ges?.m == 'drag' || ges?.m == 'swipe') && e.cancelable) e.preventDefault();
  },
  { passive: false },
);
M.addEventListener('contextmenu', e => {
  if (e.target.closest('.hd,.sr')) e.preventDefault();
});
function gesEnd(ev) {
  const g = ges;
  if (!g || ev.pointerId != g.id) return;
  ges = null;
  clearTimeout(g.t);
  const ok = ev.type == 'pointerup';
  if (g.m == 'swipe') {
    noClick = Date.now() + 300;
    const b = g.sr.parentNode,
      bin = b.querySelector('.bin');
    g.sr.style.transition = bin.style.transition = 'all .18s';
    if (ok && g.arm) {
      const it = S.w.items[b.dataset.i],
        s = it.sets[b.dataset.j];
      g.sr.style.transform = 'translateX(-100%)';
      bin.style.width = '100%';
      b.style.height = b.offsetHeight + 'px';
      b.offsetHeight;
      b.style.transition = 'height .18s .08s';
      b.style.height = 0;
      setTimeout(() => {
        if (S.w) delSet(it, s);
      }, 270);
    } else {
      g.sr.style.transform = '';
      bin.style.width = 0;
      b.classList.remove('arm');
    }
  }
  if (g.m == 'drag') {
    noClick = Date.now() + 300;
    dragEnd(g, ok);
  }
}
for (const [k, f] of [
  ['down', gvAb],
  ['move', gvZug],
  ['up', gvAuf],
  ['cancel', gvAuf],
])
  D.addEventListener('pointer' + k, f);
document.addEventListener('pointerup', gesEnd);
document.addEventListener('pointercancel', gesEnd);
/* Reordering: everything shrinks to the rows with the names. The DOM stays in place, otherwise the touch breaks off */
function dragStart(g) {
  g.m = 'drag';
  if (pad) {
    pad = null;
    vPad();
  }
  const list = $('#live'),
    hy = g.y - g.hd.getBoundingClientRect().top,
    old = spots();
  M.getAnimations({ subtree: true }).forEach(a => a.cancel());
  list.classList.add('sorting');
  const mt = M.getBoundingClientRect().top,
    B = [...list.querySelectorAll('.blk')],
    el = g.hd.closest('.blk'),
    box = B.map(b => {
      const r = b.getBoundingClientRect();
      return { b, t: r.top - mt + M.scrollTop, h: r.height };
    });
  g.from = g.to = B.indexOf(el);
  g.el = el;
  g.H = box[g.from].h;
  g.t0 = box[0].t;
  g.max = box.at(-1).t + box.at(-1).h - g.H;
  g.base = box[g.from].t;
  g.grab = g.hd.getBoundingClientRect().top - el.getBoundingClientRect().top + hy;
  let t = g.t0;
  g.rest = box
    .filter(x => x.b != el)
    .map(x => {
      const o = { ...x, c: t };
      t += x.h;
      return o;
    });
  el.classList.add('drag');
  M.scrollTop = g.base + g.grab - (g.cy - mt);
  const step = () => {
    if (ges != g) return;
    const r = M.getBoundingClientRect(),
      up = r.top + 70 - g.cy,
      dn = g.cy - r.bottom + 70;
    if (up > 0) M.scrollTop -= Math.min(12, up / 5);
    else if (dn > 0) M.scrollTop += Math.min(12, dn / 5);
    const y = Math.max(g.t0, Math.min(g.max, g.cy - r.top + M.scrollTop - g.grab));
    g.to = g.rest.filter(x => y > x.c + x.h / 2).length;
    el.style.transform = `translateY(${y - g.base}px)`;
    g.rest.forEach((x, k) => (x.b.style.transform = `translateY(${x.c + (k >= g.to ? g.H : 0) - x.t}px)`));
    requestAnimationFrame(step);
  };
  step();
  glide(old);
}
function dragEnd(g, ok) {
  const it = S.w.items[g.hd.closest('.item').dataset.it],
    bl = blocks();
  if (ok) {
    bl.splice(g.to, 0, ...bl.splice(g.from, 1));
    reorder(bl);
  }
  render({ i: S.w.items.indexOf(it), top: g.hd.closest('.item').getBoundingClientRect().top });
}
document.addEventListener(
  'click',
  e => {
    if (Date.now() < noClick) {
      noClick = 0;
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
document.addEventListener('keydown', e => {
  if (!pad || stack.length || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = /^\d$/.test(e.key)
    ? e.key
    : {
        ',': 'c',
        '.': 'c',
        Backspace: 'bs',
        Escape: 'hide',
        '+': 'up',
        '-': 'dn',
        Enter: nextField(exI(pad.it), pad.f) ? 'next' : 'ok',
      }[e.key];
  if (k) {
    e.preventDefault();
    key(k);
  }
});
document.addEventListener('change', async e => {
  const x = e.target;
  if (x.dataset.pn) {
    const [p, t] = x.dataset.pn.split(':'),
      o = t ? tagV(p, t) : plan(p),
      n = x.value.trim().slice(0, NMAX);
    if (o && n) {
      o.n = n;
      render();
      if ($('#dt')) $('#dt').textContent = n;
    } else if (o) x.value = o.n;
    return;
  }
  if (x.dataset.ein) {
    ein[x.dataset.ein] = x.type == 'checkbox' ? x.checked : +x.value;
    save();
    wach();
    if (tab == 'train' && S.w) render();
    return;
  }
  if (x.dataset.ed && S.w?.edit) {
    const v =
      x.dataset.ed == 'd'
        ? x.value && x.value <= iso(new Date())
          ? x.value
          : ''
        : Math.round(+x.value.replace(',', '.'));
    if (v && (x.dataset.ed == 'd' || v > 0)) S.w[x.dataset.ed] = v;
    x.value = S.w[x.dataset.ed];
    save();
    return;
  }
  if (x.dataset.imp) {
    const y = imp.N[x.dataset.imp],
      v = x.value;
    if (v == '?') y.w = undefined;
    else {
      y.ziel = v == '!' ? '' : v;
      y.weg = v == '!' ? 1 : undefined;
      y.mod = '';
      if (y.opt) y.w = -1;
    }
    impNeu();
    return;
  }
  if (x.dataset.dauer) {
    const v = Math.round(+x.value.replace(',', '.'));
    if (v > 0) {
      imp.lang[x.dataset.dauer].w.dur = v;
      imp.dw = -1;
    }
    impNeu();
    return;
  }
  if (x.id != 'impf' || !x.files[0]) return;
  const f = x.files[0];
  try {
    const s = await f.text();
    if (/^\s*[{[]/.test(s)) {
      sich = sichPlan(s);
      open('sich');
    } else {
      imp = impPlan(s);
      open('imp');
    }
  } catch (e) {
    /* Own messages are Error, everything else means: file built in an unexpected way */ toast(
      e.constructor == Error ? e.message : 'Die Datei ist beschädigt oder unvollständig. Nichts wurde übernommen.',
    );
  }
  x.value = '';
});
document.addEventListener('click', e => {
  const k = e.target.closest('[data-karte]');
  if (k) {
    kWahl(k, kTipp(k, e.clientX, e.clientY));
    return;
  }
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  fv = !e.detail;
  if (!b.closest('#toast')) {
    if (D.open && stack.length) stack.at(-1).fok = b.dataset.a;
    else fok = b.dataset.a;
  }
  const [a, ...r] = b.dataset.a.split(':');
  A[a](...r);
});
let ntT;
document.addEventListener('input', e => {
  const t = e.target;
  if ('note' in t.dataset) {
    const h = notizZu(stack.at(-1)?.id);
    if (h) h.note = t.value;
    clearTimeout(ntT);
    ntT = setTimeout(save, 400);
  }
  if (t.id == 'nn') $('#nd').innerHTML = doppelt(t.value, stack.at(-1)?.id);
  if (t.id == 'q') {
    q = t.value;
    $(stack.length ? '#dlg #lib' : '#main #lib').innerHTML = lib(!!stack.length);
  }
});
const hover = e => {
  const c = e.target.closest?.('.ch');
  if (!c) return;
  const b = c.getBoundingClientRect(),
    P = JSON.parse(c.dataset.p),
    x = ((e.clientX - b.left) / b.width) * c.viewBox.baseVal.width,
    i = P.reduce((a, k, j) => (Math.abs(k[0] - x) < Math.abs(P[a][0] - x) ? j : a), 0),
    p = P[i],
    d = c.querySelector('.dot');
  c.querySelectorAll('.ba').forEach((r, j) => r.classList.toggle('an', j == i));
  if (d) {
    c.querySelector('.cx').setAttribute('d', `M${p[0]} 8V156`);
    d.setAttribute('cx', p[0]);
    d.setAttribute('cy', p[1]);
  }
  $('#' + c.dataset.id + 'r').innerHTML = wert(p[2], c.dataset.u, p[3], c.dataset.w);
};
document.addEventListener('pointermove', hover);
document.addEventListener('pointerdown', hover);
setInterval(() => {
  if (S.w && $('#clock')) $('#clock').textContent = mmss((Date.now() - S.w.t) / 1000);
  if (sw && $('#swt')) $('#swt').textContent = mmss((Date.now() - sw.t) / 1000);
  restTick();
}, 250);
render();
EN?.an();
try {
  if (sessionStorage.getItem('opt')) {
    sessionStorage.removeItem('opt');
    open('opt');
  }
} catch {}
addEventListener('DOMContentLoaded', () => {
  kLaden();
  if (!LOSE && !ein.fertig && !S.hist.length && !S.bw.length && !S.own.length && !S.w && !defekt) {
    einr = true;
    open('start');
  }
});
