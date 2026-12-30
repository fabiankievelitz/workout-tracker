import { escapeHtml, formatDate, setCount, formatNumber, recordCount } from '../core/format.js';
import { groupName } from '../core/language.js';
import { KG, fromKg } from '../core/units.js';
import { state } from '../core/store.js';
import { exercise } from '../core/exercises.js';
import { formatSet, setName } from '../core/sets.js';
import { bestSet, recordCounts, countSets, volumeOf } from '../core/stats.js';
import { effort, datedItems } from '../core/muscle-load.js';
import { findTemplate } from '../core/plans.js';
import { ACTIONS } from './registry.js';
import { view } from './view.js';
import { $, mainEl } from './dom.js';
import { ICONS } from './icons.js';
import { button } from './parts.js';
import { bodyMap, heatFill } from './figure.js';

export const noteHtml = h =>
  h.note?.trim()
    ? `<p translate="no" style="white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(h.note.trim())}</p>`
    : '';
/* Name of a workout: the one from the plan, otherwise the two groups with the most sets */
export function workoutName(h) {
  const v = h.pl && findTemplate(...h.pl);
  if (v) return escapeHtml(v.n);
  const c = {};
  h.items.forEach(i => {
    const g = exercise(i.e)?.g;
    if (g) c[g] = (c[g] || 0) + i.sets.length;
  });
  return (
    Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(x => groupName(x[0]))
      .join(' & ') || 'Workout'
  );
}
export const workoutFigures = h => {
  const v = Math.round(volumeOf(h.items, h.d));
  return `<span class="kpi">${h.lose ? '' : `<span><small>Dauer</small><b>${h.dur} <i>min</i></b></span>`}${v ? `<span><small>Volumen</small><b>${formatNumber(Math.round(fromKg(v)))} <i>${KG}</i></b></span>` : ''}<span><small>Sätze</small><b>${countSets(h)}</b></span></span>`;
};
export const workoutCard = (h, p) => {
  return `<button class="card" data-a="wo:${h.id}"><span class="row" style="align-items:flex-start"><span class="grow"><span class="ct">${workoutName(h)}</span><span class="cd">${formatDate(h.d, { weekday: 'long', day: 'numeric', month: 'long' })}</span>${p ? `<span class="prb">${ICONS.cup}${recordCount(p)}</span>` : ''}</span><span class="mini">${bodyMap(heatFill(effort(datedItems(h))), '', '', true)}</span></span>${workoutFigures(h)}
 <span class="xl">${h.items
   .slice(0, 5)
   .map(i => {
     const e = exercise(i.e);
     return e
       ? `<span><span>${i.sets.filter(s => s.k != 'w').length}×</span><span>${escapeHtml(e.n)}</span><span>${formatSet(e, bestSet(e, i.sets))}</span></span>`
       : '';
   })
   .join(
     '',
   )}${h.items.length > 5 ? `<span><span></span><span class="mut">und ${h.items.length - 5} weitere</span><span></span></span>` : ''}</span>${h.note?.trim() ? `<span class="nz sm mut" translate="no">${escapeHtml(h.note.trim())}</span>` : ''}</button>`;
};
/* A set as a row: number, values, RIR */
export const setLine = (e, it, j) => {
  const s = it.sets[j];
  return `<div class="st ${s.k == 'w' ? 'w' : ''}"><span title="${setName(it, j)}">${s.k == 'a' ? setName(it, j).slice(5) : { w: 'A', d: 'D', p: 'RP' }[s.k]}</span><span>${formatSet(e, s)}</span><span class="sm mut">${s.k == 'w' ? 'Aufwärmen' : s.rir != null ? 'RIR ' + (s.rir == 4 ? '4+' : s.rir) : ''}</span></div>`;
};
export const workoutRow = (h, p) =>
  `<button class="zl" data-a="wo:${h.id}"><span>${bodyMap(heatFill(effort(datedItems(h))), '', '', true)}</span><span><b>${workoutName(h)}</b><br><span class="sm mut"><span>${formatDate(h.d, { weekday: 'short', day: 'numeric', month: 'short' })}</span> · ${h.lose ? '' : h.dur + ' min · '}<span>${setCount(countSets(h))}</span></span></span>${p ? `<span class="prb" role="img" aria-label="${recordCount(p)}">${ICONS.cup}${p}</span>` : '<span></span>'}</button>`;
/* Latest workouts, ten at first: short rows on the training page, cards in the history */
export const workoutEntry = (h, p) => (view.tab == 'train' ? workoutRow : workoutCard)(h, p);
export const moreButton = () =>
  state.hist.length > view.historyCount
    ? button('more', 'Weitere anzeigen', 'sec', 'style="width:100%;margin-top:8px"')
    : '';
export const workoutList = () => {
  const Z = recordCounts();
  return state.hist.length
    ? `<div id="wl" class="${view.tab == 'train' ? 'vl' : ''}">${state.hist
        .slice(-view.historyCount)
        .reverse()
        .map(h => workoutEntry(h, Z.get(h)))
        .join('')}</div>${moreButton()}`
    : '<p class="mut">Noch keine Workouts.</p>';
};
/* The cards come in the background, a few per frame. If the page is redrawn meanwhile, all of them are already included there */
export function loadMore(b) {
  if (b.disabled) return;
  const Z = recordCounts(),
    L = state.hist.slice(-view.historyCount - 20, -view.historyCount).reverse(),
    f = document.activeElement == b;
  view.historyCount += 20;
  b.disabled = true;
  b.textContent = 'Lädt …';
  let firstNew;
  const addNext = () => {
    if (!b.isConnected) return;
    if (!L.length) {
      b.disabled = false;
      b.textContent = 'Weitere anzeigen';
      if (state.hist.length <= view.historyCount) b.remove();
      if (f) firstNew?.focus({ preventScroll: true });
      return;
    }
    const W = $('#wl');
    W.insertAdjacentHTML(
      'beforeend',
      L.splice(0, 3)
        .map(h => workoutEntry(h, Z.get(h)))
        .join(''),
    );
    firstNew ??= W.children[view.historyCount - 20];
    requestAnimationFrame(() => setTimeout(addNext));
  };
  requestAnimationFrame(() => setTimeout(addNext));
}
Object.assign(ACTIONS, {
  more: () => loadMore(mainEl.querySelector('[data-a=more]')),
});
