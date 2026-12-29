import { esc } from '../core/format.js';
import { ex } from '../core/exercises.js';
import { A, DLG } from './registry.js';
import { view } from './view.js';
import { D } from './dom.js';
import { btn, head } from './parts.js';
import { open } from './dialog.js';
import { FO, bildU } from './photos.js';

/* Large view: swiping turns the page, two fingers or a double tap zoom */
export let gv = { z: 1, x: 0, y: 0 };
export let gp = new Map();
export let g0 = null;
export let gTap = 0;
export const gvSetz = (z, x, y) => {
  const b = D.querySelector('.gv'),
    c = (v, l) => Math.max(l * (1 - z), Math.min(0, v));
  z = Math.max(1, Math.min(5, z));
  gv = { z, x: c(x, b.clientWidth), y: c(y, b.clientHeight) };
  b.firstElementChild.style.transform = `translate(${gv.x}px,${gv.y}px) scale(${z})`;
};
export const gvZeig = i => {
  const s = view.stack.at(-1);
  if (!s.id) return;
  const n = FO(ex(s.id))[1].length;
  s.i = (i + n) % n;
  D.querySelectorAll('.gv img').forEach((b, k) => b.classList.toggle('on', k == s.i));
  D.querySelectorAll('[data-a^="gvz:"]').forEach((b, k) => b.setAttribute('aria-pressed', k == s.i));
};
export function gvAb(ev) {
  const b = ev.target.closest?.('.gv');
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.setPointerCapture(ev.pointerId);
  gp.set(ev.pointerId, [ev.clientX - r.x, ev.clientY - r.y]);
  gvStart(ev);
}
/* Starting position for every finger that is added or lifted */
export function gvStart(ev) {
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
export function gvZug(ev) {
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
export function gvAuf(ev) {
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
      gvZeig(view.stack.at(-1).i + (dx < 0 ? 1 : -1));
  }
  gvStart(ev);
}
for (const [k, f] of [
  ['down', gvAb],
  ['move', gvZug],
  ['up', gvAuf],
  ['cancel', gvAuf],
])
  D.addEventListener('pointer' + k, f);
Object.assign(DLG, {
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
});
Object.assign(A, {
  bild: (id, i) => open('bild', { id, i: +i }),
  gvz: i => gvZeig(+i),
});
export const setGv = v => {
  gv = v;
  return v;
};
