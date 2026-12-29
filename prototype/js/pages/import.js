import { ex0 } from '../data/exercises.js';
import { GR } from '../data/muscles.js';
import { esc, fd, nS, nW, nachTag } from '../core/format.js';
import { S, setS, zurueck } from '../core/store.js';
import { all } from '../core/exercises.js';
import { IMPM, impOpt, lange } from '../core/strong-import.js';
import { A, DLG } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $, D } from '../ui/dom.js';
import { btn, head } from '../ui/parts.js';
import { sheet, shut } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { render } from '../ui/page.js';

/* Create own exercises and import the workouts */
export function impDo(p) {
  const alt = S,
    b = S,
    own = [...S.own],
    rest = { ...S.rest },
    impz = { ...S.impz },
    Z = {};
  p.N.forEach((x, i) => {
    let id = x.ziel;
    if (!x.weg && !id) {
      id = 'o' + Date.now() + i;
      own.push({ id, ...x.roh });
    }
    impz[x.n] = { z: id || '', m: x.mod, weg: x.weg };
    if (x.weg) return;
    Z[x.n] = { id, m: IMPM[x.mod] || (s => s), t: x.mod == 'teile' };
    if (p.rest[x.n] && rest[id] == null) rest[id] = p.rest[x.n];
  });
  const E = id => own.find(o => o.id == id) || ex0(id),
    satz = (e, s) => ({
      k: s.k,
      ...{
        wr: { kg: s.kg, r: s.r },
        bw: { kg: s.kg, r: s.r },
        iso: { kg: s.kg, s: s.s },
        cardio: { min: Math.round(s.s / 6) / 10, km: s.km },
      }[e.t],
      ...(e.uni ? (e.t == 'iso' ? { sR: s.s } : { rR: s.r }) : e.teile ? { rT: s.rT ?? s.r, rW: s.rW ?? s.r } : {}),
      ...(s.rir != null && { rir: s.rir }),
    });
  const dazu = p.neu
    .map(w => ({
      id: w.id,
      d: w.d,
      dur: w.dur,
      items: w.items
        .filter(i => Z[i.n])
        .map(i => ({
          e: Z[i.n].id,
          sets: (Z[i.n].t
            ? i.sets.flatMap((s, k, a) => (k % 3 ? [] : [{ ...s, rT: a[k + 1].r, rW: a[k + 2].r }]))
            : i.sets
          ).map(s => satz(E(Z[i.n].id), Z[i.n].m(s))),
        })),
    }))
    .filter(w => w.items.length);
  setS({ ...b, hist: b.hist.concat(dazu).sort(nachTag), own, rest, impz });
  render();
  toast(nW(dazu.length) + ' übernommen', zurueck(alt));
}
/* What is already here wins. Rest times and left/right are also only added where nothing is set yet */
export function sichDo(p) {
  const alt = S,
    b = S,
    U = Object.entries(p.uni)
      .filter(([k]) => !(k in (b.uni || {})))
      .map(([k, v]) => [ex0(k), ex0(k).uni, v]);
  setS({
    ...b,
    hist: b.hist.concat(p.neu).sort(nachTag),
    pl: b.pl.concat(p.pl),
    vl: b.vl.concat(p.vl.filter(v => !b.vl.some(y => y.id == v.id))),
    akt: b.akt || p.akt,
    own: b.own.concat(p.own),
    rest: { ...p.rest, ...b.rest },
    uni: { ...p.uni, ...b.uni },
    impz: { ...p.impz, ...b.impz },
    bw: (b.bw || []).concat(p.bw).sort(nachTag),
    gr: (b.gr || []).concat(p.gr).sort(nachTag),
  });
  U.forEach(([e, , v]) => (e.uni = v));
  render();
  toast(p.neu.length ? nW(p.neu.length) + ' übernommen' : 'Export übernommen', () => {
    zurueck(alt)();
    U.forEach(([e, v]) => (e.uni = v));
  });
}
export const impNeu = () => {
  const y = D.querySelector('.db').scrollTop;
  sheet();
  D.querySelector('.db').scrollTop = y;
};
Object.assign(DLG, {
  imp: () => {
    const p = view.imp,
      offen = p.N.filter(x => x.opt && x.w == null).length + (p.lang.length && p.dw == null ? 1 : 0),
      F = p.N.filter(x => x.opt),
      K = p.N.filter(x => !x.opt),
      saetze = p.N.reduce((a, x) => a + x.s, 0),
      da = p.w.length - p.neu.length,
      dat = w => fd(w.d, { day: 'numeric', month: 'long', year: 'numeric' });
    const wahl = (x, i) =>
      `<select class="in" data-imp="${i}" aria-label="Übung für ${esc(x.n)}">${x.opt ? `<option value="?" ${x.w == -1 ? '' : 'selected'}>Andere Übung wählen</option>` : `<option value="">Als eigene Übung anlegen</option><option value="!">Nicht übernehmen</option>`}${GR.map(
        g => [g, all().filter(e => e.g == g && x.geht.includes(e.id))],
      )
        .filter(y => y[1].length)
        .map(
          ([g, l]) =>
            `<optgroup label="${g}">${l.map(e => `<option value="${e.id}" ${(x.opt ? x.w == -1 : !x.weg) && e.id == x.ziel ? 'selected' : ''}>${esc(e.n)}</option>`).join('')}</optgroup>`,
        )
        .join('')}</select>`;
    const zeile = (x, y = '') =>
      `<div class="imp"><span><b>${esc(x.n)}</b><span class="sm mut">${nS(x.s)}</span></span>${y}${wahl(x, p.N.indexOf(x))}</div>`;
    return (
      head('Aus Strong übernehmen') +
      `<div class="db">${
        p.neu.length
          ? `<div class="tiles" style="grid-template-columns:repeat(3,1fr)"><div><small>Workouts</small><b>${p.neu.length}</b></div><div><small>Sätze</small><b>${saetze}</b></div><div><small>Übungen</small><b>${p.N.length}</b></div></div>
 <p class="sm mut" style="margin-top:12px">${dat(p.neu[0])} bis ${dat(p.neu.at(-1))}. ${da ? nW(da) + ' schon vorhanden, werden übersprungen. ' : ''}${p.weg ? `${p.weg} Zeilen ohne lesbaren Satz ausgelassen. ` : ''}Pausenzeiten je Übung werden übernommen, wo du hier noch keine eingestellt hast.</p>
 ${
   F.length || p.lang.length
     ? `<h2>Bitte entscheiden (${F.length + !!p.lang.length})</h2>${p.lang.length ? `<div class="imp"><span><b>Ungewöhnlich lange Dauer</b><span class="sm mut">${nW(p.lang.length)}</span></span><p class="sm mut">Vermutlich nicht beendet. Deine anderen Workouts dauern im Schnitt ${p.mittel} min. Einzelne Werte kannst du unten ändern.</p><div class="chips wrapc">${[`Durchschnitt nehmen (${p.mittel} min)`, 'So lassen'].map((l, k) => btn('impd:' + k, l, 'chip', `aria-pressed="${p.dw == k}"`)).join('')}</div>${p.lang.map(({ w, alt }, i) => `<label class="dau"><span>${fd(w.d)}<span class="sm mut"> · in Strong ${lange(alt)}</span></span><input class="in" inputmode="numeric" data-dauer="${i}" value="${w.dur}" aria-label="Dauer in Minuten, ${fd(w.d)}"><span class="sm mut">min</span></label>`).join('')}</div>` : ''}${F.map(
         x => {
           const i = p.N.indexOf(x);
           return zeile(
             x,
             `<p class="sm mut">${esc(x.frage)}</p><div class="chips wrapc">${x.opt.map((o, k) => btn(`impo:${i}:${k}`, esc(o.l), 'chip', `aria-pressed="${x.w == k}"`)).join('')}</div>`,
           );
         },
       ).join('')}`
     : ''
 }
 ${K.length ? `<h2>Erkannt (${K.length})</h2><p class="sm mut">Stimmt etwas nicht, wähle die richtige Übung aus.</p>${K.map(x => zeile(x)).join('')}` : ''}`
          : `<p>${p.w.length ? 'Alle Workouts aus dieser Datei sind schon da.' : 'In der Datei steht kein Workout.'}</p>`
      }</div><div class="df">${p.neu.length ? btn('impdo', offen ? `Noch ${offen} zu entscheiden` : nW(p.neu.length) + ' übernehmen', 'pri', offen ? 'disabled style="opacity:.5"' : '') : btn('back', 'Fertig', 'pri')}</div>`
    );
  },
  sich: () => {
    const p = view.sich,
      n = p.neu.length,
      k = p.bw.length + p.gr.length,
      dat = w => fd(w.d, { day: 'numeric', month: 'long', year: 'numeric' }),
      was = n + k + p.own.length + p.pl.length + p.vl.length;
    return (
      head('Export einlesen') +
      `<div class="db">${was ? `<div class="tiles" style="grid-template-columns:repeat(3,1fr)"><div><small>Workouts</small><b>${n}</b></div><div><small>Körperwerte</small><b>${k}</b></div><div><small>Übungen</small><b>${p.own.length}</b></div></div>${n ? `<p class="sm mut" style="margin-top:12px">${dat(p.neu[0])} bis ${dat(p.neu.at(-1))}.</p>` : ''}` : '<p>Alles aus dieser Datei ist schon da.</p>'}
 ${p.vl.length ? `<p class="sm mut" style="margin-top:8px">${p.vl.length == 1 ? 'Dazu 1 Vorlage.' : `Dazu ${p.vl.length} Vorlagen.`}</p>` : ''}${p.pl.length ? `<p class="sm mut" style="margin-top:8px">${p.pl.length == 1 ? 'Dazu 1 Plan.' : `Dazu ${p.pl.length} Pläne.`}</p>` : ''}${p.da ? `<p class="sm mut" style="margin-top:8px">${nW(p.da)} schon vorhanden, unverändert.</p>` : ''}${p.weg ? `<p class="sm mut" style="margin-top:8px">${nW(p.weg)} nicht lesbar, ausgelassen.</p>` : ''}</div><div class="df">${was ? btn('sichdo', n ? nW(n) + ' übernehmen' : 'Übernehmen', 'pri') : btn('back', 'Fertig', 'pri')}</div>`
    );
  },
});
Object.assign(A, {
  sichdo: () => {
    const p = view.sich;
    shut();
    sichDo(p);
  },
  impf: () => $('#impf').click(),
  impd: k => {
    view.imp.dw = +k;
    view.imp.lang.forEach(x => (x.w.dur = +k ? x.alt : view.imp.mittel));
    impNeu();
  },
  impo: (i, k) => {
    impOpt(view.imp.N[i], +k);
    impNeu();
  },
  impdo: () => {
    const p = view.imp;
    view.stack = [];
    sheet();
    impDo(p);
  },
});
