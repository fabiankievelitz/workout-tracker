import { state } from '../core/store.js';
import { blocks, reorder } from '../core/workout.js';
import { NATIVE_TIMER } from '../core/platform.js';
import { ACTIONS } from './registry.js';
import { hideBelow, showBelow } from './dialog-below.js';
import { view } from './view.js';
import { $, dialogEl, mainEl, glide, positions } from './dom.js';
import { render } from './page.js';
import { renderNumberPad } from './number-pad.js';
import { delSet } from './set-actions.js';

export let gesture = null;
export let ignoreClickUntil = 0;
/* The back gesture of Android is at the right edge. The app excludes set rows there, at most 200 dp:
   first those of the current exercise, then other visible ones */
export const EDGES = NATIVE_TIMER ? window.Capacitor.Plugins.EdgeSwipe : null;
export let edgeTimer;
export let edgeSent = '[]';
export function updateEdges() {
  if (!EDGES) return;
  clearTimeout(edgeTimer);
  edgeTimer = setTimeout(() => {
    const rows = [];
    if (state.w && view.tab == 'train' && !dialogEl.open) {
      const lo = mainEl.querySelector('.top').getBoundingClientRect().bottom,
        hi = mainEl.getBoundingClientRect().bottom;
      let left = 200;
      [...mainEl.querySelectorAll('.sr')]
        .map(e => ({ b: e.getBoundingClientRect(), a: e.parentNode.dataset.i == state.w.act }))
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
mainEl.addEventListener('scroll', updateEdges, { passive: true });
addEventListener('resize', updateEdges);
dialogEl.addEventListener('close', updateEdges);
mainEl.addEventListener('pointerdown', ev => {
  ignoreClickUntil = 0;
  if (gesture || !ev.isPrimary || ev.button || !state.w || view.tab != 'train') return;
  const hd = ev.target.closest('.hd'),
    el = ev.target == mainEl ? document.elementFromPoint(ev.clientX - 12, ev.clientY) : ev.target,
    sr = el?.closest('.sr') /* at the very edge you hit the scroll bar */,
    g = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, cy: ev.clientY, hd, sr };
  if (hd) {
    g.m = 'wait';
    g.t = setTimeout(() => {
      if (gesture != g) return;
      if (isStale(g)) gesture = null;
      else dragStart(g);
    }, 350);
    gesture = g;
  } else if (sr) {
    g.m = 'maybe';
    gesture = g;
  }
});
/* If the page is redrawn under the finger (a set just swiped away disappears), row and number no longer fit together: the gesture ends without effect */
const isStale = g => !(g.hd || g.sr).isConnected;
document.addEventListener('pointermove', ev => {
  const g = gesture;
  if (!g || ev.pointerId != g.id) return;
  const dx = ev.clientX - g.x,
    dy = ev.clientY - g.y;
  if (g.m == 'wait') {
    if (Math.hypot(dx, dy) > 10) {
      clearTimeout(g.t);
      gesture = null;
    }
  } else if (g.m == 'maybe') {
    if (dx > 10 || (Math.abs(dy) > 10 && Math.abs(dy) >= -dx)) gesture = null;
    else if (dx < -10) {
      g.m = 'swipe';
      g.w = g.sr.offsetWidth;
    }
  } else if (g.m == 'drag') g.cy = ev.clientY;
  if (gesture?.m == 'swipe') {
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
    if ((gesture?.m == 'drag' || gesture?.m == 'swipe') && e.cancelable) e.preventDefault();
  },
  { passive: false },
);
mainEl.addEventListener('contextmenu', e => {
  if (e.target.closest('.hd,.sr')) e.preventDefault();
});
export function endGesture(ev) {
  const g = gesture;
  if (!g || ev.pointerId != g.id) return;
  gesture = null;
  clearTimeout(g.t);
  const ok = ev.type == 'pointerup' && !isStale(g);
  if (g.m == 'swipe') {
    ignoreClickUntil = Date.now() + 300;
    const b = g.sr.parentNode,
      bin = b.querySelector('.bin');
    g.sr.style.transition = bin.style.transition = 'all .18s';
    if (ok && g.arm) {
      const it = state.w.items[b.dataset.i],
        s = it.sets[b.dataset.j];
      g.sr.style.transform = 'translateX(-100%)';
      bin.style.width = '100%';
      b.style.height = b.offsetHeight + 'px';
      b.offsetHeight;
      b.style.transition = 'height .18s .08s';
      b.style.height = 0;
      setTimeout(() => {
        if (state.w) delSet(it, s);
      }, 270);
    } else {
      g.sr.style.transform = '';
      bin.style.width = 0;
      b.classList.remove('arm');
    }
  }
  if (g.m == 'drag') {
    ignoreClickUntil = Date.now() + 300;
    dragEnd(g, ok);
  }
}
document.addEventListener('pointerup', endGesture);
document.addEventListener('pointercancel', endGesture);
/* Dragging a dialog down closes it like its button: from the head at any time, from the content only while that is at its top.
   The first movement decides, after that the browser would already scroll */
let sheet = null;
const inViewer = el => el.closest('.gv,input,textarea,select');
const scrolled = el => {
  for (let e = el; e && e != dialogEl; e = e.parentElement) if (e.scrollTop > 0) return true;
  return false;
};
dialogEl.addEventListener(
  'touchstart',
  e => {
    const t = e.touches[0],
      r = dialogEl.getBoundingClientRect();
    if (sheet?.on) dialogEl.style.transition = dialogEl.style.transform = '';
    if (sheet?.on) hideBelow();
    sheet =
      e.touches.length > 1 || view.setup || t.clientY < r.top || inViewer(e.target) || scrolled(e.target)
        ? null
        : { x: t.clientX, y: t.clientY, d: 0, v: 0, at: e.timeStamp };
  },
  { passive: true },
);
dialogEl.addEventListener(
  'touchmove',
  e => {
    if (!sheet) return;
    const t = e.touches[0],
      d = t.clientY - sheet.y;
    if (!sheet.on) {
      if (d <= Math.abs(t.clientX - sheet.x) || !e.cancelable) {
        sheet = null;
        return;
      }
      sheet.on = true;
      showBelow();
      dialogEl.style.transition = 'none';
    }
    e.preventDefault();
    /* Smoothed, a single jerky movement is not a flick */
    sheet.v = 0.6 * sheet.v + (0.4 * (d - sheet.d)) / Math.max(1, e.timeStamp - sheet.at);
    sheet.at = e.timeStamp;
    sheet.d = Math.max(0, d);
    dialogEl.style.transform = `translateY(${sheet.d}px)`;
  },
  { passive: false },
);
const endSheet = e => {
  const s = sheet;
  sheet = null;
  if (!s?.on) return;
  /* On a slow device the last movements can be missing, so where the finger lifts counts */
  s.d = Math.max(0, e.changedTouches[0].clientY - s.y);
  dialogEl.style.transition = '';
  /* A third of the height, at least 120 px. A quick flick needs half of that, so that a small pull never closes by accident */
  const far = Math.max(120, dialogEl.offsetHeight / 3),
    fast = s.v > 0.6 && e.timeStamp - s.at < 80;
  if (e.type != 'touchend' || s.d < (fast ? far / 2 : far)) {
    dialogEl.style.transform = '';
    setTimeout(() => {
      if (!sheet?.on) hideBelow();
    }, 220);
    return;
  }
  if (view.stack.length > 1) {
    /* Slides out, then the dialog below takes the place of its copy without moving */
    dialogEl.style.transform = 'translateY(100%)';
    setTimeout(() => {
      dialogEl.style.transition = 'none';
      dialogEl.style.transform = '';
      ACTIONS.back();
      dialogEl.offsetHeight;
      dialogEl.style.transition = '';
    }, 200);
  } else {
    dialogEl.style.transform = '';
    ACTIONS.back();
  }
};
dialogEl.addEventListener('touchend', endSheet);
dialogEl.addEventListener('touchcancel', endSheet);
/* Reordering: everything shrinks to the rows with the names. The DOM stays in place, otherwise the touch breaks off */
export function dragStart(g) {
  g.m = 'drag';
  if (view.pad) {
    view.pad = null;
    renderNumberPad();
  }
  const list = $('#live'),
    hy = g.y - g.hd.getBoundingClientRect().top,
    old = positions();
  mainEl.getAnimations({ subtree: true }).forEach(a => a.cancel());
  list.classList.add('sorting');
  const mt = mainEl.getBoundingClientRect().top,
    B = [...list.querySelectorAll('.blk')],
    el = g.hd.closest('.blk'),
    box = B.map(b => {
      const r = b.getBoundingClientRect();
      return { b, t: r.top - mt + mainEl.scrollTop, h: r.height };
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
  mainEl.scrollTop = g.base + g.grab - (g.cy - mt);
  const step = () => {
    if (gesture != g) return;
    const r = mainEl.getBoundingClientRect(),
      up = r.top + 70 - g.cy,
      dn = g.cy - r.bottom + 70;
    if (up > 0) mainEl.scrollTop -= Math.min(12, up / 5);
    else if (dn > 0) mainEl.scrollTop += Math.min(12, dn / 5);
    const y = Math.max(g.t0, Math.min(g.max, g.cy - r.top + mainEl.scrollTop - g.grab));
    g.to = g.rest.filter(x => y > x.c + x.h / 2).length;
    el.style.transform = `translateY(${y - g.base}px)`;
    g.rest.forEach((x, k) => (x.b.style.transform = `translateY(${x.c + (k >= g.to ? g.H : 0) - x.t}px)`));
    requestAnimationFrame(step);
  };
  step();
  glide(old);
}
export function dragEnd(g, ok) {
  if (isStale(g)) return render();
  const it = state.w.items[g.hd.closest('.item').dataset.it],
    bl = blocks();
  if (ok) {
    bl.splice(g.to, 0, ...bl.splice(g.from, 1));
    reorder(bl);
  }
  render({ i: state.w.items.indexOf(it), top: g.hd.closest('.item').getBoundingClientRect().top });
}
document.addEventListener(
  'click',
  e => {
    if (Date.now() < ignoreClickUntil) {
      ignoreClickUntil = 0;
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
