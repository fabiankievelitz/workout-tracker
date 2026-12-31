import { daysAgo, escapeHtml } from '../core/format.js';
import { KG, toKg } from '../core/units.js';
import { baseId, canHold, exercise } from '../core/exercises.js';
import { state } from '../core/store.js';
import { baseField, fieldText, isWhole, makeSet } from '../core/sets.js';
import { sessionsOf } from '../core/stats.js';
import { addLoose, looseFields, looseStart, looseText, looseToday, repeatLoose } from '../core/loose.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { clearSearch, view } from '../ui/view.js';
import { $, dialogEl } from '../ui/dom.js';
import { button, dialogHead } from '../ui/parts.js';
import { closeDialogs, openDialog, renderDialog } from '../ui/dialog.js';
import { showToast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { thumb } from '../ui/photos.js';
import { lowestValue, stepValue } from '../ui/number-pad.js';

/* Single sets without a workout. The choice stands above the exercises as long as the workout is empty. s = the open list, s.leer = the empty workout put aside */
export const looseChoice = s =>
  s.leer || (state.w && !state.w.edit && !state.w.items.length && !state.w.note?.trim() && s.swap == null && !s.tag)
    ? `<div class="seg" role="group" aria-label="Wie trainierst du?" style="margin-bottom:12px">${[
        ['Workout am Stück', 0],
        ['Sätze über den Tag', 1],
      ]
        .map(([t, l]) => button('amtag:' + l, t, '', `aria-pressed="${!!s.lose == !!l}"`))
        .join('')}</div>`
    : '';
/* After the first set of a day the start page lists the exercises of today */
export function looseSection() {
  const h = looseToday();
  return h
    ? `<div class="row sp" style="margin:24px 0 4px"><h2 style="margin:0">Heute</h2>${button('lose', '+ Andere Übung', 'txt')}</div><div class="vl">${h.items
        .map((it, i) => {
          const e = exercise(it.e);
          return `<div class="li">${thumb(e)}<button class="grow" data-a="edit:${h.id}:${i}"><b>${escapeHtml(e.n)}</b><br><span class="sm mut">${looseText(
            it,
          )
            .map(t => `<span>${t}</span>`)
            .join(
              ' · ',
            )}</span></button>${button('nochein:' + i, '+', 'sec plus', 'aria-label="Gleichen Satz noch einmal eintragen"')}</div>`;
        })
        .join('')}</div>`
    : '';
}
const labelOf = (e, [f, u]) =>
  e.teile && baseField(f) == 'r'
    ? e.teile[['r', 'rT', 'rW'].indexOf(f)]
    : f == 'kg'
      ? `${e.t == 'wr' ? 'Gewicht' : 'Zusatzgewicht'} in ${KG}`
      : (f == 'r' ? 'Wiederholungen' : f == 's' ? 'Haltezeit in Sekunden' : u) + (e.uni && f != 'h' ? ' je Seite' : '');
/* A new value, the right side follows the left one */
const setValue = (s, f, v) => {
  s[f] = v;
  if (s[f + 'R'] != null) s[f + 'R'] = v;
};
const saved = (it, undo) => showToast(`Satz ${it.sets.length} eingetragen: ${exercise(it.e).n}`, undo);
Object.assign(DIALOGS, {
  satz: ({ id, s }) => {
    const e = exercise(id);
    return (
      dialogHead(escapeHtml(e.n)) +
      `<div class="db plates">${looseFields(e)
        .map(x => {
          const l = labelOf(e, x),
            f = x[0];
          return `<span class="lab">${l}</span><div class="row">${button(`satzp:${f}:-1`, '−', 'sec', 'aria-label="verringern"')}<input class="in" inputmode="decimal" autocomplete="off" maxlength="7" data-satz="${f}" aria-label="${l}" value="${fieldText(s, f)}">${button(`satzp:${f}:1`, '+', 'sec', 'aria-label="erhöhen"')}</div>`;
        })
        .join(
          '',
        )}${canHold(e) ? button('satzh', e.halt ? 'Ohne Halten' : 'Mit Halten (Iso)', 'txt', 'style="padding:0"') : ''}</div><div class="df">${button('satzok', 'Satz speichern', 'pri')}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  lose: () => {
    clearSearch();
    view.picked.clear();
    openDialog('pick', { lose: 1 });
  },
  amtag: l => {
    const s = view.stack.at(-1);
    if (!!s.lose == !!+l) return;
    if (+l) Object.assign(s, { lose: 1, leer: state.w });
    state.w = +l ? null : s.leer;
    if (!+l) {
      delete s.lose;
      delete s.leer;
    }
    view.picked.clear();
    render();
    renderDialog();
  },
  /* The message about the set before would cover the fields */
  satz: id => {
    view.undo = null;
    $('#toast').hidden = true;
    openDialog('satz', { id, s: looseStart(exercise(id)) });
  },
  satzp: (f, n) => {
    const { id, s } = view.stack.at(-1);
    setValue(s, f, stepValue(exercise(id), s[f], f, +n));
    renderDialog();
  },
  /* With and without holds have their own last values */
  satzh: () => {
    const t = view.stack.at(-1),
      e = exercise(t.id.endsWith('~h') ? baseId(t.id) : t.id + '~h');
    t.s = sessionsOf(e.id).length ? looseStart(e) : makeSet(e, t.s);
    t.id = e.id;
    renderDialog();
  },
  satzok: () => {
    const { id, s } = view.stack.at(-1),
      { it, undo } = addLoose(id, s);
    closeDialogs();
    render();
    saved(it, undo);
  },
  nochein: i => {
    const r = repeatLoose(+i);
    render();
    if (r) saved(r.it, r.undo);
  },
});
/* Typed values count at once, leaving the field shows what was understood */
dialogEl.addEventListener('input', ({ target: t }) => {
  const f = t.dataset.satz,
    v = parseFloat(t.value.replace(',', '.').replace('−', '-'));
  if (!f || isNaN(v)) return;
  const { id, s } = view.stack.at(-1),
    x = isWhole(f) ? Math.round(v) : Math.round(v * 100) / 100;
  setValue(s, f, Math.max(lowestValue(exercise(id), f), Math.min(9999, baseField(f) == 'kg' ? toKg(x) : x)));
});
dialogEl.addEventListener('change', ({ target: t }) => {
  if (t.dataset.satz) t.value = fieldText(view.stack.at(-1).s, t.dataset.satz);
});
/* "Today" is a new one after midnight, the app often stays open in the background */
let day = daysAgo(0);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState != 'visible' || day == daysAgo(0)) return;
  day = daysAgo(0);
  if (!view.stack.length && !view.pad) render();
});
