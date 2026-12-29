import { ANT, ST } from '../data/muscles.js';
import { FERTIG } from '../data/plans.js';
import { ein } from '../core/settings.js';
import { esc, nS, num } from '../core/format.js';
import { S, save } from '../core/store.js';
import { VOLL, effort, kgT, mitD, nachV, vBest, vT, wm } from '../core/muscle-load.js';
import { KURZW, VOLLW, fehltM, gruppen, kurz, raum, vorschlag, wochen } from '../core/week.js';
import { plan, planE, planItems, tagV } from '../core/plans.js';
import { A } from './registry.js';
import { view } from './view.js';
import { $, D } from './dom.js';
import { btn } from './parts.js';
import { sheet } from './dialog.js';
import { klickBild } from './photos.js';
import { bodyMap, farbe, heat } from './figure.js';

/* Switch between sets and volume. Plans and templates have no weights and therefore only sets */
export const massW = () =>
  `<div class="seg" role="group" aria-label="Belastung messen in" style="margin:4px 0 10px">${[
    ['s', 'Sätze'],
    ['v', 'Volumen'],
  ]
    .map(([k, l]) => btn('mass:' + k, l, '', `aria-pressed="${ein.bel == k}"`))
    .join('')}</div>`;
export function vKarte(o, { je, label, mitte }) {
  const R = vBest(je),
    L = Object.entries(o)
      .filter(x => x[1].v >= 0.5)
      .sort((a, b) => vT(o, R, b[0]) - vT(o, R, a[0]) || b[1].v - a[1].v),
    A1 = L.filter(x => x[1].p),
    A2 = L.filter(x => !x[1].p),
    N = Object.keys(o).filter(m => o[m].v < 0.5),
    best = je == 'w' ? 'deine beste Woche' : 'dein bestes Workout';
  const U = je == 'w' ? fehltM(o) : null;
  return (
    bodyMap(m => (o[m] ? farbe(vT(o, R, m)) : U?.has(m) ? 'um' : ''), 'mset', label.replace('Sätzen', 'Volumen')) +
    `<div id="mn" class="sm" style="text-align:center;min-height:44px" aria-live="polite"><span class="mut">Muskel antippen, um die Übungen zu sehen</span></div><div class="row sm mut" style="margin:6px 0 10px">nichts<span class="scale null${U ? ' um' : ''}"></span>wenig<span class="scale"></span><span>${best}</span></div><p class="sm mut">${je == 'w' ? 'Volumen ist Gewicht mal Wiederholungen. Jeder Muskel wird mit seiner eigenen bisher besten Woche verglichen, denn Beine bewegen immer mehr als Schultern.' : 'Volumen ist Gewicht mal Wiederholungen. Jeder Muskel wird mit seinem eigenen bisher besten Workout verglichen, denn Beine bewegen immer mehr als Schultern.'} <span>${`Unterstützend zählt ${num(ANT.q)}, stabilisierend ${num(ANT.t)}.`}</span></p>${mitte}` +
    (A1.length
      ? `<div class="mg"><span class="lab">Direkt trainiert, umgerechnetes Volumen</span>${A1.map(([m, x]) => `<button class="mz" data-a="mwahl:${m}" data-m="${m}"><span class="row"><b>${ST[m]}</b><span class="sm mut">${kgT(x.v)} · ${Math.round(100 * vT(o, R, m))} %</span></span><span class="bal"><i style="width:${100 * vT(o, R, m)}%"></i></span></button>`).join('')}</div>`
      : '') +
    (A2.length
      ? `<div class="mg"><span class="lab">Nur mitgearbeitet, umgerechnetes Volumen</span><div>${A2.map(([m, x]) => `<button class="${x.q ? 'm2' : 'm3'}" data-a="mwahl:${m}" data-m="${m}">${ST[m]} · ${kgT(x.v)}</button>`).join('')}</div></div>`
      : '') +
    (N.length
      ? `<div class="mg"><span class="lab">Trainiert, aber ohne Volumen</span><p class="sm mut" style="margin-bottom:8px">Halteübungen und Übungen ohne Gewicht haben kein Volumen.</p><div>${N.map(m => `<button class="m3" data-a="mwahl:${m}" data-m="${m}">${ST[m]}</button>`).join('')}</div></div>`
      : '')
  );
}
/* Muscle map of a workout with a list: directly trained ones as bars, the others small below. Numbers are converted sets */
export function mKarte(
  o,
  {
    voll = VOLL,
    label = 'Muskeln nach Sätzen in diesem Workout',
    leer = 'Noch keine Sätze abgehakt. Aufwärmsätze zählen nicht.',
    mitte = '',
    je = '',
  } = {},
) {
  if (je && Object.keys(o).length) {
    const u = massW();
    if (nachV()) return u + vKarte(o, { je, label, mitte });
    return u + mKarte(o, { voll, label, leer, mitte, kg: 1 });
  }
  const kg = arguments[1]?.kg;
  const L = Object.entries(o).sort((a, b) => wm(b[1]) - wm(a[1])),
    top = Math.max(voll, ...L.map(x => wm(x[1]))),
    A1 = L.filter(x => x[1].p),
    A2 = L.filter(x => !x[1].p),
    i = n => `<i style="width:${(100 * n) / top}%"></i>`;
  const U = voll == VOLLW && L.length ? fehltM(o) : null,
    hz = heat(o, voll);
  return (
    bodyMap(m => hz(m) || (U?.has(m) ? 'um' : ''), 'mset', label) +
    `<div id="mn" class="sm" style="text-align:center;min-height:44px" aria-live="polite"><span class="mut">${L.length ? 'Muskel antippen, um die Übungen zu sehen' : leer}</span></div>` +
    (L.length
      ? `<div class="row sm mut" style="margin:6px 0 10px">nichts<span class="scale null${U ? ' um' : ''}"></span>wenig<span class="scale"></span>ab ${voll} Sätzen</div><p class="sm mut">${`Ein Satz zählt für Hauptmuskeln 1, unterstützend ${num(ANT.q)}, stabilisierend ${num(ANT.t)}.`}${kg ? '</p><p class="sm mut">Lockere Sätze zählen weniger, gemessen an Gewicht und Wiederholungen deiner besten Leistung in den 90 Tagen davor.' : ''}</p>` +
        mitte
      : '') +
    (A1.length
      ? `<div class="mg"><span class="lab">Direkt trainiert, umgerechnete Sätze</span>${A1.map(([m, x]) => `<button class="mz" data-a="mwahl:${m}" data-m="${m}"><span class="row"><b>${ST[m]}</b><span class="sm mut"><span>${nS(wm(x))}</span>${kg && x.v >= 0.5 ? ` · ${kgT(x.v)}` : ''}</span></span><span class="bal">${i(x.p)}${i(x.q * ANT.q)}${i(x.t * ANT.t)}</span></button>`).join('')}</div>`
      : '') +
    (A2.length
      ? `<div class="mg"><span class="lab">Nur mitgearbeitet, umgerechnete Sätze</span><div>${A2.map(([m, x]) => `<button class="${x.q ? 'm2' : 'm3'}" data-a="mwahl:${m}" data-m="${m}">${ST[m]} · ${num(wm(x))}</button>`).join('')}</div></div>`
      : '')
  );
}
export const gBalken = (o, z) =>
  `<span class="gs${z ? ' gz' : ''}" style="--z:${(100 * KURZW) / VOLLW}%"${z ? '' : ' aria-hidden="true"'}>${gruppen(o)
    .map(
      x =>
        `<span class="gb${x.v < KURZW ? ' ku' : ''}"><span>${x.g}</span><i><b style="width:${Math.min(100, (100 * x.v) / VOLLW)}%"></b></i>${z ? `<span class="r">${num(x.v)}</span>` : ''}</span>`,
    )
    .join(
      '',
    )}<span class="gb gm"><i style="visibility:hidden;height:0"></i><span style="margin:0;transform:none;display:block"><span>${nS(KURZW)}</span></span></span></span>`;
export const mListe = L => L.map(n => `<span>${n}</span>`).join(', ');
/* What falls short and which exercises fit. a(id) = button behind the suggestion, without a no suggestions */
export function luecken(o, nicht, a) {
  const L = kurz(o),
    V = L.length && a ? vorschlag(o, 3, nicht) : [];
  return (
    `<h2>Muskelgruppen</h2><p class="sm mut" style="margin-bottom:8px">Sätze pro Woche, Durchschnitt der großen Muskeln. Der Strich ist der Richtwert.</p>${gBalken(o, 1)}` +
    (L.length
      ? `<h2>Kommt zu kurz</h2><p class="sm mut" style="margin-bottom:8px">${`Unter ${KURZW} umgerechneten Sätzen pro Woche. Ein Richtwert, kein Muss.`}</p><div class="mg" style="margin:0"><div>${L.map(x => `<span class="kz"><span>${x.n}</span> · ${num(x.v)}</span>`).join('')}</div></div>${V.length ? `<p class="lab" style="margin-top:16px">Dazu passt</p>${V.map(v => vZeile(v, a(v.e.id))).join('')}` : ''}`
      : '<div class="tip" style="margin-top:16px"><b>Alle großen Muskeln sind abgedeckt.</b></div>')
  );
}
export const vZeile = (v, b) =>
  `<div class="li">${klickBild(v.e)}<span class="grow"><b>${esc(v.e.n)}</b><br><span class="sm mut">${mListe(v.m)}</span></span>${b}</div>`;
Object.assign(A, {
  mset: m => {
    const s = view.stack.at(-1),
      h = S.hist.find(h => h.id == s.id),
      o =
        s.t == 'ptag' || s.t == 'fvorl'
          ? effort(planItems({ w: 1, t: [tagV(s.p, s.g)] }))
          : s.t == 'woche'
            ? raum(wochen(s.z), s.n).o
            : s.t == 'plan'
              ? planE(plan(s.id))
              : s.t == 'fertig'
                ? planE(FERTIG.find(p => p.k == s.k))
                : effort(h && mitD(h)),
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
      `<b>${ST[m]}</b><br>${x ? [...B.values()].map(([n, c, f, v, a]) => `<span>${esc(n)}: ${nS(zt(a))}${{ q: ' unterstützend', t: ' stabilisierend' }[f] || ''}</span>${zt(a) != zt(c) ? ` <span>${`(zählt wie ${num(zt(c))})`}</span>` : ''}${v >= 0.5 ? `, ${kgT(v)}` : ''}`).join('<br>') : `<span class="mut">${{ woche: s.z == 'w' && !s.n ? 'in den letzten 7 Tagen nicht trainiert' : 'in diesem Zeitraum nicht trainiert', plan: 'in diesem Plan nicht trainiert', fertig: 'in diesem Plan nicht trainiert' }[s.t] || 'in diesem Workout ' + (h || s.t == 'ptag' || s.t == 'fvorl' ? '' : 'noch ') + 'nicht trainiert'}</span>`}`;
    $('#mn').scrollIntoView({ block: 'nearest' });
  },
  mass: k => {
    ein.bel = k;
    save();
    const y = D.querySelector('.db').scrollTop;
    sheet();
    D.querySelector('.db').scrollTop = y;
  },
});
