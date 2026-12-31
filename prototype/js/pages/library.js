import { looseChoice } from './loose.js';
import { PAGES } from '../ui/registry.js';
import { KINDS } from '../data/labels.js';
import { GROUPS, MUSCLE_TREE } from '../data/muscles.js';
import { GEAR, GEAR_NAMES } from '../data/equipment.js';
import { EN, LOCALE, groupName } from '../core/language.js';
import { parseDate, escapeHtml, formatDate, workoutCount } from '../core/format.js';
import { MAX_NAME } from '../core/limits.js';
import { state, save } from '../core/store.js';
import { allExercises, visibleExercises, isOwn, exercise, baseId, kindOf } from '../core/exercises.js';
import { formatSet } from '../core/sets.js';
import { lastVariant, sessionsOf } from '../core/stats.js';
import { effort, datedItems } from '../core/muscle-load.js';
import { weekWorkouts, suggestExercises, recommend, tiredMuscles, freshness } from '../core/week.js';
import { findPlan, planItems, findTemplate } from '../core/plans.js';
import { hasGoals } from '../core/goals.js';
import { addItem, firstSets, likeLastTime } from '../core/workout.js';
import { looseVariant } from '../core/loose.js';
import { foldText, matchExercise } from '../core/search.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { clearSearch, view } from '../ui/view.js';
import { $, dialogEl, mainEl } from '../ui/dom.js';
import { CHECK_ICON } from '../ui/icons.js';
import { button, chipChoice, dialogHead, pageHead } from '../ui/parts.js';
import { openDialog, renderDialog, closeDialogs } from '../ui/dialog.js';
import { render } from '../ui/page.js';
import { thumbButton } from '../ui/photos.js';
import { swapEx } from './workout.js';
import { refreshPlan } from './plans.js';

export const SORT_NAMES = [
  ['oft', 'In letzter Zeit oft'],
  ['neu', 'Zuletzt gemacht'],
  ['lang', 'Lange nicht gemacht'],
  ['anz', 'Am häufigsten'],
  ['az', 'Name A bis Z'],
];
export const DONE_FILTERS = [
  ['ja', 'Schon gemacht'],
  ['nein', 'Noch nie'],
  ['own', 'Eigene Übungen'],
];
/* The open selection for a running workout, a plan or a template. Only there something can fit, not when replacing or in an old workout */
const selection = () => view.stack.find(p => p.t == 'pick' && p.swap == null && (p.tag || (state.w && !state.w.edit)));
/* The selection has its own stored sorting (sortP), so that the page Exercises can be sorted differently */
const sortKey = () => (selection() ? 'sortP' : 'sort');
const defaultSort = () => (selection() ? 'passt' : 'oft');
const currentSort = () => state[sortKey()] || defaultSort();
const sortNames = () => (selection() ? [['passt', 'Passt am besten'], ...SORT_NAMES] : SORT_NAMES);
/* What fits best among the exercises with these ids: in a workout by the last 7 days and recovery, in a plan or template what it lacks */
function bestPicks(ids) {
  const p = selection(),
    week = () => weekWorkouts().flatMap(datedItems);
  if (!p.tag)
    return state.hist.length || state.w.items.length || hasGoals()
      ? recommend(week(), state.w.items, 8, e => ids.has(e.id))
      : [];
  const vl = p.tag[0] == 'vl',
    o = effort(vl ? week().concat(planItems({ w: 1, t: [findTemplate(...p.tag)] })) : planItems(findPlan(p.tag[0]))),
    da = vl ? findTemplate(...p.tag).items : findPlan(p.tag[0]).t.flatMap(t => t.items),
    other = allExercises().filter(e => !ids.has(e.id));
  if (!Object.keys(o).length) return [];
  return suggestExercises(o, 3, [...da.map(i => baseId(i.e)), ...other.map(e => e.id)]).map(x => x.e);
}
/* Best fit: the best picks, then your exercises by frequency with tired ones further down and those of this workout last, then all others.
 With a chosen muscle the sections stay: first as main muscle, then assisting */
function byFit(L, sections) {
  const items = selection().tag ? null : state.w.items,
    tired = items ? tiredMuscles(weekWorkouts().flatMap(datedItems), items) : {},
    top = bestPicks(new Set(L.map(x => x.e.id))).map(e => L.find(x => x.e.id == e.id)),
    score = x => (items?.some(i => baseId(i.e) == x.e.id) ? -1 : x.f * freshness(x.e, tired)),
    R = [
      ...top,
      ...L.filter(x => !top.includes(x)).sort(
        (a, b) => +!a.d - +!b.d || score(b) - score(a) || a.e.n.localeCompare(b.e.n, LOCALE),
      ),
    ];
  return sections ? R.sort((a, b) => a.k - b.k) : R.map(x => ({ ...x, k: 0 }));
}
/* Chosen muscle of the group and its strands */
export const muscleBranch = () =>
  (MUSCLE_TREE[view.group] || []).find(x => x[0] == view.filters.mus || x[2]?.some(y => y[0] == view.filters.mus));
export const muscleIds = () => {
  const a = muscleBranch();
  return a?.[0] == view.filters.mus && a[2] ? a[2].map(y => y[0]) : [view.filters.mus];
};
export const FILTER_NAMES = {
  art: v => KINDS[v],
  ger: v => GEAR_NAMES[v],
  wo: v => DONE_FILTERS.find(x => x[0] == v)[1],
};
export const queryWords = () => [
  ...new Set(
    foldText(view.query)
      .n.split(/[^a-z0-9]+/)
      .filter(Boolean),
  ),
];
/* Text with highlighted matches. translate=no so that the translation leaves the fragments alone */
export function highlight(s, R) {
  let i = 0,
    h = '';
  R.slice()
    .sort((a, b) => a[0] - b[0])
    .forEach(([a, b]) => {
      a = Math.max(a, i);
      if (b <= a) return;
      h += escapeHtml(s.slice(i, a)) + `<mark>${escapeHtml(s.slice(a, b))}</mark>`;
      i = b;
    });
  return `<span class="tn" translate="no">${h + escapeHtml(s.slice(i))}</span>`;
}
/* Filtered and sorted exercises with number of workouts n, last day d and frequency f (older ones count less). k = section, z = matches of the search.
 In a search the best match is at the top, the chosen sorting only decides ties */
export function findExercises() {
  const Q = queryWords(),
    W = {},
    so = currentSort(),
    A = (a, b) => a.e.n.localeCompare(b.e.n, LOCALE);
  state.hist.forEach(h =>
    new Set(h.items.map(i => baseId(i.e))).forEach(id => {
      const w = (W[id] ??= { n: 0, d: '', f: 0 });
      if (!h.lose) w.n++;
      if (h.d > w.d) w.d = h.d;
      w.f += Math.exp((+parseDate(h.d) - Date.now()) / 864e5 / 30);
    }),
  );
  const X = view.filters.mus ? muscleIds() : 0;
  let L = visibleExercises()
    .filter(
      e =>
        (!state.art || kindOf(e) == state.art) &&
        (!view.group || X || e.g == view.group) &&
        (!view.filters.ger || (GEAR[baseId(e.id)] || [e.k]).includes(view.filters.ger)) &&
        (!X || [...(e.P || []), ...(e.Q || [])].some(m => X.includes(m))) &&
        (!view.filters.wo || (view.filters.wo == 'own' ? isOwn(e) : !!W[e.id] == (view.filters.wo == 'ja'))),
    )
    .map(e => ({
      e,
      n: 0,
      d: '',
      f: 0,
      ...W[e.id],
      k: X ? +!(e.P || []).some(m => X.includes(m)) : so == 'az' ? 0 : +!W[e.id],
    }));
  const order = (a, b) =>
    a.k - b.k ||
    { oft: b.f - a.f, anz: b.n - a.n, neu: b.d.localeCompare(a.d), lang: !a.d - !b.d || a.d.localeCompare(b.d) }[so] ||
    0 ||
    A(a, b);
  L = so == 'passt' ? byFit(L, X) : L.sort(order);
  if (!view.query.trim()) return L;
  if (!Q.length) return [];
  const ja = [],
    rest = [];
  L.forEach(x => {
    const z = matchExercise(x.e, Q);
    z ? ja.push({ ...x, k: 0, z }) : rest.push(x);
  });
  ja.sort((a, b) => b.z.p - a.z.p);
  if (ja.length > 2) return ja;
  const similar = g => rest.map(x => ({ ...x, k: 1, z: matchExercise(x.e, Q, g) })).filter(x => x.z);
  let N = similar(1);
  if (!N.length && !ja.length && Q.length > 1) N = similar(2);
  return ja.concat(N.sort((a, b) => a.z.f - b.z.f || b.z.p - a.z.p).slice(0, 8));
}
export function libraryList(sel) {
  const s = view.query.trim(),
    so = currentSort(),
    r = findExercises(),
    exact = r.some(x => !x.z || !x.k),
    t = s
      ? ['Treffer', 'Ähnliche Treffer']
      : view.filters.mus
        ? ['Als Hauptmuskel', 'Unterstützend']
        : so == 'az'
          ? ['Übungen']
          : ['Deine Übungen', r[0]?.k ? 'Übungen' : 'Weitere Übungen'];
  return (
    (s && r.length && !exact ? '<p class="mut" style="margin-top:14px">Kein genauer Treffer.</p>' : '') +
    r
      .map(({ e, n, k, z }, i) => {
        const v = exercise(lastVariant(e.id)),
          l = sessionsOf(v.id).at(-1),
          on = view.picked.has(e.id) && view.stack.at(-1)?.swap == null;
        return `${(s || view.filters.mus || so != 'passt') && (i == 0 || k != r[i - 1].k) ? `<h2 style="margin:${i ? 28 : 14}px 0 4px">${t[k]}</h2>` : ''}<div class="li">${thumbButton(e)}<button class="grow" data-a="${sel ? 'tog:' + e.id : 'info:' + v.id}" ${sel ? `aria-pressed="${on}"` : ''}><b>${z ? highlight(EN ? EN.t(e.n) : e.n, z.r) : escapeHtml(e.n)}</b><br><span class="sm mut">${z?.x.length ? z.x.map(y => highlight(...y)).join(' · ') + ' · ' : ''}<span>${so == 'anz' && n ? workoutCount(n) + ', ' : ''}${l ? `zuletzt ${formatSet(v, l.sets.filter(s => s.k == 'a')[0])}, ${formatDate(l.d, { day: 'numeric', month: 'short' })}` : groupName(e.g)}</span></span></button>${sel ? (on ? `<span style="color:var(--ac)">${CHECK_ICON}</span>` : '') + button('info:' + v.id, 'Info', 'txt') : ''}</div>`;
      })
      .join('') +
    `<div style="padding:16px 0">${r.length ? '' : '<p class="mut" style="margin-bottom:10px">Nichts gefunden.</p>'}${button('new', s && !exact ? `„${escapeHtml(s)}“ anlegen` : 'Eigene Übung anlegen')}</div>`
  );
}
/* Group, below it its muscles, below them their parts. Tapping a chosen one again goes back one level */
export const muscleChips = () => {
  const a = muscleBranch(),
    z = (L, n, k, an) =>
      `<div class="chips${k ? ' fein' : ''}" data-roll="${k}" role="group" aria-label="${n}">${L.map(([m, l]) => button((k ? 'mf:' : 'grp:') + m, l, 'chip', `aria-pressed="${an(m)}"`)).join('')}</div>`;
  return (
    z(
      GROUPS.map(g => [g, groupName(g)]),
      'Muskelgruppe',
      0,
      g => g == view.group,
    ) +
    (MUSCLE_TREE[view.group] ? z(MUSCLE_TREE[view.group], 'Muskel eingrenzen', 1, m => m == a?.[0]) : '') +
    (a?.[2]
      ? z(
          a[2].filter(([m]) => allExercises().some(e => [...(e.P || []), ...(e.Q || [])].includes(m))),
          'Teil des Muskels',
          2,
          m => m == view.filters.mus,
        )
      : '')
  );
};
/* Small menu directly below the current sorting. As a popover it closes by itself on a tap next to it or with the back button */
const sortMenu = sel => {
  const id = sel ? 'sortd' : 'sortp',
    so = currentSort();
  return `<div class="sortc"><button popovertarget="${id}" aria-label="Sortieren">${sortNames().find(x => x[0] == so)[1]}</button><div id="${id}" class="sortm" popover>${sortNames()
    .map(([k, l]) => button('sort:' + k, l, '', `aria-pressed="${k == so}"`))
    .join('')}</div></div>`;
};
export const filterBar = sel => {
  const L = Object.entries({ art: state.art, ...view.filters }).filter(x => x[1] && x[0] != 'mus');
  return `<div class="row"><input class="in grow" id="q" type="search" maxlength="${MAX_NAME}" placeholder="Übung suchen" aria-label="Übung suchen" value="${escapeHtml(view.query)}">${button('filt', 'Filter' + (L.length ? ` (${L.length})` : ''), 'sec')}</div><div style="margin:6px 0">${muscleChips()}</div><div class="row wrap sortrow">${L.map(([k, v]) => button(`fs:${k}:${v}`, FILTER_NAMES[k](v) + ' ✕', 'chip', `aria-pressed="true" aria-label="Filter ${FILTER_NAMES[k](v)} entfernen"`)).join('')}${sortMenu(sel)}</div>`;
};
export const libraryPage = () =>
  `${pageHead('Übungen', 'style="margin-bottom:14px"')}${filterBar()}<div id="lib">${libraryList()}</div>`;
/* Refresh the list and the open dialog after a change of filter */
/* Redraw after a choice, the rows stay where they were sideways. New rows start on the left */
export function keepScroll() {
  const w = () => (view.stack.length ? dialogEl : mainEl),
    P = [...w().querySelectorAll('[data-roll]')].map(x => x.scrollLeft),
    n = P.length;
  if (view.stack.length) renderDialog();
  if (view.tab == 'lib' || !view.stack.length) render();
  w()
    .querySelectorAll('[data-roll]')
    .forEach((x, i) => {
      if (i < n && (i < 2 || n == 3)) x.scrollLeft = P[i];
      x.querySelector('[aria-pressed=true]') &&
        (() => {
          const c = x.querySelector('[aria-pressed=true]'),
            l = c.offsetLeft - x.offsetLeft;
          if (l < x.scrollLeft) x.scrollLeft = l - 16;
          else if (l + c.offsetWidth > x.scrollLeft + x.clientWidth)
            x.scrollLeft = l + c.offsetWidth - x.clientWidth + 16;
        })();
    });
}
/* The menu opens with its right edge below the button and closes when the list is scrolled */
document.addEventListener(
  'beforetoggle',
  e => {
    if (!e.target.classList?.contains('sortm') || e.newState != 'open') return;
    const r = e.target.previousElementSibling.getBoundingClientRect();
    e.target.style.top = r.bottom + 'px';
    e.target.style.right = document.documentElement.clientWidth - r.right + 'px';
  },
  true,
);
document.addEventListener('scroll', () => $('.sortm:popover-open')?.hidePopover(), true);
export function refreshFilter() {
  if (view.tab == 'lib') render();
  if (!view.stack.length) return;
  const y = dialogEl.querySelector('.db').scrollTop;
  renderDialog();
  dialogEl.querySelector('.db').scrollTop = y;
}
Object.assign(DIALOGS, {
  filt: () => {
    const n = findExercises().length;
    return (
      dialogHead('Filter') +
      `<div class="db"><span class="lab">Art</span>${chipChoice('fs:art:', Object.entries(KINDS), state.art)}<span class="lab">Muskelgruppe</span>${muscleChips()}<span class="lab">Gerät</span>${chipChoice('fs:ger:', Object.entries(GEAR_NAMES), view.filters.ger)}<span class="lab">Trainiert</span>${chipChoice('fs:wo:', DONE_FILTERS, view.filters.wo)}</div><div class="df">${button('back', n == 1 ? '1 Übung zeigen' : n + ' Übungen zeigen', 'pri')}${button('fs0', 'Zurücksetzen', 'txt', 'style="width:100%;margin-top:6px"')}</div>`
    );
  },
  pick: p =>
    dialogHead(p.swap != null ? 'Ersetzen durch' : 'Übung wählen') +
    `<div class="db">${looseChoice(p)}${filterBar(true)}<div id="lib">${libraryList(true)}</div></div>${p.swap != null || p.lose ? '' : `<div class="df">${button('addpick', view.picked.size ? `${view.picked.size} ${view.picked.size > 1 ? 'Übungen' : 'Übung'} hinzufügen` : 'Übungen antippen', 'pri', view.picked.size ? '' : 'disabled style="opacity:.5"')}</div>`}`,
});
Object.assign(ACTIONS, {
  filt: () => openDialog('filt'),
  /* The kind stays chosen until it is removed, the other filters only until the next search */
  fs: (k, v) => {
    const o = k == 'art' ? state : view.filters;
    o[k] = o[k] == v ? '' : v;
    if (k == 'art') save();
    refreshFilter();
  },
  /* Only the list and the menu are redrawn */
  sort: v => {
    state[sortKey()] = v;
    save();
    const sel = !!view.stack.length,
      w = sel ? dialogEl : mainEl;
    w.querySelector('.sortc').outerHTML = sortMenu(sel);
    w.querySelector('#lib').innerHTML = libraryList(sel);
  },
  fs0: () => {
    view.filters = {};
    view.group = '';
    state.art = '';
    state[sortKey()] = defaultSort();
    save();
    refreshFilter();
  },
  pick: () => {
    clearSearch();
    openDialog('pick');
  },
  tog: id => {
    if (view.stack.at(-1)?.lose) return ACTIONS.satz(looseVariant(id));
    const z = view.stack.at(-1)?.swap;
    if (z != null) {
      closeDialogs();
      if (baseId(state.w.items[z].e) != id) swapEx(z, likeLastTime(id));
      return;
    }
    view.picked.has(id) ? view.picked.delete(id) : view.picked.add(id);
    const y = dialogEl.querySelector('.db').scrollTop;
    renderDialog();
    dialogEl.querySelector('.db').scrollTop = y;
  },
  addpick: () => {
    const z = view.stack.at(-1).tag;
    if (z) {
      findTemplate(...z).items.push(...[...view.picked].map(likeLastTime).map(e => ({ e, n: firstSets(exercise(e)) })));
      view.picked.clear();
      view.stack.pop();
      refreshPlan();
      return;
    }
    const n = state.w.items.length;
    [...view.picked].forEach(id => addItem(likeLastTime(id)));
    view.picked.clear();
    if (state.w.edit && state.w.items.length > n) state.w.act = n;
    closeDialogs();
    render();
    if (n) $(`[data-it="${n}"]`)?.scrollIntoView({ block: 'start' });
  },
  grp: g => {
    view.group = view.group == g ? '' : g;
    view.filters.mus = '';
    keepScroll();
  },
  mf: m => {
    const a = muscleBranch();
    view.filters.mus = view.filters.mus == m ? (a[0] == m ? '' : a[0]) : m;
    keepScroll();
  },
});
PAGES.lib = libraryPage;
