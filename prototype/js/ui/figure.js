import { MUSCLE_NAMES } from '../data/muscles.js';
import { FULL_SETS, weightedSets } from '../core/muscle-load.js';
import { ACTIONS } from './registry.js';
import { $, dialogEl, reducedMotion } from './dom.js';
import { renderDialog } from './dialog.js';
import { render } from './page.js';

/* Muscle map: image of the figure from the front and back (body.js), every muscle is colored here. fill(m) returns the color or 'um' for an outline, plain is the small version, 2 the medium one */
export let bodyImages = null;
export const bodyCache = new Map();
export const OUTLINE = [75, 87, 92];
export function loadBody() {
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
      bodyImages = [1, 4, 2].map(s => ({ f: d(f, s), m: d(m, s) }));
      render();
      if (dialogEl.open) renderDialog();
    })
    .catch(console.error);
}
export const rgbCache = new Map();
export const toRgb = (c, k) => {
  k += c;
  if (!rgbCache.has(k)) {
    const p = document.createElement('i');
    p.style.color = c;
    document.body.append(p);
    const x = document.createElement('canvas').getContext('2d');
    x.fillStyle = getComputedStyle(p).color;
    p.remove();
    x.fillRect(0, 0, 1, 1);
    rgbCache.set(k, x.getImageData(0, 0, 1, 1).data);
  }
  return rgbCache.get(k);
};
/* Small figures in lists are expensive, so they are made after the page is drawn, one after another */
export const bodyQueue = new Map();
export let bodyTimer = 0;
export function drawQueued() {
  bodyTimer = 0;
  for (const [id, f] of bodyQueue) {
    bodyQueue.delete(id);
    const b = document.querySelector(`img[data-kn="${id}"]`);
    if (!b) continue;
    b.src = f();
    b.removeAttribute('data-kn');
    break;
  }
  if (bodyQueue.size) bodyTimer = setTimeout(drawQueued);
}
export let bodyCount = 0;
export function bodyMap(fill, act, label, plain) {
  const cls = plain ? '' : ` class="karte" role="img" aria-label="${label}"${act ? ` data-karte="${act}"` : ''}`,
    box = `viewBox="0 0 880 960"`;
  if (!bodyImages) return `<svg ${box}${plain ? ' aria-hidden="true"' : cls}></svg>`;
  const g = plain == 2 ? 2 : plain ? 1 : 0,
    cs = KARTE.muskeln.map(m => fill(m) || ''),
    theme =
      getComputedStyle(document.documentElement).getPropertyValue('--m1') +
      matchMedia('(prefers-color-scheme:dark)').matches +
      document.documentElement.dataset.theme,
    key = g + cs.join() + theme;
  const paint = () => {
    let u = bodyCache.get(key);
    if (u) return u;
    const { f, m } = bodyImages[g],
      C = cs.map(c => c && c != 'um' && toRgb(c, theme)),
      o = new ImageData(f.width, f.height),
      a = f.data,
      z = o.data,
      R = [-16, 16, -16 * f.width, 16 * f.width];
    for (let p = 0; p < z.length; p += 4) {
      const n = m.data[p],
        s = a[p] / 255;
      let c = C[n];
      if (cs[n] == 'um' && R.some(r => m.data[p + r] != n)) c = OUTLINE;
      z[p + 3] = a[p + 3];
      for (let d = 0; d < 3; d++) z[p + d] = c ? c[d] * Math.min(1, s * 1.12) : a[p];
    }
    const c = document.createElement('canvas');
    c.width = f.width;
    c.height = f.height;
    c.getContext('2d').putImageData(o, 0, 0);
    u = c.toDataURL('image/webp', 0.92);
    const V = [...bodyCache.keys()].filter(k => k[0] == g);
    if (V.length >= (g == 1 ? 400 : 20)) bodyCache.delete(V[0]);
    bodyCache.set(key, u);
    return u;
  };
  if (plain && !bodyCache.has(key)) {
    bodyQueue.set(++bodyCount, paint);
    bodyTimer ||= setTimeout(drawQueued);
    return `<img data-kn="${bodyCount}" width="70" height="76" alt="">`;
  }
  const u = paint();
  return plain
    ? `<img src="${u}" alt="">`
    : `<span class="kw"><img src="${u}"${cls}></span>` +
        '<span class="vh sm mut"><span>vorn</span><span>hinten</span></span>';
}
/* Which muscle lies under the finger, with some tolerance */
export function tapBody(b, x, y) {
  const r = b.getBoundingClientRect(),
    m = bodyImages[0].m,
    X = ((x - r.x) / r.width) * m.width,
    Y = ((y - r.y) / r.height) * m.height;
  for (const q of [0, 8, 16])
    for (let i = 0; i < (q ? 8 : 1); i++) {
      const n =
          m.data[4 * (Math.round(Y + q * Math.sin(i * 0.785)) * m.width + Math.round(X + q * Math.cos(i * 0.785)))],
        k = KARTE.muskeln[n];
      if (k && MUSCLE_NAMES[k]) return k;
    }
}
/* Tint and outline the tapped muscle on the map, front and back, left and right, plus everything on the page that belongs to it (data-m). Tapping again or next to it clears the selection */
export function selectMuscle(b, m) {
  const w = b.parentNode,
    t = $('#mn');
  w._t ??= t.innerHTML;
  w.querySelector('canvas')?.remove();
  const reset = !m || w.dataset.m == m;
  for (const x of b.closest('.db').querySelectorAll('[data-m]:not(.kw)'))
    x.classList.toggle('hi', !reset && x.dataset.m.split(' ').includes(m));
  if (reset) {
    delete w.dataset.m;
    t.innerHTML = w._t;
    return;
  }
  w.dataset.m = m;
  ACTIONS[b.dataset.karte](m);
  const q = bodyImages[0].m,
    B = q.width,
    H = q.height,
    nr = KARTE.muskeln.indexOf(m),
    newCanvas = () => {
      const c = document.createElement('canvas');
      c.width = B;
      c.height = H;
      return [c, c.getContext('2d', { willReadFrequently: true })];
    },
    F = [10, 152, 163];
  const [raw, x] = newCanvas(),
    I = x.createImageData(B, H);
  for (let p = 0; p < I.data.length; p += 4) if (q.data[p] == nr) I.data[p + 3] = 255;
  x.putImageData(I, 0, 0);
  /* Smooth the shape so that the edge does not fray */
  const [form, y] = newCanvas();
  y.filter = 'blur(3px)';
  y.drawImage(raw, 0, 0);
  const G = y.getImageData(0, 0, B, H);
  for (let p = 0; p < G.data.length; p += 4) {
    for (let d = 0; d < 3; d++) G.data[p + d] = F[d];
    G.data[p + 3] = Math.max(0, Math.min(255, (G.data[p + 3] - 90) * 6));
  }
  y.filter = 'none';
  y.putImageData(G, 0, 0);
  const [c, z] = newCanvas();
  for (let i = 0; i < 24; i++) z.drawImage(form, 7 * Math.cos((i * Math.PI) / 12), 7 * Math.sin((i * Math.PI) / 12));
  z.globalCompositeOperation = 'destination-out';
  z.drawImage(form, 0, 0);
  z.globalCompositeOperation = 'source-over';
  z.globalAlpha = 0.35;
  z.drawImage(form, 0, 0);
  w.append(c);
}
export function musclesHtml(e) {
  const A = e.P || [],
    B = e.Q || [],
    C = e.T || [];
  const g = (a, l, c) =>
    a.length
      ? `<div class="mg"><span class="lab">${l}</span><div>${a.map(x => `<button class="${c}" data-a="mwahl:${x}" data-m="${x}">${MUSCLE_NAMES[x]}</button>`).join('')}</div></div>`
      : '';
  return (
    bodyMap(
      m => (A.includes(m) ? 'var(--m1)' : B.includes(m) ? 'var(--m2)' : C.includes(m) ? 'var(--m3)' : ''),
      'mus',
      'Muskelkarte: ' +
        A.concat(B, C)
          .map(x => MUSCLE_NAMES[x])
          .join(', '),
    ) +
    `<p id="mn" class="sm mut" style="text-align:center" aria-live="polite">Muskel antippen, um den Namen zu sehen</p>${g(A, 'Hauptmuskeln', 'm1') || '<p class="mut">Keine Muskeln angegeben</p>'}${g(B, 'Unterstützend', 'm2')}${g(C, 'Stabilisierend', 'm3')}`
  );
}
export const HEAT = [
  [0, '--m0'],
  [0.25, '--m3'],
  [0.6, '--m2'],
  [1, '--m1'],
];
export const heatColor = x => {
  const w = Math.min(1, x),
    i = HEAT.findIndex(x => w <= x[0]) || 1,
    [a, A] = HEAT[i - 1],
    [b, B] = HEAT[i];
  return `color-mix(in srgb,var(${B}) ${Math.round((100 * (w - a)) / (b - a))}%,var(${A}))`;
};
export const heatFill =
  (o, voll = FULL_SETS) =>
  m =>
    o[m] ? heatColor(weightedSets(o[m]) / voll) : '';
Object.assign(ACTIONS, {
  mus: m => {
    $('#mn').innerHTML = '<b style="color:var(--ink)">' + MUSCLE_NAMES[m] + '</b>';
  },
  mwahl: m => {
    const k = $('#dlg [data-karte]');
    selectMuscle(k, m);
    k.parentNode.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  },
});
