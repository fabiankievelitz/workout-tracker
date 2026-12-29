import { MESS } from '../data/labels.js';
import { ago, fd, num } from '../core/format.js';
import { mu, mz, rein, signed } from '../core/units.js';
import { S } from '../core/store.js';
import { effort } from '../core/muscle-load.js';
import { A, DLG } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $ } from '../ui/dom.js';
import { btn, head } from '../ui/parts.js';
import { back, open } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { mKarte } from '../ui/muscle-load.js';
import { chart } from '../ui/chart.js';

/* Body weight or height: chart, entry for today, history to tap */
export function messKarte(k, txt) {
  const m = MESS[k],
    L = S[k] || [],
    R = L.slice().reverse(),
    n = view.messAlle[k] ? R.length : 5;
  return `<div class="card"><h2 style="margin-top:0">${m.n}</h2>${
    L.length > 1 || k == 'bw'
      ? chart(
          L.map(x => ({ d: x.d, v: x[m.f] })),
          m.f,
          k,
        )
      : ''
  }<div class="row" style="margin-top:8px"><input class="in" id="${k}in" inputmode="decimal" placeholder="Heute in ${mu(m.f)}" aria-label="${m.n} heute in ${mu(m.f)}">${btn('mheute:' + k, 'Eintragen')}</div>
 ${R.slice(0, n)
   .map((x, i) => {
     const v = R[i + 1],
       u = v ? Math.round((mz(x[m.f], m.f) - mz(v[m.f], m.f)) * 10) / 10 : 0;
     return `<button class="li" data-a="mess:${k}:${x.d}"><span class="grow">${fd(x.d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>${u ? `<span class="sm mut">${signed(u)}</span>` : ''}<b>${num(mz(x[m.f], m.f))} ${mu(m.f)}</b></button>`;
   })
   .join('')}
 <div class="row sp">${btn('mess:' + k, 'Anderer Tag', 'txt')}${R.length > 5 ? btn('malle:' + k, view.messAlle[k] ? 'Weniger anzeigen' : `Alle ${R.length} anzeigen`, 'txt') : ''}</div>${txt ? `<p class="sm mut" style="margin-top:6px">${txt}</p>` : ''}</div>`;
}
/* Set the value for a day, alt is the day of the edited entry. An existing entry on the same day is replaced */
export function messSetz(k, d, roh, alt) {
  const m = MESS[k],
    w = Math.round(parseFloat(String(roh).replace(',', '.')) * 10) / 10,
    v = m.f == 'kg' ? rein(w) : w;
  if (!(v >= m.min && v <= m.max)) {
    toast(`Bitte ${m.n} in ${mu(m.f)} eingeben`);
    return;
  }
  if (!d || d > ago(0)) {
    toast('Bitte ein Datum bis heute wählen');
    return;
  }
  const b = S[k] || [],
    da = b.some(x => x.d == d && d != alt);
  S[k] = b
    .filter(x => x.d != d && x.d != alt)
    .concat({ d, [m.f]: v })
    .sort((x, y) => (x.d < y.d ? -1 : 1));
  if (da) toast('Eintrag an diesem Tag ersetzt', () => (S[k] = b));
  return true;
}
Object.assign(DLG, {
  body: () => head('Trainierte Muskeln') + `<div class="db">${mKarte(effort(), { je: 'h' })}</div>`,
  mess: ({ k, d }) => {
    const m = MESS[k],
      x = (S[k] || []).find(x => x.d == d);
    return (
      head(m.n) +
      `<div class="db"><p class="sm mut">Datum</p><input class="in" type="date" id="md" value="${d || ago(0)}" max="${ago(0)}"><p class="sm mut" style="margin-top:12px">${m.n} in ${mu(m.f)}</p><input class="in" id="mv" inputmode="decimal" value="${x ? num(mz(x[m.f], m.f)) : ''}"></div><div class="df">${btn('msave', 'Speichern', 'pri')}${x ? btn('mdel', 'Eintrag löschen', 'txt', 'style="width:100%;margin-top:6px"') : ''}</div>`
    );
  },
});
Object.assign(A, {
  body: () => open('body'),
  mheute: k => {
    if (messSetz(k, ago(0), $('#' + k + 'in').value, ago(0))) render();
  },
  mess: (k, d) => open('mess', { k, d }),
  malle: k => {
    view.messAlle[k] = !view.messAlle[k];
    render();
  },
  msave: () => {
    const { k, d } = view.stack.at(-1);
    if (messSetz(k, $('#md').value, $('#mv').value, d)) {
      back();
      render();
    }
  },
  mdel: () => {
    const { k, d } = view.stack.at(-1),
      b = S[k];
    S[k] = b.filter(x => x.d != d);
    back();
    render();
    toast('Eintrag gelöscht', () => (S[k] = b));
  },
});
