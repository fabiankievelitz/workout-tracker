import { formatTime } from '../core/format.js';
import { KG, formatKg } from '../core/units.js';
import { state } from '../core/store.js';
import { exercise } from '../core/exercises.js';
import { formatShort, baseField, formatSet, loadKey, setName, fieldText } from '../core/sets.js';
import { canAskRir, previousSet, rirIsNew, looksTooHeavy } from '../core/workout.js';
import { ACTIONS } from './registry.js';
import { view } from './view.js';
import { objectId } from './dom.js';
import { ICONS, CHECK_ICON } from './icons.js';
import { button } from './parts.js';
import { restLineHtml } from './rest-bar.js';

export const tooHeavyHtml = (it, s, i, j) => {
  const z = looksTooHeavy(it, s);
  return z
    ? `<div class="tip" data-fk="z${objectId(s)}" role="status"><p><b>${formatKg(z.v)} ${KG}, stimmt das?</b></p>${z.b > 0 ? `<p class="sm">Bisher höchstens ${formatKg(z.b)} ${KG}.</p>` : ''}<div class="row" style="gap:18px">${z.n ? button(`komma:${i}:${j}`, `${formatKg(z.n)} ${KG} nehmen`, 'txt') : button(`aendern:${i}:${j}`, 'Ändern', 'txt')}${button(`stimmt:${i}:${j}`, 'Stimmt so', 'txt')}</div></div>`
    : '';
};
export const rirRow = (s, a) =>
  `<div class="rir" data-fk="r${objectId(s)}" role="group" aria-label="Wiederholungen in Reserve"><span class="sm mut">RIR</span>${[0, 1, 2, 3, 4].map(r => `<button data-a="${a}:${r}" aria-pressed="${s.rir === r}">${r == 4 ? '4+' : r}</button>`).join('')}</div>`;
export const askFirst = (i, j) => {
  if (state.w.edit) return false;
  const it = state.w.items[i],
    s = it.sets[j];
  if (!canAskRir(s, exercise(it.e)) || s.ask) return false;
  ACTIONS.ask(i, j);
  return true;
};
export function setRow(it, i, j, e, G, l, cols) {
  const s = it.sets[j],
    nm = setName(it, j),
    pv = previousSet(it, j, l),
    end = G.at(-1).k.at(-1);
  G.forEach(g => g.k.forEach(f => (s[f] ??= s[baseField(f)] ?? 0)));
  if (typeof s.kg0 != 'string') s.kg0 = loadKey(s);
  const cell = (f, u) => {
      const on = view.pad?.s == s && view.pad.f == f,
        run = view.stopwatch?.s == s && view.stopwatch.f == f;
      return `<button class="f ${String(on && view.pad.buf != null ? view.pad.buf : fieldText(s, f)).length > 4 ? 'lg' : ''} ${on ? 'on' : ''} ${on && view.pad.buf == null ? 'fresh' : ''}" data-a="fld:${i}:${j}:${f}" aria-label="${nm}, ${e.teile && baseField(f) == 'r' ? 'Wdh. ' + e.teile[['r', 'rT', 'rW'].indexOf(f)] : u}${s[baseField(f) + 'R'] != null && G.some(g => g.k.includes(baseField(f) + 'R')) ? (f == baseField(f) ? ' links' : ' rechts') : ''}: ${fieldText(s, f)}"><span${run ? ' id="swt"' : ''}>${run ? formatTime((Date.now() - view.stopwatch.t) / 1000) : on && view.pad.buf != null ? view.pad.buf : fieldText(s, f)}</span>${f == end && s.done && s.rir != null && !s.ask ? `<small>RIR ${s.rir == 4 ? '4+' : s.rir}</small>` : ''}</button>`;
    },
    cells = G.map(g =>
      g.k.length > 1 ? `<span class="pr">${g.k.map(f => cell(f, g.u)).join('')}</span>` : cell(g.k[0], g.u),
    ).join('');
  return `<div class="sw" data-fk="s${objectId(s)}" data-i="${i}" data-j="${j}"><div class="bin">${ICONS.bin}<span>Löschen</span></div><div class="sr tb ${s.done ? 'done' : ''}" ${canAskRir(s, e) ? `data-a="ask:${i}:${j}"` : ''} style="${cols}">
  <button class="no ${s.k != 'a' ? 'k' : ''}" data-a="set:${i}:${j}" aria-label="${nm}, Art ändern">${s.k == 'a' ? nm.slice(5) : { w: 'Aufw.', d: 'Drop', p: 'R-P' }[s.k]}</button>
  ${pv ? `<button class="pv" data-a="prev:${i}:${j}" aria-label="Werte vom letzten Mal übernehmen: ${formatSet(e, pv)}">${formatShort(e, pv)}</button>` : '<span class="pv">–</span>'}${cells}
  ${state.w.edit ? `<button class="ck weg" data-a="delset:${i}:${j}" aria-label="${nm} löschen">${ICONS.bin}</button>` : `<button class="ck" data-a="chk:${i}:${j}" aria-pressed="${!!s.done}" aria-label="${nm} erledigt">${CHECK_ICON}</button>`}</div></div>${s.ask && s.done ? rirRow(s, `rir:${i}:${j}`) + (rirIsNew() ? `<p class="sm mut" data-fk="e${objectId(s)}" style="padding:0 0 8px">Wie viele Wiederholungen wären noch gegangen?</p>` : '') : ''}${tooHeavyHtml(it, s, i, j)}${restLineHtml(it, i, j)}`;
}
