import { ein } from '../core/settings.js';
import { DZ } from '../core/language.js';
import { esc, num } from '../core/format.js';
import { KG, LB, aus, rein } from '../core/units.js';
import { S, save, setRest } from '../core/store.js';
import { ex, ohne } from '../core/exercises.js';
import { bs, exI, fields, mit, nextField, whole, zahlF } from '../core/sets.js';
import { ART, PLATTEN, hab, hatSch, naechst, scheiben, stange } from '../core/equipment.js';
import { A, DLG } from './registry.js';
import { view } from './view.js';
import { $, D, anim, calm, pop } from './dom.js';
import { IC, OK, SCHI } from './icons.js';
import { btn, head } from './parts.js';
import { open, sheet } from './dialog.js';
import { render } from './page.js';
import { check, stopSw } from './set-actions.js';

/* Selection of a list. Dumbbells can be entered as a series, from, to, step */
export const geraetW = a => {
  const L = hab(a),
    A = ART[a],
    f = (id, t) =>
      `<input class="in" id="g${id}" inputmode="decimal" autocomplete="off" placeholder="${t}" aria-label="${A.n}: ${t}" style="min-width:0${a == 'kh' ? ';padding:0 8px' : ''}">`;
  return `<div class="chips wrapc">${[...new Set(A.std.concat(L))]
    .sort((x, y) => (A.ab ? y - x : x - y))
    .map(p => btn(`gt:${a}:${p}`, num(p), 'chip', `aria-pressed="${L.includes(p)}"`))
    .join(
      '',
    )}</div><div class="row" style="gap:8px;margin-top:4px">${a == 'kh' ? f(a, 'von') + f('bis', 'bis') + f('st', 'Schritt') : f(a, 'Andere in ' + KG)}${btn('gadd:' + a, 'Hinzufügen', 'sec')}</div>`;
};
export const gSetz = (a, n) => {
  ein[a + KG] = n;
  save();
  if (!view.stack.length) return;
  const y = D.querySelector('.db').scrollTop;
  sheet();
  D.querySelector('.db').scrollTop = y;
};
export const SFARBE = LB
  ? { 45: '#2f6fc4', 35: '#e0b21c', 25: '#3a9a56', 10: '#e8e8e6' }
  : { 25: '#cf3a34', 20: '#2f6fc4', 15: '#e0b21c', 10: '#3a9a56', 5: '#e8e8e6' };
export function schBild(L) {
  let x = 64;
  const t = L.map(p => {
    const h = Math.max(38, Math.min(120, 44 + Math.sqrt(p / PLATTEN[0]) * 76)),
      b = p >= PLATTEN[0] * 0.35 ? 22 : 15,
      s = `<rect x="${x}" y="${65 - h / 2}" width="${b}" height="${h}" rx="4" fill="${SFARBE[p] || '#8b9296'}" stroke="#0005"/>`;
    x += b + 3;
    return s;
  }).join('');
  return `<svg viewBox="0 0 ${Math.max(300, x + 40)} 130" style="width:100%;max-height:150px;display:block;margin:6px 0 2px" aria-hidden="true"><rect y="61" width="56" height="8" fill="#9aa1a5"/><rect x="52" y="52" width="9" height="26" rx="2" fill="#9aa1a5"/><rect x="60" y="58" width="${x - 28}" height="14" rx="3" fill="#b9bfc2"/>${t}</svg>`;
}
/* link: as long as both sides are equal, the right side follows while typing on the left */
export const openPad = (it, s, f) => {
  view.pad = {
    it,
    s,
    f,
    buf: null,
    old: s[f],
    link: f == bs(f) && mit(s, f).length > 0 && mit(s, f).every(x => s[x] === s[f]),
  };
};
export function vPad() {
  $('#nav').style.display = view.pad ? 'none' : '';
  const P = $('#pad'),
    was = P.firstElementChild;
  if (!view.pad) {
    P.innerHTML = '';
    if (was && !calm.matches) {
      const g = was;
      g.classList.add('ghost');
      g.inert = true;
      P.parentElement.append(g);
      anim(g, { transform: ['none', 'translateY(100%)'] })
        .finished.catch(() => {})
        .then(() => g.remove());
    }
    return;
  }
  const e = exI(view.pad.it),
    f = view.pad.f,
    end = !nextField(e, f),
    run = view.sw?.s == view.pad.s && view.sw.f == f,
    k = (v, t, c = '', l = '') =>
      `<button class="${c}" data-a="key:${v}" ${l ? `aria-label="${l}"` : ''}>${t}</button>`;
  const low =
    f[0] == 's'
      ? k('sw', run ? 'Stopp' : IC.clock.replace(/"17"/g, '"26"'), 'x', run ? 'Stoppuhr anhalten' : 'Stoppuhr starten')
      : whole(f)
        ? '<span></span>'
        : bs(f) == 'kg' && e.t != 'wr'
          ? `<div class="two">${k('c', DZ, 'x', 'Komma')}${k('pm', '±', 'x', 'Vorzeichen wechseln')}</div>`
          : bs(f) == 'kg' && hatSch(e)
            ? `<div class="two">${k('c', DZ, 'x', 'Komma')}${k('sch', SCHI, 'x', 'Scheiben ausrechnen')}</div>`
            : k('c', DZ, 'x', 'Komma');
  P.innerHTML = `<div class="pad" role="group" aria-label="Ziffernblock">${k(1, 1) + k(2, 2) + k(3, 3) + k('hide', IC.hide, 'x', 'Ziffernblock ausblenden') + k(4, 4) + k(5, 5) + k(6, 6) + k('up', '+', 'x', 'erhöhen') + k(7, 7) + k(8, 8) + k(9, 9) + k('dn', '−', 'x', 'verringern') + low + k(0, 0) + k('bs', IC.del, 'x', 'löschen') + (end ? k('ok', OK.replace(/"20"/g, '"26"').replace('erledigt', 'Satz fertig'), 'go') : k('next', IC.next, 'go', 'nächstes Feld'))}</div>`;
  if (!was) anim(P.firstElementChild, { transform: ['translateY(100%)', 'none'] });
}
export function showField() {
  document.querySelector('.f.on')?.closest('.sw').scrollIntoView({ block: 'nearest' });
}
export function key(k) {
  const { s, f, it } = view.pad,
    e = exI(it),
    run = view.sw?.s == s && view.sw.f == f,
    min = bs(f) == 'kg' && e.t != 'wr' ? -300 : 0;
  if (k == 'hide') {
    view.pad = null;
    return render();
  }
  if (k == 'sch') {
    if (run) stopSw();
    return open('schb', { i: S.w.items.indexOf(it), j: it.sets.indexOf(s), f });
  }
  if (k == 'ok') {
    const was = s.done;
    if (was) {
      if (run) stopSw();
      view.pad = null;
    } else check(S.w.items.indexOf(it), it.sets.indexOf(s));
    render();
    if (!was) pop(s);
    return;
  }
  if (k == 'next') {
    if (run) stopSw();
    openPad(it, s, nextField(e, f));
    render();
    return showField();
  }
  if (k == 'sw') {
    if (run) stopSw();
    else {
      stopSw();
      view.sw = { s, f, t: Date.now() };
      setRest(null);
    }
    view.pad.link = false;
    view.pad.buf = null;
    view.pad.old = s[f];
    return render();
  }
  if (run) view.sw = null;
  if (k == 'up' || k == 'dn') {
    const st = fields(e).find(x => x[0] == f)[2];
    s[f] = Math.max(
      min,
      bs(f) == 'kg' ? naechst(e, s[f], k == 'up' ? st : -st) : Math.round((s[f] + (k == 'up' ? st : -st)) * 100) / 100,
    );
    view.pad.buf = null;
    view.pad.old = s[f];
  } else if (k == 'pm') {
    s[f] = -s[f] || 0;
    view.pad.old = s[f];
    if (view.pad.buf) view.pad.buf = zahlF(s, f);
  } else {
    let b = view.pad.buf ?? '';
    if (k == 'bs') b = b.slice(0, -1);
    else if (k == 'c') b = b.includes(DZ) ? b : (b || '0') + DZ;
    else b = b == '0' ? k : b + k;
    if (!/^[−-]?\d{0,4}([.,]\d{0,2})?$/.test(b)) return;
    view.pad.buf = b;
    const v = parseFloat(b.replace(',', '.').replace('−', '-'));
    s[f] = isNaN(v) ? view.pad.old : bs(f) == 'kg' ? rein(v) : v;
  }
  if (view.pad.link) for (const x of mit(s, f)) s[x] = s[f];
  render();
}
Object.assign(DLG, {
  schb: ({ i, j, f }) => {
    const it = S.w.items[i],
      e = ex(it.e),
      v = aus(it.sets[j][f]),
      bar = stange(e),
      P = hab('pl'),
      x = scheiben(v, bar, P),
      Z = x.L && [...new Set(x.L)].map(p => [x.L.filter(y => y == p).length, p]);
    return (
      head('Scheiben') +
      `<div class="db"><p class="sm mut">${esc(e.n)}</p><p class="gr">${num(v)} ${KG}</p>${
        x.L
          ? schBild(x.L) +
            (Z.length
              ? `<p class="sm mut">Auf jede Seite</p><p style="font-size:var(--f4);font-weight:600">${Z.map(([n, p]) => `${n} × ${num(p)}`).join(', ')}</p>`
              : '<p>Nur die Stange.</p>')
          : `<div class="tip" style="margin-top:10px"><b>${x.unter == null ? 'Leichter als die Stange.' : 'Geht mit deinen Scheiben nicht genau.'}</b><div class="row wrap" style="gap:18px">${[
              x.unter,
              x.ueber,
            ]
              .filter(y => y != null)
              .map(y => btn('schn:' + y, `${num(y)} ${KG} nehmen`, 'txt'))
              .join('')}</div></div>`
      }
 <span class="lab" style="margin-top:18px">Stange für diese Übung</span><div class="chips wrapc">${hab('ba')
   .slice()
   .sort((a, b) => b - a)
   .concat(0)
   .map(s => btn('schs:' + s, s ? `${num(s)} ${KG}` : 'Ohne', 'chip', `aria-pressed="${s == bar}"`))
   .join('')}</div>
 <span class="lab" style="margin-top:14px">Meine Scheiben</span>${geraetW('pl')}${btn('geraet', 'Meine Stangen ändern', 'txt', 'style="padding:0;margin-top:8px"')}</div>`
    );
  },
});
Object.assign(A, {
  schn: v => {
    const { i, j, f } = view.stack.at(-1),
      it = S.w.items[i],
      s = it.sets[j];
    s[f] = rein(+v);
    if (f == 'kg' && s.kgR != null) s.kgR = s.kg;
    render();
    sheet();
  },
  schs: n => {
    const e = ex(S.w.items[view.stack.at(-1).i].e);
    ein['stg' + KG] = { ...ein['stg' + KG], [ohne(e.id)]: +n };
    save();
    sheet();
  },
  key: k => {
    if (view.pad) key(k);
  },
});
