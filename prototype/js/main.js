import './data/exercises.js';
import './data/muscles.js';
import './data/equipment.js';
import './data/labels.js';
import './data/plans.js';
import './data/progressions.js';
import './data/strong-names.js';
import './data/release.js';
import './core/units.js';
import './core/exercises.js';
import './core/stats.js';
import './core/muscle-load.js';
import './core/equipment.js';
import './core/week.js';
import './core/search.js';
import './ui/icons.js';
import './ui/parts.js';
import './ui/theme.js';
import './ui/offline.js';
import './ui/photos.js';
import './ui/photo-viewer.js';
import './ui/muscle-load.js';
import './ui/chart.js';
import './ui/sound.js';
import './ui/files.js';
import './ui/set-actions.js';
import './ui/set-row.js';
import './ui/workout-cards.js';
import './ui/gestures.js';
import './pages/start.js';
import './pages/week.js';
import './pages/workout.js';
import './pages/edit-workout.js';
import './pages/history.js';
import './pages/body.js';
import './pages/exercise.js';
import './pages/plans.js';
import './pages/settings.js';
import './pages/setup.js';
import './pages/note.js';
import './pages/loose.js';
import { settings } from './core/settings.js';
import { EN } from './core/language.js';
import { isoDate, formatTime } from './core/format.js';
import { MAX_NAME } from './core/limits.js';
import { onSave, state, damaged, save } from './core/store.js';
import { itemExercise, nextField } from './core/sets.js';
import { findPlan, findTemplate } from './core/plans.js';
import { editChanged, noteTarget } from './core/workout.js';
import { planImport } from './core/strong-import.js';
import { planRestore } from './core/backup.js';
import { IOS_BROWSER } from './core/platform.js';
import { ACTIONS } from './ui/registry.js';
import { view } from './ui/view.js';
import { $, dialogEl } from './ui/dom.js';
import { backDialog, openDialog } from './ui/dialog.js';
import { showToast } from './ui/toast.js';
import { render } from './ui/page.js';
import { loadBody, tapBody, selectMuscle } from './ui/figure.js';
import { pressKey } from './ui/number-pad.js';
import { checkAlarm } from './ui/rest-alarm.js';
import { restTick } from './ui/rest-bar.js';
import { keepAwake } from './ui/screen-on.js';
import { libraryList } from './pages/library.js';
import { findDuplicate } from './pages/own-exercise.js';
import { refreshImport } from './pages/import.js';

onSave(ok => {
  $('#voll').hidden = ok;
});
document.addEventListener('visibilitychange', () => {
  keepAwake();
  if (state.w && document.visibilityState == 'visible') checkAlarm();
});
if (state.w) checkAlarm();
/* Back button on Android: true if the app itself closed something */
window.appBack = () => {
  const menu = $('.sortm:popover-open');
  if (menu) {
    menu.hidePopover();
    return true;
  }
  if (view.stack.length) {
    backDialog();
    return true;
  }
  if (view.pad) {
    view.pad = null;
    render();
    return true;
  }
  if (view.tab != 'train') {
    ACTIONS.tab('train');
    return true;
  }
  if (state.w?.edit) {
    editChanged() ? openDialog('weg') : ACTIONS.editx();
    return true;
  }
  return false;
};
document.addEventListener('keydown', e => {
  if (!view.pad || view.stack.length || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = /^\d$/.test(e.key)
    ? e.key
    : {
        ',': 'c',
        '.': 'c',
        Backspace: 'bs',
        Escape: 'hide',
        '+': 'up',
        '-': 'dn',
        Enter: nextField(itemExercise(view.pad.it), view.pad.f) ? 'next' : 'ok',
      }[e.key];
  if (k) {
    e.preventDefault();
    pressKey(k);
  }
});
document.addEventListener('change', async e => {
  const x = e.target;
  if (x.dataset.pn) {
    const [p, t] = x.dataset.pn.split(':'),
      o = t ? findTemplate(p, t) : findPlan(p),
      n = x.value.trim().slice(0, MAX_NAME);
    if (o && n) {
      o.n = n;
      render();
      if ($('#dt')) $('#dt').textContent = n;
    } else if (o) x.value = o.n;
    return;
  }
  if (x.dataset.ein) {
    settings[x.dataset.ein] = x.type == 'checkbox' ? x.checked : +x.value;
    save();
    keepAwake();
    if (view.tab == 'train' && state.w) render();
    return;
  }
  if (x.dataset.ed && state.w?.edit) {
    const v =
      x.dataset.ed == 'd'
        ? x.value && x.value <= isoDate(new Date())
          ? x.value
          : ''
        : Math.round(+x.value.replace(',', '.'));
    if (v && (x.dataset.ed == 'd' || v > 0)) state.w[x.dataset.ed] = v;
    x.value = state.w[x.dataset.ed];
    save();
    return;
  }
  if (x.dataset.imp) {
    const y = view.imported.N[x.dataset.imp],
      v = x.value;
    if (v == '?') y.w = undefined;
    else {
      y.ziel = v == '!' ? '' : v;
      y.weg = v == '!' ? 1 : undefined;
      y.mod = '';
      if (y.opt) y.w = -1;
    }
    refreshImport();
    return;
  }
  if (x.dataset.dauer) {
    const v = Math.round(+x.value.replace(',', '.'));
    if (v > 0) {
      view.imported.lang[x.dataset.dauer].w.dur = v;
      view.imported.dw = -1;
    }
    refreshImport();
    return;
  }
  if (x.id != 'impf' || !x.files[0]) return;
  const f = x.files[0];
  try {
    const s = await f.text();
    if (/^\s*[{[]/.test(s)) {
      view.backup = planRestore(s);
      openDialog('sich');
    } else {
      view.imported = planImport(s);
      openDialog('imp');
    }
  } catch (e) {
    /* Own messages are Error, everything else means: file built in an unexpected way */ showToast(
      e.constructor == Error ? e.message : 'Die Datei ist beschädigt oder unvollständig. Nichts wurde übernommen.',
    );
  }
  x.value = '';
});
document.addEventListener('click', e => {
  const k = e.target.closest('[data-karte]');
  if (k) {
    selectMuscle(k, tapBody(k, e.clientX, e.clientY));
    return;
  }
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  view.focusVisible = !e.detail;
  if (!b.closest('#toast')) {
    if (dialogEl.open && view.stack.length) view.stack.at(-1).fok = b.dataset.a;
    else view.focusKey = b.dataset.a;
  }
  const [a, ...r] = b.dataset.a.split(':');
  ACTIONS[a](...r);
});
let noteTimer;
document.addEventListener('input', e => {
  const t = e.target;
  if ('note' in t.dataset) {
    const h = noteTarget(view.stack.at(-1)?.id);
    if (h) h.note = t.value;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(save, 400);
  }
  if (t.id == 'nn') $('#nd').innerHTML = findDuplicate(t.value, view.stack.at(-1)?.id);
  if (t.id == 'q') {
    view.query = t.value;
    $(view.stack.length ? '#dlg #lib' : '#main #lib').innerHTML = libraryList(!!view.stack.length);
  }
});
setInterval(() => {
  if (state.w && $('#clock')) $('#clock').textContent = formatTime((Date.now() - state.w.t) / 1000);
  if (view.stopwatch && $('#swt')) $('#swt').textContent = formatTime((Date.now() - view.stopwatch.t) / 1000);
  restTick();
}, 250);
render();
EN?.an();
try {
  const open = sessionStorage.getItem('opt');
  sessionStorage.removeItem('opt');
  open?.split(',').forEach(t => openDialog(t));
} catch {}
addEventListener('DOMContentLoaded', () => {
  loadBody();
  if (
    !IOS_BROWSER &&
    !settings.fertig &&
    !view.stack.length &&
    !state.hist.length &&
    !state.bw.length &&
    !state.own.length &&
    !state.w &&
    !damaged
  ) {
    view.setup = true;
    openDialog('start');
  }
});
