import { settings } from '../core/settings.js';
import { daysAgo, clone, escapeHtml, isoDate, formatTime, formatNumber, setCount } from '../core/format.js';
import { KG, fromKg, formatKg, signedKgUnit } from '../core/units.js';
import { state, setRest } from '../core/store.js';
import { exercise, canHold, hasLoad, isBand, sidesFactor, baseId } from '../core/exercises.js';
import {
  convertSet,
  baseField,
  columns,
  formatPace,
  formatSet,
  eachKg,
  itemExercise,
  fields,
  canClimb,
  canSplitSides,
  climbField,
  levelUnit,
  loadKey,
  withSides,
  makeSet,
  plainSet,
  sidesText,
  setSides,
  setName,
} from '../core/sets.js';
import { lastFor, volumeOf } from '../core/stats.js';
import { effort } from '../core/muscle-load.js';
import { longWorkouts } from '../core/strong-import.js';
import { roundLoad } from '../core/equipment.js';
import {
  addItem,
  blocks,
  isClosed,
  minutesUntil,
  doneItems,
  countDone,
  holdSeconds,
  restFor,
  previousSet,
  reorder,
  lastDone,
  suggest,
  tidy,
  looksTooHeavy,
} from '../core/workout.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { clearSearch, view } from '../ui/view.js';
import { $, dialogEl, mainEl, objectId, popSet } from '../ui/dom.js';
import { ICONS, CHECK_ICON } from '../ui/icons.js';
import { button, dialogHead } from '../ui/parts.js';
import { openDialog, renderDialog, closeDialogs } from '../ui/dialog.js';
import { showToast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { thumb } from '../ui/photos.js';
import { bodyMap, heatFill } from '../ui/figure.js';
import { openNumberPad, showField } from '../ui/number-pad.js';
import { keepAwake } from '../ui/screen-on.js';
import { toggleSet, delSet, setKind, stopStopwatch } from '../ui/set-actions.js';
import { askFirst, rirRow, setRow } from '../ui/set-row.js';
import { noteHtml } from '../ui/workout-cards.js';

export const restText = e => (restFor(e) ? formatTime(restFor(e)) : 'Aus');
/* Replace an exercise: the same kind keeps all values, otherwise only the reps, because the weights mean something different */
export function swapEx(i, id, txt) {
  const w = state.w,
    it = w.items[i],
    before = itemExercise(it),
    e = baseId(id) == baseId(it.e) ? withSides(exercise(id), before.uni) : exercise(id);
  if (id == it.e) return;
  const b = clone(it);
  if (view.stopwatch && it.sets.includes(view.stopwatch.s)) stopStopwatch();
  const gl = e.t == before.t,
    l = lastFor(e)?.sets.filter(s => s.k == 'a');
  it.e = id;
  it.sets = it.sets.map((s, j) => {
    const q = !s.done && l?.length ? l[Math.min(j, l.length - 1)] : gl ? s : s.r != null ? { r: s.r, rR: s.rR } : {},
      k = hasLoad(e) ? s.k : 'a';
    return {
      ...makeSet(e, q, k),
      ...(s.done && { done: true }),
      ...(s.dt && { dt: s.dt }),
      ...(hasLoad(e) && s.rir != null && { rir: s.rir }),
    };
  });
  w.act = i;
  view.pad = null;
  render();
  showToast(txt || gl ? txt || 'Übung ersetzt' : 'Ersetzt, bitte Werte prüfen', () => {
    it.e = b.e;
    it.sets = b.sets;
  });
}
/* Seconds for all open sets, without open ones for all. 0 turns holds off */
export function setHold(i, h) {
  const it = state.w.items[i],
    e = exercise(it.e);
  if (!h) {
    if (e.halt) swapEx(i, baseId(e.id), 'Ohne Halten');
    return;
  }
  if (!e.halt) swapEx(i, e.id + '~h', `${h} s halten je Wiederholung`);
  const o = it.sets.filter(s => !s.done);
  (o.length ? o : it.sets).forEach(s => (s.h = h));
  state.w.act = i;
  render();
}
export function itemCard(it, i) {
  const e = itemExercise(it),
    l = lastFor(e),
    d = countDone(it),
    n = it.sets.filter(s => s.k == 'a').length,
    th = `${thumb(e)}`;
  if (isClosed(it, i))
    return `<div class="item" data-fk="i${objectId(it)}" data-it="${i}"><div class="hr"><button class="hd" data-a="act:${i}" aria-expanded="false">${thumb(e, 'info:' + e.id)}<span class="grow"><b>${escapeHtml(e.kurz || e.n)}</b><br><span class="sm mut">${e.t == 'cardio' && n == 1 ? formatSet(e, it.sets[0]) : `${d} von ${n} Sätzen`}${e.halt ? `, ${holdSeconds(it)} s halten` : ''}</span></span><span style="color:var(--ac)">${CHECK_ICON}</span></button></div></div>`;
  const G = columns(e),
    cols = `grid-template-columns:var(--e) minmax(0,1fr) ${G.map(g => (g.k.length > 2 ? 'var(--pr3)' : g.k.length > 1 ? 'var(--pr)' : G.length > 2 ? 'minmax(0,1fr)' : 'minmax(64px,.9fr)')).join(' ')} var(--e)`,
    sg = !d && suggest(e),
    fa = it.sets.find(s => s.k == 'a'),
    sum = f => it.sets.reduce((a, s) => a + (s[f] || 0), 0),
    pace = e.t == 'cardio' && formatPace(e, { min: sum('min'), km: sum('km') });
  return `<div class="item" data-fk="i${objectId(it)}" data-it="${i}"><div class="hr"><button class="hd" data-a="info:${e.id}">${th}<span class="grow"><b>${escapeHtml(e.kurz || e.n)}</b>${e.halt && it.sets.length ? `<br><span class="sm mut">${holdSeconds(it)} s halten</span>` : ''}${pace ? `<br><span class="sm mut">${pace}</span>` : ''}</span></button>${state.w.edit ? '' : `<button class="pz" data-a="pz:${i}" aria-label="Pause: ${restText(e)}, ändern">${ICONS.clock}${restText(e)}</button>`}<button class="mo" data-a="menu:${i}" aria-label="Mehr zu ${escapeHtml(e.n)}">${ICONS.more}</button></div>
 <div class="bd">${sg && fa ? `<div class="tip" data-fk="t${objectId(it)}"><div class="row sp"><b>Steigern auf ${e.t == 'wr' || isBand(e) ? formatKg(sg.kg) + ' ' + KG : signedKgUnit(sg.kg)}?</b>${fa.kg === sg.kg ? '<span class="sm">übernommen</span>' : button(`take:${i}:${sg.kg}`, 'Übernehmen', 'txt')}</div><p class="sm">${sg.why}</p></div>` : ''}
 ${it.sets.length ? `<div class="tb th0" data-fk="h${objectId(it)}" style="${cols}"><span>${e.t == 'cardio' ? '' : 'Satz'}</span><span>Zuletzt</span>${G.map(g => `<span>${g.u}</span>`).join('')}<span></span></div>` : ''}${it.sets.map((s, j) => setRow(it, i, j, e, G, l, cols)).join('')}
 <div class="adds" data-fk="a${objectId(it)}">${button(`add:${i}:a`, e.t == 'cardio' ? '+ Intervall' : '+ Satz')}${hasLoad(e) ? button(`add:${i}:w`, '+ Aufwärmsatz') : ''}</div></div></div>`;
}
export const linkButton = (i, on) =>
  `<button class="lk" data-fk="l${objectId(state.w.items[i])}" data-a="${on ? 'unlink' : 'link'}:${i}" aria-pressed="${on}" aria-label="${on ? 'Supersatz lösen' : 'Mit der Übung darüber zum Supersatz verbinden'}">${ICONS.link}${on ? 'Supersatz' : ''}</button>`;
export function workoutPage() {
  const w = state.w;
  if (w.edit) w.items.forEach(i => i.sets.forEach(s => (s.done = true)));
  const D = doneItems(),
    bl = blocks(),
    vol = `${formatNumber(Math.round(fromKg(volumeOf(D, w.edit ? w.d : daysAgo(0)))))} ${KG}`,
    sets = D.reduce((n, i) => n + i.sets.filter(s => s.k != 'w').length, 0),
    figure = `<button data-a="body" aria-label="Trainierte Muskeln ansehen">${bodyMap(heatFill(effort()), '', '', true)}</button>`;
  return `${w.edit ? `<div class="top row sp"><div><h1 style="font-size:var(--f5)">Bearbeiten</h1></div>${button('editx', 'Abbrechen', 'txt')}${button('edits', 'Speichern')}</div><div class="edh"><label><span class="sm mut">Datum</span><input class="in" type="date" data-ed="d" value="${w.d}" max="${isoDate(new Date())}"></label><label><span class="sm mut">Dauer in Minuten</span><input class="in" inputmode="numeric" data-ed="dur" value="${w.dur}"></label></div>` : `<div class="top row live"><div class="grow"><h1 id="clock">${formatTime((Date.now() - w.t) / 1000)}</h1><span class="sm mut"><span>${vol}</span> · <span>${setCount(sets)}</span></span></div>${figure}${button('finish', 'Beenden')}</div>`}
 ${w.edit ? `<div class="live edl"><div><span class="sm mut">Volumen</span><b>${vol}</b></div><div><span class="sm mut">Sätze</span><b>${sets}</b></div>${figure}</div>` : ''}
 <div id="live">${bl.map((b, n) => `${n && !(isClosed(w.items[b[0]], b[0]) && isClosed(w.items[b[0] - 1], b[0] - 1)) ? linkButton(b[0], false) : ''}<div class="blk ${b.length > 1 ? 'ss' : ''}">${b.map((i, k) => (k ? linkButton(i, true) : '') + itemCard(w.items[i], i)).join('')}</div>`).join('')}</div><div data-fk="end" style="margin-top:16px">${button('pick', 'Übung hinzufügen', w.items.length ? 'sec' : 'pri', 'style="width:100%"')}${w.edit ? '' : `<div style="margin-top:18px">${noteHtml(w)}${button('notiz', w.note?.trim() ? 'Notiz ändern' : 'Notiz hinzufügen', 'txt', 'style="padding:0"')}</div>`}${w.edit ? button('wdel', 'Workout löschen', 'txt', 'style="width:100%;margin-top:14px;color:var(--del)"') : ''}</div>`;
}
/* Start a workout with ready exercises, weights and reps come from last time */
export function startWith(L, pl) {
  if (state.w) {
    closeDialogs();
    view.tab = 'train';
    render();
    showToast(
      state.w.edit ? 'Erst die offene Bearbeitung speichern oder abbrechen' : 'Erst das laufende Workout beenden',
    );
    return;
  }
  L = L.filter(i => exercise(i.e));
  if (!L.length) {
    showToast('Hier sind noch keine Übungen');
    return;
  }
  view.undo = null;
  $('#toast').hidden = true;
  view.picked.clear();
  clearSearch();
  state.w = { t: Date.now(), items: [], act: 0, ...(pl && { pl }) };
  L.forEach(({ e, n }) => {
    addItem(e);
    const s = state.w.items.at(-1).sets;
    while (s.length < n) s.push(makeSet(exercise(e), s.at(-1)));
    s.length = n;
  });
  view.tab = 'train';
  closeDialogs();
  render();
  mainEl.scrollTop = 0;
}
/* Average duration if this workout ran unusually long, for example with sets spread over the day. Same rule as when importing from Strong */
const averageIfLong = () => {
  const { lang, mittel } = longWorkouts([{ dur: minutesUntil(lastDone() || Date.now()) }]);
  return lang.length ? mittel : 0;
};
export const REST_CHOICES = [0, 30, 60, 90, 120, 150, 180, 240, 300];
Object.assign(DIALOGS, {
  /* At the top how the exercise is logged, below what only concerns this workout. Moving leaves the menu open so that it can go several places */
  menu: ({ i }) => {
    const it = state.w.items[i],
      e = itemExercise(it),
      bl = blocks(),
      b = bl.findIndex(x => x.includes(+i)),
      n = bl.length,
      h = canHold(e) && it.sets.length,
      mv = (d, t, ic, off) => `<button class="sec" data-a="mv:${i}:${d}" ${off ? 'disabled' : ''}>${ic}${t}</button>`;
    return (
      dialogHead(escapeHtml(e.n)) +
      `<div class="db me">
 ${canSplitSides(e) || canClimb(e) || h ? '<span class="lab">So wird geloggt</span>' : ''}${
   canSplitSides(e)
     ? `<div class="seg" role="group" aria-label="Links und rechts">${[
         ['Zusammen', 0],
         ['Je Seite getrennt', 1],
       ]
         .map(([t, u]) => button(`uni:${i}:${u}`, t, '', `aria-pressed="${!!e.uni == !!u}"`))
         .join('')}</div>`
     : ''
 }
 ${
   canClimb(e)
     ? `<div class="seg" role="group" aria-label="Schwierigkeit">${[
         ['Höhenmeter', 'hm'],
         [levelUnit(e) == 'Stufe' ? 'Stufe' : 'Steigung', 'lv'],
       ]
         .map(([t, f]) => button(`climb:${i}:${f}`, t, '', `aria-pressed="${climbField(e) == f}"`))
         .join('')}</div>`
     : ''
 }
 ${h ? `<button class="li" data-a="halt:${i}">${ICONS.halt}<span class="grow">Halten (Iso)</span><span class="mut">${e.halt ? holdSeconds(it) + ' s' : 'Ohne'}</span>${ICONS.vor}</button>` : ''}
 <span class="lab">${n > 1 ? `Im Workout, Platz ${b + 1} von ${n}` : 'In diesem Workout'}</span>${n > 1 ? `<div class="row" style="gap:8px;margin-bottom:4px">${mv(-1, 'Nach oben', ICONS.auf, !b)}${mv(1, 'Nach unten', ICONS.ab, b == n - 1)}</div>` : ''}
 <button class="li" data-a="swap:${i}">${ICONS.swap}<span class="grow">Übung ersetzen</span>${ICONS.vor}</button><button class="li" style="color:var(--del)" data-a="del:${i}">${ICONS.bin}Übung entfernen</button></div>`
    );
  },
  halt: ({ i }) => {
    const it = state.w.items[i],
      e = exercise(it.e),
      h = e.halt ? holdSeconds(it) : 0;
    return (
      dialogHead('Halten je Wiederholung') +
      `<div class="db"><p class="sm mut" style="margin-bottom:12px">Bei jeder Wiederholung an der schwersten Stelle halten, beim Liegestütz zum Beispiel unten. ${escapeHtml(e.kurz || e.n)} mit Halten hat eigene letzte Werte und Rekorde.</p><div class="grid">${[0, 1, 2, 3, 5, 10].map(s => button(`hset:${i}:${s}`, s ? s + ' s' : 'Ohne', 'sec', `aria-pressed="${s == h}"`)).join('')}</div>${h ? `<div class="row sp" style="margin-top:14px">${button(`hset:${i}:${Math.max(1, h - 1)}:1`, '−1 s')}<b style="font-size:var(--f5)">${h} s</b>${button(`hset:${i}:${h + 1}:1`, '+1 s')}</div>` : ''}</div>`
    );
  },
  rest: ({ i }) => {
    const e = exercise(state.w.items[i].e),
      p = restFor(e);
    return (
      dialogHead('Pause nach dem Satz') +
      `<div class="db"><p class="sm mut" style="margin-bottom:12px">Gilt ab jetzt immer für ${escapeHtml(e.n)}.</p><div class="grid">${REST_CHOICES.map(s => button(`pzs:${i}:${s}`, s ? formatTime(s) : 'Aus', 'sec', `aria-pressed="${s == p}"`)).join('')}</div><div class="row sp" style="margin-top:14px">${button(`pzd:${i}:-15`, '−15 s')}<b style="font-size:var(--f5)">${restText(e)}</b>${button(`pzd:${i}:15`, '+15 s')}</div></div>`
    );
  },
  set: ({ i, j }) => {
    const it = state.w.items[i],
      s = it.sets[j],
      e = exercise(it.e);
    return (
      dialogHead(setName(it, j)) +
      `<div class="db">${
        hasLoad(e)
          ? [
              ['a', 'Arbeitssatz'],
              ['w', 'Aufwärmsatz'],
              ['d', 'Drop-Satz'],
              ['p', 'Rest-Pause'],
            ]
              .map(
                ([k, t]) =>
                  `<button class="li" data-a="kind:${i}:${j}:${k}" aria-pressed="${s.k == k}"><span class="grow">${t}</span>${s.k == k ? `<span style="color:var(--ac)">${CHECK_ICON}</span>` : ''}</button>`,
              )
              .join('')
          : ''
      }${hasLoad(e) && s.done && s.k != 'w' ? `${rirRow(s, `rir:${i}:${j}`)}` : ''}<button class="li" style="color:var(--del);border:0" data-a="delset:${i}:${j}">${ICONS.bin}Satz löschen</button></div>`
    );
  },
  end: () => {
    const w = state.w,
      L = w.items.flatMap(i => i.sets),
      da = L.some(s => s.done),
      n = L.filter(s => !s.done).length,
      zu = w.items.flatMap(i => i.sets.map(s => [exercise(i.e), looksTooHeavy(i, s)])).filter(x => x[1]),
      sp = lastDone(),
      avg = da && averageIfLong(),
      W = 'style="width:100%;margin-top:6px"';
    return (
      dialogHead('Workout beenden?') +
      `<div class="db"><p>${da ? (n ? (n == 1 ? '1 offener Satz wird nicht gespeichert.' : `${n} offene Sätze werden nicht gespeichert.`) : 'Alle Sätze sind erledigt.') : 'Noch kein Satz erledigt, es wird nichts gespeichert.'}</p>${avg ? '<p style="margin-top:8px">Das Workout lief ungewöhnlich lange. Welche Dauer soll gespeichert werden?</p>' : sp ? '<p style="margin-top:8px">Dein letzter Satz ist schon länger her. Wann war das Workout zu Ende?</p>' : ''}${zu.length ? `<div class="tip" style="margin-top:12px"><b>Bitte prüfen</b>${zu.map(([e, z]) => `<p class="sm">${escapeHtml(e.n)}: ${formatKg(z.v)} ${KG}</p>`).join('')}</div>` : ''}</div>
 <div class="df">${!da ? button('back', 'Weiter trainieren', 'pri') : avg ? button('save:2', `Durchschnitt, ${avg} min`, 'pri') + (sp ? button('save:1', `Beim letzten Satz, ${minutesUntil(sp)} min`, 'sec', W) : '') + button('save', `${sp ? 'Erst jetzt' : 'Volle Zeit'}, ${minutesUntil(Date.now())} min`, 'sec', W) : sp ? button('save:1', `Beim letzten Satz, ${minutesUntil(sp)} min`, 'pri') + button('save', `Erst jetzt, ${minutesUntil(Date.now())} min`, 'sec', W) : button('save', 'Beenden und speichern', 'pri')}${da && n ? button('saveall', 'Alle abhaken und speichern', 'sec', W) : ''}${button('discard', 'Workout verwerfen', 'txt', W)}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  start: () => {
    view.undo = null;
    $('#toast').hidden = true;
    state.w = { t: Date.now(), items: [], act: 0 };
    view.picked.clear();
    clearSearch();
    render();
    openDialog('pick');
    keepAwake();
  },
  swap: i => {
    clearSearch();
    view.stack = [];
    openDialog('pick', { swap: +i });
  },
  menu: i => openDialog('menu', { i: +i }),
  /* A message would cover the question about the duration, and its undo does nothing once the workout is saved */
  finish: () => {
    view.undo = null;
    $('#toast').hidden = true;
    openDialog('end');
  },
  act: i => {
    state.w.act = +i;
    render();
  },
  set: (i, j) => askFirst(i, j) || openDialog('set', { i: +i, j: +j }),
  ask: (i, j) => {
    const s = state.w.items[i].sets[j],
      on = !s.ask;
    state.w.act = +i;
    view.pad = null;
    state.w.items.forEach(x => x.sets.forEach(y => delete y.ask));
    if (on) s.ask = 1;
    render();
  },
  fld: (i, j, f) => {
    if (askFirst(i, j)) return;
    const it = state.w.items[i],
      s = it.sets[j];
    state.w.act = +i;
    if (view.pad?.s != s || view.pad.f != f) openNumberPad(it, s, f);
    render();
    showField();
  },
  chk: (i, j) => {
    const s = state.w.items[i].sets[j];
    toggleSet(+i, +j);
    render();
    popSet(s);
  },
  prev: (i, j) => {
    if (askFirst(i, j)) return;
    const it = state.w.items[i],
      e = itemExercise(it),
      s = it.sets[j],
      p = previousSet(it, +j, lastFor(e));
    state.w.act = +i;
    if (view.stopwatch?.s == s) view.stopwatch = null;
    if (view.pad?.s == s) view.pad = null;
    for (const [f] of fields(e)) s[f] = p[f] ?? p[baseField(f)] ?? s[f];
    render();
  },
  stimmt: (i, j) => {
    state.w.items[i].sets[j].ok = 1;
    render();
  },
  aendern: (i, j) => {
    const it = state.w.items[i];
    state.w.act = +i;
    openNumberPad(it, it.sets[j], 'kg');
    render();
    showField();
  },
  /* Add the decimal separator afterwards, also in the open sets that took over the wrong weight */
  komma: (i, j) => {
    const it = state.w.items[i],
      s = it.sets[j],
      before = loadKey(s);
    state.w.act = +i;
    it.sets
      .filter(x => x == s || (!x.done && loadKey(x) == before))
      .forEach(x => {
        eachKg(x, v => (v > 40 ? Math.round(v * 10) / 100 : v));
        x.kg0 = loadKey(x);
      });
    render();
  },
  rir: (i, j, r) => {
    const s = state.w.items[i].sets[j];
    s.rir = s.rir === +r ? undefined : +r;
    delete s.ask;
    settings.rir = 1;
    render();
    if (view.stack.length) renderDialog();
  },
  kind: (i, j, k) => {
    state.w.act = +i;
    setKind(state.w.items[i], +j, k);
    closeDialogs();
    render();
  },
  take: (i, k) => {
    state.w.act = +i;
    state.w.items[i].sets.forEach(s => {
      if (s.k == 'a' && !s.done) {
        eachKg(s, () => +k);
        s.kg0 = loadKey(s);
      }
    });
    render();
  },
  add: (i, k) => {
    state.w.act = +i;
    const it = state.w.items[i],
      e = itemExercise(it),
      a = it.sets,
      w = a.filter(s => s.k == 'a');
    if (k == 'a') a.push(makeSet(e, w.at(-1)));
    else {
      const n = a.findIndex(s => !s.done && s.k == 'a'),
        s = makeSet(e, w[0], 'w');
      eachKg(s, v => (e.t == 'bw' ? 0 : roundLoad(e, v / 2, 2.5)));
      a.splice(n < 0 ? a.length : n, 0, s);
    }
    render();
  },
  pz: i => openDialog('rest', { i: +i }),
  halt: i => {
    closeDialogs();
    openDialog('halt', { i: +i });
  },
  hset: (i, h, openCount) => {
    if (openCount) {
      setHold(+i, +h);
      renderDialog();
    } else {
      closeDialogs();
      setHold(+i, +h);
    }
  },
  pzs: (i, s) => {
    state.rest[exercise(state.w.items[i].e).id] = +s;
    closeDialogs();
    render();
  },
  pzd: (i, d) => {
    const e = exercise(state.w.items[i].e);
    state.rest[e.id] = Math.max(0, restFor(e) + +d);
    render();
    renderDialog();
  },
  link: i => {
    const a = state.w.items[i - 1],
      b = state.w.items[i],
      o = b.g,
      g = a.g || 'g' + Date.now();
    a.g = g;
    state.w.items.forEach(x => {
      if (x == b || (o && x.g == o)) x.g = g;
    });
    render();
    showToast('Supersatz: Pause erst nach der Runde');
  },
  unlink: i => {
    const g = state.w.items[i].g,
      n = 'g' + Date.now();
    state.w.items.forEach((x, j) => {
      if (x.g == g && j >= i) x.g = n;
    });
    tidy();
    render();
  },
  /* The numbers mean something else, so the new field starts at 0 */
  climb: (i, f) => {
    const it = state.w.items[i];
    if (climbField(itemExercise(it)) == f) return;
    if (!state.w.edit) (state.climb ??= {})[it.e] = f;
    it.sets.forEach(s => {
      delete s.hm;
      delete s.lv;
      s[f] = 0;
    });
    view.pad = null;
    render();
    renderDialog();
  },
  /* In the running workout the app remembers the choice for next time. Suggested weights are converted, typed and completed ones stay. When editing, the choice only applies to this entry, and all numbers stay */
  uni: (i, x) => {
    const it = state.w.items[i],
      e = exercise(it.e),
      u = itemExercise(it).uni ? 0 : 1;
    if (x != null && +x != u) return;
    const v = !!e.uni,
      fresh = state.w.edit ? [] : it.sets.filter(s => !s.done && loadKey(s) == s.kg0),
      keep = it.sets.filter(s => !fresh.includes(s)),
      assign = (s, x) =>
        ['kg', 'kgR', 'r', 'rR', 's', 'sR', 'kg0'].forEach(k => {
          if (x[k] == null) delete s[k];
          else s[k] = x[k];
        }),
      remember = x => {
        if (state.w.edit) return;
        e.uni = +x;
        if (!state.own.includes(e)) (state.uni ??= {})[e.id] = +x;
      };
    if (view.stopwatch && it.sets.includes(view.stopwatch.s)) stopStopwatch();
    const R = it.sets.map(s => [s, { ...s }]),
      t = sidesText(u, keep, fresh.length && sidesFactor(e) > 1);
    remember(u);
    setSides(e, keep, u);
    fresh.forEach(s => {
      assign(s, convertSet(e, s, u));
      s.kg0 = loadKey(s);
    });
    closeDialogs();
    render();
    showToast(t, () => {
      remember(v);
      R.forEach(([s, x]) => assign(s, x));
    });
  },
  mv: (i, d) => {
    const bl = blocks(),
      b = bl.findIndex(x => x.includes(+i)),
      it = state.w.items[i];
    bl.splice(b + +d, 0, ...bl.splice(b, 1));
    reorder(bl);
    i = view.stack.at(-1).i = state.w.items.indexOf(it);
    render({ i, top: 150 });
    renderDialog();
    dialogEl.querySelector(`[data-a="mv:${i}:${d}"]:enabled`)?.focus({ preventScroll: true });
  },
  del: i => {
    stopStopwatch();
    const w = state.w,
      c = w.items[w.act],
      x = w.items[i],
      G = w.items.map(y => [y, y.g]);
    w.items.splice(i, 1);
    tidy();
    w.act = w.items.indexOf(c);
    closeDialogs();
    render();
    showToast('Übung entfernt', () => {
      const c = w.items[w.act];
      w.items.splice(i, 0, x);
      G.forEach(([y, g]) => (g ? (y.g = g) : delete y.g));
      w.act = w.items.indexOf(c);
    });
  },
  delset: (i, j) => {
    const it = state.w.items[i];
    state.w.act = +i;
    closeDialogs();
    delSet(it, it.sets[j]);
  },
  saveall: () => {
    const how = averageIfLong() ? 2 : 1;
    state.w.items.forEach(i => i.sets.forEach(s => (s.done = true)));
    ACTIONS.save(how);
  },
  /* how: 1 = until the last set, 2 = average duration, otherwise until now */
  save: how => {
    stopStopwatch();
    const w = state.w,
      dur = (how == 2 && averageIfLong()) || minutesUntil((how && lastDone()) || Date.now()),
      items = w.items.map(i => ({ e: i.e, sets: i.sets.filter(s => s.done).map(plainSet) })).filter(i => i.sets.length);
    if (!items.length) {
      ACTIONS.discard();
      return;
    }
    setRest(null);
    state.w = null;
    const h = {
      id: 'w' + w.t,
      d: isoDate(new Date(w.t)),
      dur,
      items,
      ...(w.pl && { pl: w.pl }),
      ...(w.note?.trim() && { note: w.note.trim() }),
    };
    state.hist.push(h);
    state.hist.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    view.stack = [];
    render();
    openDialog('wo', { id: h.id, neu: 1 });
  },
  discard: () => {
    const b = state.w;
    stopStopwatch();
    state.w = null;
    setRest(null);
    closeDialogs();
    render();
    showToast('Workout verworfen', () => (state.w = b));
  },
});
