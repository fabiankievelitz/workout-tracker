import { clone, nachTag } from '../core/format.js';
import { S } from '../core/store.js';
import { editItem, editNeu, editSets } from '../core/workout.js';
import { A } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $, D, M } from '../ui/dom.js';
import { sheet, shut } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { stopSw } from '../ui/set-actions.js';

export function editEnd(w) {
  view.pick.clear();
  view.tab = w.von?.tab || 'hist';
  if (!w.von) view.hs = 'wo';
  view.stack = w.von?.stack || [];
  render();
  sheet();
  if (w.von && D.open) D.querySelector('.db').scrollTop = w.von.y;
}
Object.assign(A, {
  /* i = number of the exercise when coming from the history of an exercise. von remembers what was open, afterwards it goes back there */
  edit: (id, i) => {
    const h = S.hist.find(x => x.id == id),
      von =
        i != null ? { tab: view.tab, stack: clone(view.stack), y: D.querySelector('.db')?.scrollTop || 0 } : undefined;
    if (S.w?.edit) {
      shut();
      view.tab = 'train';
      render();
      toast('Erst die offene Bearbeitung speichern oder abbrechen');
      return;
    }
    view.undo = null;
    $('#toast').hidden = true;
    stopSw();
    view.pick.clear();
    S.w = {
      t: Date.now(),
      edit: id,
      d: h.d,
      dur: h.dur,
      items: h.items.map(editItem),
      act: i != null ? +i : null,
      park: S.w,
      von,
    };
    view.tab = 'train';
    shut();
    render();
    M.scrollTop = 0;
    if (i > 0) $(`[data-it="${i}"]`)?.scrollIntoView({ block: 'start' });
  },
  edits: () => {
    stopSw();
    const w = S.w,
      items = w.items.map(i => ({ e: i.e, sets: editSets(i) })).filter(i => i.sets.length);
    if (!items.length) {
      toast('Ein Workout braucht mindestens einen Satz');
      return;
    }
    let h = S.hist.find(x => x.id == w.edit);
    const alt = h && clone(h);
    if (!h) S.hist.push((h = { id: w.edit }));
    Object.assign(h, { d: w.d, dur: w.dur, items });
    S.hist.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    S.w = w.park || null;
    view.pad = null;
    editEnd(w);
    toast(
      'Änderungen gespeichert',
      alt &&
        (() => {
          Object.assign(h, alt);
          S.hist.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
        }),
    );
  },
  wdel: () => {
    stopSw();
    const w = S.w,
      h = S.hist.find(x => x.id == w.edit);
    S.hist = S.hist.filter(x => x != h);
    S.w = w.park || null;
    view.pad = null;
    editEnd({});
    toast(
      'Workout gelöscht',
      h &&
        (() => {
          S.hist.push(h);
          S.hist.sort(nachTag);
        }),
    );
  },
  editx: () => {
    stopSw();
    const w = S.w,
      neu = editNeu();
    S.w = w.park || null;
    view.pad = null;
    editEnd(w);
    if (neu)
      toast('Änderungen verworfen', () => {
        S.w = w;
        view.tab = 'train';
        shut();
      });
  },
});
