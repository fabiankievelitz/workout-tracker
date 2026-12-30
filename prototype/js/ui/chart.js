import { parseDate, escapeHtml, formatDate, formatNumber } from '../core/format.js';
import { shownUnit, toShown } from '../core/units.js';
import { state } from '../core/store.js';
import { PERIODS, averageBy, periodLabel } from '../core/stats.js';
import { daysBetween } from '../core/week.js';
import { $ } from './dom.js';
import { button } from './parts.js';

/* Measured, because the letters are larger with a large type setting on the phone */
const labelWidth = L => {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<svg class="ch" style="position:absolute;visibility:hidden">${L.map(l => `<text>${l}</text>`).join('')}</svg>`,
  );
  const box = document.body.lastElementChild,
    w = Math.max(...[...box.children].map(t => t.getComputedTextLength()));
  box.remove();
  return Math.ceil(w);
};
/* w = what the average stands for, empty for single entries */
export const chartHead = (v, u, l, w) =>
  `<b>${formatNumber(v >= 1000 ? Math.round(v) : Math.round(v * 10) / 10)} ${u}</b><span class="sm mut">${w ? `<span>${w}</span> · ` : ''}<span>${l}</span></span>`;
/* Round steps of the axis: 1, 2, 2.5 or 5 times a power of ten, at most three intervals */
export const axisStep = d =>
  [1, 2, 2.5, 5, 10].map(x => x * 10 ** Math.floor(Math.log10(d / 3))).find(x => d / x <= 3 + 1e-9);
/* oben = selection of the measure, bal = bars from zero for amounts, otherwise a line for values such as weight, where zero says nothing.
 Bars are on the time axis, a week without an entry stays empty. The last 30 entries are shown, for bars the last 30 weeks or months */
export function chart(pts, u, id, { oben = '', was = 'Durchschnitt', bal } = {}) {
  pts = pts.map(p => ({ ...p, v: toShown(p.v, u) }));
  u = shownUnit(u);
  if (pts.length < 2) return oben + '<p class="mut">Der Verlauf erscheint ab zwei Einträgen.</p>';
  const per = state.per || 'w',
    w = per == 'e' ? '' : was,
    choice = `<div class="per" role="group" aria-label="Durchschnitt je Zeitraum">${PERIODS.map(([k, l]) => button('per:' + k, l, '', `aria-pressed="${k == per}"`)).join('')}</div>`;
  pts = averageBy(pts, per);
  if (pts.length < 2)
    return (
      oben +
      `<p class="cr">${chartHead(pts[0].v, u, periodLabel(pts[0].d, per), w)}</p><p class="mut">Das Diagramm erscheint ab zwei ${per == 'w' ? 'Wochen' : 'Monaten'} mit Einträgen.</p>` +
      choice
    );
  const nr = (p, i) =>
      per == 'w'
        ? Math.round(daysBetween(pts[0].d, p.d) / 7)
        : per == 'm'
          ? 12 * p.d.slice(0, 4) + +p.d.slice(5, 7)
          : i,
    N = pts.map(nr),
    z = N.at(-1);
  pts = bal ? pts.filter((p, i) => z - N[i] < 30) : pts.slice(-30);
  const n0 = z - N.filter(x => z - x < 30)[0] + 1;
  const W = Math.min(480, innerWidth) - (id == 'ex' ? 32 : 48),
    H = 180,
    B = H - 24,
    v = pts.map(p => p.v),
    t = pts.map(p => +parseDate(p.d)),
    lo = Math.min(...v),
    hi = Math.max(...v),
    st = axisStep(bal ? hi : hi - lo || 1);
  let a = bal ? 0 : Math.floor(lo / st + 1e-9) * st,
    b = Math.ceil(hi / st - 1e-9) * st;
  if (a == b) {
    a -= st;
    b += st;
  }
  const T = Array.from({ length: Math.round((b - a) / st) + 1 }, (_, i) => a + i * st),
    L = labelWidth(T.map(formatNumber)) + 10,
    f = (W - L) / n0,
    g = Math.min(40, f * 0.76),
    Y = k => B - ((k - a) / (b - a)) * (B - 8),
    X = i =>
      bal
        ? L + (n0 - 1 - z + N[N.length - pts.length + i] + 0.5) * f
        : L + 6 + ((t[i] - t[0]) / (t.at(-1) - t[0] || 1)) * (W - L - 12),
    column = (x, h) => {
      const r = Math.min(4, g / 2, h);
      return `<path class="ba" d="M${x - g / 2} ${B}v${r - h}q0 ${-r} ${r} ${-r}h${g - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`;
    },
    dateText = d =>
      formatDate(d, per == 'm' ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });
  return `${oben}<p id="${id}r" class="cr" aria-live="polite">${chartHead(v.at(-1), u, periodLabel(pts.at(-1).d, per), w)}</p><svg class="ch" data-id="${id}" data-u="${u}" data-w="${w}" data-p="${escapeHtml(JSON.stringify(pts.map((p, i) => [Math.round(X(i)), Math.round(Y(p.v)), p.v, periodLabel(p.d, per)])))}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf, ${pts.length} ${{ e: 'Einträge', w: 'Wochen', m: 'Monate' }[per]}">
 ${T.map(m => `<path d="M${L} ${Y(m)}H${W}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(m) + 4.5}" text-anchor="end">${formatNumber(m)}</text>`).join('')}
 ${
   bal
     ? v
         .map((k, i) => column(X(i), B - Y(k)))
         .join('')
         .replace(/class="ba"(?!.*class="ba")/, 'class="ba an"')
     : `<polyline points="${v.map((k, i) => X(i) + ',' + Y(k)).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path class="cx" stroke="var(--mut)" stroke-dasharray="3 3"/><circle class="dot" cx="${X(v.length - 1)}" cy="${Y(v.at(-1))}" r="5" fill="var(--ac)" stroke="var(--bg)" stroke-width="2"/>`
 }
 <text x="${L}" y="${H - 4}">${dateText(pts[0].d)}</text><text x="${W}" y="${H - 4}" text-anchor="end">${dateText(pts.at(-1).d)}</text></svg>${choice}`;
}
export const chartHover = e => {
  const c = e.target.closest?.('.ch');
  if (!c) return;
  const b = c.getBoundingClientRect(),
    P = JSON.parse(c.dataset.p),
    x = ((e.clientX - b.left) / b.width) * c.viewBox.baseVal.width,
    i = P.reduce((a, k, j) => (Math.abs(k[0] - x) < Math.abs(P[a][0] - x) ? j : a), 0),
    p = P[i],
    d = c.querySelector('.dot');
  c.querySelectorAll('.ba').forEach((r, j) => r.classList.toggle('an', j == i));
  if (d) {
    c.querySelector('.cx').setAttribute('d', `M${p[0]} 8V156`);
    d.setAttribute('cx', p[0]);
    d.setAttribute('cy', p[1]);
  }
  $('#' + c.dataset.id + 'r').innerHTML = chartHead(p[2], c.dataset.u, p[3], c.dataset.w);
};
document.addEventListener('pointermove', chartHover);
document.addEventListener('pointerdown', chartHover);
