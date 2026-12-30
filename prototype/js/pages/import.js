import { groupName } from '../core/language.js';
import { builtIn } from '../data/exercises.js';
import { GROUPS } from '../data/muscles.js';
import { escapeHtml, formatDate, setCount, workoutCount, byDate } from '../core/format.js';
import { settings } from '../core/settings.js';
import { state, setState, restoreState } from '../core/store.js';
import { allExercises } from '../core/exercises.js';
import { IMPORT_MODES, chooseOption, formatLongTime } from '../core/strong-import.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $, dialogEl } from '../ui/dom.js';
import { button, dialogHead } from '../ui/parts.js';
import { renderDialog, closeDialogs } from '../ui/dialog.js';
import { showToast } from '../ui/toast.js';
import { render } from '../ui/page.js';

/* Create own exercises and import the workouts */
export function applyImport(p) {
  const previous = state,
    b = state,
    own = [...state.own],
    rest = { ...state.rest },
    impz = { ...state.impz },
    Z = {};
  p.N.forEach((x, i) => {
    let id = x.ziel;
    if (!x.weg && !id) {
      id = 'o' + Date.now() + i;
      own.push({ id, ...x.roh });
    }
    impz[x.n] = { z: id || '', m: x.mod, weg: x.weg };
    if (x.weg) return;
    Z[x.n] = { id, m: IMPORT_MODES[x.mod] || (s => s), t: x.mod == 'teile' };
    if (p.rest[x.n] && rest[id] == null) rest[id] = p.rest[x.n];
  });
  const E = id => own.find(o => o.id == id) || builtIn(id),
    toSet = (e, s) => ({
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
  const added = p.neu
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
          ).map(s => toSet(E(Z[i.n].id), Z[i.n].m(s))),
        })),
    }))
    .filter(w => w.items.length);
  setState({ ...b, hist: b.hist.concat(added).sort(byDate), own, rest, impz });
  render();
  showToast(workoutCount(added.length) + ' übernommen', restoreState(previous));
}
/* What is already here wins. Rest times and left/right are also only added where nothing is set yet */
export function applyRestore(p) {
  const previous = state,
    b = state,
    lastExport = settings.export,
    U = Object.entries(p.uni)
      .filter(([k]) => !(k in (b.uni || {})))
      .map(([k, v]) => [builtIn(k), builtIn(k).uni, v]);
  setState({
    ...b,
    hist: b.hist.concat(p.neu).sort(byDate),
    pl: b.pl.concat(p.pl),
    vl: b.vl.concat(p.vl.filter(v => !b.vl.some(y => y.id == v.id))),
    akt: b.akt || p.akt,
    own: b.own.concat(p.own),
    rest: { ...p.rest, ...b.rest },
    uni: { ...p.uni, ...b.uni },
    impz: { ...p.impz, ...b.impz },
    bw: (b.bw || []).concat(p.bw).sort(byDate),
    gr: (b.gr || []).concat(p.gr).sort(byDate),
  });
  U.forEach(([e, , v]) => (e.uni = v));
  if (p.until > (lastExport || '')) settings.export = p.until;
  render();
  showToast(p.neu.length ? workoutCount(p.neu.length) + ' übernommen' : 'Export übernommen', () => {
    restoreState(previous)();
    U.forEach(([e, v]) => (e.uni = v));
    settings.export = lastExport;
  });
}
export const refreshImport = () => {
  const y = dialogEl.querySelector('.db').scrollTop;
  renderDialog();
  dialogEl.querySelector('.db').scrollTop = y;
};
Object.assign(DIALOGS, {
  imp: () => {
    const p = view.imported,
      openCount = p.N.filter(x => x.opt && x.w == null).length + (p.lang.length && p.dw == null ? 1 : 0),
      F = p.N.filter(x => x.opt),
      K = p.N.filter(x => !x.opt),
      setTotal = p.N.reduce((a, x) => a + x.s, 0),
      da = p.w.length - p.neu.length,
      dateText = w => formatDate(w.d, { day: 'numeric', month: 'long', year: 'numeric' });
    const choice = (x, i) =>
      `<select class="in" data-imp="${i}" aria-label="Übung für ${escapeHtml(x.n)}">${x.opt ? `<option value="?" ${x.w == -1 ? '' : 'selected'}>Andere Übung wählen</option>` : `<option value="">Als eigene Übung anlegen</option><option value="!">Nicht übernehmen</option>`}${GROUPS.map(
        g => [g, allExercises().filter(e => e.g == g && x.geht.includes(e.id))],
      )
        .filter(y => y[1].length)
        .map(
          ([g, l]) =>
            `<optgroup label="${groupName(g)}">${l.map(e => `<option value="${e.id}" ${(x.opt ? x.w == -1 : !x.weg) && e.id == x.ziel ? 'selected' : ''}>${escapeHtml(e.n)}</option>`).join('')}</optgroup>`,
        )
        .join('')}</select>`;
    const row = (x, y = '') =>
      `<div class="imp"><span><b>${escapeHtml(x.n)}</b><span class="sm mut">${setCount(x.s)}</span></span>${y}${choice(x, p.N.indexOf(x))}</div>`;
    return (
      dialogHead('Aus Strong übernehmen') +
      `<div class="db">${
        p.neu.length
          ? `<div class="tiles" style="grid-template-columns:repeat(3,1fr)"><div><small>Workouts</small><b>${p.neu.length}</b></div><div><small>Sätze</small><b>${setTotal}</b></div><div><small>Übungen</small><b>${p.N.length}</b></div></div>
 <p class="sm mut" style="margin-top:12px">${dateText(p.neu[0])} bis ${dateText(p.neu.at(-1))}. ${da ? workoutCount(da) + ' schon vorhanden, werden übersprungen. ' : ''}${p.weg ? `${p.weg} Zeilen ohne lesbaren Satz ausgelassen. ` : ''}Pausenzeiten je Übung werden übernommen, wo du hier noch keine eingestellt hast.</p>
 ${
   F.length || p.lang.length
     ? `<h2>Bitte entscheiden (${F.length + !!p.lang.length})</h2>${p.lang.length ? `<div class="imp"><span><b>Ungewöhnlich lange Dauer</b><span class="sm mut">${workoutCount(p.lang.length)}</span></span><p class="sm mut">Vermutlich nicht beendet. Deine anderen Workouts dauern im Schnitt ${p.mittel} min. Einzelne Werte kannst du unten ändern.</p><div class="chips wrapc">${[`Durchschnitt nehmen (${p.mittel} min)`, 'So lassen'].map((l, k) => button('impd:' + k, l, 'chip', `aria-pressed="${p.dw == k}"`)).join('')}</div>${p.lang.map(({ w, alt }, i) => `<label class="dau"><span>${formatDate(w.d)}<span class="sm mut"> · in Strong ${formatLongTime(alt)}</span></span><input class="in" inputmode="numeric" data-dauer="${i}" value="${w.dur}" aria-label="Dauer in Minuten, ${formatDate(w.d)}"><span class="sm mut">min</span></label>`).join('')}</div>` : ''}${F.map(
         x => {
           const i = p.N.indexOf(x);
           return row(
             x,
             `<p class="sm mut">${escapeHtml(x.frage)}</p><div class="chips wrapc">${x.opt.map((o, k) => button(`impo:${i}:${k}`, escapeHtml(o.l), 'chip', `aria-pressed="${x.w == k}"`)).join('')}</div>`,
           );
         },
       ).join('')}`
     : ''
 }
 ${K.length ? `<h2>Erkannt (${K.length})</h2><p class="sm mut">Stimmt etwas nicht, wähle die richtige Übung aus.</p>${K.map(x => row(x)).join('')}` : ''}`
          : `<p>${p.w.length ? 'Alle Workouts aus dieser Datei sind schon da.' : 'In der Datei steht kein Workout.'}</p>`
      }</div><div class="df">${p.neu.length ? button('impdo', openCount ? `Noch ${openCount} zu entscheiden` : workoutCount(p.neu.length) + ' übernehmen', 'pri', openCount ? 'disabled style="opacity:.5"' : '') : button('back', 'Fertig', 'pri')}</div>`
    );
  },
  sich: () => {
    const p = view.backup,
      n = p.neu.length,
      k = p.bw.length + p.gr.length,
      dateText = w => formatDate(w.d, { day: 'numeric', month: 'long', year: 'numeric' }),
      total = n + k + p.own.length + p.pl.length + p.vl.length;
    return (
      dialogHead('Export einlesen') +
      `<div class="db">${total ? `<div class="tiles" style="grid-template-columns:repeat(3,1fr)"><div><small>Workouts</small><b>${n}</b></div><div><small>Körperwerte</small><b>${k}</b></div><div><small>Übungen</small><b>${p.own.length}</b></div></div>${n ? `<p class="sm mut" style="margin-top:12px">${dateText(p.neu[0])} bis ${dateText(p.neu.at(-1))}.</p>` : ''}` : '<p>Alles aus dieser Datei ist schon da.</p>'}
 ${p.vl.length ? `<p class="sm mut" style="margin-top:8px">${p.vl.length == 1 ? 'Dazu 1 Vorlage.' : `Dazu ${p.vl.length} Vorlagen.`}</p>` : ''}${p.pl.length ? `<p class="sm mut" style="margin-top:8px">${p.pl.length == 1 ? 'Dazu 1 Plan.' : `Dazu ${p.pl.length} Pläne.`}</p>` : ''}${p.da ? `<p class="sm mut" style="margin-top:8px">${workoutCount(p.da)} schon vorhanden, unverändert.</p>` : ''}${p.weg ? `<p class="sm mut" style="margin-top:8px">${workoutCount(p.weg)} nicht lesbar, ausgelassen.</p>` : ''}</div><div class="df">${total ? button('sichdo', n ? workoutCount(n) + ' übernehmen' : 'Übernehmen', 'pri') : button('back', 'Fertig', 'pri')}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  sichdo: () => {
    const p = view.backup;
    closeDialogs();
    applyRestore(p);
  },
  impf: () => $('#impf').click(),
  impd: k => {
    view.imported.dw = +k;
    view.imported.lang.forEach(x => (x.w.dur = +k ? x.alt : view.imported.mittel));
    refreshImport();
  },
  impo: (i, k) => {
    chooseOption(view.imported.N[i], +k);
    refreshImport();
  },
  impdo: () => {
    const p = view.imported;
    view.stack = [];
    renderDialog();
    applyImport(p);
  },
});
