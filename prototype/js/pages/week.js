import { formatDate, workoutCount } from '../core/format.js';
import { byVolume, bestVolumes, volumeShare, weightedSets } from '../core/muscle-load.js';
import {
  SPAN_WEEKS,
  SPAN_NAMES,
  WEEK_FULL,
  WEEK_MUSCLES,
  historyWeeks,
  timeRange,
  rangeLabel,
  spanWeeks,
} from '../core/week.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { button, dialogHead } from '../ui/parts.js';
import { openDialog, renderDialog } from '../ui/dialog.js';
import { heatColor } from '../ui/figure.js';
import { gapsHtml, muscleMap } from '../ui/muscle-load.js';

/* Table: one row per muscle, one column per week or block, oldest on the left. Tapping opens that period. Everything is divided so coarsely that at most 16 columns remain */
export function muscleHistory(z, n) {
  const A = historyWeeks(),
    b = z == 'j' ? 4 : z == 'a' ? [1, 4, 13].find(x => A / x <= 16) || 52 : 1,
    N = z == 'w' ? 8 : z == 'a' ? Math.ceil(A / b) : SPAN_WEEKS[z] / b,
    ab = z == 'w' ? n : n * N,
    K = Array.from({ length: N }, (_, i) => ab + i)
      .filter(i => i * b < A)
      .reverse();
  if (K.length < 2)
    return '<h2>Im Verlauf</h2><p class="sm mut">Ab der zweiten Woche siehst du hier, wie sich deine Muskeln entwickeln.</p>';
  const V = byVolume() && bestVolumes('w'),
    R = K.map(i => ({ i, ...timeRange(b, i) })),
    target = { 1: 'w', 4: 'm', 13: 'q', 52: 'j' }[b],
    valueOf = (o, x) =>
      x.m.some(m => o[m])
        ? x.m.reduce((a, m) => a + (o[m] ? (V ? volumeShare(o, V, m) : weightedSets(o[m]) / WEEK_FULL) : 0), 0) /
          x.m.length
        : null,
    shortDate = d => formatDate(d, b < 13 ? { day: 'numeric', month: 'short' } : { month: 'short', year: 'numeric' });
  return `<h2>Im Verlauf</h2><p class="sm mut" style="margin-bottom:10px">${{ 1: 'Jede Spalte ist eine Woche.', 4: 'Jede Spalte sind vier Wochen.', 13: 'Jede Spalte sind drei Monate.', 52: 'Jede Spalte ist ein Jahr.' }[b]} Antippen öffnet sie.</p><div class="mt"><div class="mn">${WEEK_MUSCLES.map(x => `<span>${x.n}</span>`).join('')}</div>${R.map(
    k =>
      `<button data-a="mzeit:${target}:${k.i}" aria-label="${rangeLabel(k)}, ${workoutCount(k.n)}" ${z == 'w' && k.i == n ? 'aria-current="true"' : ''}>${WEEK_MUSCLES.map(
        x => {
          const v = valueOf(k.o, x);
          return `<i${v != null ? ` style="background:${heatColor(v)}"` : ''}></i>`;
        },
      ).join('')}</button>`,
  ).join(
    '',
  )}</div><div class="row sp sm mut" style="margin-top:6px"><span>${shortDate(R[0].von)}</span><span>${shortDate(R.at(-1).bis)}</span></div>`;
}
Object.assign(DIALOGS, {
  woche: ({ z = 'w', n = 0 }) => {
    const W = spanWeeks(z),
      x = timeRange(W, n),
      t = muscleHistory(z, n),
      da = Object.keys(x.o).length,
      pf = (d, l, p, off) => button(`mzeit:${z}:${d}`, p, 'pf', `aria-label="${l}" ${off ? 'disabled' : ''}`);
    return (
      dialogHead('Muskeln') +
      `<div class="db"><div class="seg" role="group" aria-label="Zeitraum">${SPAN_NAMES.map(([k, l]) => button(`mzeit:${k}:0`, l, '', `aria-pressed="${k == z}"`)).join('')}</div><div class="row sp" style="margin:10px 0 4px">${z == 'a' ? '<span></span>' : pf(n + 1, 'Früher', '‹', (n + 1) * W >= historyWeeks())}<span style="text-align:center"><b>${n ? rangeLabel(x) : { w: 'Letzte 7 Tage', m: 'Letzte 4 Wochen', q: 'Letzte 3 Monate', j: 'Letzte 12 Monate', a: 'Seit dem ersten Workout' }[z]}</b><br><span class="sm mut">${n ? '' : `<span>${rangeLabel(x)}</span>, `}<span>${workoutCount(x.n)}</span></span></span>${z == 'a' ? '<span></span>' : pf(n - 1, 'Später', '›', !n)}</div>${z == 'w' ? '' : `<p class="sm mut" style="text-align:center">${byVolume() ? 'Volumen' : 'Sätze'} im Durchschnitt je Woche${x.kurz && z != 'a' ? ', gerechnet ab deinem ersten Workout' : ''}</p>`}
 ${muscleMap(x.o, { je: 'w', voll: WEEK_FULL, label: 'Muskeln nach Sätzen je Woche in diesem Zeitraum', leer: z == 'w' && !n ? 'In den letzten 7 Tagen gibt es noch kein Workout.' : 'In diesem Zeitraum gibt es kein Workout.', mitte: t + gapsHtml(x.o, [], n ? null : id => button('info:' + id, 'Info', 'txt'), byVolume() && bestVolumes('w')) })}${da ? '' : t}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  woche: z => openDialog('woche', { z: z || 'w', n: 0 }),
  mzeit: (z, n) => {
    Object.assign(view.stack.at(-1), { z, n: +n });
    renderDialog();
  },
});
