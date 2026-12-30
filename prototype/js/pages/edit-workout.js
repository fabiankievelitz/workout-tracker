import { clone, byDate } from '../core/format.js';
import { state } from '../core/store.js';
import { editItem, editChanged, editSets } from '../core/workout.js';
import { ACTIONS } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $, dialogEl, mainEl } from '../ui/dom.js';
import { renderDialog, closeDialogs } from '../ui/dialog.js';
import { showToast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { stopStopwatch } from '../ui/set-actions.js';

export function endEdit(w) {
  view.picked.clear();
  view.tab = w.von?.tab || 'hist';
  if (!w.von) view.historyView = 'wo';
  view.stack = w.von?.stack || [];
  render();
  renderDialog();
  if (w.von && dialogEl.open) dialogEl.querySelector('.db').scrollTop = w.von.y;
}
Object.assign(ACTIONS, {
  /* i = number of the exercise when coming from the history of an exercise. from remembers what was open, afterwards it goes back there */
  edit: (id, i) => {
    const h = state.hist.find(x => x.id == id),
      from =
        i != null
          ? { tab: view.tab, stack: clone(view.stack), y: dialogEl.querySelector('.db')?.scrollTop || 0 }
          : undefined;
    if (state.w?.edit) {
      closeDialogs();
      view.tab = 'train';
      render();
      showToast('Erst die offene Bearbeitung speichern oder abbrechen');
      return;
    }
    view.undo = null;
    $('#toast').hidden = true;
    stopStopwatch();
    view.picked.clear();
    state.w = {
      t: Date.now(),
      edit: id,
      d: h.d,
      dur: h.dur,
      ...(h.lose && { lose: 1 }),
      items: h.items.map(editItem),
      act: i != null ? +i : null,
      park: state.w,
      von: from,
    };
    view.tab = 'train';
    closeDialogs();
    render();
    mainEl.scrollTop = 0;
    if (i > 0) $(`[data-it="${i}"]`)?.scrollIntoView({ block: 'start' });
  },
  edits: () => {
    stopStopwatch();
    const w = state.w,
      items = w.items.map(i => ({ e: i.e, sets: editSets(i) })).filter(i => i.sets.length);
    if (!items.length) {
      showToast(w.lose ? 'Ein Eintrag braucht mindestens einen Satz' : 'Ein Workout braucht mindestens einen Satz');
      return;
    }
    let h = state.hist.find(x => x.id == w.edit);
    const before = h && clone(h);
    if (!h) state.hist.push((h = { id: w.edit, ...(w.lose && { lose: 1 }) }));
    Object.assign(h, { d: w.d, ...(!w.lose && { dur: w.dur }), items });
    state.hist.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    state.w = w.park || null;
    view.pad = null;
    endEdit(w);
    showToast(
      'Änderungen gespeichert',
      before &&
        (() => {
          Object.assign(h, before);
          state.hist.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
        }),
    );
  },
  wdel: () => {
    stopStopwatch();
    const w = state.w,
      h = state.hist.find(x => x.id == w.edit);
    state.hist = state.hist.filter(x => x != h);
    state.w = w.park || null;
    view.pad = null;
    endEdit(w);
    showToast(
      w.lose ? 'Eintrag gelöscht' : 'Workout gelöscht',
      h &&
        (() => {
          state.hist.push(h);
          state.hist.sort(byDate);
        }),
    );
  },
  editx: () => {
    stopStopwatch();
    const w = state.w,
      changed = editChanged();
    state.w = w.park || null;
    view.pad = null;
    endEdit(w);
    if (changed)
      showToast('Änderungen verworfen', () => {
        state.w = w;
        view.tab = 'train';
        closeDialogs();
      });
  },
});
