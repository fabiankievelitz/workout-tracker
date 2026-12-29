import { ex0 } from '../data/exercises.js';
import { ST } from '../data/muscles.js';
import { FAM, STEIG, STUFE } from '../data/progressions.js';
import { clone, esc, fd, num } from '../core/format.js';
import { KG, aus, mu, mz } from '../core/units.js';
import { S, save } from '../core/store.js';
import { anteil, eigen, ex, kannHalten, mal, ohne } from '../core/exercises.js';
import { kannUni, seitenT, seitenW, zwei } from '../core/sets.js';
import { dMets, dNum, dTop, sess } from '../core/stats.js';
import { A, DLG, TAB } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { D, anim } from '../ui/dom.js';
import { btn, head } from '../ui/parts.js';
import { open, sheet } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { FO, bildU, bilder, klein } from '../ui/photos.js';
import { gp, setGv } from '../ui/photo-viewer.js';
import { muscles } from '../ui/figure.js';
import { chart } from '../ui/chart.js';
import { setLine } from '../ui/workout-cards.js';

export const KGFEHLT = 'Trag dein Körpergewicht unter Verlauf, Körper ein, bis dahin zählt nur die Last.';
export const TABS = [
  ['sum', 'Übersicht'],
  ['log', 'Verlauf'],
  ['how', 'Ausführung'],
];
export const varianten = e =>
  [...new Set(FAM.filter(f => f.includes(ohne(e.id))).flat())].filter(id => id != ohne(e.id)).map(ex0);
export const stBild = i => STUFE[i][2] || i + '-a';
export const stUeb = i => ex0(i.split('_')[0]);
/* w: there is a harder step */
export const wannWeiter = (e, L, w) => {
  const z = e.z;
  return e.g == 'Mobilität' && e.t == 'iso' && !L.length
    ? 'Erst länger halten, dann etwas weiter in die Dehnung gehen. Sie darf ziehen, aber nicht wehtun.'
    : e.t == 'cardio'
      ? 'Erst länger, dann schneller. Immer nur eins davon auf einmal steigern.'
      : e.t == 'jump'
        ? 'Höher oder weiter springen statt mehr Wiederholungen. Aufhören, sobald die Sprünge schlechter werden.'
        : !z
          ? ''
          : e.t == 'iso'
            ? `Wenn du in allen Sätzen ${z[1]} s sauber hältst, nimm etwas Gewicht dazu${w ? ' oder geh eine Stufe weiter' : ''}. Danach reichen wieder ${z[0]} s.`
            : `Wenn du in allen Sätzen ${z[1]} saubere Wiederholungen schaffst und noch 1 bis 2 mehr gingen, nimm etwas mehr Gewicht${w ? ' oder geh eine Stufe weiter' : ''}. Danach reichen wieder ${z[0]}.`;
};
export const steigerung = e => {
  const id = ohne(e.id),
    L = STEIG.filter(l => l.some(i => i.split('_')[0] == id)),
    w = wannWeiter(
      e,
      L,
      L.some(l => l.at(-1).split('_')[0] != id || l.at(-1) != id),
    );
  if (!w && !L.length) return '';
  return `<h2>Steigerung</h2><p>${w}</p>${L.map(
    l =>
      `<ol class="stf">${l
        .map((i, k) => {
          const s = STUFE[i],
            x = stUeb(i),
            da = i == id,
            n = `<span class="nr">${k + 1}</span>`;
          return `<li${da ? ' aria-current="step"' : ''}>${s ? `<button class="li" data-a="stufe:${i}">${n}<span class="th gr"><img src="images/${stBild(i)}.webp" loading="lazy" alt=""></span><span class="grow"><b>${x.id == id ? s[0] : esc(x.n)}</b>${x.id == id ? '' : `<br><span class="sm">${s[0]}</span>`}<br><span class="sm mut">${s[1]}</span></span></button>` : `<${da ? 'div' : 'button'} class="li"${da ? '' : ` data-a="info:${i}"`}>${n}<span class="th gr"><img src="${bildU(x, FO(x)[1].includes('b') ? 'b' : FO(x)[1][0])}" loading="lazy" alt=""></span><span class="grow"><b>${esc(x.n)}</b>${da ? '<br><span class="sm" style="color:var(--ac)">Diese Übung</span>' : ''}</span></${da ? 'div' : 'button'}>`}</li>`;
        })
        .join('')}</ol>`,
  ).join('')}`;
};
/* Records and curve of an exercise are shown the way it was logged last, other entries are converted */
export const artU = h => !!h.length && zwei(h.at(-1).sets);
export const artTxt = (e, h) =>
  mal(e) > 1 && h.some(x => zwei(x.sets) != artU(h))
    ? `<p class="sm mut" style="margin:8px 0">${artU(h) ? 'Gewichte je Seite, zusammen geloggte zählen halb.' : 'Gewichte zusammen, je Seite geloggte zählen doppelt.'}</p>`
    : '';
Object.assign(TAB, {
  sum: (e, h) => `<div class="lo">${bilder(e, h.length)}</div>
 <h2>Rekorde</h2>${artTxt(e, h)}${
   h.length
     ? `<div class="tiles">${dMets(e)
         .map(([k, l, u]) => {
           const b = h
             .map(s => ({ d: s.d, v: dTop(e, s.sets, k, s.d, artU(h)) }))
             .filter(x => x.v != null)
             .reduce((a, x) => (!a || x.v > a.v ? x : a), null);
           return b
             ? `<div><span class="lab">${l}</span><b>${dNum(mz(b.v, u))} ${mu(u)}</b><small>${fd(b.d, { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>`
             : '';
         })
         .join('')}</div>`
     : '<p class="mut">Noch nicht trainiert. Rekorde erscheinen nach dem ersten gespeicherten Workout.</p>'
 }${anteil(e) ? `<p class="sm mut" style="margin-top:10px">Volumen: ${anteil(e) == 1 ? 'Körpergewicht' : `etwa ${Math.round(anteil(e) * 100)} % deines Körpergewichts`} plus Last.${S.bw.length ? '' : ' ' + KGFEHLT}</p>` : ''}
 <h2>Muskeln</h2>${muscles(e)}`,
  log: (e, h) => {
    if (!h.length) return '<p class="mut" style="padding:24px 0">Noch keine Einheiten mit dieser Übung.</p>';
    const M = dMets(e),
      m = M.find(x => x[0] == view.met[e.id]) || M[0],
      um = !S.w?.edit && kannUni(e) && h.some(x => zwei(x.sets) != !!e.uni),
      pts = h.map(s => ({ d: s.d, v: dTop(e, s.sets, m[0], s.d, artU(h)) })).filter(p => p.v != null);
    return `${chart(pts, m[2], 'ex', { was: 'Durchschnitt je Workout', oben: M.length > 1 ? `<div class="chips">${M.map(x => btn(`met:${e.id}:${x[0]}`, x[1], 'chip', `aria-pressed="${x == m}"`)).join('')}</div>` : '' })}${artTxt(e, h)}<h2>Workouts</h2>${h
      .slice()
      .reverse()
      .map(
        s =>
          `<section class="card ses" ${S.w?.edit ? '' : `data-a="edit:${s.id}:${s.i}"`}><div class="row sp" style="margin-bottom:8px"><span><b class="ct">${fd(s.d, { day: 'numeric', month: 'long' })}</b><span class="cd">${fd(s.d, { weekday: 'long' })}, ${s.d.slice(0, 4)}</span></span>${dTop(e, s.sets, 'ev', s.d) ? `<span class="r"><span class="lab">Volumen</span><b>${num(Math.round(aus(dTop(e, s.sets, 'ev', s.d))))} ${KG}</b></span>` : ''}</div>${s.sets.map((x, j) => setLine(e, s, j)).join('')}${S.w?.edit ? '' : `<div class="row sp">${btn(`edit:${s.id}:${s.i}`, 'Bearbeiten', 'txt')}${um ? btn(`hu:${s.id}:${s.i}`, zwei(s.sets) ? 'Zusammenlegen' : 'Links/rechts trennen', 'txt') : ''}</div>`}</section>`,
      )
      .join('')}`;
  },
  how: e => `${bilder(e)}${e.halt ? '<p style="margin-top:14px"><b>Mit Halten:</b> bei jeder Wiederholung an der schwersten Stelle halten, ohne die Spannung zu verlieren.</p>' : ''}${e.t == 'iso' && FO(e) ? '<p class="sm mut" style="text-align:center;margin-top:6px">Position halten</p>' : ''}
 ${e.tips?.length ? `<h2>So geht es</h2><ol class="steps">${e.tips.map(t => `<li>${t}</li>`).join('')}</ol>` : ''}${steigerung(e)}${
   varianten(e).length
     ? `<h2>Varianten</h2>${varianten(e)
         .map(
           x =>
             `<button class="li" data-a="info:${x.id}">${klein(x)}<span class="grow"><b>${esc(x.n)}</b><br><span class="sm mut">${(x.P || []).map(m => ST[m]).join(', ')}</span></span></button>`,
         )
         .join('')}`
     : ''
 }${e.v?.length ? `<h2>Kleine Abwandlungen</h2><p>${e.v.join(', ')}</p>` : ''}${kannHalten(e) && !e.halt ? '<p class="sm mut" style="margin-top:14px">Auch mit Halten (Iso) möglich: im Workout über das Menü ⋮ der Übung.</p>' : ''}${kannHalten(e) && (e.halt || sess(e.id + '~h').length) ? btn('info:' + (e.halt ? ohne(e.id) : e.id + '~h'), e.halt ? 'Zur Übung ohne Halten' : 'Zur Übung mit Halten', 'sec', 'style="width:100%;margin-top:14px"') : ''}`,
});
Object.assign(DLG, {
  stufe: ({ st }) => {
    const s = STUFE[st];
    setGv({ z: 1, x: 0, y: 0 });
    gp.clear();
    return (
      head(esc(stUeb(st).n)) +
      `<div class="gv"><div><img src="images/${stBild(st)}.webp" class="on" alt="${s[0]}" draggable="false"></div></div><div class="df"><b>${s[0]}</b><p style="margin-top:4px">${s[1]}</p></div>`
    );
  },
  info: s => {
    const e = ex(s.id),
      h = sess(s.id),
      k = (s.tab ??= h.length ? 'sum' : 'how');
    return (
      head(esc(e.n)) +
      `<div class="tabs" role="tablist">${TABS.map(([x, l]) => btn('dtab:' + x, l, '', `role="tab" aria-selected="${x == k}"`)).join('')}</div><div class="db" role="tabpanel">${TAB[k](e, h)}${eigen(e) ? (e.weg ? `<p class="sm mut" style="margin-top:20px">Diese Übung ist ausgeblendet und fehlt in der Auswahl.</p>${btn('oshow:' + ohne(e.id), 'Wieder einblenden', 'sec', 'style="width:100%;margin-top:8px"')}` : '') + btn('new:' + ohne(e.id), 'Übung bearbeiten', 'sec', 'style="width:100%;margin-top:14px"') : ''}</div>`
    );
  },
});
Object.assign(A, {
  stufe: st => open('stufe', { st }),
  info: id => open('info', { id }),
  dtab: k => {
    const s = view.stack.at(-1);
    if (!s || s.tab == k) return;
    const o = TABS.findIndex(x => x[0] == s.tab),
      n = TABS.findIndex(x => x[0] == k);
    s.tab = k;
    sheet();
    D.querySelector('.db').scrollTop = 0;
    anim(D.querySelector('.db'), { transform: [`translateX(${n > o ? 24 : -24}px)`, 'none'], opacity: [0, 1] });
    D.querySelector('[aria-selected=true]').focus({ preventScroll: true, focusVisible: false });
  },
  per: p => {
    S.per = p;
    if (!view.stack.length) {
      render();
      return;
    }
    A.met();
    save();
  },
  met: (id, m) => {
    if (id) view.met[id] = m;
    const y = D.querySelector('.db').scrollTop,
      x = D.querySelector('.chips')?.scrollLeft;
    sheet();
    D.querySelector('.db').scrollTop = y;
    if (x) D.querySelector('.chips').scrollLeft = x;
  },
  /* The same with one tap in the history of the exercise */
  hu: (id, i) => {
    const it = S.hist.find(x => x.id == id).items[i],
      alt = clone(it.sets),
      u = !zwei(alt);
    seitenW(ex(it.e), it.sets, u);
    render();
    A.met();
    toast(seitenT(u, alt), () => {
      it.sets = alt;
    });
  },
});
