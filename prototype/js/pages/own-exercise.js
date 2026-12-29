import { GR } from '../data/muscles.js';
import { GRT } from '../data/equipment.js';
import { TYPES } from '../data/labels.js';
import { EN } from '../core/language.js';
import { esc } from '../core/format.js';
import { NMAX } from '../core/limits.js';
import { S } from '../core/store.js';
import { HALT, all, benutzt } from '../core/exercises.js';
import { falten } from '../core/search.js';
import { A, DLG } from '../ui/registry.js';
import { leer, view } from '../ui/view.js';
import { $ } from '../ui/dom.js';
import { btn, head } from '../ui/parts.js';
import { back, open, sheet } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { render } from '../ui/page.js';

/* Hint about an identical name, blocks nothing */
export function doppelt(n, id) {
  const f = s =>
      falten(s)
        .n.replace(/[^a-z0-9]+/g, ' ')
        .trim(),
    x = f(n),
    e = x && all().find(o => o.id != id && (f(o.n) == x || (EN && f(EN.t(o.n)) == x)));
  if (!e) return '';
  const N = esc(EN ? EN.t(e.n) : e.n);
  return e.weg
    ? `<p style="margin-top:6px">„${N}“ gibt es schon, ist aber ausgeblendet.</p>${btn('oshow:' + e.id, 'Wieder einblenden', 'txt', 'style="padding:0"')}`
    : `<p style="margin-top:6px">„${N}“ gibt es schon.</p>`;
}
Object.assign(DLG, {
  new: ({ id }) => {
    const e = S.own.find(o => o.id == id),
      da = e && benutzt(id),
      n = (e ? e.n : view.q.trim()).slice(0, NMAX),
      w = (a, b) => (a == b ? 'selected' : '');
    return (
      head(e ? 'Übung bearbeiten' : 'Eigene Übung') +
      `<div class="db"><p class="sm mut">Name</p><input class="in" id="nn" maxlength="${NMAX}" aria-label="Name" value="${esc(n)}"><div id="nd" class="sm" role="status">${doppelt(n, id)}</div><p class="sm mut" style="margin-top:12px">Was wird erfasst?</p><select class="in" id="nt" aria-label="Was wird erfasst?" ${da ? 'disabled' : ''}>${Object.entries(
        TYPES,
      )
        .map(([k, l]) => `<option value="${k}" ${w(k, e?.t)}>${l}</option>`)
        .join(
          '',
        )}</select>${da ? '<p class="sm mut" style="margin-top:4px">Fest, weil die Übung schon in Workouts vorkommt.</p>' : ''}<p class="sm mut" style="margin-top:12px">Gruppe</p><select class="in" id="ng" aria-label="Gruppe">${GR.map(g => `<option value="${g}" ${w(g, e ? e.g : view.grp)}>${g}</option>`).join('')}</select><p class="sm mut" style="margin-top:12px">Gerät</p><select class="in" id="nk" aria-label="Gerät"><option value="">Keine Angabe</option>${Object.entries(
        GRT,
      )
        .map(([k, l]) => `<option value="${k}" ${w(k, e?.k)}>${l}</option>`)
        .join(
          '',
        )}</select><label class="row" style="min-height:48px;margin-top:8px"><input type="checkbox" id="nu" ${e?.uni ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--ac)">Links und rechts getrennt</label></div><div class="df">${btn('create', e ? 'Speichern' : 'Anlegen', 'pri')}${e && !(da && e.weg) ? btn('odel:' + id, da ? 'Übung ausblenden' : 'Übung löschen', 'txt', 'style="width:100%;margin-top:6px;color:var(--del)"') + (da ? '<p class="sm mut" style="text-align:center">Alte Workouts und der Verlauf bleiben.</p>' : '') : ''}</div>`
    );
  },
});
Object.assign(A, {
  new: id => open('new', id ? { id } : {}),
  odel: id => {
    const e = S.own.find(o => o.id == id),
      da = benutzt(id);
    view.pick.delete(id);
    if (da) e.weg = 1;
    else S.own = S.own.filter(o => o != e);
    view.stack.splice(-2);
    sheet();
    render();
    toast(da ? 'Übung ausgeblendet' : 'Übung gelöscht', () => {
      if (da) delete e.weg;
      else S.own.push(e);
    });
  },
  oshow: id => {
    delete S.own.find(o => o.id == id).weg;
    view.stack.at(-1).t == 'new' ? back() : sheet();
    render();
    toast('Übung wieder in der Auswahl');
  },
  create: () => {
    const n = $('#nn').value.trim().slice(0, NMAX);
    if (!n) {
      $('#nn').focus();
      return;
    }
    const t = $('#nt').value,
      uni = $('#nu').checked && !['cardio', 'jump'].includes(t) ? 1 : 0,
      z0 = t == 'iso' ? [30, 60] : [8, 12],
      e = S.own.find(o => o.id == view.stack.at(-1).id);
    if (e) {
      Object.assign(e, { n, g: $('#ng').value, k: $('#nk').value, uni, ...(t != e.t && { t, z: z0 }) });
      HALT.delete(e);
      back();
      render();
      return;
    }
    const id = 'o' + Date.now();
    S.own.push({ id, n, g: $('#ng').value, k: $('#nk').value, t, uni, z: z0, st: 2.5, tips: [], v: [] });
    leer();
    const z = view.stack.at(-2)?.swap;
    if (((S.w && view.tab == 'train') || view.stack.at(-2)?.tag) && z == null) view.pick.add(id);
    back();
    if (z != null) A.tog(id);
    else render();
  },
});
