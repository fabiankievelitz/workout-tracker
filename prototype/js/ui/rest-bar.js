import { ein } from '../core/settings.js';
import { mmss } from '../core/format.js';
import { S, rest, save, setRest } from '../core/store.js';
import { ex } from '../core/exercises.js';
import { group, pause, restSec } from '../core/workout.js';
import { TIMER } from '../core/platform.js';
import { A, DLG } from './registry.js';
import { view } from './view.js';
import { $, M, anim, kid } from './dom.js';
import { btn, head } from './parts.js';
import { back, open, sheet } from './dialog.js';
import { place, toast } from './toast.js';
import { render } from './page.js';
import { beep, ton } from './sound.js';
import { alarm, setTimerEnd, still, syncTimer } from './rest-alarm.js';
import { ges } from './gestures.js';

export function startRest(s, set) {
  setRest({ end: Date.now() + s * 1000, len: s, dt: set.dt });
  view.beeped = false;
  alarm(1);
  ton();
}
/* Rest: a fixed bar at the bottom, the same on all pages. It is only built when the rest starts, after that only time and line move on */
export const left = () => (rest ? Math.max(0, (rest.end - Date.now()) / 1000) : 0);
export const share = () => (rest ? Math.min(1, left() / rest.len) : 0);
export function vRest() {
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
  const s = view.tab == 'train' && S.w?.items.flatMap(i => i.sets).find(s => s.dt && s.dt === rest.dt);
  if (s)
    (M.querySelector(`[data-fk="r${kid(s)}"]`) || M.querySelector(`[data-fk="s${kid(s)}"]`))?.scrollIntoView({
      block: 'nearest',
    });
}
/* Remaining time in bar and dialog */
export function restZ() {
  const t = mmss(Math.ceil(left())),
    p = $('.rest i'),
    o = $('#ring');
  document.querySelectorAll('[data-rt]').forEach(b => (b.textContent = t));
  if (p) p.style.transform = `scaleX(${share()})`;
  if (o) o.style.strokeDashoffset = 1 - share();
}
export let tick = 0;
export function restTick() {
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
  if (!view.beeped) {
    view.beeped = true;
    beep();
  }
  if (ges) return; /* Redrawing would break off a running gesture */
  setRest(null);
  setTimerEnd(null);
  if (view.stack.at(-1)?.t == 'timer') back();
  render();
  toast('Pause vorbei, weiter geht es');
}
export function restLine(it, i, j) {
  if (S.w.edit) return '';
  const s = it.sets[j],
    g = group(i),
    n = g.at(-1) == i || s.k == 'w' ? restSec(it, j) : 0;
  return n ? `<div class="rl" data-fk="p${kid(s)}">${n != pause(ex(it.e)) ? `<span>${mmss(n)}</span>` : ''}</div>` : '';
}
Object.assign(DLG, {
  timer: () =>
    head('Pause') +
    `<div class="db"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="none" stroke="var(--soft)" stroke-width="7"/><circle id="ring" cx="50" cy="50" r="45" fill="none" stroke="var(--ac)" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:${1 - share()}"/></svg><div><b role="timer" data-rt>${mmss(Math.ceil(left()))}</b><span class="mut">von ${mmss(rest?.len || 0)}</span></div></div>
 <div class="seg" style="background:none;gap:8px">${btn('rs:-10', '−10 s')}${btn('rs:10', '+10 s')}</div><div style="margin-top:8px">${btn('rs:0', 'Überspringen', 'pri')}</div>${still ? `<div class="tip" style="margin-top:14px"><p class="sm"><span>Benachrichtigungen sind aus. Bei gesperrtem Handy siehst du das Pausenende nicht.</span>${ein.glocke ? ' <span>Die Glocke kommt trotzdem.</span>' : ''}</p>${btn('notif', 'In Android einschalten', 'txt', 'style="padding:0"')}</div>` : ''}${TIMER ? '' : '<p class="sm mut" style="margin-top:14px">Das Pausenende meldet sich nur, solange die App offen und der Bildschirm an ist.</p>'}</div>`,
});
Object.assign(A, {
  rs: d => {
    d = +d;
    if (!rest) return;
    const auf = view.stack.at(-1)?.t == 'timer';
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
});
