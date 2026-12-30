import { GROUPS } from '../data/muscles.js';
import { GEAR_NAMES } from '../data/equipment.js';
import { TYPES } from '../data/labels.js';
import { EN, groupName } from '../core/language.js';
import { escapeHtml } from '../core/format.js';
import { MAX_NAME } from '../core/limits.js';
import { state } from '../core/store.js';
import { HOLD_VARIANTS, allExercises, isUsed } from '../core/exercises.js';
import { foldText } from '../core/search.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { clearSearch, view } from '../ui/view.js';
import { $ } from '../ui/dom.js';
import { button, dialogHead } from '../ui/parts.js';
import { backDialog, openDialog, renderDialog } from '../ui/dialog.js';
import { showToast } from '../ui/toast.js';
import { render } from '../ui/page.js';

/* Hint about an identical name, blocks nothing */
export function findDuplicate(n, id) {
  const f = s =>
      foldText(s)
        .n.replace(/[^a-z0-9]+/g, ' ')
        .trim(),
    x = f(n),
    e = x && allExercises().find(o => o.id != id && (f(o.n) == x || (EN && f(EN.t(o.n)) == x)));
  if (!e) return '';
  const N = escapeHtml(EN ? EN.t(e.n) : e.n);
  return e.weg
    ? `<p style="margin-top:6px">„${N}“ gibt es schon, ist aber ausgeblendet.</p>${button('oshow:' + e.id, 'Wieder einblenden', 'txt', 'style="padding:0"')}`
    : `<p style="margin-top:6px">„${N}“ gibt es schon.</p>`;
}
Object.assign(DIALOGS, {
  new: ({ id }) => {
    const e = state.own.find(o => o.id == id),
      da = e && isUsed(id),
      n = (e ? e.n : view.query.trim()).slice(0, MAX_NAME),
      w = (a, b) => (a == b ? 'selected' : '');
    return (
      dialogHead(e ? 'Übung bearbeiten' : 'Eigene Übung') +
      `<div class="db"><p class="sm mut">Name</p><input class="in" id="nn" maxlength="${MAX_NAME}" aria-label="Name" value="${escapeHtml(n)}"><div id="nd" class="sm" role="status">${findDuplicate(n, id)}</div><p class="sm mut" style="margin-top:12px">Was wird erfasst?</p><select class="in" id="nt" aria-label="Was wird erfasst?" ${da ? 'disabled' : ''}>${Object.entries(
        TYPES,
      )
        .map(([k, l]) => `<option value="${k}" ${w(k, e?.t)}>${l}</option>`)
        .join(
          '',
        )}</select>${da ? '<p class="sm mut" style="margin-top:4px">Fest, weil die Übung schon in Workouts vorkommt.</p>' : ''}<p class="sm mut" style="margin-top:12px">Gruppe</p><select class="in" id="ng" aria-label="Gruppe">${GROUPS.map(g => `<option value="${g}" ${w(g, e ? e.g : view.group)}>${groupName(g)}</option>`).join('')}</select><p class="sm mut" style="margin-top:12px">Gerät</p><select class="in" id="nk" aria-label="Gerät"><option value="">Keine Angabe</option>${Object.entries(
        GEAR_NAMES,
      )
        .map(([k, l]) => `<option value="${k}" ${w(k, e?.k)}>${l}</option>`)
        .join(
          '',
        )}</select><label class="row" style="min-height:48px;margin-top:8px"><input type="checkbox" id="nu" ${e?.uni ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--ac)">Links und rechts getrennt</label></div><div class="df">${button('create', e ? 'Speichern' : 'Anlegen', 'pri')}${e && !(da && e.weg) ? button('odel:' + id, da ? 'Übung ausblenden' : 'Übung löschen', 'txt', 'style="width:100%;margin-top:6px;color:var(--del)"') + (da ? '<p class="sm mut" style="text-align:center">Alte Workouts und der Verlauf bleiben.</p>' : '') : ''}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  new: id => openDialog('new', id ? { id } : {}),
  odel: id => {
    const e = state.own.find(o => o.id == id),
      da = isUsed(id);
    view.picked.delete(id);
    if (da) e.weg = 1;
    else state.own = state.own.filter(o => o != e);
    view.stack.splice(-2);
    renderDialog();
    render();
    showToast(da ? 'Übung ausgeblendet' : 'Übung gelöscht', () => {
      if (da) delete e.weg;
      else state.own.push(e);
    });
  },
  oshow: id => {
    delete state.own.find(o => o.id == id).weg;
    view.stack.at(-1).t == 'new' ? backDialog() : renderDialog();
    render();
    showToast('Übung wieder in der Auswahl');
  },
  create: () => {
    const n = $('#nn').value.trim().slice(0, MAX_NAME);
    if (!n) {
      $('#nn').focus();
      return;
    }
    const t = $('#nt').value,
      uni = $('#nu').checked && !['cardio', 'jump'].includes(t) ? 1 : 0,
      z0 = t == 'iso' ? [30, 60] : [8, 12],
      e = state.own.find(o => o.id == view.stack.at(-1).id);
    if (e) {
      Object.assign(e, { n, g: $('#ng').value, k: $('#nk').value, uni, ...(t != e.t && { t, z: z0 }) });
      HOLD_VARIANTS.delete(e);
      backDialog();
      render();
      return;
    }
    const id = 'o' + Date.now();
    state.own.push({ id, n, g: $('#ng').value, k: $('#nk').value, t, uni, z: z0, st: 2.5, tips: [], v: [] });
    clearSearch();
    const z = view.stack.at(-2)?.swap,
      single = view.stack.at(-2)?.lose;
    if (((state.w && view.tab == 'train') || view.stack.at(-2)?.tag) && z == null) view.picked.add(id);
    backDialog();
    if (z != null || single) ACTIONS.tog(id);
    else render();
  },
});
