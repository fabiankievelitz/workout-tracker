import { settings } from '../core/settings.js';
import { formatTime } from '../core/format.js';
import { state, rest, save, setRest } from '../core/store.js';
import { exercise } from '../core/exercises.js';
import { itemGroup, restFor, restSeconds } from '../core/workout.js';
import { NATIVE_TIMER } from '../core/platform.js';
import { ACTIONS, DIALOGS } from './registry.js';
import { view } from './view.js';
import { $, mainEl, animate, objectId } from './dom.js';
import { button, dialogHead } from './parts.js';
import { backDialog, openDialog, renderDialog } from './dialog.js';
import { positionToast, showToast } from './toast.js';
import { render } from './page.js';
import { playBell, unlockAudio } from './sound.js';
import { checkAlarm, setNativeEnd, alarmsBlocked, syncTimer } from './rest-alarm.js';
import { gesture } from './gestures.js';

export function startRest(s, set) {
  setRest({ end: Date.now() + s * 1000, len: s, dt: set.dt });
  view.beeped = false;
  checkAlarm(1);
  unlockAudio();
}
/* Rest: a fixed bar at the bottom, the same on all pages. It is only built when the rest starts, after that only time and line move on */
export const restLeft = () => (rest ? Math.max(0, (rest.end - Date.now()) / 1000) : 0);
export const restShare = () => (rest ? Math.min(1, restLeft() / rest.len) : 0);
export function renderRest() {
  syncTimer();
  const r = $('#rest');
  if (!rest) {
    const f = r.contains(document.activeElement);
    r.innerHTML = '';
    if (f) mainEl.focus({ preventScroll: true });
    positionToast();
    return;
  }
  const isNew = !r.firstElementChild;
  if (isNew)
    r.innerHTML = `<div class="rest" role="group" aria-label="Pause"><i></i>${button('rs:-10', '−10', 'sec', 'aria-label="10 Sekunden weniger"')}<button class="zt" data-a="timer"><b role="timer" data-rt></b></button>${button('rs:10', '+10', 'sec', 'aria-label="10 Sekunden mehr"')}${button('rs:0', 'Überspringen', 'pri')}</div>`;
  updateRest();
  positionToast();
  if (!isNew) return;
  animate(r.firstElementChild, { transform: ['translateY(60%)', 'none'], opacity: [0, 1] });
  /* The bar takes space at the bottom, the set just completed should stay visible including RIR */
  const s = view.tab == 'train' && state.w?.items.flatMap(i => i.sets).find(s => s.dt && s.dt === rest.dt);
  if (s)
    (
      mainEl.querySelector(`[data-fk="r${objectId(s)}"]`) || mainEl.querySelector(`[data-fk="s${objectId(s)}"]`)
    )?.scrollIntoView({
      block: 'nearest',
    });
}
/* Remaining time in bar and dialog */
export function updateRest() {
  const t = formatTime(Math.ceil(restLeft())),
    p = $('.rest i'),
    o = $('#ring');
  document.querySelectorAll('[data-rt]').forEach(b => (b.textContent = t));
  if (p) p.style.transform = `scaleX(${restShare()})`;
  if (o) o.style.strokeDashoffset = 1 - restShare();
}
export let lastTick = 0;
export function restTick() {
  if (!rest) return;
  const s = restLeft(),
    n = Math.ceil(s);
  if (s > 0) {
    updateRest();
    if (n <= 2 && n != lastTick && !NATIVE_TIMER && settings.impuls) navigator.vibrate?.(30);
    lastTick = n;
    return;
  }
  lastTick = 0;
  if (!view.beeped) {
    view.beeped = true;
    playBell();
  }
  if (gesture) return; /* Redrawing would break off a running gesture */
  setRest(null);
  setNativeEnd(null);
  if (view.stack.at(-1)?.t == 'timer') backDialog();
  render();
  showToast('Pause vorbei, weiter geht es');
}
export function restLineHtml(it, i, j) {
  if (state.w.edit) return '';
  const s = it.sets[j],
    g = itemGroup(i),
    n = g.at(-1) == i || s.k == 'w' ? restSeconds(it, j) : 0;
  return n
    ? `<div class="rl" data-fk="p${objectId(s)}">${n != restFor(exercise(it.e)) ? `<span>${formatTime(n)}</span>` : ''}</div>`
    : '';
}
Object.assign(DIALOGS, {
  timer: () =>
    dialogHead('Pause') +
    `<div class="db"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="none" stroke="var(--soft)" stroke-width="7"/><circle id="ring" cx="50" cy="50" r="45" fill="none" stroke="var(--ac)" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:${1 - restShare()}"/></svg><div><b role="timer" data-rt>${formatTime(Math.ceil(restLeft()))}</b><span class="mut">von ${formatTime(rest?.len || 0)}</span></div></div>
 <div class="seg" style="background:none;gap:8px">${button('rs:-10', '−10 s')}${button('rs:10', '+10 s')}</div><div style="margin-top:8px">${button('rs:0', 'Überspringen', 'pri')}</div>${alarmsBlocked ? `<div class="tip" style="margin-top:14px"><p class="sm"><span>Benachrichtigungen sind aus. Bei gesperrtem Handy siehst du das Pausenende nicht.</span>${settings.glocke ? ' <span>Die Glocke kommt trotzdem.</span>' : ''}</p>${button('notif', 'In Android einschalten', 'txt', 'style="padding:0"')}</div>` : ''}${NATIVE_TIMER ? '' : '<p class="sm mut" style="margin-top:14px">Das Pausenende meldet sich nur, solange die App offen und der Bildschirm an ist.</p>'}</div>`,
});
Object.assign(ACTIONS, {
  rs: d => {
    d = +d;
    if (!rest) return;
    const isOpen = view.stack.at(-1)?.t == 'timer';
    if (d && rest.end + d * 1000 > Date.now()) {
      rest.end += d * 1000;
      rest.len = Math.max(rest.len + d, restLeft());
      if (isOpen) renderDialog();
    } else {
      setRest(null);
      if (isOpen) backDialog();
    }
    renderRest();
    save();
  },
  timer: () => rest && openDialog('timer'),
});
