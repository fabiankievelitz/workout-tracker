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
import { ein } from './core/settings.js';
import { EN } from './core/language.js';
import { iso, mmss } from './core/format.js';
import { NMAX } from './core/limits.js';
import { beiSpeichern, S, defekt, save } from './core/store.js';
import { exI, nextField } from './core/sets.js';
import { plan, tagV } from './core/plans.js';
import { editNeu, notizZu } from './core/workout.js';
import { impPlan } from './core/strong-import.js';
import { sichPlan } from './core/backup.js';
import { LOSE } from './core/platform.js';
import { A } from './ui/registry.js';
import { view } from './ui/view.js';
import { $, D } from './ui/dom.js';
import { back, open } from './ui/dialog.js';
import { toast } from './ui/toast.js';
import { render } from './ui/page.js';
import { kLaden, kTipp, kWahl } from './ui/figure.js';
import { key } from './ui/number-pad.js';
import { alarm } from './ui/rest-alarm.js';
import { restTick } from './ui/rest-bar.js';
import { wach } from './ui/screen-on.js';
import { lib } from './pages/library.js';
import { doppelt } from './pages/own-exercise.js';
import { impNeu } from './pages/import.js';

beiSpeichern(ok => {
  $('#voll').hidden = ok;
});
document.addEventListener('visibilitychange', () => {
  wach();
  if (S.w && document.visibilityState == 'visible') alarm();
});
if (S.w) alarm();
/* Back button on Android: true if the app itself closed something */
window.appBack = () => {
  if (view.stack.length) {
    back();
    return true;
  }
  if (view.pad) {
    view.pad = null;
    render();
    return true;
  }
  if (view.tab != 'train') {
    A.tab('train');
    return true;
  }
  if (S.w?.edit) {
    editNeu() ? open('weg') : A.editx();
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
        Enter: nextField(exI(view.pad.it), view.pad.f) ? 'next' : 'ok',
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
    if (view.tab == 'train' && S.w) render();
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
    const y = view.imp.N[x.dataset.imp],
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
      view.imp.lang[x.dataset.dauer].w.dur = v;
      view.imp.dw = -1;
    }
    impNeu();
    return;
  }
  if (x.id != 'impf' || !x.files[0]) return;
  const f = x.files[0];
  try {
    const s = await f.text();
    if (/^\s*[{[]/.test(s)) {
      view.sich = sichPlan(s);
      open('sich');
    } else {
      view.imp = impPlan(s);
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
  view.fv = !e.detail;
  if (!b.closest('#toast')) {
    if (D.open && view.stack.length) view.stack.at(-1).fok = b.dataset.a;
    else view.fok = b.dataset.a;
  }
  const [a, ...r] = b.dataset.a.split(':');
  A[a](...r);
});
let ntT;
document.addEventListener('input', e => {
  const t = e.target;
  if ('note' in t.dataset) {
    const h = notizZu(view.stack.at(-1)?.id);
    if (h) h.note = t.value;
    clearTimeout(ntT);
    ntT = setTimeout(save, 400);
  }
  if (t.id == 'nn') $('#nd').innerHTML = doppelt(t.value, view.stack.at(-1)?.id);
  if (t.id == 'q') {
    view.q = t.value;
    $(view.stack.length ? '#dlg #lib' : '#main #lib').innerHTML = lib(!!view.stack.length);
  }
});
setInterval(() => {
  if (S.w && $('#clock')) $('#clock').textContent = mmss((Date.now() - S.w.t) / 1000);
  if (view.sw && $('#swt')) $('#swt').textContent = mmss((Date.now() - view.sw.t) / 1000);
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
    view.einr = true;
    open('start');
  }
});
