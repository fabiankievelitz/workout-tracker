import { builtIn } from '../data/exercises.js';
import { MUSCLE_NAMES } from '../data/muscles.js';
import { VARIANTS, PROGRESSIONS, PROGRESSION_STEPS } from '../data/progressions.js';
import { clone, escapeHtml, formatDate, formatNumber } from '../core/format.js';
import { KG, fromKg, shownUnit, toShown } from '../core/units.js';
import { state, save } from '../core/store.js';
import { bodyShare, isOwn, exercise, canHold, isStretch, sidesFactor, baseId } from '../core/exercises.js';
import { canSplitSides, sidesText, setSides, isPerSide } from '../core/sets.js';
import { chartMetrics, roundedNumber, chartValue, sessionsOf } from '../core/stats.js';
import { ACTIONS, DIALOGS, TAB_VIEWS } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { dialogEl, animate } from '../ui/dom.js';
import { button, dialogHead } from '../ui/parts.js';
import { openDialog, renderDialog } from '../ui/dialog.js';
import { showToast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { photoOf, photoUrl, photoStrip, thumb } from '../ui/photos.js';
import { pointers, replaceZoom } from '../ui/photo-viewer.js';
import { musclesHtml } from '../ui/figure.js';
import { chart } from '../ui/chart.js';
import { setLine } from '../ui/workout-cards.js';

export const NO_BODY_WEIGHT = 'Trag dein Körpergewicht unter Verlauf, Körper ein, bis dahin zählt nur die Last.';
export const TABS = [
  ['sum', 'Übersicht'],
  ['log', 'Verlauf'],
  ['how', 'Ausführung'],
];
const stepsOf = id => PROGRESSIONS.find(l => l.some(i => i.split('_')[0] == id));
/* Without those that are already steps of the progression above */
export const variantsOf = e => {
  const id = baseId(e.id),
    steps = stepsOf(id) || [];
  return [...new Set(VARIANTS.filter(f => f.includes(id)).flat())]
    .filter(x => x != id && !steps.includes(x))
    .map(builtIn);
};
export const stepImage = i => PROGRESSION_STEPS[i][2] || i + '-a';
export const stepExercise = i => builtIn(i.split('_')[0]);
/* w: there is a harder step */
export const whenToAdvance = (e, L, w) => {
  const z = e.z;
  return isStretch(e)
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
export const progressionHtml = e => {
  const id = baseId(e.id),
    L = PROGRESSIONS.filter(l => l.some(i => i.split('_')[0] == id)),
    w = whenToAdvance(
      e,
      L,
      L.some(l => l.at(-1).split('_')[0] != id || l.at(-1) != id),
    );
  if (!w && !L.length) return '';
  return `<h2>Steigerung</h2><p>${w}</p>${L.map(
    l =>
      `<ol class="stf">${l
        .map((i, k) => {
          const s = PROGRESSION_STEPS[i],
            x = stepExercise(i),
            da = i == id,
            n = `<span class="nr">${k + 1}</span>`;
          return `<li${da ? ' aria-current="step"' : ''}>${s ? `<button class="li" data-a="stufe:${i}">${n}<span class="th gr"><img src="images/${stepImage(i)}.webp" loading="lazy" alt=""></span><span class="grow"><b>${x.id == id ? s[0] : escapeHtml(x.n)}</b>${x.id == id ? '' : `<br><span class="sm">${s[0]}</span>`}<br><span class="sm mut">${s[1]}</span></span></button>` : `<${da ? 'div' : 'button'} class="li"${da ? '' : ` data-a="info:${i}"`}>${n}<span class="th gr"><img src="${photoUrl(x, photoOf(x)[1].includes('b') ? 'b' : photoOf(x)[1][0])}" loading="lazy" alt=""></span><span class="grow"><b>${escapeHtml(x.n)}</b>${da ? '<br><span class="sm" style="color:var(--ac)">Diese Übung</span>' : ''}</span></${da ? 'div' : 'button'}>`}</li>`;
        })
        .join('')}</ol>`,
  ).join('')}`;
};
/* Records and curve of an exercise are shown the way it was logged last, other entries are converted */
export const loggedPerSide = h => !!h.length && isPerSide(h.at(-1).sets);
export const sidesNote = (e, h) =>
  sidesFactor(e) > 1 && h.some(x => isPerSide(x.sets) != loggedPerSide(h))
    ? `<p class="sm mut" style="margin:8px 0">${loggedPerSide(h) ? 'Gewichte je Seite, zusammen geloggte zählen halb.' : 'Gewichte zusammen, je Seite geloggte zählen doppelt.'}</p>`
    : '';
/* With and without holds have their own records and history. The switch appears once the exercise was done with a hold */
const holdChoice = e =>
  e.halt || (canHold(e) && sessionsOf(e.id + '~h').length)
    ? `<div class="seg" role="group" aria-label="Halten" style="margin-bottom:12px">${[
        ['Ohne Halten', baseId(e.id)],
        ['Mit Halten', baseId(e.id) + '~h'],
      ]
        .map(([t, id]) => button('hinfo:' + id, t, '', `aria-pressed="${e.id == id}"`))
        .join('')}</div>`
    : '';
Object.assign(TAB_VIEWS, {
  sum: (e, h) => `<div class="lo">${photoStrip(e, h.length)}</div>
 <h2>Rekorde</h2>${sidesNote(e, h)}${
   h.length
     ? `<div class="tiles">${chartMetrics(e)
         .map(([k, l, u]) => {
           const b = h
             .map(s => ({ d: s.d, v: chartValue(e, s.sets, k, s.d, loggedPerSide(h)) }))
             .filter(x => x.v != null)
             .reduce((a, x) => (!a || x.v > a.v ? x : a), null);
           return b
             ? `<div><span class="lab">${l}</span><b>${roundedNumber(toShown(b.v, u))} ${shownUnit(u)}</b><small>${formatDate(b.d, { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>`
             : '';
         })
         .join('')}</div>`
     : '<p class="mut">Noch nicht trainiert. Rekorde erscheinen nach dem ersten gespeicherten Workout.</p>'
 }${bodyShare(e) ? `<p class="sm mut" style="margin-top:10px">Volumen: ${bodyShare(e) == 1 ? 'Körpergewicht' : `etwa ${Math.round(bodyShare(e) * 100)} % deines Körpergewichts`} plus Last.${state.bw.length ? '' : ' ' + NO_BODY_WEIGHT}</p>` : ''}
 <h2>Muskeln</h2>${musclesHtml(e)}`,
  log: (e, h) => {
    if (!h.length) return '<p class="mut" style="padding:24px 0">Noch keine Einheiten mit dieser Übung.</p>';
    const M = chartMetrics(e),
      m = M.find(x => x[0] == view.metric[e.id]) || M[0],
      um = !state.w?.edit && canSplitSides(e) && h.some(x => isPerSide(x.sets) != !!e.uni),
      pts = h.map(s => ({ d: s.d, v: chartValue(e, s.sets, m[0], s.d, loggedPerSide(h)) })).filter(p => p.v != null);
    return `${chart(pts, m[2], 'ex', { was: 'Durchschnitt je Workout', oben: M.length > 1 ? `<div class="chips">${M.map(x => button(`met:${e.id}:${x[0]}`, x[1], 'chip', `aria-pressed="${x == m}"`)).join('')}</div>` : '' })}${sidesNote(e, h)}<h2>Workouts</h2>${h
      .slice()
      .reverse()
      .map(
        s =>
          `<section class="card ses" ${state.w?.edit ? '' : `data-a="edit:${s.id}:${s.i}"`}><div class="row sp" style="margin-bottom:8px"><span><b class="ct">${formatDate(s.d, { day: 'numeric', month: 'long' })}</b><span class="cd">${formatDate(s.d, { weekday: 'long' })}, ${s.d.slice(0, 4)}</span></span>${chartValue(e, s.sets, 'ev', s.d) ? `<span class="r"><span class="lab">Volumen</span><b>${formatNumber(Math.round(fromKg(chartValue(e, s.sets, 'ev', s.d))))} ${KG}</b></span>` : ''}</div>${s.sets.map((x, j) => setLine(e, s, j)).join('')}${state.w?.edit ? '' : `<div class="row sp">${button(`edit:${s.id}:${s.i}`, 'Bearbeiten', 'txt')}${um ? button(`hu:${s.id}:${s.i}`, isPerSide(s.sets) ? 'Zusammenlegen' : 'Links/rechts trennen', 'txt') : ''}</div>`}</section>`,
      )
      .join('')}`;
  },
  how: e => `${photoStrip(e)}${e.halt ? '<p style="margin-top:14px"><b>Mit Halten:</b> bei jeder Wiederholung an der schwersten Stelle halten, ohne die Spannung zu verlieren.</p>' : ''}${e.t == 'iso' && photoOf(e) ? '<p class="sm mut" style="text-align:center;margin-top:6px">Position halten</p>' : ''}
 ${e.tips?.length ? `<h2>So geht es</h2><ol class="steps">${e.tips.map(t => `<li>${t}</li>`).join('')}</ol>` : ''}${progressionHtml(e)}${
   variantsOf(e).length
     ? `<h2>Varianten</h2>${variantsOf(e)
         .map(
           x =>
             `<button class="li" data-a="info:${x.id}">${thumb(x)}<span class="grow"><b>${escapeHtml(x.n)}</b><br><span class="sm mut">${(x.P || []).map(m => MUSCLE_NAMES[m]).join(', ')}</span></span></button>`,
         )
         .join('')}`
     : ''
 }${e.v?.length ? `<h2>Kleine Abwandlungen</h2><p>${e.v.join(', ')}</p>` : ''}${canHold(e) && !holdChoice(e) ? '<p class="sm mut" style="margin-top:14px">Auch mit Halten (Iso) möglich: im Workout über das Menü ⋮ der Übung.</p>' : ''}`,
});
Object.assign(DIALOGS, {
  stufe: ({ st }) => {
    const s = PROGRESSION_STEPS[st];
    replaceZoom({ z: 1, x: 0, y: 0 });
    pointers.clear();
    return (
      dialogHead(escapeHtml(stepExercise(st).n)) +
      `<div class="gv"><div><img src="images/${stepImage(st)}.webp" class="on" alt="${s[0]}" draggable="false"></div></div><div class="df"><b>${s[0]}</b><p style="margin-top:4px">${s[1]}</p></div>`
    );
  },
  info: s => {
    const e = exercise(s.id),
      h = sessionsOf(s.id),
      k = (s.tab ??= h.length ? 'sum' : 'how');
    return (
      dialogHead(escapeHtml(e.n)) +
      `<div class="tabs" role="tablist">${TABS.map(([x, l]) => button('dtab:' + x, l, '', `role="tab" aria-selected="${x == k}"`)).join('')}</div><div class="db" role="tabpanel">${holdChoice(e)}${TAB_VIEWS[k](e, h)}${isOwn(e) ? (e.weg ? `<p class="sm mut" style="margin-top:20px">Diese Übung ist ausgeblendet und fehlt in der Auswahl.</p>${button('oshow:' + baseId(e.id), 'Wieder einblenden', 'sec', 'style="width:100%;margin-top:8px"')}` : '') + button('new:' + baseId(e.id), 'Übung bearbeiten', 'sec', 'style="width:100%;margin-top:14px"') : ''}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  stufe: st => openDialog('stufe', { st }),
  info: id => openDialog('info', { id }),
  hinfo: id => {
    view.stack.at(-1).id = id;
    renderDialog();
  },
  dtab: k => {
    const s = view.stack.at(-1);
    if (!s || s.tab == k) return;
    const o = TABS.findIndex(x => x[0] == s.tab),
      n = TABS.findIndex(x => x[0] == k);
    s.tab = k;
    renderDialog();
    dialogEl.querySelector('.db').scrollTop = 0;
    animate(dialogEl.querySelector('.db'), {
      transform: [`translateX(${n > o ? 24 : -24}px)`, 'none'],
      opacity: [0, 1],
    });
    dialogEl.querySelector('[aria-selected=true]').focus({ preventScroll: true, focusVisible: false });
  },
  per: p => {
    state.per = p;
    if (!view.stack.length) {
      render();
      return;
    }
    ACTIONS.met();
    save();
  },
  met: (id, m) => {
    if (id) view.metric[id] = m;
    const y = dialogEl.querySelector('.db').scrollTop,
      x = dialogEl.querySelector('.chips')?.scrollLeft;
    renderDialog();
    dialogEl.querySelector('.db').scrollTop = y;
    if (x) dialogEl.querySelector('.chips').scrollLeft = x;
  },
  /* The same with one tap in the history of the exercise */
  hu: (id, i) => {
    const it = state.hist.find(x => x.id == id).items[i],
      before = clone(it.sets),
      u = !isPerSide(before);
    setSides(exercise(it.e), it.sets, u);
    render();
    ACTIONS.met();
    showToast(sidesText(u, before), () => {
      it.sets = before;
    });
  },
});
