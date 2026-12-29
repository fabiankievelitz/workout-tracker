import { settings } from '../core/settings.js';
import { DECIMAL } from '../core/language.js';
import { escapeHtml, formatNumber } from '../core/format.js';
import { KG, LB, fromKg, toKg } from '../core/units.js';
import { state, save, setRest } from '../core/store.js';
import { exercise, baseId } from '../core/exercises.js';
import { baseField, itemExercise, fields, linkedFields, nextField, isWhole, fieldText } from '../core/sets.js';
import { GEAR_KINDS, PLATES, ownedWeights, usesPlates, nextLoad, platesFor, barWeight } from '../core/equipment.js';
import { ACTIONS, DIALOGS } from './registry.js';
import { view } from './view.js';
import { $, dialogEl, animate, reducedMotion, popSet } from './dom.js';
import { ICONS, CHECK_ICON, PLATE_ICON } from './icons.js';
import { button, dialogHead } from './parts.js';
import { openDialog, renderDialog } from './dialog.js';
import { render } from './page.js';
import { toggleSet, stopStopwatch } from './set-actions.js';

/* Selection of a list. Dumbbells can be entered as a series, from, to, step */
export const gearChoice = a => {
  const L = ownedWeights(a),
    A = GEAR_KINDS[a],
    f = (id, t) =>
      `<input class="in" id="g${id}" inputmode="decimal" autocomplete="off" placeholder="${t}" aria-label="${A.n}: ${t}" style="min-width:0${a == 'kh' ? ';padding:0 8px' : ''}">`;
  return `<div class="chips wrapc">${[...new Set(A.std.concat(L))]
    .sort((x, y) => (A.ab ? y - x : x - y))
    .map(p => button(`gt:${a}:${p}`, formatNumber(p), 'chip', `aria-pressed="${L.includes(p)}"`))
    .join(
      '',
    )}</div><div class="row" style="gap:8px;margin-top:4px">${a == 'kh' ? f(a, 'von') + f('bis', 'bis') + f('st', 'Schritt') : f(a, 'Andere in ' + KG)}${button('gadd:' + a, 'Hinzufügen', 'sec')}</div>`;
};
export const setGear = (a, n) => {
  settings[a + KG] = n;
  save();
  if (!view.stack.length) return;
  const y = dialogEl.querySelector('.db').scrollTop;
  renderDialog();
  dialogEl.querySelector('.db').scrollTop = y;
};
export const PLATE_COLORS = LB
  ? { 45: '#2f6fc4', 35: '#e0b21c', 25: '#3a9a56', 10: '#e8e8e6' }
  : { 25: '#cf3a34', 20: '#2f6fc4', 15: '#e0b21c', 10: '#3a9a56', 5: '#e8e8e6' };
export function platesImage(L) {
  let x = 64;
  const t = L.map(p => {
    const h = Math.max(38, Math.min(120, 44 + Math.sqrt(p / PLATES[0]) * 76)),
      b = p >= PLATES[0] * 0.35 ? 22 : 15,
      s = `<rect x="${x}" y="${65 - h / 2}" width="${b}" height="${h}" rx="4" fill="${PLATE_COLORS[p] || '#8b9296'}" stroke="#0005"/>`;
    x += b + 3;
    return s;
  }).join('');
  return `<svg viewBox="0 0 ${Math.max(300, x + 40)} 130" style="width:100%;max-height:150px;display:block;margin:6px 0 2px" aria-hidden="true"><rect y="61" width="56" height="8" fill="#9aa1a5"/><rect x="52" y="52" width="9" height="26" rx="2" fill="#9aa1a5"/><rect x="60" y="58" width="${x - 28}" height="14" rx="3" fill="#b9bfc2"/>${t}</svg>`;
}
/* link: as long as both sides are equal, the right side follows while typing on the left */
export const openNumberPad = (it, s, f) => {
  view.pad = {
    it,
    s,
    f,
    buf: null,
    old: s[f],
    link: f == baseField(f) && linkedFields(s, f).length > 0 && linkedFields(s, f).every(x => s[x] === s[f]),
  };
};
export function renderNumberPad() {
  $('#nav').style.display = view.pad ? 'none' : '';
  const P = $('#pad'),
    previous = P.firstElementChild;
  if (!view.pad) {
    P.innerHTML = '';
    if (previous && !reducedMotion.matches) {
      const g = previous;
      g.classList.add('ghost');
      g.inert = true;
      P.parentElement.append(g);
      animate(g, { transform: ['none', 'translateY(100%)'] })
        .finished.catch(() => {})
        .then(() => g.remove());
    }
    return;
  }
  const e = itemExercise(view.pad.it),
    f = view.pad.f,
    end = !nextField(e, f),
    run = view.stopwatch?.s == view.pad.s && view.stopwatch.f == f,
    k = (v, t, c = '', l = '') =>
      `<button class="${c}" data-a="key:${v}" ${l ? `aria-label="${l}"` : ''}>${t}</button>`;
  const low =
    f[0] == 's'
      ? k(
          'sw',
          run ? 'Stopp' : ICONS.clock.replace(/"17"/g, '"26"'),
          'x',
          run ? 'Stoppuhr anhalten' : 'Stoppuhr starten',
        )
      : isWhole(f)
        ? '<span></span>'
        : baseField(f) == 'kg' && e.t != 'wr'
          ? `<div class="two">${k('c', DECIMAL, 'x', 'Komma')}${k('pm', '±', 'x', 'Vorzeichen wechseln')}</div>`
          : baseField(f) == 'kg' && usesPlates(e)
            ? `<div class="two">${k('c', DECIMAL, 'x', 'Komma')}${k('sch', PLATE_ICON, 'x', 'Scheiben ausrechnen')}</div>`
            : k('c', DECIMAL, 'x', 'Komma');
  P.innerHTML = `<div class="pad" role="group" aria-label="Ziffernblock">${k(1, 1) + k(2, 2) + k(3, 3) + k('hide', ICONS.hide, 'x', 'Ziffernblock ausblenden') + k(4, 4) + k(5, 5) + k(6, 6) + k('up', '+', 'x', 'erhöhen') + k(7, 7) + k(8, 8) + k(9, 9) + k('dn', '−', 'x', 'verringern') + low + k(0, 0) + k('bs', ICONS.del, 'x', 'löschen') + (end ? k('ok', CHECK_ICON.replace(/"20"/g, '"26"').replace('erledigt', 'Satz fertig'), 'go') : k('next', ICONS.next, 'go', 'nächstes Feld'))}</div>`;
  if (!previous) animate(P.firstElementChild, { transform: ['translateY(100%)', 'none'] });
}
export function showField() {
  document.querySelector('.f.on')?.closest('.sw').scrollIntoView({ block: 'nearest' });
}
export function pressKey(k) {
  const { s, f, it } = view.pad,
    e = itemExercise(it),
    run = view.stopwatch?.s == s && view.stopwatch.f == f,
    min = baseField(f) == 'kg' && e.t != 'wr' ? -300 : 0;
  if (k == 'hide') {
    view.pad = null;
    return render();
  }
  if (k == 'sch') {
    if (run) stopStopwatch();
    return openDialog('schb', { i: state.w.items.indexOf(it), j: it.sets.indexOf(s), f });
  }
  if (k == 'ok') {
    const previous = s.done;
    if (previous) {
      if (run) stopStopwatch();
      view.pad = null;
    } else toggleSet(state.w.items.indexOf(it), it.sets.indexOf(s));
    render();
    if (!previous) popSet(s);
    return;
  }
  if (k == 'next') {
    if (run) stopStopwatch();
    openNumberPad(it, s, nextField(e, f));
    render();
    return showField();
  }
  if (k == 'sw') {
    if (run) stopStopwatch();
    else {
      stopStopwatch();
      view.stopwatch = { s, f, t: Date.now() };
      setRest(null);
    }
    view.pad.link = false;
    view.pad.buf = null;
    view.pad.old = s[f];
    return render();
  }
  if (run) view.stopwatch = null;
  if (k == 'up' || k == 'dn') {
    const st = fields(e).find(x => x[0] == f)[2];
    s[f] = Math.max(
      min,
      baseField(f) == 'kg'
        ? nextLoad(e, s[f], k == 'up' ? st : -st)
        : Math.round((s[f] + (k == 'up' ? st : -st)) * 100) / 100,
    );
    view.pad.buf = null;
    view.pad.old = s[f];
  } else if (k == 'pm') {
    s[f] = -s[f] || 0;
    view.pad.old = s[f];
    if (view.pad.buf) view.pad.buf = fieldText(s, f);
  } else {
    let b = view.pad.buf ?? '';
    if (k == 'bs') b = b.slice(0, -1);
    else if (k == 'c') b = b.includes(DECIMAL) ? b : (b || '0') + DECIMAL;
    else b = b == '0' ? k : b + k;
    if (!/^[−-]?\d{0,4}([.,]\d{0,2})?$/.test(b)) return;
    view.pad.buf = b;
    const v = parseFloat(b.replace(',', '.').replace('−', '-'));
    s[f] = isNaN(v) ? view.pad.old : baseField(f) == 'kg' ? toKg(v) : v;
  }
  if (view.pad.link) for (const x of linkedFields(s, f)) s[x] = s[f];
  render();
}
Object.assign(DIALOGS, {
  schb: ({ i, j, f }) => {
    const it = state.w.items[i],
      e = exercise(it.e),
      v = fromKg(it.sets[j][f]),
      bar = barWeight(e),
      P = ownedWeights('pl'),
      x = platesFor(v, bar, P),
      Z = x.L && [...new Set(x.L)].map(p => [x.L.filter(y => y == p).length, p]);
    return (
      dialogHead('Scheiben') +
      `<div class="db"><p class="sm mut">${escapeHtml(e.n)}</p><p class="gr">${formatNumber(v)} ${KG}</p>${
        x.L
          ? platesImage(x.L) +
            (Z.length
              ? `<p class="sm mut">Auf jede Seite</p><p style="font-size:var(--f4);font-weight:600">${Z.map(([n, p]) => `${n} × ${formatNumber(p)}`).join(', ')}</p>`
              : '<p>Nur die Stange.</p>')
          : `<div class="tip" style="margin-top:10px"><b>${x.unter == null ? 'Leichter als die Stange.' : 'Geht mit deinen Scheiben nicht genau.'}</b><div class="row wrap" style="gap:18px">${[
              x.unter,
              x.ueber,
            ]
              .filter(y => y != null)
              .map(y => button('schn:' + y, `${formatNumber(y)} ${KG} nehmen`, 'txt'))
              .join('')}</div></div>`
      }
 <span class="lab" style="margin-top:18px">Stange für diese Übung</span><div class="chips wrapc">${ownedWeights('ba')
   .slice()
   .sort((a, b) => b - a)
   .concat(0)
   .map(s => button('schs:' + s, s ? `${formatNumber(s)} ${KG}` : 'Ohne', 'chip', `aria-pressed="${s == bar}"`))
   .join('')}</div>
 <span class="lab" style="margin-top:14px">Meine Scheiben</span>${gearChoice('pl')}${button('geraet', 'Meine Stangen ändern', 'txt', 'style="padding:0;margin-top:8px"')}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  schn: v => {
    const { i, j, f } = view.stack.at(-1),
      it = state.w.items[i],
      s = it.sets[j];
    s[f] = toKg(+v);
    if (f == 'kg' && s.kgR != null) s.kgR = s.kg;
    render();
    renderDialog();
  },
  schs: n => {
    const e = exercise(state.w.items[view.stack.at(-1).i].e);
    settings['stg' + KG] = { ...settings['stg' + KG], [baseId(e.id)]: +n };
    save();
    renderDialog();
  },
  key: k => {
    if (view.pad) pressKey(k);
  },
});
