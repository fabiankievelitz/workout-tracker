import { escapeHtml } from '../core/format.js';
import { exercise } from '../core/exercises.js';
import { ACTIONS, DIALOGS } from './registry.js';
import { view } from './view.js';
import { dialogEl } from './dom.js';
import { button, dialogHead } from './parts.js';
import { openDialog } from './dialog.js';
import { photoOf, photoUrl } from './photos.js';

/* Large view: swiping turns the page, two fingers or a double tap zoom */
export let zoom = { z: 1, x: 0, y: 0 };
export let pointers = new Map();
export let zoomStart = null;
export let lastTap = 0;
export const setZoom = (z, x, y) => {
  const b = dialogEl.querySelector('.gv'),
    c = (v, l) => Math.max(l * (1 - z), Math.min(0, v));
  z = Math.max(1, Math.min(5, z));
  zoom = { z, x: c(x, b.clientWidth), y: c(y, b.clientHeight) };
  b.firstElementChild.style.transform = `translate(${zoom.x}px,${zoom.y}px) scale(${z})`;
};
export const showPhoto = i => {
  const s = view.stack.at(-1);
  if (!s.id) return;
  const n = photoOf(exercise(s.id))[1].length;
  s.i = (i + n) % n;
  dialogEl.querySelectorAll('.gv img').forEach((b, k) => b.classList.toggle('on', k == s.i));
  dialogEl.querySelectorAll('[data-a^="gvz:"]').forEach((b, k) => b.setAttribute('aria-pressed', k == s.i));
};
export function photoDown(ev) {
  const b = ev.target.closest?.('.gv');
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.setPointerCapture(ev.pointerId);
  pointers.set(ev.pointerId, [ev.clientX - r.x, ev.clientY - r.y]);
  startZoom(ev);
}
/* Starting position for every finger that is added or lifted */
export function startZoom(ev) {
  const P = [...pointers.values()],
    m = k => P.reduce((a, p) => a + p[k], 0) / P.length;
  zoomStart = P.length
    ? {
        ...zoom,
        mx: m(0),
        my: m(1),
        d: P[1] ? Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) : 0,
        t: P.length > 1 || pointers.zwei ? 0 : ev.timeStamp,
      }
    : null;
  pointers.zwei = P.length > 1 || (P.length && pointers.zwei);
}
export function photoMove(ev) {
  if (!pointers.has(ev.pointerId) || !zoomStart) return;
  const b = dialogEl.querySelector('.gv');
  if (!b) {
    pointers.clear();
    return;
  }
  const r = b.getBoundingClientRect();
  pointers.set(ev.pointerId, [ev.clientX - r.x, ev.clientY - r.y]);
  const P = [...pointers.values()],
    m = k => P.reduce((a, p) => a + p[k], 0) / P.length;
  if (P[1]) {
    const z = Math.max(
      1,
      Math.min(5, (zoomStart.z * Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1])) / (zoomStart.d || 1)),
    );
    setZoom(
      z,
      m(0) - ((zoomStart.mx - zoomStart.x) * z) / zoomStart.z,
      m(1) - ((zoomStart.my - zoomStart.y) * z) / zoomStart.z,
    );
  } else if (zoomStart.z > 1)
    setZoom(zoomStart.z, zoomStart.x + m(0) - zoomStart.mx, zoomStart.y + m(1) - zoomStart.my);
}
export function photoUp(ev) {
  const p = pointers.get(ev.pointerId);
  if (!p) return;
  const g = zoomStart;
  pointers.delete(ev.pointerId);
  if (ev.type == 'pointerup' && g?.t && dialogEl.querySelector('.gv')) {
    const dx = p[0] - g.mx,
      dy = p[1] - g.my;
    if (Math.hypot(dx, dy) < 10) {
      if (ev.timeStamp - lastTap < 350) {
        lastTap = 0;
        zoom.z > 1 ? setZoom(1, 0, 0) : setZoom(2.5, p[0] * -1.5, p[1] * -1.5);
      } else lastTap = ev.timeStamp;
    } else if (zoom.z == 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
      showPhoto(view.stack.at(-1).i + (dx < 0 ? 1 : -1));
  }
  startZoom(ev);
}
for (const [k, f] of [
  ['down', photoDown],
  ['move', photoMove],
  ['up', photoUp],
  ['cancel', photoUp],
])
  dialogEl.addEventListener('pointer' + k, f);
Object.assign(DIALOGS, {
  bild: ({ id, i }) => {
    const e = exercise(id),
      f = photoOf(e);
    zoom = { z: 1, x: 0, y: 0 };
    pointers.clear();
    return (
      dialogHead(escapeHtml(e.n)) +
      `<div class="gv"><div>${[...f[1]].map((k, j) => `<img src="${photoUrl(e, k)}" class="${j == i ? 'on' : ''}" alt="${f[2][j] || 'Ausführung'}" draggable="false">`).join('')}</div></div><div class="df">${f[1].length > 1 ? `<div class="chips wrapc" style="justify-content:center;padding:0 0 8px">${f[2].map((l, j) => button('gvz:' + j, (e.teile ? '' : j + 1 + '. ') + l, 'chip', `aria-pressed="${j == i}"`)).join('')}</div>` : ''}<p class="sm mut" style="text-align:center">Doppelt tippen oder mit zwei Fingern vergrößern${f[1].length > 1 ? ', wischen zum Blättern' : ''}</p></div>`
    );
  },
});
Object.assign(ACTIONS, {
  bild: (id, i) => openDialog('bild', { id, i: +i }),
  gvz: i => showPhoto(+i),
});
export const replaceZoom = v => {
  zoom = v;
  return v;
};
