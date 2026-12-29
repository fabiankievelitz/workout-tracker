import { PAGES } from '../ui/registry.js';
import { LOC } from '../core/language.js';
import { esc, fd, iso } from '../core/format.js';
import { mu, mz } from '../core/units.js';
import { S } from '../core/store.js';
import { ex } from '../core/exercises.js';
import { dNum, ohneKg, prs, setsN, vol } from '../core/stats.js';
import { effort, mitD } from '../core/muscle-load.js';
import { A, DLG } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { M } from '../ui/dom.js';
import { IC } from '../ui/icons.js';
import { btn, head, kopf } from '../ui/parts.js';
import { open } from '../ui/dialog.js';
import { render } from '../ui/page.js';
import { klein } from '../ui/photos.js';
import { mKarte } from '../ui/muscle-load.js';
import { chart } from '../ui/chart.js';
import { kpis, notizTxt, setLine, wCard, wList, wName } from '../ui/workout-cards.js';
import { messKarte } from './body.js';
import { KGFEHLT } from './exercise.js';

export const cat = h => [...new Set(h.items.map(i => ({ iso: 'm', jump: 'a', cardio: 'c' })[ex(i.e)?.t] || 'k'))];
export const MK = {
  k: x => `<circle cx="${x}" cy="4" r="3.5" fill="var(--ac)"/>`,
  m: x => `<circle cx="${x}" cy="4" r="2.8" fill="none" stroke="var(--ac)" stroke-width="1.5"/>`,
  a: x => `<path d="M${x - 4} 7.5L${x} .5L${x + 4} 7.5Z" fill="var(--ac)"/>`,
  c: x => `<rect x="${x - 4}" y="2.5" width="8" height="3" fill="var(--ac)"/>`,
};
export const marks = c =>
  `<svg viewBox="0 0 ${c.length * 10} 8" width="${c.length * 10}" aria-hidden="true">${c.map((k, i) => MK[k](i * 10 + 5)).join('')}</svg>`;
export const HM = [
  ['v', 'Volumen', h => vol(h.items, h.d), 'kg'],
  ['s', 'Sätze', setsN, 'Sätze'],
  ['d', 'Dauer', h => h.dur, 'min'],
];
export function vHist() {
  const y = view.month.getFullYear(),
    m = view.month.getMonth(),
    n = new Date(y, m + 1, 0).getDate(),
    off = (new Date(y, m, 1).getDay() + 6) % 7,
    by = {};
  S.hist.forEach(h => (by[h.d] = by[h.d] || []).push(h));
  const days = Array.from({ length: n }, (_, i) => {
    const d = iso(new Date(y, m, i + 1)),
      h = by[d];
    return h
      ? `<button class="has ${view.sel == d ? 'sel' : ''}" data-a="sel:${d}">${i + 1}${marks([...new Set(h.flatMap(cat))])}</button>`
      : `<div class="mut">${i + 1}</div>`;
  }).join('');
  const m0 = HM.find(x => x[0] == view.hm),
    pts = S.hist.map(h => ({ d: h.d, v: m0[2](h) })).filter(p => p.v > 0);
  const top = `${kopf('Verlauf')}<div class="seg" style="margin:14px 0 18px">${[
    ['wo', 'Workouts'],
    ['cal', 'Kalender'],
    ['me', 'Körper'],
  ]
    .map(([k, l]) => btn('hs:' + k, l, '', `aria-pressed="${view.hs == k}"`))
    .join('')}</div>`;
  if (view.hs == 'wo')
    return (
      top +
      `<div class="card">${chart(pts, m0[3], 'hv', { bal: 1, was: 'Durchschnitt je Workout', oben: `<div class="chips">${HM.map(([k, l]) => btn('hm:' + k, l, 'chip', `aria-pressed="${view.hm == k}"`)).join('')}</div>` })}${view.hm == 'v' && ohneKg(S.hist.flatMap(h => h.items)) ? `<p class="sm mut" style="margin-top:10px">Klimmzüge, Liegestütze und Ähnliches zählen hier noch ohne dein Körpergewicht.</p>${btn('hs:me', 'Körpergewicht eintragen', 'txt')}` : ''}</div>
 ${S.hist.length ? btn('woche:m', 'Muskeln im Verlauf', 'sec', 'style="width:100%"') : ''}
 <h2>Workouts</h2>${wList()}`
    );
  if (view.hs == 'cal')
    return (
      top +
      `<div class="card"><div class="row sp">${btn('mon:-1', 'Zurück', 'txt')}<b>${view.month.toLocaleDateString(LOC, { month: 'long', year: 'numeric' })}</b>${btn('mon:1', 'Weiter', 'txt')}</div>
 <div class="cal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => `<span class="sm mut">${d}</span>`).join('')}${'<div></div>'.repeat(off)}${days}</div>
 <div class="row wrap sm mut" style="gap:4px 14px;margin-top:6px">${[
   ['k', 'Kraft'],
   ['m', 'Halten'],
   ['a', 'Athletik'],
   ['c', 'Cardio'],
 ]
   .map(([k, l]) => `<span class="row" style="gap:5px">${marks([k])}${l}</span>`)
   .join('')}</div></div>
 ${view.sel && by[view.sel] ? by[view.sel].map(wCard).join('') : '<p class="sm mut">Tag antippen, um das Workout zu sehen.</p>'}`
    );
  return (
    top +
    `${messKarte('bw', 'Zählt beim Volumen von Klimmzügen, Dips, Liegestützen und Ähnlichem mit, je Workout mit dem Gewicht von damals, und beim geschätzten 1RM.')}${messKarte('gr')}`
  );
}
Object.assign(DLG, {
  /* A saved workout. Directly after finishing (neu) the records first, the first one large, then numbers and figure, edit and repeat in the menu. From the history the buttons are at the top, there you rather want to do something */
  wo: ({ id, neu }) => {
    const h = S.hist.find(x => x.id == id),
      rec = prs(h),
      r = neu && rec[0],
      o = effort(mitD(h)),
      da = h.note?.trim(),
      kg = ohneKg(h.items) ? `<p class="sm mut">${KGFEHLT}</p>` : '',
      zeig = rec
        .map(
          x =>
            `<div class="pr1"><span>${IC.cup.replace('width="15" height="15"', 'width="30" height="30"')}</span><span><b>${esc(x.e.n)}</b><span class="sm mut">${x.l}</span></span><span class="r"><b>${dNum(mz(x.v, x.u))} ${mu(x.u)}</b><span class="sm mut">bisher ${dNum(mz(x.old, x.u))}</span></span></div>`,
        )
        .join(''),
      ueb = `<h2>Übungen</h2>${h.items
        .map(i => {
          const e = ex(i.e);
          return e
            ? `<div class="card" data-m="${[...(e.P || []), ...(e.Q || []), ...(e.T || [])].join(' ')}"><button class="row" data-a="info:${e.id}" style="margin-bottom:8px;text-align:left;width:100%">${klein(e)}<b class="ct">${esc(e.n)}</b></button>${i.sets.map((s, j) => setLine(e, i, j)).join('')}</div>`
            : '';
        })
        .join('')}`;
    if (neu) {
      const kn = `<div style="margin-top:16px">${notizTxt(h)}<div class="row" style="gap:8px;margin-top:8px">${btn('notiz:' + h.id, da ? 'Notiz ändern' : 'Notiz', 'sec', 'style="flex:1"')}${btn('vsave:' + h.id, 'Als Vorlage', 'sec', 'style="flex:1"')}</div></div>`;
      return (
        head('Workout geschafft', btn('womenu:' + h.id, IC.more, 'mo', 'aria-label="Mehr zu diesem Workout"')) +
        `<div class="db"><p class="gr">${wName(h)}</p>${
          r
            ? `<div class="sieg"><span class="g">${IC.cup.replace('width="15" height="15"', 'width="20" height="20"')}<span>${rec.length > 1 ? rec.length + ' neue Rekorde' : 'Neuer Rekord'}</span></span><span><b>${esc(r.e.n)}</b><br><span class="sm mut"><span>${r.l}</span><br><span>bisher ${dNum(mz(r.old, r.u))}</span></span></span><span class="w">${dNum(mz(r.v, r.u))} <i>${mu(r.u)}</i></span>${rec
                .slice(1)
                .map(
                  x =>
                    `<span class="nn"><span><b>${esc(x.e.n)}</b><br><span class="sm mut">${x.l}</span></span><span class="r"><b>${dNum(mz(x.v, x.u))} ${mu(x.u)}</b><br><span class="sm mut">bisher ${dNum(mz(x.old, x.u))}</span></span></span>`,
                )
                .join('')}</div>`
            : ''
        }<div class="big">${kpis(h)}</div>${kg}
 ${Object.keys(o).length ? `<h2>Trainierte Muskeln</h2>${mKarte(o, { je: 'h', mitte: kn })}` : kn}
 ${ueb}</div><div class="df">${btn('back', 'Fertig', 'pri')}</div>`
      );
    }
    return (
      head('Workout') +
      `<div class="db"><p class="gr">${wName(h)}</p><span class="cd">${fd(h.d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><div class="big">${kpis(h)}</div>${kg}<div class="row" style="gap:8px;margin-top:16px">${btn('nochmal:' + h.id, 'Wiederholen', 'sec', 'style="flex:1"')}${btn('vsave:' + h.id, 'Als Vorlage', 'sec', 'style="flex:1"')}</div>${btn('edit:' + h.id, 'Workout bearbeiten', 'sec', 'style="width:100%;margin-top:8px"')}
 ${da ? `<h2>Notiz</h2>${notizTxt(h)}${btn('notiz:' + h.id, 'Notiz ändern', 'txt', 'style="padding:0"')}` : btn('notiz:' + h.id, 'Notiz hinzufügen', 'txt', 'style="width:100%;margin-top:8px"')}
 <h2>Rekorde</h2>${zeig || '<p class="mut">Diesmal keine neuen Bestwerte.</p>'}
 ${Object.keys(o).length ? `<h2>Trainierte Muskeln</h2>${mKarte(o, { je: 'h' })}` : ''}
 ${ueb}</div>`
    );
  },
  womenu: ({ id }) =>
    head(wName(S.hist.find(x => x.id == id))) +
    `<div class="db">${[
      ['edit', 'Workout bearbeiten'],
      ['nochmal', 'Wiederholen'],
    ]
      .map(([a, t]) => `<button class="li" data-a="${a}:${id}">${t}</button>`)
      .join('')}</div>`,
});
Object.assign(A, {
  hs: k => {
    view.hs = k;
    render();
    M.scrollTop = 0;
  },
  hm: k => {
    view.hm = k;
    render();
  },
  wo: id => open('wo', { id }),
  womenu: id => open('womenu', { id }),
  mon: d => {
    view.month.setMonth(view.month.getMonth() + +d);
    view.sel = null;
    render();
  },
  sel: d => {
    view.sel = view.sel == d ? null : d;
    render();
  },
});
PAGES.hist = vHist;
