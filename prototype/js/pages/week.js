import { fd, nW } from '../core/format.js';
import { nachV, vBest, vT, wm } from '../core/muscle-load.js';
import { SPAN, SPL, VOLLW, WM, alter, raum, vonBis, wochen } from '../core/week.js';
import { A, DLG } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { btn, head } from '../ui/parts.js';
import { open, sheet } from '../ui/dialog.js';
import { farbe } from '../ui/figure.js';
import { luecken, mKarte } from '../ui/muscle-load.js';

/* Table: one row per muscle, one column per week or block, oldest on the left. Tapping opens that period. Everything is divided so coarsely that at most 16 columns remain */
export function mVerlauf(z, n) {
  const A = alter(),
    b = z == 'j' ? 4 : z == 'a' ? [1, 4, 13].find(x => A / x <= 16) || 52 : 1,
    N = z == 'w' ? 8 : z == 'a' ? Math.ceil(A / b) : SPAN[z] / b,
    ab = z == 'w' ? n : n * N,
    K = Array.from({ length: N }, (_, i) => ab + i)
      .filter(i => i * b < A)
      .reverse();
  if (K.length < 2)
    return '<h2>Im Verlauf</h2><p class="sm mut">Ab der zweiten Woche siehst du hier, wie sich deine Muskeln entwickeln.</p>';
  const V = nachV() && vBest('w'),
    R = K.map(i => ({ i, ...raum(b, i) })),
    ziel = { 1: 'w', 4: 'm', 13: 'q', 52: 'j' }[b],
    wert = (o, x) =>
      x.m.some(m => o[m])
        ? x.m.reduce((a, m) => a + (o[m] ? (V ? vT(o, V, m) : wm(o[m]) / VOLLW) : 0), 0) / x.m.length
        : null,
    kurzD = d => fd(d, b < 13 ? { day: 'numeric', month: 'short' } : { month: 'short', year: 'numeric' });
  return `<h2>Im Verlauf</h2><p class="sm mut" style="margin-bottom:10px">${{ 1: 'Jede Spalte ist eine Woche.', 4: 'Jede Spalte sind vier Wochen.', 13: 'Jede Spalte sind drei Monate.', 52: 'Jede Spalte ist ein Jahr.' }[b]} Antippen öffnet sie.</p><div class="mt"><div class="mn">${WM.map(x => `<span>${x.n}</span>`).join('')}</div>${R.map(
    k =>
      `<button data-a="mzeit:${ziel}:${k.i}" aria-label="${vonBis(k)}, ${nW(k.n)}" ${z == 'w' && k.i == n ? 'aria-current="true"' : ''}>${WM.map(
        x => {
          const v = wert(k.o, x);
          return `<i${v != null ? ` style="background:${farbe(v)}"` : ''}></i>`;
        },
      ).join('')}</button>`,
  ).join(
    '',
  )}</div><div class="row sp sm mut" style="margin-top:6px"><span>${kurzD(R[0].von)}</span><span>${kurzD(R.at(-1).bis)}</span></div>`;
}
Object.assign(DLG, {
  woche: ({ z = 'w', n = 0 }) => {
    const W = wochen(z),
      x = raum(W, n),
      t = mVerlauf(z, n),
      da = Object.keys(x.o).length,
      pf = (d, l, p, aus) => btn(`mzeit:${z}:${d}`, p, 'pf', `aria-label="${l}" ${aus ? 'disabled' : ''}`);
    return (
      head('Muskeln') +
      `<div class="db"><div class="seg" role="group" aria-label="Zeitraum">${SPL.map(([k, l]) => btn(`mzeit:${k}:0`, l, '', `aria-pressed="${k == z}"`)).join('')}</div><div class="row sp" style="margin:10px 0 4px">${z == 'a' ? '<span></span>' : pf(n + 1, 'Früher', '‹', (n + 1) * W >= alter())}<span style="text-align:center"><b>${n ? vonBis(x) : { w: 'Letzte 7 Tage', m: 'Letzte 4 Wochen', q: 'Letzte 3 Monate', j: 'Letzte 12 Monate', a: 'Seit dem ersten Workout' }[z]}</b><br><span class="sm mut">${n ? '' : `<span>${vonBis(x)}</span>, `}<span>${nW(x.n)}</span></span></span>${z == 'a' ? '<span></span>' : pf(n - 1, 'Später', '›', !n)}</div>${z == 'w' ? '' : `<p class="sm mut" style="text-align:center">${nachV() ? 'Volumen' : 'Sätze'} im Durchschnitt je Woche${x.kurz && z != 'a' ? ', gerechnet ab deinem ersten Workout' : ''}</p>`}
 ${mKarte(x.o, { je: 'w', voll: VOLLW, label: 'Muskeln nach Sätzen je Woche in diesem Zeitraum', leer: z == 'w' && !n ? 'In den letzten 7 Tagen gibt es noch kein Workout.' : 'In diesem Zeitraum gibt es kein Workout.', mitte: t + luecken(x.o, [], n ? null : id => btn('info:' + id, 'Info', 'txt')) })}${da ? '' : t}</div>`
    );
  },
});
Object.assign(A, {
  woche: z => open('woche', { z: z || 'w', n: 0 }),
  mzeit: (z, n) => {
    Object.assign(view.stack.at(-1), { z, n: +n });
    sheet();
  },
});
