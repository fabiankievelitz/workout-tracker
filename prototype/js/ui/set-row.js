import { mmss } from '../core/format.js';
import { KG, kz } from '../core/units.js';
import { S } from '../core/store.js';
import { ex } from '../core/exercises.js';
import { brief, bs, fmt, loadSig, setName, zahlF } from '../core/sets.js';
import { canRir, prev, rirNeu, zuviel } from '../core/workout.js';
import { A } from './registry.js';
import { view } from './view.js';
import { kid } from './dom.js';
import { IC, OK } from './icons.js';
import { btn } from './parts.js';
import { restLine } from './rest-bar.js';

export const zuFrage = (it, s, i, j) => {
  const z = zuviel(it, s);
  return z
    ? `<div class="tip" data-fk="z${kid(s)}" role="status"><p><b>${kz(z.v)} ${KG}, stimmt das?</b></p>${z.b > 0 ? `<p class="sm">Bisher höchstens ${kz(z.b)} ${KG}.</p>` : ''}<div class="row" style="gap:18px">${z.n ? btn(`komma:${i}:${j}`, `${kz(z.n)} ${KG} nehmen`, 'txt') : btn(`aendern:${i}:${j}`, 'Ändern', 'txt')}${btn(`stimmt:${i}:${j}`, 'Stimmt so', 'txt')}</div></div>`
    : '';
};
export const rirRow = (s, a) =>
  `<div class="rir" data-fk="r${kid(s)}" role="group" aria-label="Wiederholungen in Reserve"><span class="sm mut">RIR</span>${[0, 1, 2, 3, 4].map(r => `<button data-a="${a}:${r}" aria-pressed="${s.rir === r}">${r == 4 ? '4+' : r}</button>`).join('')}</div>`;
export const askFirst = (i, j) => {
  if (S.w.edit) return false;
  const it = S.w.items[i],
    s = it.sets[j];
  if (!canRir(s, ex(it.e)) || s.ask) return false;
  A.ask(i, j);
  return true;
};
export function vSet(it, i, j, e, G, l, cols) {
  const s = it.sets[j],
    nm = setName(it, j),
    pv = prev(it, j, l),
    end = G.at(-1).k.at(-1);
  G.forEach(g => g.k.forEach(f => (s[f] ??= s[bs(f)])));
  if (typeof s.kg0 != 'string') s.kg0 = loadSig(s);
  const cell = (f, u) => {
      const on = view.pad?.s == s && view.pad.f == f,
        run = view.sw?.s == s && view.sw.f == f;
      return `<button class="f ${String(on && view.pad.buf != null ? view.pad.buf : zahlF(s, f)).length > 4 ? 'lg' : ''} ${on ? 'on' : ''} ${on && view.pad.buf == null ? 'fresh' : ''}" data-a="fld:${i}:${j}:${f}" aria-label="${nm}, ${e.teile && bs(f) == 'r' ? 'Wdh. ' + e.teile[['r', 'rT', 'rW'].indexOf(f)] : u}${s[bs(f) + 'R'] != null && G.some(g => g.k.includes(bs(f) + 'R')) ? (f == bs(f) ? ' links' : ' rechts') : ''}: ${zahlF(s, f)}"><span${run ? ' id="swt"' : ''}>${run ? mmss((Date.now() - view.sw.t) / 1000) : on && view.pad.buf != null ? view.pad.buf : zahlF(s, f)}</span>${f == end && s.done && s.rir != null && !s.ask ? `<small>RIR ${s.rir == 4 ? '4+' : s.rir}</small>` : ''}</button>`;
    },
    cells = G.map(g =>
      g.k.length > 1 ? `<span class="pr">${g.k.map(f => cell(f, g.u)).join('')}</span>` : cell(g.k[0], g.u),
    ).join('');
  return `<div class="sw" data-fk="s${kid(s)}" data-i="${i}" data-j="${j}"><div class="bin">${IC.bin}<span>Löschen</span></div><div class="sr tb ${s.done ? 'done' : ''}" ${canRir(s, e) ? `data-a="ask:${i}:${j}"` : ''} style="${cols}">
  <button class="no ${s.k != 'a' ? 'k' : ''}" data-a="set:${i}:${j}" aria-label="${nm}, Art ändern">${s.k == 'a' ? nm.slice(5) : { w: 'Aufw.', d: 'Drop', p: 'R-P' }[s.k]}</button>
  ${pv ? `<button class="pv" data-a="prev:${i}:${j}" aria-label="Werte vom letzten Mal übernehmen: ${fmt(e, pv)}">${brief(e, pv)}</button>` : '<span class="pv">–</span>'}${cells}
  ${S.w.edit ? `<button class="ck weg" data-a="delset:${i}:${j}" aria-label="${nm} löschen">${IC.bin}</button>` : `<button class="ck" data-a="chk:${i}:${j}" aria-pressed="${!!s.done}" aria-label="${nm} erledigt">${OK}</button>`}</div></div>${s.ask && s.done ? rirRow(s, `rir:${i}:${j}`) + (rirNeu() ? `<p class="sm mut" data-fk="e${kid(s)}" style="padding:0 0 8px">Wie viele Wiederholungen wären noch gegangen?</p>` : '') : ''}${zuFrage(it, s, i, j)}${restLine(it, i, j)}`;
}
