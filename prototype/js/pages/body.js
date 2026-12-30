import { MEASUREMENTS } from '../data/labels.js';
import { daysAgo, formatDate, formatNumber } from '../core/format.js';
import { shownUnit, toShown, toKg, formatSigned } from '../core/units.js';
import { state } from '../core/store.js';
import { effort } from '../core/muscle-load.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $ } from '../ui/dom.js';
import { button, dialogHead } from '../ui/parts.js';
import { backDialog, openDialog } from '../ui/dialog.js';
import { showToast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { muscleMap } from '../ui/muscle-load.js';
import { chart } from '../ui/chart.js';

/* Body weight or height: chart, entry for today, history to tap */
export function measureCard(k, txt) {
  const m = MEASUREMENTS[k],
    L = state[k] || [],
    R = L.slice().reverse(),
    n = view.showAllMeasures[k] ? R.length : 5;
  return `<div class="card"><h2 style="margin-top:0">${m.n}</h2>${
    L.length > 1 || k == 'bw'
      ? chart(
          L.map(x => ({ d: x.d, v: x[m.f] })),
          m.f,
          k,
        )
      : ''
  }<div class="row" style="margin-top:8px"><input class="in" id="${k}in" inputmode="decimal" placeholder="Heute in ${shownUnit(m.f)}" aria-label="${m.n} heute in ${shownUnit(m.f)}">${button('mheute:' + k, 'Eintragen')}</div>
 ${R.slice(0, n)
   .map((x, i) => {
     const v = R[i + 1],
       u = v ? Math.round((toShown(x[m.f], m.f) - toShown(v[m.f], m.f)) * 10) / 10 : 0;
     return `<button class="li" data-a="mess:${k}:${x.d}"><span class="grow">${formatDate(x.d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>${u ? `<span class="sm mut">${formatSigned(u)}</span>` : ''}<b>${formatNumber(toShown(x[m.f], m.f))} ${shownUnit(m.f)}</b></button>`;
   })
   .join('')}
 <div class="row sp">${button('mess:' + k, 'Anderer Tag', 'txt')}${R.length > 5 ? button('malle:' + k, view.showAllMeasures[k] ? 'Weniger anzeigen' : `Alle ${R.length} anzeigen`, 'txt') : ''}</div>${txt ? `<p class="sm mut" style="margin-top:6px">${txt}</p>` : ''}</div>`;
}
/* Set the value for a day, before is the day of the edited entry. An existing entry on the same day is replaced */
export function setMeasure(k, d, raw, before) {
  const m = MEASUREMENTS[k],
    w = Math.round(parseFloat(String(raw).replace(',', '.')) * 10) / 10,
    v = m.f == 'kg' ? toKg(w) : w;
  if (!(v >= m.min && v <= m.max)) {
    showToast(`Bitte ${m.n} in ${shownUnit(m.f)} eingeben`);
    return;
  }
  if (!d || d > daysAgo(0)) {
    showToast('Bitte ein Datum bis heute wählen');
    return;
  }
  const b = state[k] || [],
    da = b.some(x => x.d == d && d != before);
  state[k] = b
    .filter(x => x.d != d && x.d != before)
    .concat({ d, [m.f]: v })
    .sort((x, y) => (x.d < y.d ? -1 : 1));
  if (da) showToast('Eintrag an diesem Tag ersetzt', () => (state[k] = b));
  return true;
}
Object.assign(DIALOGS, {
  body: () => dialogHead('Trainierte Muskeln') + `<div class="db">${muscleMap(effort(), { je: 'h' })}</div>`,
  mess: ({ k, d }) => {
    const m = MEASUREMENTS[k],
      x = (state[k] || []).find(x => x.d == d);
    return (
      dialogHead(m.n) +
      `<div class="db"><p class="sm mut">Datum</p><input class="in" type="date" id="md" aria-label="Datum" value="${d || daysAgo(0)}" max="${daysAgo(0)}"><p class="sm mut" style="margin-top:12px">${m.n} in ${shownUnit(m.f)}</p><input class="in" id="mv" aria-label="${m.n}" inputmode="decimal" value="${x ? formatNumber(toShown(x[m.f], m.f)) : ''}"></div><div class="df">${button('msave', 'Speichern', 'pri')}${x ? button('mdel', 'Eintrag löschen', 'txt', 'style="width:100%;margin-top:6px"') : ''}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  body: () => openDialog('body'),
  mheute: k => {
    if (setMeasure(k, daysAgo(0), $('#' + k + 'in').value, daysAgo(0))) render();
  },
  mess: (k, d) => openDialog('mess', { k, d }),
  malle: k => {
    view.showAllMeasures[k] = !view.showAllMeasures[k];
    render();
  },
  msave: () => {
    const { k, d } = view.stack.at(-1);
    if (setMeasure(k, $('#md').value, $('#mv').value, d)) {
      backDialog();
      render();
    }
  },
  mdel: () => {
    const { k, d } = view.stack.at(-1),
      b = state[k];
    state[k] = b.filter(x => x.d != d);
    backDialog();
    render();
    showToast('Eintrag gelöscht', () => (state[k] = b));
  },
});
