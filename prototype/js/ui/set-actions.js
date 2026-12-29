import { ein } from '../core/settings.js';
import { umSt } from '../core/units.js';
import { S, rest, setRest } from '../core/store.js';
import { ex, load } from '../core/exercises.js';
import { eachKg, exI, loadSig, mkSet } from '../core/sets.js';
import { lastE } from '../core/stats.js';
import { naechst, rundG, vorrat } from '../core/equipment.js';
import { doneN, group, openS, restSec } from '../core/workout.js';
import { view } from './view.js';
import { toast } from './toast.js';
import { render } from './page.js';
import { startRest } from './rest-bar.js';

export function check(i, j) {
  const w = S.w,
    it = w.items[i],
    e = ex(it.e),
    s = it.sets[j];
  w.act = i;
  view.pad = null;
  if (view.sw?.s == s) stopSw();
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
  view.lastSet = s;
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
export function setKind(it, j, k) {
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
  if (p && p == view.lastSet && p.done && !S.w.edit) {
    if (k == 'd') setRest(null);
    if (k == 'p') startRest(15, p);
  }
}
export function delSet(it, s) {
  const j = it.sets.indexOf(s);
  if (j < 0) return;
  if (view.sw?.s == s) view.sw = null;
  it.sets.splice(j, 1);
  render();
  toast('Satz gelöscht', () => it.sets.splice(j, 0, s));
}
export function stopSw() {
  if (!view.sw) return;
  view.sw.s[view.sw.f] = Math.max(1, Math.round((Date.now() - view.sw.t) / 1000));
  view.sw = null;
}
