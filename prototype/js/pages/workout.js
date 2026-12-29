import { ein } from '../core/settings.js';
import { ago, clone, esc, iso, mmss, num } from '../core/format.js';
import { KG, aus, kz, sgn } from '../core/units.js';
import { S, setRest } from '../core/store.js';
import { ex, kannHalten, load, mal, ohne } from '../core/exercises.js';
import {
  artSatz,
  bs,
  columns,
  eachKg,
  exI,
  fields,
  kannUni,
  loadSig,
  mitUni,
  mkSet,
  pur,
  seitenT,
  seitenW,
  setName,
} from '../core/sets.js';
import { lastE, vol } from '../core/stats.js';
import { effort } from '../core/muscle-load.js';
import { rundG } from '../core/equipment.js';
import {
  addItem,
  blocks,
  closed,
  dauer,
  doneItems,
  doneN,
  haltS,
  pause,
  prev,
  reorder,
  spaet,
  suggest,
  tidy,
  zuviel,
} from '../core/workout.js';
import { A, DLG } from '../ui/registry.js';
import { leer, view } from '../ui/view.js';
import { $, D, M, kid, pop } from '../ui/dom.js';
import { IC, OK } from '../ui/icons.js';
import { btn, head } from '../ui/parts.js';
import { open, sheet, shut } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { klein } from '../ui/photos.js';
import { bodyMap, heat } from '../ui/figure.js';
import { openPad, showField } from '../ui/number-pad.js';
import { wach } from '../ui/screen-on.js';
import { check, delSet, setKind, stopSw } from '../ui/set-actions.js';
import { askFirst, rirRow, vSet } from '../ui/set-row.js';
import { notizTxt } from '../ui/workout-cards.js';

export const pzTxt = e => (pause(e) ? mmss(pause(e)) : 'Aus');
/* Replace an exercise: the same kind keeps all values, otherwise only the reps, because the weights mean something different */
export function swapEx(i, id, txt) {
  const w = S.w,
    it = w.items[i],
    alt = exI(it),
    e = ohne(id) == ohne(it.e) ? mitUni(ex(id), alt.uni) : ex(id);
  if (id == it.e) return;
  const b = clone(it);
  if (view.sw && it.sets.includes(view.sw.s)) stopSw();
  const gl = e.t == alt.t,
    l = lastE(e)?.sets.filter(s => s.k == 'a');
  it.e = id;
  it.sets = it.sets.map((s, j) => {
    const q = !s.done && l?.length ? l[Math.min(j, l.length - 1)] : gl ? s : s.r != null ? { r: s.r, rR: s.rR } : {},
      k = load(e) ? s.k : 'a';
    return {
      ...mkSet(e, q, k),
      ...(s.done && { done: true }),
      ...(s.dt && { dt: s.dt }),
      ...(load(e) && s.rir != null && { rir: s.rir }),
    };
  });
  w.act = i;
  view.pad = null;
  render();
  toast(txt || gl ? txt || 'Übung ersetzt' : 'Ersetzt, bitte Werte prüfen', () => {
    it.e = b.e;
    it.sets = b.sets;
  });
}
/* Seconds for all open sets, without open ones for all. 0 turns holds off */
export function setHalt(i, h) {
  const it = S.w.items[i],
    e = ex(it.e);
  if (!h) {
    if (e.halt) swapEx(i, ohne(e.id), 'Ohne Halten');
    return;
  }
  if (!e.halt) swapEx(i, e.id + '~h', `${h} s halten je Wiederholung`);
  const o = it.sets.filter(s => !s.done);
  (o.length ? o : it.sets).forEach(s => (s.h = h));
  S.w.act = i;
  render();
}
export function vItem(it, i) {
  const e = exI(it),
    l = lastE(e),
    d = doneN(it),
    n = it.sets.filter(s => s.k == 'a').length,
    th = `${klein(e)}`;
  if (closed(it, i))
    return `<div class="item" data-fk="i${kid(it)}" data-it="${i}"><div class="hr"><button class="hd" data-a="act:${i}" aria-expanded="false">${klein(e, 'info:' + e.id)}<span class="grow"><b>${esc(e.kurz || e.n)}</b><br><span class="sm mut">${d} von ${n} Sätzen${e.halt ? `, ${haltS(it)} s halten` : ''}</span></span><span style="color:var(--ac)">${OK}</span></button></div></div>`;
  const G = columns(e),
    cols = `grid-template-columns:var(--e) minmax(0,1fr) ${G.map(g => (g.k.length > 2 ? 'var(--pr3)' : g.k.length > 1 ? 'var(--pr)' : 'minmax(64px,.9fr)')).join(' ')} var(--e)`,
    sg = !d && suggest(e),
    fa = it.sets.find(s => s.k == 'a');
  return `<div class="item" data-fk="i${kid(it)}" data-it="${i}"><div class="hr"><button class="hd" data-a="info:${e.id}">${th}<span class="grow"><b>${esc(e.kurz || e.n)}</b>${e.halt && it.sets.length ? `<br><span class="sm mut">${haltS(it)} s halten</span>` : ''}</span></button>${S.w.edit ? '' : `<button class="pz" data-a="pz:${i}" aria-label="Pause: ${pzTxt(e)}, ändern">${IC.clock}${pzTxt(e)}</button>`}<button class="mo" data-a="menu:${i}" aria-label="Mehr zu ${esc(e.n)}">${IC.more}</button></div>
 <div class="bd">${sg && fa ? `<div class="tip" data-fk="t${kid(it)}"><div class="row sp"><b>Steigern auf ${e.t == 'wr' ? kz(sg.kg) + ' ' + KG : sgn(sg.kg)}?</b>${fa.kg === sg.kg ? '<span class="sm">übernommen</span>' : btn(`take:${i}:${sg.kg}`, 'Übernehmen', 'txt')}</div><p class="sm">${sg.why}</p></div>` : ''}
 ${it.sets.length ? `<div class="tb th0" data-fk="h${kid(it)}" style="${cols}"><span>Satz</span><span>Zuletzt</span>${G.map(g => `<span>${g.u}</span>`).join('')}<span></span></div>` : ''}${it.sets.map((s, j) => vSet(it, i, j, e, G, l, cols)).join('')}
 <div class="adds" data-fk="a${kid(it)}">${btn(`add:${i}:a`, '+ Satz')}${load(e) ? btn(`add:${i}:w`, '+ Aufwärmsatz') : ''}</div></div></div>`;
}
export const lkBtn = (i, on) =>
  `<button class="lk" data-fk="l${kid(S.w.items[i])}" data-a="${on ? 'unlink' : 'link'}:${i}" aria-pressed="${on}" aria-label="${on ? 'Supersatz lösen' : 'Mit der Übung darüber zum Supersatz verbinden'}">${IC.link}${on ? 'Supersatz' : ''}</button>`;
export function vLive() {
  const w = S.w;
  if (w.edit) w.items.forEach(i => i.sets.forEach(s => (s.done = true)));
  const D = doneItems(),
    bl = blocks();
  return `${w.edit ? `<div class="top row sp"><div><h1 style="font-size:var(--f5)">Bearbeiten</h1></div>${btn('editx', 'Abbrechen', 'txt')}${btn('edits', 'Speichern')}</div><div class="edh"><label><span class="sm mut">Datum</span><input class="in" type="date" data-ed="d" value="${w.d}" max="${iso(new Date())}"></label><label><span class="sm mut">Dauer in Minuten</span><input class="in" inputmode="numeric" data-ed="dur" value="${w.dur}"></label></div>` : `<div class="top row sp"><div><h1 id="clock">${mmss((Date.now() - w.t) / 1000)}</h1></div>${btn('finish', 'Beenden')}</div>`}
 <div class="live"><div><span class="sm mut">Volumen</span><b>${num(Math.round(aus(vol(D, w.edit ? w.d : ago(0)))))} ${KG}</b></div><div><span class="sm mut">Sätze</span><b>${D.reduce((n, i) => n + i.sets.filter(s => s.k != 'w').length, 0)}</b></div><button data-a="body" aria-label="Trainierte Muskeln ansehen">${bodyMap(heat(effort()), '', '', true)}</button></div>
 <div id="live">${bl.map((b, n) => `${n && !(closed(w.items[b[0]], b[0]) && closed(w.items[b[0] - 1], b[0] - 1)) ? lkBtn(b[0], false) : ''}<div class="blk ${b.length > 1 ? 'ss' : ''}">${b.map((i, k) => (k ? lkBtn(i, true) : '') + vItem(w.items[i], i)).join('')}</div>`).join('') || '<p class="mut" style="padding:24px 0">Noch leer. Wähl die erste Übung aus, deine letzten Werte sind dann schon eingetragen.</p>'}</div><div data-fk="end" style="margin-top:16px">${btn('pick', 'Übung hinzufügen', w.items.length ? 'sec' : 'pri', 'style="width:100%"')}${w.edit ? '' : `<div style="margin-top:18px">${notizTxt(w)}${btn('notiz', w.note?.trim() ? 'Notiz ändern' : 'Notiz hinzufügen', 'txt', 'style="padding:0"')}</div>`}${w.edit ? btn('wdel', 'Workout löschen', 'txt', 'style="width:100%;margin-top:14px;color:var(--del)"') : ''}</div>`;
}
/* Start a workout with ready exercises, weights and reps come from last time */
export function mitUeb(L, pl) {
  if (S.w) {
    shut();
    view.tab = 'train';
    render();
    toast(S.w.edit ? 'Erst die offene Bearbeitung speichern oder abbrechen' : 'Erst das laufende Workout beenden');
    return;
  }
  L = L.filter(i => ex(i.e));
  if (!L.length) {
    toast('Hier sind noch keine Übungen');
    return;
  }
  view.undo = null;
  $('#toast').hidden = true;
  view.pick.clear();
  leer();
  S.w = { t: Date.now(), items: [], act: 0, ...(pl && { pl }) };
  L.forEach(({ e, n }) => {
    addItem(e);
    const s = S.w.items.at(-1).sets;
    while (s.length < n) s.push(mkSet(ex(e), s.at(-1)));
    s.length = n;
  });
  view.tab = 'train';
  shut();
  render();
  M.scrollTop = 0;
}
export const PZ = [0, 30, 60, 90, 120, 150, 180, 240, 300];
Object.assign(DLG, {
  /* At the top how the exercise is logged, below what only concerns this workout. Moving leaves the menu open so that it can go several places */
  menu: ({ i }) => {
    const it = S.w.items[i],
      e = exI(it),
      bl = blocks(),
      b = bl.findIndex(x => x.includes(+i)),
      n = bl.length,
      h = kannHalten(e) && it.sets.length,
      mv = (d, t, ic, aus) => `<button class="sec" data-a="mv:${i}:${d}" ${aus ? 'disabled' : ''}>${ic}${t}</button>`;
    return (
      head(esc(e.n)) +
      `<div class="db me">
 ${kannUni(e) || h ? '<span class="lab">So wird geloggt</span>' : ''}${
   kannUni(e)
     ? `<div class="seg" role="group" aria-label="Links und rechts">${[
         ['Zusammen', 0],
         ['Je Seite getrennt', 1],
       ]
         .map(([t, u]) => btn(`uni:${i}:${u}`, t, '', `aria-pressed="${!!e.uni == !!u}"`))
         .join('')}</div>`
     : ''
 }
 ${h ? `<button class="li" data-a="halt:${i}">${IC.halt}<span class="grow">Halten (Iso)</span><span class="mut">${e.halt ? haltS(it) + ' s' : 'Ohne'}</span>${IC.vor}</button>` : ''}
 <span class="lab">${n > 1 ? `Im Workout, Platz ${b + 1} von ${n}` : 'In diesem Workout'}</span>${n > 1 ? `<div class="row" style="gap:8px;margin-bottom:4px">${mv(-1, 'Nach oben', IC.auf, !b)}${mv(1, 'Nach unten', IC.ab, b == n - 1)}</div>` : ''}
 <button class="li" data-a="swap:${i}">${IC.swap}<span class="grow">Übung ersetzen</span>${IC.vor}</button><button class="li" style="color:var(--del)" data-a="del:${i}">${IC.bin}Übung entfernen</button></div>`
    );
  },
  halt: ({ i }) => {
    const it = S.w.items[i],
      e = ex(it.e),
      h = e.halt ? haltS(it) : 0;
    return (
      head('Halten je Wiederholung') +
      `<div class="db"><p class="sm mut" style="margin-bottom:12px">Bei jeder Wiederholung an der schwersten Stelle halten, beim Liegestütz zum Beispiel unten. ${esc(e.kurz || e.n)} mit Halten hat eigene letzte Werte und Rekorde.</p><div class="grid">${[0, 1, 2, 3, 5, 10].map(s => btn(`hset:${i}:${s}`, s ? s + ' s' : 'Ohne', 'sec', `aria-pressed="${s == h}"`)).join('')}</div>${h ? `<div class="row sp" style="margin-top:14px">${btn(`hset:${i}:${Math.max(1, h - 1)}:1`, '−1 s')}<b style="font-size:var(--f5)">${h} s</b>${btn(`hset:${i}:${h + 1}:1`, '+1 s')}</div>` : ''}</div>`
    );
  },
  rest: ({ i }) => {
    const e = ex(S.w.items[i].e),
      p = pause(e);
    return (
      head('Pause nach dem Satz') +
      `<div class="db"><p class="sm mut" style="margin-bottom:12px">Gilt ab jetzt immer für ${esc(e.n)}.</p><div class="grid">${PZ.map(s => btn(`pzs:${i}:${s}`, s ? mmss(s) : 'Aus', 'sec', `aria-pressed="${s == p}"`)).join('')}</div><div class="row sp" style="margin-top:14px">${btn(`pzd:${i}:-15`, '−15 s')}<b style="font-size:var(--f5)">${pzTxt(e)}</b>${btn(`pzd:${i}:15`, '+15 s')}</div></div>`
    );
  },
  set: ({ i, j }) => {
    const it = S.w.items[i],
      s = it.sets[j],
      e = ex(it.e);
    return (
      head(setName(it, j)) +
      `<div class="db">${
        load(e)
          ? [
              ['a', 'Arbeitssatz'],
              ['w', 'Aufwärmsatz'],
              ['d', 'Drop-Satz'],
              ['p', 'Rest-Pause'],
            ]
              .map(
                ([k, t]) =>
                  `<button class="li" data-a="kind:${i}:${j}:${k}" aria-pressed="${s.k == k}"><span class="grow">${t}</span>${s.k == k ? `<span style="color:var(--ac)">${OK}</span>` : ''}</button>`,
              )
              .join('')
          : ''
      }${load(e) && s.done && s.k != 'w' ? `${rirRow(s, `rir:${i}:${j}`)}` : ''}<button class="li" style="color:var(--del);border:0" data-a="delset:${i}:${j}">${IC.bin}Satz löschen</button></div>`
    );
  },
  end: () => {
    const w = S.w,
      L = w.items.flatMap(i => i.sets),
      da = L.some(s => s.done),
      n = L.filter(s => !s.done).length,
      zu = w.items.flatMap(i => i.sets.map(s => [ex(i.e), zuviel(i, s)])).filter(x => x[1]),
      sp = spaet(),
      W = 'style="width:100%;margin-top:6px"';
    return (
      head('Workout beenden?') +
      `<div class="db"><p>${da ? (n ? (n == 1 ? '1 offener Satz wird nicht gespeichert.' : `${n} offene Sätze werden nicht gespeichert.`) : 'Alle Sätze sind erledigt.') : 'Noch kein Satz erledigt, es wird nichts gespeichert.'}</p>${sp ? '<p style="margin-top:8px">Dein letzter Satz ist schon länger her. Wann war das Workout zu Ende?</p>' : ''}${zu.length ? `<div class="tip" style="margin-top:12px"><b>Bitte prüfen</b>${zu.map(([e, z]) => `<p class="sm">${esc(e.n)}: ${kz(z.v)} ${KG}</p>`).join('')}</div>` : ''}</div>
 <div class="df">${!da ? btn('back', 'Weiter trainieren', 'pri') : sp ? btn('save:1', `Beim letzten Satz, ${dauer(sp)} min`, 'pri') + btn('save', `Erst jetzt, ${dauer(Date.now())} min`, 'sec', W) : btn('save', 'Beenden und speichern', 'pri')}${da && n ? btn('saveall', 'Alle abhaken und speichern', 'sec', W) : ''}${btn('discard', 'Workout verwerfen', 'txt', W)}</div>`
    );
  },
});
Object.assign(A, {
  start: () => {
    view.undo = null;
    $('#toast').hidden = true;
    S.w = { t: Date.now(), items: [], act: 0 };
    view.pick.clear();
    leer();
    render();
    open('pick');
    wach();
  },
  swap: i => {
    leer();
    view.stack = [];
    open('pick', { swap: +i });
  },
  menu: i => open('menu', { i: +i }),
  finish: () => open('end'),
  act: i => {
    S.w.act = +i;
    render();
  },
  set: (i, j) => askFirst(i, j) || open('set', { i: +i, j: +j }),
  ask: (i, j) => {
    const s = S.w.items[i].sets[j],
      on = !s.ask;
    S.w.act = +i;
    view.pad = null;
    S.w.items.forEach(x => x.sets.forEach(y => delete y.ask));
    if (on) s.ask = 1;
    render();
  },
  fld: (i, j, f) => {
    if (askFirst(i, j)) return;
    const it = S.w.items[i],
      s = it.sets[j];
    S.w.act = +i;
    if (view.pad?.s != s || view.pad.f != f) openPad(it, s, f);
    render();
    showField();
  },
  chk: (i, j) => {
    const s = S.w.items[i].sets[j];
    check(+i, +j);
    render();
    pop(s);
  },
  prev: (i, j) => {
    if (askFirst(i, j)) return;
    const it = S.w.items[i],
      e = exI(it),
      s = it.sets[j],
      p = prev(it, +j, lastE(e));
    S.w.act = +i;
    if (view.sw?.s == s) view.sw = null;
    if (view.pad?.s == s) view.pad = null;
    for (const [f] of fields(e)) s[f] = p[f] ?? p[bs(f)] ?? s[f];
    render();
  },
  stimmt: (i, j) => {
    S.w.items[i].sets[j].ok = 1;
    render();
  },
  aendern: (i, j) => {
    const it = S.w.items[i];
    S.w.act = +i;
    openPad(it, it.sets[j], 'kg');
    render();
    showField();
  },
  /* Add the decimal separator afterwards, also in the open sets that took over the wrong weight */
  komma: (i, j) => {
    const it = S.w.items[i],
      s = it.sets[j],
      alt = loadSig(s);
    S.w.act = +i;
    it.sets
      .filter(x => x == s || (!x.done && loadSig(x) == alt))
      .forEach(x => {
        eachKg(x, v => (v > 40 ? Math.round(v * 10) / 100 : v));
        x.kg0 = loadSig(x);
      });
    render();
  },
  rir: (i, j, r) => {
    const s = S.w.items[i].sets[j];
    s.rir = s.rir === +r ? undefined : +r;
    delete s.ask;
    ein.rir = 1;
    render();
    if (view.stack.length) sheet();
  },
  kind: (i, j, k) => {
    S.w.act = +i;
    setKind(S.w.items[i], +j, k);
    shut();
    render();
  },
  take: (i, k) => {
    S.w.act = +i;
    S.w.items[i].sets.forEach(s => {
      if (s.k == 'a' && !s.done) {
        eachKg(s, () => +k);
        s.kg0 = loadSig(s);
      }
    });
    render();
  },
  add: (i, k) => {
    S.w.act = +i;
    const it = S.w.items[i],
      e = exI(it),
      a = it.sets,
      w = a.filter(s => s.k == 'a');
    if (k == 'a') a.push(mkSet(e, w.at(-1)));
    else {
      const n = a.findIndex(s => !s.done && s.k == 'a'),
        s = mkSet(e, w[0], 'w');
      eachKg(s, v => (e.t == 'bw' ? 0 : rundG(e, v / 2, 2.5)));
      a.splice(n < 0 ? a.length : n, 0, s);
    }
    render();
  },
  pz: i => open('rest', { i: +i }),
  halt: i => {
    shut();
    open('halt', { i: +i });
  },
  hset: (i, h, offen) => {
    if (offen) {
      setHalt(+i, +h);
      sheet();
    } else {
      shut();
      setHalt(+i, +h);
    }
  },
  pzs: (i, s) => {
    S.rest[ex(S.w.items[i].e).id] = +s;
    shut();
    render();
  },
  pzd: (i, d) => {
    const e = ex(S.w.items[i].e);
    S.rest[e.id] = Math.max(0, pause(e) + +d);
    render();
    sheet();
  },
  link: i => {
    const a = S.w.items[i - 1],
      b = S.w.items[i],
      o = b.g,
      g = a.g || 'g' + Date.now();
    a.g = g;
    S.w.items.forEach(x => {
      if (x == b || (o && x.g == o)) x.g = g;
    });
    render();
    toast('Supersatz: Pause erst nach der Runde');
  },
  unlink: i => {
    const g = S.w.items[i].g,
      n = 'g' + Date.now();
    S.w.items.forEach((x, j) => {
      if (x.g == g && j >= i) x.g = n;
    });
    tidy();
    render();
  },
  /* In the running workout the app remembers the choice for next time. Suggested weights are converted, typed and completed ones stay. When editing, the choice only applies to this entry, and all numbers stay */
  uni: (i, x) => {
    const it = S.w.items[i],
      e = ex(it.e),
      u = exI(it).uni ? 0 : 1;
    if (x != null && +x != u) return;
    const v = !!e.uni,
      neu = S.w.edit ? [] : it.sets.filter(s => !s.done && loadSig(s) == s.kg0),
      fest = it.sets.filter(s => !neu.includes(s)),
      setz = (s, x) =>
        ['kg', 'kgR', 'r', 'rR', 's', 'sR', 'kg0'].forEach(k => {
          if (x[k] == null) delete s[k];
          else s[k] = x[k];
        }),
      merk = x => {
        if (S.w.edit) return;
        e.uni = +x;
        if (!S.own.includes(e)) (S.uni ??= {})[e.id] = +x;
      };
    if (view.sw && it.sets.includes(view.sw.s)) stopSw();
    const R = it.sets.map(s => [s, { ...s }]),
      t = seitenT(u, fest, neu.length && mal(e) > 1);
    merk(u);
    seitenW(e, fest, u);
    neu.forEach(s => {
      setz(s, artSatz(e, s, u));
      s.kg0 = loadSig(s);
    });
    shut();
    render();
    toast(t, () => {
      merk(v);
      R.forEach(([s, x]) => setz(s, x));
    });
  },
  mv: (i, d) => {
    const bl = blocks(),
      b = bl.findIndex(x => x.includes(+i)),
      it = S.w.items[i];
    bl.splice(b + +d, 0, ...bl.splice(b, 1));
    reorder(bl);
    i = view.stack.at(-1).i = S.w.items.indexOf(it);
    render({ i, top: 150 });
    sheet();
    D.querySelector(`[data-a="mv:${i}:${d}"]:enabled`)?.focus({ preventScroll: true });
  },
  del: i => {
    stopSw();
    const w = S.w,
      c = w.items[w.act],
      x = w.items[i],
      G = w.items.map(y => [y, y.g]);
    w.items.splice(i, 1);
    tidy();
    w.act = w.items.indexOf(c);
    shut();
    render();
    toast('Übung entfernt', () => {
      const c = w.items[w.act];
      w.items.splice(i, 0, x);
      G.forEach(([y, g]) => (g ? (y.g = g) : delete y.g));
      w.act = w.items.indexOf(c);
    });
  },
  delset: (i, j) => {
    const it = S.w.items[i];
    S.w.act = +i;
    shut();
    delSet(it, it.sets[j]);
  },
  saveall: () => {
    S.w.items.forEach(i => i.sets.forEach(s => (s.done = true)));
    A.save(1);
  },
  save: frueh => {
    stopSw();
    const w = S.w,
      dur = dauer((frueh && spaet()) || Date.now()),
      items = w.items.map(i => ({ e: i.e, sets: i.sets.filter(s => s.done).map(pur) })).filter(i => i.sets.length);
    if (!items.length) {
      A.discard();
      return;
    }
    setRest(null);
    S.w = null;
    const h = {
      id: 'w' + w.t,
      d: iso(new Date(w.t)),
      dur,
      items,
      ...(w.pl && { pl: w.pl }),
      ...(w.note?.trim() && { note: w.note.trim() }),
    };
    S.hist.push(h);
    S.hist.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    view.stack = [];
    render();
    open('wo', { id: h.id, neu: 1 });
  },
  discard: () => {
    const b = S.w;
    stopSw();
    S.w = null;
    setRest(null);
    shut();
    render();
    toast('Workout verworfen', () => (S.w = b));
  },
});
