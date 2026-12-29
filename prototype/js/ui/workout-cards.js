import { esc, fd, nS, num, prTxt } from '../core/format.js';
import { KG, aus } from '../core/units.js';
import { S } from '../core/store.js';
import { ex } from '../core/exercises.js';
import { fmt, setName } from '../core/sets.js';
import { bestSet, prZahl, setsN, vol } from '../core/stats.js';
import { effort, mitD } from '../core/muscle-load.js';
import { tagV } from '../core/plans.js';
import { A } from './registry.js';
import { view } from './view.js';
import { $, M } from './dom.js';
import { IC } from './icons.js';
import { btn } from './parts.js';
import { bodyMap, heat } from './figure.js';

export const notizTxt = h =>
  h.note?.trim()
    ? `<p translate="no" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(h.note.trim())}</p>`
    : '';
/* Name of a workout: the one from the plan, otherwise the two groups with the most sets */
export function wName(h) {
  const v = h.pl && tagV(...h.pl);
  if (v) return esc(v.n);
  const c = {};
  h.items.forEach(i => {
    const g = ex(i.e)?.g;
    if (g) c[g] = (c[g] || 0) + i.sets.length;
  });
  return (
    Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(x => x[0])
      .join(' & ') || 'Workout'
  );
}
export const kpis = h => {
  const v = Math.round(vol(h.items, h.d));
  return `<span class="kpi"><span><small>Dauer</small><b>${h.dur} <i>min</i></b></span>${v ? `<span><small>Volumen</small><b>${num(Math.round(aus(v)))} <i>${KG}</i></b></span>` : ''}<span><small>Sätze</small><b>${setsN(h)}</b></span></span>`;
};
export const wCard = (h, p) => {
  return `<button class="card" data-a="wo:${h.id}"><span class="row" style="align-items:flex-start"><span class="grow"><span class="ct">${wName(h)}</span><span class="cd">${fd(h.d, { weekday: 'long', day: 'numeric', month: 'long' })}</span>${p ? `<span class="prb">${IC.cup}${prTxt(p)}</span>` : ''}</span><span class="mini">${bodyMap(heat(effort(mitD(h))), '', '', true)}</span></span>${kpis(h)}
 <span class="xl">${h.items
   .slice(0, 5)
   .map(i => {
     const e = ex(i.e);
     return e
       ? `<span><span>${i.sets.filter(s => s.k != 'w').length}×</span><span>${esc(e.n)}</span><span>${fmt(e, bestSet(e, i.sets))}</span></span>`
       : '';
   })
   .join(
     '',
   )}${h.items.length > 5 ? `<span><span></span><span class="mut">und ${h.items.length - 5} weitere</span><span></span></span>` : ''}</span>${h.note?.trim() ? `<span class="nz sm mut" translate="no">${esc(h.note.trim())}</span>` : ''}</button>`;
};
/* A set as a row: number, values, RIR */
export const setLine = (e, it, j) => {
  const s = it.sets[j];
  return `<div class="st ${s.k == 'w' ? 'w' : ''}"><span title="${setName(it, j)}">${s.k == 'a' ? setName(it, j).slice(5) : { w: 'A', d: 'D', p: 'RP' }[s.k]}</span><span>${fmt(e, s)}</span><span class="sm mut">${s.k == 'w' ? 'Aufwärmen' : s.rir != null ? 'RIR ' + (s.rir == 4 ? '4+' : s.rir) : ''}</span></div>`;
};
export const wZeile = (h, p) =>
  `<button class="zl" data-a="wo:${h.id}"><span>${bodyMap(heat(effort(mitD(h))), '', '', true)}</span><span><b>${wName(h)}</b><br><span class="sm mut"><span>${fd(h.d, { weekday: 'short', day: 'numeric', month: 'short' })}</span> · ${h.dur} min · <span>${nS(setsN(h))}</span></span></span>${p ? `<span class="prb" role="img" aria-label="${prTxt(p)}">${IC.cup}${p}</span>` : '<span></span>'}</button>`;
/* Latest workouts, ten at first: short rows on the training page, cards in the history */
export const wEin = (h, p) => (view.tab == 'train' ? wZeile : wCard)(h, p);
export const wMehr = () =>
  S.hist.length > view.hn ? btn('more', 'Weitere anzeigen', 'sec', 'style="width:100%;margin-top:8px"') : '';
export const wList = () => {
  const Z = prZahl();
  return S.hist.length
    ? `<div id="wl" class="${view.tab == 'train' ? 'vl' : ''}">${S.hist
        .slice(-view.hn)
        .reverse()
        .map(h => wEin(h, Z.get(h)))
        .join('')}</div>${wMehr()}`
    : '<p class="mut">Noch keine Workouts.</p>';
};
/* The cards come in the background, a few per frame. If the page is redrawn meanwhile, all of them are already included there */
export function mehr(b) {
  if (b.disabled) return;
  const Z = prZahl(),
    L = S.hist.slice(-view.hn - 20, -view.hn).reverse(),
    f = document.activeElement == b;
  view.hn += 20;
  b.disabled = true;
  b.textContent = 'Lädt …';
  let erste;
  const weiter = () => {
    if (!b.isConnected) return;
    if (!L.length) {
      b.disabled = false;
      b.textContent = 'Weitere anzeigen';
      if (S.hist.length <= view.hn) b.remove();
      if (f) erste?.focus({ preventScroll: true });
      return;
    }
    const W = $('#wl');
    W.insertAdjacentHTML(
      'beforeend',
      L.splice(0, 3)
        .map(h => wEin(h, Z.get(h)))
        .join(''),
    );
    erste ??= W.children[view.hn - 20];
    requestAnimationFrame(() => setTimeout(weiter));
  };
  requestAnimationFrame(() => setTimeout(weiter));
}
Object.assign(A, {
  more: () => mehr(M.querySelector('[data-a=more]')),
});
