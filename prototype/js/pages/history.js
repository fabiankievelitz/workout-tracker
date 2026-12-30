import { PAGES } from '../ui/registry.js';
import { LOCALE } from '../core/language.js';
import { escapeHtml, formatDate, isoDate } from '../core/format.js';
import { shownUnit, toShown } from '../core/units.js';
import { state } from '../core/store.js';
import { exercise } from '../core/exercises.js';
import { roundedNumber, needsBodyWeight, recordsOf, countSets, volumeOf } from '../core/stats.js';
import { effort, datedItems } from '../core/muscle-load.js';
import { realWorkouts } from '../core/week.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { mainEl } from '../ui/dom.js';
import { ICONS } from '../ui/icons.js';
import { button, dialogHead, pageHead } from '../ui/parts.js';
import { openDialog } from '../ui/dialog.js';
import { render } from '../ui/page.js';
import { thumb } from '../ui/photos.js';
import { muscleMap } from '../ui/muscle-load.js';
import { chart } from '../ui/chart.js';
import { workoutFigures, noteHtml, setLine, workoutCard, workoutList, workoutName } from '../ui/workout-cards.js';
import { measureCard } from './body.js';
import { NO_BODY_WEIGHT } from './exercise.js';

export const workoutKinds = h => [
  ...new Set(h.items.map(i => ({ iso: 'm', jump: 'a', cardio: 'c' })[exercise(i.e)?.t] || 'k')),
];
export const MARK_SHAPES = {
  k: x => `<circle cx="${x}" cy="4" r="3.5" fill="var(--ac)"/>`,
  m: x => `<circle cx="${x}" cy="4" r="2.8" fill="none" stroke="var(--ac)" stroke-width="1.5"/>`,
  a: x => `<path d="M${x - 4} 7.5L${x} .5L${x + 4} 7.5Z" fill="var(--ac)"/>`,
  c: x => `<rect x="${x - 4}" y="2.5" width="8" height="3" fill="var(--ac)"/>`,
};
export const marks = c =>
  `<svg viewBox="0 0 ${c.length * 10} 8" width="${c.length * 10}" aria-hidden="true">${c.map((k, i) => MARK_SHAPES[k](i * 10 + 5)).join('')}</svg>`;
export const HISTORY_METRICS = [
  ['v', 'Volumen', h => volumeOf(h.items, h.d), 'kg'],
  ['s', 'Sätze', countSets, 'Sätze'],
  ['d', 'Dauer', h => h.dur, 'min'],
];
export function historyPage() {
  const y = view.month.getFullYear(),
    m = view.month.getMonth(),
    n = new Date(y, m + 1, 0).getDate(),
    off = (new Date(y, m, 1).getDay() + 6) % 7,
    by = {};
  state.hist.forEach(h => (by[h.d] = by[h.d] || []).push(h));
  const days = Array.from({ length: n }, (_, i) => {
    const d = isoDate(new Date(y, m, i + 1)),
      h = by[d];
    return h
      ? `<button class="has ${view.selected == d ? 'sel' : ''}" data-a="sel:${d}">${i + 1}${marks([...new Set(h.flatMap(workoutKinds))])}</button>`
      : `<div class="mut">${i + 1}</div>`;
  }).join('');
  const m0 = HISTORY_METRICS.find(x => x[0] == view.historyMetric),
    pts = realWorkouts(state.hist)
      .map(h => ({ d: h.d, v: m0[2](h) }))
      .filter(p => p.v > 0);
  const top = `${pageHead('Verlauf')}<div class="seg" style="margin:14px 0 18px">${[
    ['wo', 'Workouts'],
    ['cal', 'Kalender'],
    ['me', 'Körper'],
  ]
    .map(([k, l]) => button('hs:' + k, l, '', `aria-pressed="${view.historyView == k}"`))
    .join('')}</div>`;
  if (view.historyView == 'wo')
    return (
      top +
      `<div class="card">${chart(pts, m0[3], 'hv', { bal: 1, was: 'Durchschnitt je Workout', oben: `<div class="chips">${HISTORY_METRICS.map(([k, l]) => button('hm:' + k, l, 'chip', `aria-pressed="${view.historyMetric == k}"`)).join('')}</div>` })}${view.historyMetric == 'v' && needsBodyWeight(state.hist.flatMap(h => h.items)) ? `<p class="sm mut" style="margin-top:10px">Klimmzüge, Liegestütze und Ähnliches zählen hier noch ohne dein Körpergewicht.</p>${button('hs:me', 'Körpergewicht eintragen', 'txt')}` : ''}</div>
 ${state.hist.length ? button('woche:m', 'Muskeln im Verlauf', 'sec', 'style="width:100%"') : ''}
 <h2>Workouts</h2>${workoutList()}`
    );
  if (view.historyView == 'cal')
    return (
      top +
      `<div class="card"><div class="row sp">${button('mon:-1', 'Zurück', 'txt')}<b>${view.month.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })}</b>${button('mon:1', 'Weiter', 'txt')}</div>
 <div class="cal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => `<span class="sm mut">${d}</span>`).join('')}${'<div></div>'.repeat(off)}${days}</div>
 <div class="row wrap sm mut" style="gap:4px 14px;margin-top:6px">${[
   ['k', 'Kraft'],
   ['m', 'Halten'],
   ['a', 'Athletik'],
   ['c', 'Cardio'],
 ]
   .map(([k, l]) => `<span class="row" style="gap:5px">${marks([k])}${l}</span>`)
   .join('')}</div></div>
 ${view.selected && by[view.selected] ? by[view.selected].map(workoutCard).join('') : '<p class="sm mut">Tag antippen, um das Workout zu sehen.</p>'}`
    );
  return (
    top +
    `${measureCard('bw', 'Zählt beim Volumen von Klimmzügen, Dips, Liegestützen und Ähnlichem mit, je Workout mit dem Gewicht von damals, und beim geschätzten 1RM.')}${measureCard('gr')}`
  );
}
Object.assign(DIALOGS, {
  /* A saved workout. Directly after finishing (neu) the records first, the first one large, then numbers and figure, edit and repeat in the menu. From the history the buttons are at the top, there you rather want to do something */
  wo: ({ id, neu }) => {
    const h = state.hist.find(x => x.id == id),
      rec = recordsOf(h),
      r = neu && rec[0],
      o = effort(datedItems(h)),
      da = h.note?.trim(),
      kg = needsBodyWeight(h.items) ? `<p class="sm mut">${NO_BODY_WEIGHT}</p>` : '',
      recordRows = rec
        .map(
          x =>
            `<div class="pr1"><span>${ICONS.cup.replace('width="15" height="15"', 'width="30" height="30"')}</span><span><b>${escapeHtml(x.e.n)}</b><span class="sm mut">${x.l}</span></span><span class="r"><b>${roundedNumber(toShown(x.v, x.u))} ${shownUnit(x.u)}</b><span class="sm mut">bisher ${roundedNumber(toShown(x.old, x.u))}</span></span></div>`,
        )
        .join(''),
      exerciseRows = `<h2>Übungen</h2>${h.items
        .map(i => {
          const e = exercise(i.e);
          return e
            ? `<div class="card" data-m="${[...(e.P || []), ...(e.Q || []), ...(e.T || [])].join(' ')}"><button class="row" data-a="info:${e.id}" style="margin-bottom:8px;text-align:left;width:100%">${thumb(e)}<b class="ct">${escapeHtml(e.n)}</b></button>${i.sets.map((s, j) => setLine(e, i, j)).join('')}</div>`
            : '';
        })
        .join('')}`;
    if (neu) {
      const kn = `<div style="margin-top:16px">${noteHtml(h)}<div class="row" style="gap:8px;margin-top:8px">${button('notiz:' + h.id, da ? 'Notiz ändern' : 'Notiz', 'sec', 'style="flex:1"')}${button('vsave:' + h.id, 'Als Vorlage', 'sec', 'style="flex:1"')}</div></div>`;
      return (
        dialogHead(
          'Workout geschafft',
          button('womenu:' + h.id, ICONS.more, 'mo', 'aria-label="Mehr zu diesem Workout"'),
        ) +
        `<div class="db"><p class="gr">${workoutName(h)}</p>${
          r
            ? `<div class="sieg"><span class="g">${ICONS.cup.replace('width="15" height="15"', 'width="20" height="20"')}<span>${rec.length > 1 ? rec.length + ' neue Rekorde' : 'Neuer Rekord'}</span></span><span><b>${escapeHtml(r.e.n)}</b><br><span class="sm mut"><span>${r.l}</span><br><span>bisher ${roundedNumber(toShown(r.old, r.u))}</span></span></span><span class="w">${roundedNumber(toShown(r.v, r.u))} <i>${shownUnit(r.u)}</i></span>${rec
                .slice(1)
                .map(
                  x =>
                    `<span class="nn"><span><b>${escapeHtml(x.e.n)}</b><br><span class="sm mut">${x.l}</span></span><span class="r"><b>${roundedNumber(toShown(x.v, x.u))} ${shownUnit(x.u)}</b><br><span class="sm mut">bisher ${roundedNumber(toShown(x.old, x.u))}</span></span></span>`,
                )
                .join('')}</div>`
            : ''
        }<div class="big">${workoutFigures(h)}</div>${kg}
 ${Object.keys(o).length ? `<h2>Trainierte Muskeln</h2>${muscleMap(o, { je: 'h', mitte: kn })}` : kn}
 ${exerciseRows}</div><div class="df">${button('back', 'Fertig', 'pri')}</div>`
      );
    }
    return (
      dialogHead(h.lose ? 'Einzelne Sätze' : 'Workout') +
      `<div class="db"><p class="gr">${workoutName(h)}</p><span class="cd">${formatDate(h.d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><div class="big">${workoutFigures(h)}</div>${kg}<div class="row" style="gap:8px;margin-top:16px">${button('nochmal:' + h.id, 'Wiederholen', 'sec', 'style="flex:1"')}${button('vsave:' + h.id, 'Als Vorlage', 'sec', 'style="flex:1"')}</div>${button('edit:' + h.id, h.lose ? 'Sätze bearbeiten' : 'Workout bearbeiten', 'sec', 'style="width:100%;margin-top:8px"')}
 ${da ? `<h2>Notiz</h2>${noteHtml(h)}${button('notiz:' + h.id, 'Notiz ändern', 'txt', 'style="padding:0"')}` : button('notiz:' + h.id, 'Notiz hinzufügen', 'txt', 'style="width:100%;margin-top:8px"')}
 <h2>Rekorde</h2>${recordRows || '<p class="mut">Diesmal keine neuen Bestwerte.</p>'}
 ${Object.keys(o).length ? `<h2>Trainierte Muskeln</h2>${muscleMap(o, { je: 'h' })}` : ''}
 ${exerciseRows}</div>`
    );
  },
  womenu: ({ id }) =>
    dialogHead(workoutName(state.hist.find(x => x.id == id))) +
    `<div class="db">${[
      ['edit', 'Workout bearbeiten'],
      ['nochmal', 'Wiederholen'],
    ]
      .map(([a, t]) => `<button class="li" data-a="${a}:${id}">${t}</button>`)
      .join('')}</div>`,
});
Object.assign(ACTIONS, {
  hs: k => {
    view.historyView = k;
    render();
    mainEl.scrollTop = 0;
  },
  hm: k => {
    view.historyMetric = k;
    render();
  },
  wo: id => openDialog('wo', { id }),
  womenu: id => openDialog('womenu', { id }),
  mon: d => {
    view.month.setMonth(view.month.getMonth() + +d);
    view.selected = null;
    render();
  },
  sel: d => {
    view.selected = view.selected == d ? null : d;
    render();
  },
});
PAGES.hist = historyPage;
