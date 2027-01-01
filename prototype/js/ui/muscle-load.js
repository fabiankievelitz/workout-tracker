import { SHARES, MUSCLE_NAMES } from '../data/muscles.js';
import { groupName } from '../core/language.js';
import { READY_PLANS } from '../data/plans.js';
import { settings } from '../core/settings.js';
import { escapeHtml, setCount, formatNumber } from '../core/format.js';
import { state } from '../core/store.js';
import {
  FULL_SETS,
  effort,
  formatLoad,
  datedItems,
  byVolume,
  bestVolumes,
  volumeShare,
  weightedSets,
} from '../core/muscle-load.js';
import {
  WEEK_SHORT,
  WEEK_FULL,
  missingMuscles,
  groupLoads,
  groupVolumes,
  shortMuscles,
  timeRange,
  suggestExercises,
  spanWeeks,
} from '../core/week.js';
import { findPlan, planEffort, planItems, findTemplate } from '../core/plans.js';
import { ACTIONS } from './registry.js';
import { view } from './view.js';
import { $, dialogEl } from './dom.js';
import { button } from './parts.js';
import { renderDialog } from './dialog.js';
import { render } from './page.js';
import { thumbButton } from './photos.js';
import { bodyMap, heatColor, heatFill } from './figure.js';

/* Switch between sets and volume. Plans and templates have no weights and therefore only sets */
export const measureChoice = () =>
  `<div class="seg" role="group" aria-label="Belastung messen in" style="margin:4px 0 10px">${[
    ['s', 'Sätze'],
    ['v', 'Volumen'],
  ]
    .map(([k, l]) => button('mass:' + k, l, '', `aria-pressed="${settings.mass == k}"`))
    .join('')}</div>`;
export function volumeMap(o, { je, label, mitte }) {
  const R = bestVolumes(je),
    L = Object.entries(o)
      .filter(x => x[1].v >= 0.5)
      .sort((a, b) => volumeShare(o, R, b[0]) - volumeShare(o, R, a[0]) || b[1].v - a[1].v),
    A1 = L.filter(x => x[1].p),
    A2 = L.filter(x => !x[1].p),
    N = Object.keys(o).filter(m => o[m].v < 0.5),
    best = je == 'w' ? 'deine beste Woche' : 'dein bestes Workout';
  const U = je == 'w' ? missingMuscles(o) : null;
  return (
    bodyMap(
      m => (o[m] ? heatColor(volumeShare(o, R, m)) : U?.has(m) ? 'um' : ''),
      'mset',
      label.replace('Sätzen', 'Volumen'),
    ) +
    `<div id="mn" class="sm" style="text-align:center;min-height:44px" aria-live="polite"><span class="mut">Muskel antippen, um die Übungen zu sehen</span></div><div class="row sm mut" style="margin:6px 0 10px">nichts<span class="scale null${U ? ' um' : ''}"></span>wenig<span class="scale"></span><span>${best}</span></div><p class="sm mut">${je == 'w' ? 'Volumen ist Gewicht mal Wiederholungen. Jeder Muskel wird mit seiner eigenen bisher besten Woche verglichen, denn Beine bewegen immer mehr als Schultern.' : 'Volumen ist Gewicht mal Wiederholungen. Jeder Muskel wird mit seinem eigenen bisher besten Workout verglichen, denn Beine bewegen immer mehr als Schultern.'} <span>${`Unterstützend zählt ${formatNumber(SHARES.q)}, stabilisierend ${formatNumber(SHARES.t)}.`}</span></p>${mitte}` +
    (A1.length
      ? `<div class="mg"><span class="lab">Direkt trainiert, umgerechnetes Volumen</span>${A1.map(([m, x]) => `<button class="mz" data-a="mwahl:${m}" data-m="${m}"><span class="row"><b>${MUSCLE_NAMES[m]}</b><span class="sm mut">${formatLoad(x.v)} · ${Math.round(100 * volumeShare(o, R, m))} %</span></span><span class="bal"><i style="width:${100 * volumeShare(o, R, m)}%"></i></span></button>`).join('')}</div>`
      : '') +
    (A2.length
      ? `<div class="mg"><span class="lab">Nur mitgearbeitet, umgerechnetes Volumen</span><div>${A2.map(([m, x]) => `<button class="${x.q ? 'm2' : 'm3'}" data-a="mwahl:${m}" data-m="${m}">${MUSCLE_NAMES[m]} · ${formatLoad(x.v)}</button>`).join('')}</div></div>`
      : '') +
    (N.length
      ? `<div class="mg"><span class="lab">Trainiert, aber ohne Volumen</span><p class="sm mut" style="margin-bottom:8px">Halteübungen und Übungen ohne Gewicht haben kein Volumen.</p><div>${N.map(m => `<button class="m3" data-a="mwahl:${m}" data-m="${m}">${MUSCLE_NAMES[m]}</button>`).join('')}</div></div>`
      : '')
  );
}
/* Muscle map of a workout with a list: directly trained ones as bars, the others small below. Numbers are converted sets */
export function muscleMap(
  o,
  {
    voll = FULL_SETS,
    label = 'Muskeln nach Sätzen in diesem Workout',
    leer = 'Noch keine Sätze abgehakt. Aufwärmsätze zählen nicht.',
    mitte = '',
    je = '',
  } = {},
) {
  if (je && Object.keys(o).length) {
    const u = measureChoice();
    if (byVolume()) return u + volumeMap(o, { je, label, mitte });
    return u + muscleMap(o, { voll, label, leer, mitte, kg: 1 });
  }
  const kg = arguments[1]?.kg;
  const L = Object.entries(o).sort((a, b) => weightedSets(b[1]) - weightedSets(a[1])),
    top = Math.max(voll, ...L.map(x => weightedSets(x[1]))),
    A1 = L.filter(x => x[1].p),
    A2 = L.filter(x => !x[1].p),
    i = n => `<i style="width:${(100 * n) / top}%"></i>`;
  const U = voll == WEEK_FULL && L.length ? missingMuscles(o) : null,
    hz = heatFill(o, voll);
  return (
    bodyMap(m => hz(m) || (U?.has(m) ? 'um' : ''), 'mset', label) +
    `<div id="mn" class="sm" style="text-align:center;min-height:44px" aria-live="polite"><span class="mut">${L.length ? 'Muskel antippen, um die Übungen zu sehen' : leer}</span></div>` +
    (L.length
      ? `<div class="row sm mut" style="margin:6px 0 10px">nichts<span class="scale null${U ? ' um' : ''}"></span>wenig<span class="scale"></span>ab ${voll} Sätzen</div><p class="sm mut">${`Ein Satz zählt für Hauptmuskeln 1, unterstützend ${formatNumber(SHARES.q)}, stabilisierend ${formatNumber(SHARES.t)}.`}${kg ? '</p><p class="sm mut">Lockere Sätze zählen weniger, gemessen an Gewicht und Wiederholungen deiner besten Leistung in den 90 Tagen davor.' : ''}</p>` +
        mitte
      : '') +
    (A1.length
      ? `<div class="mg"><span class="lab">Direkt trainiert, umgerechnete Sätze</span>${A1.map(([m, x]) => `<button class="mz" data-a="mwahl:${m}" data-m="${m}"><span class="row"><b>${MUSCLE_NAMES[m]}</b><span class="sm mut"><span>${setCount(weightedSets(x))}</span>${kg && x.v >= 0.5 ? ` · ${formatLoad(x.v)}` : ''}</span></span><span class="bal">${i(x.p)}${i(x.q * SHARES.q)}${i(x.t * SHARES.t)}</span></button>`).join('')}</div>`
      : '') +
    (A2.length
      ? `<div class="mg"><span class="lab">Nur mitgearbeitet, umgerechnete Sätze</span><div>${A2.map(([m, x]) => `<button class="${x.q ? 'm2' : 'm3'}" data-a="mwahl:${m}" data-m="${m}">${MUSCLE_NAMES[m]} · ${formatNumber(weightedSets(x))}</button>`).join('')}</div></div>`
      : '')
  );
}
export const groupBar = (o, z) =>
  `<span class="gs${z ? ' gz' : ''}" style="--z:${(100 * WEEK_SHORT) / WEEK_FULL}%"${z ? '' : ' aria-hidden="true"'}>${groupLoads(
    o,
  )
    .map(
      x =>
        `<span class="gb${x.v < WEEK_SHORT ? ' ku' : ''}"><span>${groupName(x.g)}</span><i><b style="width:${Math.min(100, (100 * x.v) / WEEK_FULL)}%"></b></i>${z ? `<span class="r">${formatNumber(x.v)}</span>` : ''}</span>`,
    )
    .join(
      '',
    )}<span class="gb gm"><i style="visibility:hidden;height:0"></i><span style="margin:0;transform:none;display:block"><span>${setCount(WEEK_SHORT)}</span></span></span></span>`;
/* In volume there is no guide value, so no line and nothing in bold. z = with numbers */
const volumeBar = (o, R, z) =>
  `<span class="gs${z ? ' gz' : ''} ov"${z ? '' : ' aria-hidden="true"'}>${groupVolumes(o, R)
    .map(
      x =>
        `<span class="gb"><span>${groupName(x.g)}</span><i><b style="width:${100 * x.v}%"></b></i>${z ? `<span class="r">${Math.round(100 * x.v)} %</span>` : ''}</span>`,
    )
    .join('')}${z ? '' : '<span class="gm"><span>deine beste Woche</span></span>'}</span>`;
/* Bars and colors of the last 7 days on the training page, in volume or sets as chosen */
export function weekLoad(o) {
  const R = byVolume() && bestVolumes('w');
  return R
    ? { bars: volumeBar(o, R), fill: m => (o[m] ? heatColor(volumeShare(o, R, m)) : '') }
    : { bars: groupBar(o), fill: heatFill(o, WEEK_FULL) };
}
export const muscleList = L => L.map(n => `<span>${n}</span>`).join(', ');
/* In volume the sets stay next to it, they decide what falls short */
const shortText = (x, o) => {
  const v = x.m.reduce((a, m) => a + (o[m]?.v || 0), 0) / x.m.length;
  return `<span>${setCount(x.v)}</span>${v >= 0.5 ? ` · ${formatLoad(v)}` : ''}`;
};
/* What falls short and which exercises fit. a(id) = button behind the suggestion, without a no suggestions. R = best weeks if the load is shown in volume. What falls short always follows the sets, only they have a guide value */
export function gapsHtml(o, except, a, R) {
  const L = shortMuscles(o),
    V = L.length && a ? suggestExercises(o, 3, except) : [];
  return (
    `<h2>Muskelgruppen</h2><p class="sm mut" style="margin-bottom:8px">${R ? 'Volumen pro Woche im Vergleich zu deiner besten Woche, Durchschnitt der großen Muskeln.' : 'Sätze pro Woche, Durchschnitt der großen Muskeln. Der Strich ist der Richtwert.'}</p>${R ? volumeBar(o, R, 1) : groupBar(o, 1)}` +
    (L.length
      ? `<h2>Kommt zu kurz</h2><p class="sm mut" style="margin-bottom:8px">${`Unter ${WEEK_SHORT} umgerechneten Sätzen pro Woche. Ein Richtwert, kein Muss.`}</p><div class="mg" style="margin:0"><div>${L.map(x => `<span class="kz"><span>${x.n}</span> · ${R ? shortText(x, o) : formatNumber(x.v)}</span>`).join('')}</div></div>${V.length ? `<p class="lab" style="margin-top:16px">Dazu passt</p>${V.map(v => suggestionRow(v, a(v.e.id))).join('')}` : ''}`
      : '<div class="tip" style="margin-top:16px"><b>Alle großen Muskeln sind abgedeckt.</b></div>')
  );
}
export const suggestionRow = (v, b) =>
  `<div class="li">${thumbButton(v.e)}<span class="grow"><b>${escapeHtml(v.e.n)}</b><br><span class="sm mut">${muscleList(v.m)}</span></span>${b}</div>`;
Object.assign(ACTIONS, {
  mset: m => {
    const s = view.stack.at(-1),
      h = state.hist.find(h => h.id == s.id),
      o =
        s.t == 'ptag' || s.t == 'fvorl'
          ? effort(planItems({ w: 1, t: [findTemplate(s.p, s.g)] }))
          : s.t == 'woche'
            ? timeRange(spanWeeks(s.z), s.n).o
            : s.t == 'plan'
              ? planEffort(findPlan(s.id))
              : s.t == 'fertig'
                ? planEffort(READY_PLANS.find(p => p.k == s.k))
                : effort(h && datedItems(h)),
      x = o[m],
      B = new Map();
    x?.by.forEach(([n, c, f, v, a]) => {
      const y = B.get(n + f) || [n, 0, f, 0, 0];
      y[1] += c;
      y[3] += v;
      y[4] += a;
      B.set(n + f, y);
    });
    const zt = x => Math.round(x * 10) / 10;
    $('#mn').innerHTML =
      `<b>${MUSCLE_NAMES[m]}</b><br>${x ? [...B.values()].map(([n, c, f, v, a]) => `<span>${escapeHtml(n)}: ${setCount(zt(a))}${{ q: ' unterstützend', t: ' stabilisierend' }[f] || ''}</span>${zt(a) != zt(c) ? ` <span>${`(zählt wie ${formatNumber(zt(c))})`}</span>` : ''}${v >= 0.5 ? `, ${formatLoad(v)}` : ''}`).join('<br>') : `<span class="mut">${{ woche: s.z == 'w' && !s.n ? 'in den letzten 7 Tagen nicht trainiert' : 'in diesem Zeitraum nicht trainiert', plan: 'in diesem Plan nicht trainiert', fertig: 'in diesem Plan nicht trainiert' }[s.t] || 'in diesem Workout ' + (h || s.t == 'ptag' || s.t == 'fvorl' ? '' : 'noch ') + 'nicht trainiert'}</span>`}`;
    $('#mn').scrollIntoView({ block: 'nearest' });
  },
  mass: k => {
    settings.mass = k;
    /* The training page behind it follows too, render saves */
    render();
    const y = dialogEl.querySelector('.db').scrollTop;
    renderDialog();
    dialogEl.querySelector('.db').scrollTop = y;
  },
});
