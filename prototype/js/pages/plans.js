import { READY_PLANS } from '../data/plans.js';
import { translated } from '../core/language.js';
import { clone, escapeHtml, setCount, newId } from '../core/format.js';
import { MAX_NAME, MAX_SETS } from '../core/limits.js';
import { state } from '../core/store.js';
import { exercise } from '../core/exercises.js';
import { effort } from '../core/muscle-load.js';
import { WEEK_FULL } from '../core/week.js';
import { readyId, findPlan, planEffort, planItems, findTemplate, setCounts } from '../core/plans.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { clearSearch, view } from '../ui/view.js';
import { $, dialogEl } from '../ui/dom.js';
import { CHECK_ICON } from '../ui/icons.js';
import { button, dialogHead, stepper } from '../ui/parts.js';
import { openDialog, renderDialog } from '../ui/dialog.js';
import { showToast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { thumbButton } from '../ui/photos.js';
import { gapsHtml, muscleMap } from '../ui/muscle-load.js';
import { workoutName } from '../ui/workout-cards.js';
import { startWith } from './workout.js';

export const templateSummary = t => {
  const L = t.items.filter(i => exercise(i.e));
  return L.length
    ? `${L.length} ${L.length == 1 ? 'Übung' : 'Übungen'}, ${setCount(L.reduce((a, i) => a + i.n, 0))}`
    : 'Noch leer';
};
export const planMuscles = (p, o) =>
  `<h2>Muskeln pro Woche</h2>${muscleMap(o, {
    voll: WEEK_FULL,
    label: 'Muskeln nach Sätzen pro Woche in diesem Plan',
    leer: 'Füg Übungen hinzu, dann siehst du hier, was der Plan abdeckt.',
    mitte: p.k
      ? ''
      : planItems(p).length
        ? gapsHtml(
            o,
            p.t.flatMap(t => t.items.map(i => i.e)),
            id => button(`pvor:${p.id}:${id}`, '+ 3 Sätze', 'txt'),
          )
        : '',
  })}`;
/* Templates, last used at the top, otherwise the newest. Tap the name to view and change */
export const templateList = () =>
  state.vl
    .map((v, i) => [v, state.hist.findLastIndex(h => h.pl?.[0] == 'vl' && h.pl[1] == v.id), i])
    .sort((a, b) => b[1] - a[1] || b[2] - a[2])
    .map(x => x[0]);
export const templateRow = v =>
  `<div class="li"><button class="grow" data-a="ptag:vl:${v.id}"><b>${escapeHtml(v.n)}</b><br><span class="sm mut">${templateSummary(v)}</span></button>${v.items.length ? button('pstart:vl:' + v.id, 'Starten', 'sec') : ''}</div>`;
export const readyRow = id => {
  const v = findTemplate('fv', id);
  return `<div class="li"><button class="grow" data-a="fvorl:${id}"><b>${escapeHtml(v.n)}</b><br><span class="sm mut">${templateSummary(v)}</span></button>${button('pstart:fv:' + id, 'Starten', 'sec')}</div>`;
};
export function refreshPlan() {
  const y = dialogEl.querySelector('.db')?.scrollTop || 0;
  render();
  renderDialog();
  const b = dialogEl.querySelector('.db');
  if (b) b.scrollTop = y;
}
/* Takes back a saved template. Its dialog and everything opened from it close too, they need the template */
function undoTemplate(template) {
  state.vl = state.vl.filter(v => v != template);
  const index = view.stack.findIndex(s => s.t == 'ptag' && s.p == 'vl' && s.g == template.id);
  if (index >= 0) {
    view.stack.splice(index);
    view.picked.clear();
  }
}
Object.assign(DIALOGS, {
  plaene: () =>
    dialogHead('Pläne') +
    `<div class="db">${state.pl.map(p => `<button class="li" data-a="plan:${p.id}"><span class="grow"><b>${escapeHtml(p.n)}</b><br><span class="sm mut">${p.t.length == 1 ? '1 Workout' : p.t.length + ' Workouts'}${p.id == state.akt ? '<span>, auf der Trainingsseite</span>' : ''}</span></span>${p.id == state.akt ? `<span style="color:var(--ac)">${CHECK_ICON}</span>` : ''}</button>`).join('') || '<p class="mut">Ein Plan besteht aus mehreren Workouts für die ganze Woche. Du siehst dabei, welche Muskeln er abdeckt.</p>'}${button('pneu', 'Eigenen Plan anlegen', 'sec', 'style="width:100%;margin-top:14px"')}
 <h2>Fertige Pläne</h2><p class="sm mut">Zum Übernehmen und Anpassen.</p>${READY_PLANS.map(p => `<button class="li" data-a="fertig:${p.k}"><span class="grow"><b>${p.n}</b><br><span class="sm mut">${p.d}</span></span></button>`).join('')}</div>`,
  fertig: ({ k }) => {
    const p = READY_PLANS.find(x => x.k == k);
    return (
      dialogHead(p.n) +
      `<div class="db"><p class="mut">${p.d}</p>${p.t.map(t => `<h2>${t.n}</h2><span class="xl" style="border:0;padding:0">${t.items.map(i => `<span><span>${i.n}×</span><span>${escapeHtml(exercise(i.e).n)}</span><span></span></span>`).join('')}</span>`).join('')}${planMuscles(p, planEffort(p))}</div><div class="df">${button('pnimm:' + k, 'Plan übernehmen', 'pri')}</div>`
    );
  },
  plan: ({ id }) => {
    const p = findPlan(id),
      an = state.akt == id;
    return (
      dialogHead(escapeHtml(p.n)) +
      `<div class="db"><label><span class="sm mut">Name</span><input class="in" data-pn="${id}" maxlength="${MAX_NAME}" value="${escapeHtml(p.n)}"></label>
 <h2>Workouts</h2>${p.t.map((t, i) => `<div class="li"><button class="grow" data-a="ptag:${id}:${t.id}"><b>${escapeHtml(t.n)}</b><br><span class="sm mut">${templateSummary(t)}</span></button>${i ? button(`phoch:${id}:${t.id}`, '↑', 'txt', 'aria-label="Nach oben schieben" style="width:44px"') : ''}${t.items.length ? button(`pstart:${id}:${t.id}`, 'Starten', 'txt') : ''}</div>`).join('')}${p.t.length < 14 ? button('ptneu:' + id, '+ Workout', 'sec', 'style="width:100%;margin-top:12px"') : ''}
 <div class="row sp" style="margin-top:18px"><span class="grow"><b>Workouts pro Woche</b><br><span class="sm mut">Bestimmt, wie viele Sätze zusammenkommen</span></span>${stepper('pwo:' + id, p.w, 1, 14)}</div>
 ${button('pakt:' + id, an ? 'Nicht mehr auf der Trainingsseite zeigen' : 'Auf der Trainingsseite zeigen', an ? 'sec' : 'pri', 'style="width:100%;margin-top:18px"')}${planMuscles(p, planEffort(p))}
 ${button('pweg:' + id, 'Plan löschen', 'txt', 'style="width:100%;margin-top:22px;color:var(--del)"')}</div>`
    );
  },
  vorl: () =>
    dialogHead('Vorlagen') +
    `<div class="db">${templateList().map(templateRow).join('') || '<p class="mut">Noch keine eigenen Vorlagen.</p>'}<h2>Fertige Vorlagen</h2><p class="sm mut">Die Workouts aus den fertigen Plänen, einzeln zum Starten.</p>${READY_PLANS.map(p => `<p class="lab" style="margin-top:18px">${p.n.replace(/, \d+ Tage$/, '')}</p>${p.k == 'zh3' ? `<p class="sm mut">${p.d}</p>` : ''}${p.t.map(t => readyRow(readyId(p, t))).join('')}`).join('')}</div><div class="df">${button('vneu', 'Neue Vorlage', 'pri')}</div>`,
  fvorl: ({ p, g }) => {
    const v = findTemplate(p, g);
    return (
      dialogHead(escapeHtml(v.n)) +
      `<div class="db"><span class="xl" style="border:0;padding:0">${v.items.map(i => `<span><span>${i.n}×</span><span>${escapeHtml(exercise(i.e).n)}</span><span></span></span>`).join('')}</span><p class="sm mut" style="margin-top:12px">Gewicht und Wiederholungen übernimmt die App beim Start von deinem letzten Mal.</p>${button(`vkop:fv:${g}`, 'Zu meinen Vorlagen, zum Anpassen', 'sec', 'style="width:100%;margin-top:14px"')}<h2>Muskeln in diesem Workout</h2>${muscleMap(effort(planItems({ w: 1, t: [v] })), { label: 'Muskeln nach Sätzen in diesem Workout' })}</div><div class="df">${button('pstart:fv:' + g, 'Workout starten', 'pri')}</div>`
    );
  },
  ptag: ({ p, g: t }) => {
    const x = findTemplate(p, t),
      P = findPlan(p),
      vl = p == 'vl';
    return (
      dialogHead(escapeHtml(x.n)) +
      `<div class="db"><label><span class="sm mut">Name</span><input class="in" data-pn="${p}:${t}" maxlength="${MAX_NAME}" value="${escapeHtml(x.n)}"></label>
 <h2>Übungen und Sätze</h2>${
   x.items
     .map((i, k) => {
       const e = exercise(i.e);
       return e
         ? `<div class="li pu">${thumbButton(e)}<span class="grow"><b>${escapeHtml(e.n)}</b><span class="row" style="gap:4px;margin-top:2px">${stepper(`psatz:${p}:${t}:${k}`, i.n, 0, MAX_SETS)}${k ? button(`pueb:${p}:${t}:${k}`, '↑', 'txt', 'aria-label="Nach oben schieben" style="width:44px"') : ''}</span></span></div>`
         : '';
     })
     .join('') || '<p class="mut">Noch leer.</p>'
 }${button(`padd:${p}:${t}`, 'Übung hinzufügen', 'sec', 'style="width:100%;margin-top:12px"')}
 <p class="sm mut" style="margin-top:12px">Gewicht und Wiederholungen übernimmt die App beim Start von deinem letzten Mal.</p>
 ${x.items.length ? `<h2>Muskeln in diesem Workout</h2>${muscleMap(effort(planItems({ w: 1, t: [x] })), { label: 'Muskeln nach Sätzen in diesem Workout' })}` : ''}
 ${vl ? button('vweg:' + t, 'Vorlage löschen', 'txt', 'style="width:100%;margin-top:14px;color:var(--del)"') : x.items.length ? button(`vkop:${p}:${t}`, 'Auch als Vorlage speichern', 'sec', 'style="width:100%;margin-top:14px"') : ''}${!vl && P.t.length > 1 ? button(`ptweg:${p}:${t}`, 'Aus dem Plan entfernen', 'txt', 'style="width:100%;margin-top:14px;color:var(--del)"') : ''}</div>${x.items.length ? `<div class="df">${button(`pstart:${p}:${t}`, 'Workout starten', 'pri')}</div>` : ''}`
    );
  },
  pwahl: ({ id }) =>
    dialogHead('Welches Workout?') +
    `<div class="db">${findPlan(id)
      .t.filter(t => t.items.length)
      .map(
        t =>
          `<button class="li" data-a="pstart:${id}:${t.id}"><span class="grow"><b>${escapeHtml(t.n)}</b><br><span class="sm mut">${templateSummary(t)}</span></span></button>`,
      )
      .join('')}</div>`,
  vsave: ({ id }) => {
    const h = state.hist.find(x => x.id == id),
      P = state.pl.filter(p => p.t.length < 14);
    return (
      dialogHead('Als Vorlage speichern') +
      `<div class="db"><label><span class="sm mut">Name</span><input class="in" id="vn" maxlength="${MAX_NAME}" value="${translated(workoutName(h))}"></label><p class="sm mut" style="margin-top:10px">Gespeichert werden die Übungen und die Zahl der Sätze.</p>${P.length ? `<h2>Oder in einen Plan aufnehmen</h2>${P.map(p => `<button class="li" data-a="vdo:${id}:${p.id}"><b class="grow">${escapeHtml(p.n)}</b></button>`).join('')}` : ''}</div><div class="df">${button('vdo:' + id, 'Vorlage speichern', 'pri')}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  plaene: () => openDialog('plaene'),
  plan: id => openDialog('plan', { id }),
  fertig: k => openDialog('fertig', { k }),
  ptag: (p, t) => openDialog('ptag', { p, g: t }),
  pwahl: id => openDialog('pwahl', { id }),
  pneu: () => {
    const p = {
      id: newId('p'),
      n: translated('Mein Plan'),
      w: 1,
      t: [{ id: newId('t'), n: translated('Workout A'), items: [] }],
    };
    state.pl.push(p);
    state.akt ??= p.id;
    view.stack.push({ t: 'plan', id: p.id });
    refreshPlan();
  },
  pnimm: k => {
    const f = READY_PLANS.find(x => x.k == k),
      b = state.akt,
      p = {
        id: newId('p'),
        n: translated(f.n),
        w: f.w,
        t: f.t.map((t, i) => ({ id: newId('t' + i), n: translated(t.n), items: clone(t.items) })),
      };
    state.pl.push(p);
    state.akt = p.id;
    view.stack = [{ t: 'plaene' }, { t: 'plan', id: p.id }];
    render();
    renderDialog();
    dialogEl.querySelector('.db').scrollTop = 0;
    showToast('Plan übernommen', () => {
      state.pl = state.pl.filter(x => x != p);
      state.akt = b;
      view.stack = view.stack.filter(s => s.t == 'plaene');
    });
  },
  ptneu: id => {
    const p = findPlan(id),
      t = { id: newId('t'), n: translated('Workout ' + String.fromCharCode(65 + p.t.length)), items: [] };
    if (p.w == p.t.length) p.w++;
    p.t.push(t);
    view.stack.push({ t: 'ptag', p: id, g: t.id });
    refreshPlan();
  },
  phoch: (id, t) => {
    const L = findPlan(id).t,
      i = L.findIndex(x => x.id == t);
    L.splice(i - 1, 0, ...L.splice(i, 1));
    refreshPlan();
  },
  pwo: (id, d) => {
    const p = findPlan(id);
    p.w = Math.max(1, Math.min(14, p.w + +d));
    refreshPlan();
  },
  pakt: id => {
    state.akt = state.akt == id ? null : id;
    refreshPlan();
    showToast(state.akt ? 'Steht jetzt auf der Trainingsseite' : 'Nicht mehr auf der Trainingsseite');
  },
  pweg: id => {
    const b = state.pl,
      a = state.akt;
    state.pl = b.filter(p => p.id != id);
    if (a == id) state.akt = null;
    view.stack.pop();
    render();
    renderDialog();
    showToast('Plan gelöscht', () => {
      state.pl = b;
      state.akt = a;
    });
  },
  ptweg: (id, t) => {
    const p = findPlan(id),
      b = p.t,
      w = p.w;
    p.t = b.filter(x => x.id != t);
    if (p.w == b.length) p.w--;
    view.stack.pop();
    refreshPlan();
    showToast('Workout entfernt', () => {
      p.t = b;
      p.w = w;
    });
  },
  psatz: (p, t, k, d) => {
    const x = findTemplate(p, t),
      i = x.items[k];
    i.n = Math.min(MAX_SETS, i.n + +d);
    if (i.n < 1) {
      i.n = 1;
      const b = x.items;
      x.items = b.filter(y => y != i);
      refreshPlan();
      showToast('Übung entfernt', () => {
        x.items = b;
      });
      return;
    }
    refreshPlan();
  },
  pueb: (p, t, k) => {
    const L = findTemplate(p, t).items;
    L.splice(k - 1, 0, ...L.splice(+k, 1));
    refreshPlan();
  },
  padd: (p, t) => {
    view.picked.clear();
    clearSearch();
    openDialog('pick', { tag: [p, t] });
  },
  pvor: (id, e) => {
    const t = findPlan(id).t.reduce((a, b) =>
        b.items.reduce((n, i) => n + i.n, 0) < a.items.reduce((n, i) => n + i.n, 0) ? b : a,
      ),
      i = { e, n: 3 };
    t.items.push(i);
    refreshPlan();
    showToast(`Hinzugefügt zu: ${t.n}`, () => {
      t.items = t.items.filter(x => x != i);
    });
  },
  pstart: (p, t) => startWith(findTemplate(p, t).items, [p, t]),
  nochmal: id => {
    const h = state.hist.find(x => x.id == id);
    startWith(setCounts(h), h.pl);
  },
  vsave: id => openDialog('vsave', { id }),
  vdo: (id, p) => {
    const h = state.hist.find(x => x.id == id),
      n = $('#vn').value.trim().slice(0, MAX_NAME) || translated('Workout'),
      t = { id: newId('t'), n, items: setCounts(h) },
      P = p && findPlan(p);
    if (!P) {
      state.vl.push(t);
      view.stack.pop();
      render();
      renderDialog();
      showToast('Vorlage gespeichert', () => undoTemplate(t));
      return;
    }
    const w = P.w;
    if (P.w == P.t.length) P.w++;
    P.t.push(t);
    view.stack.pop();
    view.stack.push({ t: 'plan', id: P.id });
    render();
    renderDialog();
    showToast(`Hinzugefügt zu: ${P.n}`, () => {
      P.t = P.t.filter(x => x != t);
      P.w = w;
    });
  },
  vorl: () => openDialog('vorl'),
  vneu: () => {
    const t = { id: newId('t'), n: translated('Meine Vorlage'), items: [] };
    state.vl.push(t);
    view.stack.push({ t: 'ptag', p: 'vl', g: t.id });
    refreshPlan();
  },
  vkop: (p, t) => {
    const x = findTemplate(p, t),
      v = { id: newId('t'), n: x.n, items: clone(x.items) };
    state.vl.push(v);
    const f = p == 'fv';
    if (f) {
      view.stack.pop();
      view.stack.push({ t: 'ptag', p: 'vl', g: v.id });
    }
    refreshPlan();
    if (f) dialogEl.querySelector('.db').scrollTop = 0;
    showToast('Vorlage gespeichert', () => undoTemplate(v));
  },
  fvorl: g => openDialog('fvorl', { p: 'fv', g }),
  vweg: t => {
    const b = state.vl;
    state.vl = b.filter(x => x.id != t);
    view.stack.pop();
    refreshPlan();
    showToast('Vorlage gelöscht', () => {
      state.vl = b;
    });
  },
});
