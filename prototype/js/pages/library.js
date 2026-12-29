import { PAGES } from '../ui/registry.js';
import { GR, MB } from '../data/muscles.js';
import { GER, GRT } from '../data/equipment.js';
import { EN, LOC } from '../core/language.js';
import { day, esc, fd, nW } from '../core/format.js';
import { NMAX } from '../core/limits.js';
import { S, save } from '../core/store.js';
import { all, alle, eigen, ex, ohne } from '../core/exercises.js';
import { fmt } from '../core/sets.js';
import { last } from '../core/stats.js';
import { effort, mitD } from '../core/muscle-load.js';
import { inWoche, vorschlag } from '../core/week.js';
import { plan, planItems, tagV } from '../core/plans.js';
import { addItem } from '../core/workout.js';
import { falten, passt } from '../core/search.js';
import { A, DLG } from '../ui/registry.js';
import { leer, view } from '../ui/view.js';
import { $, D, M } from '../ui/dom.js';
import { OK } from '../ui/icons.js';
import { btn, chipW, head, kopf } from '../ui/parts.js';
import { open, sheet, shut } from '../ui/dialog.js';
import { render } from '../ui/page.js';
import { klickBild } from '../ui/photos.js';
import { mListe } from '../ui/muscle-load.js';
import { swapEx } from './workout.js';
import { planNeu } from './plans.js';

export const SORT = [
  ['oft', 'Meine zuerst'],
  ['neu', 'Zuletzt gemacht'],
  ['lang', 'Lange nicht gemacht'],
  ['anz', 'Am häufigsten'],
  ['az', 'Name A bis Z'],
];
export const WO = [
  ['ja', 'Schon gemacht'],
  ['nein', 'Noch nie'],
  ['own', 'Eigene Übungen'],
];
/* Suggestions at the top of the selection: in a workout based on the last 7 days, in a plan on what it lacks */
export function vorPick() {
  const p = view.stack.at(-1);
  if (!p || p.swap != null || (!p.tag && (!S.w || S.w.edit))) return '';
  const vl = p.tag?.[0] == 'vl',
    I =
      p.tag && !vl
        ? planItems(plan(p.tag[0]))
        : inWoche()
            .flatMap(mitD)
            .concat(vl ? planItems({ w: 1, t: [tagV(...p.tag)] }) : S.w.items),
    o = effort(I),
    da = vl ? tagV(...p.tag).items : p.tag ? plan(p.tag[0]).t.flatMap(t => t.items) : S.w.items;
  if (!Object.keys(o).length) return '';
  const V = vorschlag(
    o,
    3,
    da.map(i => ohne(i.e)),
  );
  return V.length
    ? `<h2 style="margin:14px 0 4px">${p.tag && !vl ? 'Fehlt in deinem Plan' : 'Passt zu deiner Woche'}</h2>${V.map(
        ({ e, m }) => {
          const on = view.pick.has(e.id);
          return `<div class="li">${klickBild(e)}<button class="grow" data-a="tog:${e.id}" aria-pressed="${on}"><b>${esc(e.n)}</b><br><span class="sm mut">${mListe(m)}</span></button>${on ? `<span style="color:var(--ac)">${OK}</span>` : ''}${btn('info:' + e.id, 'Info', 'txt')}</div>`;
        },
      ).join('')}`
    : '';
}
/* Chosen muscle of the group and its strands */
export const mAst = () => (MB[view.grp] || []).find(x => x[0] == view.FI.mus || x[2]?.some(y => y[0] == view.FI.mus));
export const mIds = () => {
  const a = mAst();
  return a?.[0] == view.FI.mus && a[2] ? a[2].map(y => y[0]) : [view.FI.mus];
};
export const FNAM = { ger: v => GRT[v], wo: v => WO.find(x => x[0] == v)[1] };
export const woerter = () => [
  ...new Set(
    falten(view.q)
      .n.split(/[^a-z0-9]+/)
      .filter(Boolean),
  ),
];
/* Text with highlighted matches. translate=no so that the translation leaves the fragments alone */
export function hell(s, R) {
  let i = 0,
    h = '';
  R.slice()
    .sort((a, b) => a[0] - b[0])
    .forEach(([a, b]) => {
      a = Math.max(a, i);
      if (b <= a) return;
      h += esc(s.slice(i, a)) + `<mark>${esc(s.slice(a, b))}</mark>`;
      i = b;
    });
  return `<span class="tn" translate="no">${h + esc(s.slice(i))}</span>`;
}
/* Filtered and sorted exercises with number of workouts n, last day d and frequency f (older ones count less). k = section, z = matches of the search.
 In a search the best match is at the top, the chosen sorting only decides ties */
export function treffer() {
  const Q = woerter(),
    W = {},
    so = S.sort || 'oft',
    A = (a, b) => a.e.n.localeCompare(b.e.n, LOC);
  S.hist.forEach(h =>
    new Set(h.items.map(i => i.e)).forEach(id => {
      const w = (W[id] ??= { n: 0, d: '', f: 0 });
      w.n++;
      if (h.d > w.d) w.d = h.d;
      w.f += Math.exp((+day(h.d) - Date.now()) / 864e5 / 30);
    }),
  );
  const X = view.FI.mus ? mIds() : 0;
  let L = alle()
    .filter(
      e =>
        (!view.grp || X || e.g == view.grp) &&
        (!view.FI.ger || (GER[ohne(e.id)] || [e.k]).includes(view.FI.ger)) &&
        (!X || [...(e.P || []), ...(e.Q || [])].some(m => X.includes(m))) &&
        (!view.FI.wo || (view.FI.wo == 'own' ? eigen(e) : !!W[e.id] == (view.FI.wo == 'ja'))),
    )
    .map(e => ({
      e,
      n: 0,
      d: '',
      f: 0,
      ...W[e.id],
      k: X ? +!(e.P || []).some(m => X.includes(m)) : so == 'az' ? 0 : +!W[e.id],
    }));
  const ord = (a, b) =>
    a.k - b.k ||
    { oft: b.f - a.f, anz: b.n - a.n, neu: b.d.localeCompare(a.d), lang: !a.d - !b.d || a.d.localeCompare(b.d) }[so] ||
    0 ||
    A(a, b);
  if (!view.q.trim()) return L.sort(ord);
  if (!Q.length) return [];
  const ja = [],
    rest = [];
  L.sort(ord).forEach(x => {
    const z = passt(x.e, Q);
    z ? ja.push({ ...x, k: 0, z }) : rest.push(x);
  });
  ja.sort((a, b) => b.z.p - a.z.p);
  if (ja.length > 2) return ja;
  const nahe = g => rest.map(x => ({ ...x, k: 1, z: passt(x.e, Q, g) })).filter(x => x.z);
  let N = nahe(1);
  if (!N.length && !ja.length && Q.length > 1) N = nahe(2);
  return ja.concat(N.sort((a, b) => a.z.f - b.z.f || b.z.p - a.z.p).slice(0, 8));
}
export function lib(sel) {
  const s = view.q.trim(),
    r = treffer(),
    genau = r.some(x => !x.z || !x.k),
    t = s
      ? ['Treffer', 'Ähnliche Treffer']
      : view.FI.mus
        ? ['Als Hauptmuskel', 'Unterstützend']
        : S.sort == 'az'
          ? ['Übungen']
          : ['Deine Übungen', r[0]?.k ? 'Übungen' : 'Weitere Übungen'];
  return (
    (sel && !s && !view.grp && !Object.values(view.FI).some(Boolean) ? vorPick() : '') +
    (s && r.length && !genau ? '<p class="mut" style="margin-top:14px">Kein genauer Treffer.</p>' : '') +
    r
      .map(({ e, n, k, z }, i) => {
        const l = last(e.id),
          on = view.pick.has(e.id) && view.stack.at(-1)?.swap == null;
        return `${i == 0 || k != r[i - 1].k ? `<h2 style="margin:${i ? 28 : 14}px 0 4px">${t[k]}</h2>` : ''}<div class="li">${klickBild(e)}<button class="grow" data-a="${sel ? 'tog' : 'info'}:${e.id}" ${sel ? `aria-pressed="${on}"` : ''}><b>${z ? hell(EN ? EN.t(e.n) : e.n, z.r) : esc(e.n)}</b><br><span class="sm mut">${z?.x.length ? z.x.map(y => hell(...y)).join(' · ') + ' · ' : ''}<span>${S.sort == 'anz' && n ? nW(n) + ', ' : ''}${l ? `zuletzt ${fmt(e, l.sets.filter(s => s.k == 'a')[0])}, ${fd(l.d, { day: 'numeric', month: 'short' })}` : e.g}</span></span></button>${sel ? (on ? `<span style="color:var(--ac)">${OK}</span>` : '') + btn('info:' + e.id, 'Info', 'txt') : ''}</div>`;
      })
      .join('') +
    `<div style="padding:16px 0">${r.length ? '' : '<p class="mut" style="margin-bottom:10px">Nichts gefunden.</p>'}${btn('new', s && !genau ? `„${esc(s)}“ anlegen` : 'Eigene Übung anlegen')}</div>`
  );
}
/* Group, below it its muscles, below them their parts. Tapping a chosen one again goes back one level */
export const stufen = () => {
  const a = mAst(),
    z = (L, n, k, an) =>
      `<div class="chips${k ? ' fein' : ''}" data-roll="${k}" role="group" aria-label="${n}">${L.map(([m, l]) => btn((k ? 'mf:' : 'grp:') + m, l, 'chip', `aria-pressed="${an(m)}"`)).join('')}</div>`;
  return (
    z(
      GR.map(g => [g, g]),
      'Muskelgruppe',
      0,
      g => g == view.grp,
    ) +
    (MB[view.grp] ? z(MB[view.grp], 'Muskel eingrenzen', 1, m => m == a?.[0]) : '') +
    (a?.[2]
      ? z(
          a[2].filter(([m]) => all().some(e => [...(e.P || []), ...(e.Q || [])].includes(m))),
          'Teil des Muskels',
          2,
          m => m == view.FI.mus,
        )
      : '')
  );
};
export const filt = () => {
  const L = Object.entries(view.FI).filter(x => x[1] && x[0] != 'mus'),
    so = S.sort && S.sort != 'oft';
  return `<div class="row"><input class="in grow" id="q" type="search" maxlength="${NMAX}" placeholder="Übung suchen" aria-label="Übung suchen" value="${esc(view.q)}">${btn('filt', 'Filter' + (L.length ? ` (${L.length})` : ''), 'sec')}</div><div style="margin:6px 0">${stufen()}</div>${L.length || so ? `<div class="row wrap" style="gap:8px">${L.map(([k, v]) => btn(`fs:${k}:${v}`, FNAM[k](v) + ' ✕', 'chip', `aria-pressed="true" aria-label="Filter ${FNAM[k](v)} entfernen"`)).join('')}${so ? btn('filt', 'Sortiert: ' + SORT.find(x => x[0] == S.sort)[1], 'txt') : ''}</div>` : ''}`;
};
export const vLib = () => `${kopf('Übungen', 'style="margin-bottom:14px"')}${filt()}<div id="lib">${lib()}</div>`;
/* Refresh the list and the open dialog after a change of filter */
/* Redraw after a choice, the rows stay where they were sideways. New rows start on the left */
export function rollen() {
  const w = () => (view.stack.length ? D : M),
    P = [...w().querySelectorAll('[data-roll]')].map(x => x.scrollLeft),
    n = P.length;
  view.stack.length ? sheet() : render();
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
export function filtNeu() {
  if (view.tab == 'lib') render();
  if (!view.stack.length) return;
  const y = D.querySelector('.db').scrollTop;
  sheet();
  D.querySelector('.db').scrollTop = y;
}
Object.assign(DLG, {
  filt: () => {
    const n = treffer().length;
    return (
      head('Filtern und sortieren') +
      `<div class="db"><span class="lab">Sortieren</span>${chipW('fs:sort:', SORT, S.sort || 'oft')}<span class="lab">Gerät</span>${chipW('fs:ger:', Object.entries(GRT), view.FI.ger)}<span class="lab">Trainiert</span>${chipW('fs:wo:', WO, view.FI.wo)}</div><div class="df">${btn('back', n == 1 ? '1 Übung zeigen' : n + ' Übungen zeigen', 'pri')}${btn('fs0', 'Zurücksetzen', 'txt', 'style="width:100%;margin-top:6px"')}</div>`
    );
  },
  pick: p =>
    head(p.swap != null ? 'Ersetzen durch' : 'Übung wählen') +
    `<div class="db">${filt()}<div id="lib">${lib(true)}</div></div>${p.swap != null ? '' : `<div class="df">${btn('addpick', view.pick.size ? `${view.pick.size} ${view.pick.size > 1 ? 'Übungen' : 'Übung'} hinzufügen` : 'Übungen antippen', 'pri', view.pick.size ? '' : 'disabled style="opacity:.5"')}</div>`}`,
});
Object.assign(A, {
  filt: () => open('filt'),
  fs: (k, v) => {
    if (k == 'sort') {
      S.sort = v;
      save();
    } else view.FI[k] = view.FI[k] == v ? '' : v;
    filtNeu();
  },
  fs0: () => {
    view.FI = { mus: view.FI.mus };
    S.sort = 'oft';
    save();
    filtNeu();
  },
  pick: () => {
    leer();
    open('pick');
  },
  tog: id => {
    const z = view.stack.at(-1)?.swap;
    if (z != null) {
      shut();
      swapEx(z, id);
      return;
    }
    view.pick.has(id) ? view.pick.delete(id) : view.pick.add(id);
    const y = D.querySelector('.db').scrollTop;
    sheet();
    D.querySelector('.db').scrollTop = y;
  },
  addpick: () => {
    const z = view.stack.at(-1).tag;
    if (z) {
      tagV(...z).items.push(...[...view.pick].map(e => ({ e, n: ex(e).t == 'cardio' ? 1 : 3 })));
      view.pick.clear();
      view.stack.pop();
      planNeu();
      return;
    }
    const n = S.w.items.length;
    view.pick.forEach(addItem);
    view.pick.clear();
    if (S.w.edit && S.w.items.length > n) S.w.act = n;
    shut();
    render();
    if (n) $(`[data-it="${n}"]`)?.scrollIntoView({ block: 'start' });
  },
  grp: g => {
    view.grp = view.grp == g ? '' : g;
    view.FI.mus = '';
    rollen();
  },
  mf: m => {
    const a = mAst();
    view.FI.mus = view.FI.mus == m ? (a[0] == m ? '' : a[0]) : m;
    rollen();
  },
});
PAGES.lib = vLib;
