import { settings } from '../core/settings.js';
import { addStep } from '../core/units.js';
import { state, rest, setRest } from '../core/store.js';
import { exercise, hasLoad } from '../core/exercises.js';
import { eachKg, itemExercise, loadKey, makeSet } from '../core/sets.js';
import { lastFor } from '../core/stats.js';
import { nextLoad, roundLoad, availableLoads } from '../core/equipment.js';
import { countDone, itemGroup, hasOpenSets, restSeconds } from '../core/workout.js';
import { view } from './view.js';
import { showToast } from './toast.js';
import { render } from './page.js';
import { startRest } from './rest-bar.js';

export function toggleSet(i, j) {
  const w = state.w,
    it = w.items[i],
    e = exercise(it.e),
    s = it.sets[j];
  w.act = i;
  view.pad = null;
  if (view.stopwatch?.s == s) stopStopwatch();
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
      if (y.ask) settings.rir = 1;
      delete y.ask;
    }),
  );
  if (hasLoad(e) && s.k != 'w') s.ask = 1;
  view.lastSet = s;
  /* A changed weight also applies to following sets that nobody has adjusted yet */
  if (s.k == 'a' && s.kg != null && loadKey(s) != s.kg0) {
    it.sets.slice(j + 1).forEach(x => {
      if (!x.done && x.k == 'a' && loadKey(x) == x.kg0) {
        x.kg = s.kg;
        if (s.kgR != null) x.kgR = s.kgR;
        x.kg0 = loadKey(x);
      }
    });
    s.kg0 = loadKey(s);
  }
  if (w.edit) return;
  const nx = it.sets[j + 1],
    k = nx && !nx.done ? nx.k : '';
  let sec = restSeconds(it, j);
  if (s.k != 'w' && k != 'd' && k != 'p') {
    const o = itemGroup(i).find(x => x != i && hasOpenSets(w.items[x]) && countDone(w.items[x]) < countDone(it));
    if (o != null) {
      sec = 0;
      showToast('Ohne Pause weiter: ' + exercise(w.items[o].e).n);
    }
  }
  if (sec) startRest(sec, s);
  else setRest(null);
}
export function setKind(it, j, k) {
  const e = itemExercise(it),
    s = it.sets[j],
    p = it.sets[j - 1];
  if (s.k == k) return;
  s.k = k;
  delete s.ask;
  if (s.done) return;
  const src =
      it.sets.slice(0, j).findLast(x => x.k == 'a') ||
      it.sets.find(x => x != s && x.k == 'a') ||
      lastFor(e)?.sets.find(x => x.k == 'a') ||
      s,
    n = makeSet(e, k == 'd' && p && p.k != 'w' ? p : src, k);
  if (k == 'w') eachKg(n, v => (e.t == 'bw' ? 0 : roundLoad(e, v / 2, 2.5)));
  if (k == 'd')
    eachKg(n, v =>
      e.t == 'bw' ? (availableLoads(e) ? nextLoad(e, v, -10) : addStep(v, -10)) : roundLoad(e, v * 0.8, e.st || 2.5, v),
    );
  if (k == 'p') for (const f of ['r', 'rR', 'rT', 'rW']) if (n[f] != null) n[f] = 3;
  Object.assign(s, n, { kg0: loadKey(n) });
  if (p && p == view.lastSet && p.done && !state.w.edit) {
    if (k == 'd') setRest(null);
    if (k == 'p') startRest(15, p);
  }
}
export function delSet(it, s) {
  const j = it.sets.indexOf(s);
  if (j < 0) return;
  if (view.stopwatch?.s == s) view.stopwatch = null;
  it.sets.splice(j, 1);
  render();
  showToast('Satz gelöscht', () => it.sets.splice(j, 0, s));
}
export function stopStopwatch() {
  if (!view.stopwatch) return;
  view.stopwatch.s[view.stopwatch.f] = Math.max(1, Math.round((Date.now() - view.stopwatch.t) / 1000));
  view.stopwatch = null;
}
