import { FERTIG } from '../data/plans.js';
import { deutsch } from '../core/language.js';
import { clone, esc, nS, neuId } from '../core/format.js';
import { NMAX, SMAX } from '../core/limits.js';
import { S } from '../core/store.js';
import { ex } from '../core/exercises.js';
import { effort } from '../core/muscle-load.js';
import { VOLLW } from '../core/week.js';
import { fvId, plan, planE, planItems, tagV, zahlW } from '../core/plans.js';
import { A, DLG } from '../ui/registry.js';
import { leer, view } from '../ui/view.js';
import { $, D } from '../ui/dom.js';
import { OK } from '../ui/icons.js';
import { btn, head, stell } from '../ui/parts.js';
import { open, sheet } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { klickBild } from '../ui/photos.js';
import { luecken, mKarte } from '../ui/muscle-load.js';
import { wName } from '../ui/workout-cards.js';
import { mitUeb } from './workout.js';

export const kurzT = t => {
  const L = t.items.filter(i => ex(i.e));
  return L.length
    ? `${L.length} ${L.length == 1 ? 'Übung' : 'Übungen'}, ${nS(L.reduce((a, i) => a + i.n, 0))}`
    : 'Noch leer';
};
export const planKarte = (p, o) =>
  `<h2>Muskeln pro Woche</h2>${mKarte(o, {
    voll: VOLLW,
    label: 'Muskeln nach Sätzen pro Woche in diesem Plan',
    leer: 'Füg Übungen hinzu, dann siehst du hier, was der Plan abdeckt.',
    mitte: p.k
      ? ''
      : planItems(p).length
        ? luecken(
            o,
            p.t.flatMap(t => t.items.map(i => i.e)),
            id => btn(`pvor:${p.id}:${id}`, '+ 3 Sätze', 'txt'),
          )
        : '',
  })}`;
/* Templates, last used at the top, otherwise the newest. Tap the name to view and change */
export const vlListe = () =>
  S.vl
    .map((v, i) => [v, S.hist.findLastIndex(h => h.pl?.[0] == 'vl' && h.pl[1] == v.id), i])
    .sort((a, b) => b[1] - a[1] || b[2] - a[2])
    .map(x => x[0]);
export const vlZeile = v =>
  `<div class="li"><button class="grow" data-a="ptag:vl:${v.id}"><b>${esc(v.n)}</b><br><span class="sm mut">${kurzT(v)}</span></button>${v.items.length ? btn('pstart:vl:' + v.id, 'Starten', 'sec') : ''}</div>`;
export const fvZeile = id => {
  const v = tagV('fv', id);
  return `<div class="li"><button class="grow" data-a="fvorl:${id}"><b>${esc(v.n)}</b><br><span class="sm mut">${kurzT(v)}</span></button>${btn('pstart:fv:' + id, 'Starten', 'sec')}</div>`;
};
export function planNeu() {
  const y = D.querySelector('.db')?.scrollTop || 0;
  render();
  sheet();
  const b = D.querySelector('.db');
  if (b) b.scrollTop = y;
}
Object.assign(DLG, {
  plaene: () =>
    head('Pläne') +
    `<div class="db">${S.pl.map(p => `<button class="li" data-a="plan:${p.id}"><span class="grow"><b>${esc(p.n)}</b><br><span class="sm mut">${p.t.length == 1 ? '1 Workout' : p.t.length + ' Workouts'}${p.id == S.akt ? '<span>, auf der Trainingsseite</span>' : ''}</span></span>${p.id == S.akt ? `<span style="color:var(--ac)">${OK}</span>` : ''}</button>`).join('') || '<p class="mut">Ein Plan besteht aus mehreren Workouts für die ganze Woche. Du siehst dabei, welche Muskeln er abdeckt.</p>'}${btn('pneu', 'Eigenen Plan anlegen', 'sec', 'style="width:100%;margin-top:14px"')}
 <h2>Fertige Pläne</h2><p class="sm mut">Zum Übernehmen und Anpassen.</p>${FERTIG.map(p => `<button class="li" data-a="fertig:${p.k}"><span class="grow"><b>${p.n}</b><br><span class="sm mut">${p.d}</span></span></button>`).join('')}</div>`,
  fertig: ({ k }) => {
    const p = FERTIG.find(x => x.k == k);
    return (
      head(p.n) +
      `<div class="db"><p class="mut">${p.d}</p>${p.t.map(t => `<h2>${t.n}</h2><span class="xl" style="border:0;padding:0">${t.items.map(i => `<span><span>${i.n}×</span><span>${esc(ex(i.e).n)}</span><span></span></span>`).join('')}</span>`).join('')}${planKarte(p, planE(p))}</div><div class="df">${btn('pnimm:' + k, 'Plan übernehmen', 'pri')}</div>`
    );
  },
  plan: ({ id }) => {
    const p = plan(id),
      an = S.akt == id;
    return (
      head(esc(p.n)) +
      `<div class="db"><label><span class="sm mut">Name</span><input class="in" data-pn="${id}" maxlength="${NMAX}" value="${esc(p.n)}"></label>
 <h2>Workouts</h2>${p.t.map((t, i) => `<div class="li"><button class="grow" data-a="ptag:${id}:${t.id}"><b>${esc(t.n)}</b><br><span class="sm mut">${kurzT(t)}</span></button>${i ? btn(`phoch:${id}:${t.id}`, '↑', 'txt', 'aria-label="Nach oben schieben" style="width:44px"') : ''}${t.items.length ? btn(`pstart:${id}:${t.id}`, 'Starten', 'txt') : ''}</div>`).join('')}${p.t.length < 14 ? btn('ptneu:' + id, '+ Workout', 'sec', 'style="width:100%;margin-top:12px"') : ''}
 <div class="row sp" style="margin-top:18px"><span class="grow"><b>Workouts pro Woche</b><br><span class="sm mut">Bestimmt, wie viele Sätze zusammenkommen</span></span>${stell('pwo:' + id, p.w, 1, 14)}</div>
 ${btn('pakt:' + id, an ? 'Nicht mehr auf der Trainingsseite zeigen' : 'Auf der Trainingsseite zeigen', an ? 'sec' : 'pri', 'style="width:100%;margin-top:18px"')}${planKarte(p, planE(p))}
 ${btn('pweg:' + id, 'Plan löschen', 'txt', 'style="width:100%;margin-top:22px;color:var(--del)"')}</div>`
    );
  },
  vorl: () =>
    head('Vorlagen') +
    `<div class="db">${vlListe().map(vlZeile).join('') || '<p class="mut">Noch keine eigenen Vorlagen.</p>'}<h2>Fertige Vorlagen</h2><p class="sm mut">Die Workouts aus den fertigen Plänen, einzeln zum Starten.</p>${FERTIG.map(p => `<p class="lab" style="margin-top:18px">${p.n.replace(/, \d+ Tage$/, '')}</p>${p.k == 'zh3' ? `<p class="sm mut">${p.d}</p>` : ''}${p.t.map(t => fvZeile(fvId(p, t))).join('')}`).join('')}</div><div class="df">${btn('vneu', 'Neue Vorlage', 'pri')}</div>`,
  fvorl: ({ p, g }) => {
    const v = tagV(p, g);
    return (
      head(esc(v.n)) +
      `<div class="db"><span class="xl" style="border:0;padding:0">${v.items.map(i => `<span><span>${i.n}×</span><span>${esc(ex(i.e).n)}</span><span></span></span>`).join('')}</span><p class="sm mut" style="margin-top:12px">Gewicht und Wiederholungen übernimmt die App beim Start von deinem letzten Mal.</p>${btn(`vkop:fv:${g}`, 'Zu meinen Vorlagen, zum Anpassen', 'sec', 'style="width:100%;margin-top:14px"')}<h2>Muskeln in diesem Workout</h2>${mKarte(effort(planItems({ w: 1, t: [v] })), { label: 'Muskeln nach Sätzen in diesem Workout' })}</div><div class="df">${btn('pstart:fv:' + g, 'Workout starten', 'pri')}</div>`
    );
  },
  ptag: ({ p, g: t }) => {
    const x = tagV(p, t),
      P = plan(p),
      vl = p == 'vl';
    return (
      head(esc(x.n)) +
      `<div class="db"><label><span class="sm mut">Name</span><input class="in" data-pn="${p}:${t}" maxlength="${NMAX}" value="${esc(x.n)}"></label>
 <h2>Übungen und Sätze</h2>${
   x.items
     .map((i, k) => {
       const e = ex(i.e);
       return e
         ? `<div class="li pu">${klickBild(e)}<span class="grow"><b>${esc(e.n)}</b><span class="row" style="gap:4px;margin-top:2px">${stell(`psatz:${p}:${t}:${k}`, i.n, 0, SMAX)}${k ? btn(`pueb:${p}:${t}:${k}`, '↑', 'txt', 'aria-label="Nach oben schieben" style="width:44px"') : ''}</span></span></div>`
         : '';
     })
     .join('') || '<p class="mut">Noch leer.</p>'
 }${btn(`padd:${p}:${t}`, 'Übung hinzufügen', 'sec', 'style="width:100%;margin-top:12px"')}
 <p class="sm mut" style="margin-top:12px">Gewicht und Wiederholungen übernimmt die App beim Start von deinem letzten Mal.</p>
 ${x.items.length ? `<h2>Muskeln in diesem Workout</h2>${mKarte(effort(planItems({ w: 1, t: [x] })), { label: 'Muskeln nach Sätzen in diesem Workout' })}` : ''}
 ${vl ? btn('vweg:' + t, 'Vorlage löschen', 'txt', 'style="width:100%;margin-top:14px;color:var(--del)"') : x.items.length ? btn(`vkop:${p}:${t}`, 'Auch als Vorlage speichern', 'sec', 'style="width:100%;margin-top:14px"') : ''}${!vl && P.t.length > 1 ? btn(`ptweg:${p}:${t}`, 'Aus dem Plan entfernen', 'txt', 'style="width:100%;margin-top:14px;color:var(--del)"') : ''}</div>${x.items.length ? `<div class="df">${btn(`pstart:${p}:${t}`, 'Workout starten', 'pri')}</div>` : ''}`
    );
  },
  pwahl: ({ id }) =>
    head('Welches Workout?') +
    `<div class="db">${plan(id)
      .t.filter(t => t.items.length)
      .map(
        t =>
          `<button class="li" data-a="pstart:${id}:${t.id}"><span class="grow"><b>${esc(t.n)}</b><br><span class="sm mut">${kurzT(t)}</span></span></button>`,
      )
      .join('')}</div>`,
  vsave: ({ id }) => {
    const h = S.hist.find(x => x.id == id),
      P = S.pl.filter(p => p.t.length < 14);
    return (
      head('Als Vorlage speichern') +
      `<div class="db"><label><span class="sm mut">Name</span><input class="in" id="vn" maxlength="${NMAX}" value="${deutsch(wName(h))}"></label><p class="sm mut" style="margin-top:10px">Gespeichert werden die Übungen und die Zahl der Sätze.</p>${P.length ? `<h2>Oder in einen Plan aufnehmen</h2>${P.map(p => `<button class="li" data-a="vdo:${id}:${p.id}"><b class="grow">${esc(p.n)}</b></button>`).join('')}` : ''}</div><div class="df">${btn('vdo:' + id, 'Vorlage speichern', 'pri')}</div>`
    );
  },
});
Object.assign(A, {
  plaene: () => open('plaene'),
  plan: id => open('plan', { id }),
  fertig: k => open('fertig', { k }),
  ptag: (p, t) => open('ptag', { p, g: t }),
  pwahl: id => open('pwahl', { id }),
  pneu: () => {
    const p = {
      id: neuId('p'),
      n: deutsch('Mein Plan'),
      w: 1,
      t: [{ id: neuId('t'), n: deutsch('Workout A'), items: [] }],
    };
    S.pl.push(p);
    S.akt ??= p.id;
    view.stack.push({ t: 'plan', id: p.id });
    planNeu();
  },
  pnimm: k => {
    const f = FERTIG.find(x => x.k == k),
      b = S.akt,
      p = {
        id: neuId('p'),
        n: deutsch(f.n),
        w: f.w,
        t: f.t.map((t, i) => ({ id: neuId('t' + i), n: deutsch(t.n), items: clone(t.items) })),
      };
    S.pl.push(p);
    S.akt = p.id;
    view.stack = [{ t: 'plaene' }, { t: 'plan', id: p.id }];
    render();
    sheet();
    D.querySelector('.db').scrollTop = 0;
    toast('Plan übernommen', () => {
      S.pl = S.pl.filter(x => x != p);
      S.akt = b;
      view.stack = view.stack.filter(s => s.t == 'plaene');
    });
  },
  ptneu: id => {
    const p = plan(id),
      t = { id: neuId('t'), n: deutsch('Workout ' + String.fromCharCode(65 + p.t.length)), items: [] };
    if (p.w == p.t.length) p.w++;
    p.t.push(t);
    view.stack.push({ t: 'ptag', p: id, g: t.id });
    planNeu();
  },
  phoch: (id, t) => {
    const L = plan(id).t,
      i = L.findIndex(x => x.id == t);
    L.splice(i - 1, 0, ...L.splice(i, 1));
    planNeu();
  },
  pwo: (id, d) => {
    const p = plan(id);
    p.w = Math.max(1, Math.min(14, p.w + +d));
    planNeu();
  },
  pakt: id => {
    S.akt = S.akt == id ? null : id;
    planNeu();
    toast(S.akt ? 'Steht jetzt auf der Trainingsseite' : 'Nicht mehr auf der Trainingsseite');
  },
  pweg: id => {
    const b = S.pl,
      a = S.akt;
    S.pl = b.filter(p => p.id != id);
    if (a == id) S.akt = null;
    view.stack.pop();
    render();
    sheet();
    toast('Plan gelöscht', () => {
      S.pl = b;
      S.akt = a;
    });
  },
  ptweg: (id, t) => {
    const p = plan(id),
      b = p.t,
      w = p.w;
    p.t = b.filter(x => x.id != t);
    if (p.w == b.length) p.w--;
    view.stack.pop();
    planNeu();
    toast('Workout entfernt', () => {
      p.t = b;
      p.w = w;
    });
  },
  psatz: (p, t, k, d) => {
    const x = tagV(p, t),
      i = x.items[k];
    i.n = Math.min(SMAX, i.n + +d);
    if (i.n < 1) {
      i.n = 1;
      const b = x.items;
      x.items = b.filter(y => y != i);
      planNeu();
      toast('Übung entfernt', () => {
        x.items = b;
      });
      return;
    }
    planNeu();
  },
  pueb: (p, t, k) => {
    const L = tagV(p, t).items;
    L.splice(k - 1, 0, ...L.splice(+k, 1));
    planNeu();
  },
  padd: (p, t) => {
    view.pick.clear();
    leer();
    open('pick', { tag: [p, t] });
  },
  pvor: (id, e) => {
    const t = plan(id).t.reduce((a, b) =>
        b.items.reduce((n, i) => n + i.n, 0) < a.items.reduce((n, i) => n + i.n, 0) ? b : a,
      ),
      i = { e, n: 3 };
    t.items.push(i);
    planNeu();
    toast(`Hinzugefügt zu: ${t.n}`, () => {
      t.items = t.items.filter(x => x != i);
    });
  },
  pstart: (p, t) => mitUeb(tagV(p, t).items, [p, t]),
  nochmal: id => {
    const h = S.hist.find(x => x.id == id);
    mitUeb(zahlW(h), h.pl);
  },
  vsave: id => open('vsave', { id }),
  vdo: (id, p) => {
    const h = S.hist.find(x => x.id == id),
      n = $('#vn').value.trim().slice(0, NMAX) || deutsch('Workout'),
      t = { id: neuId('t'), n, items: zahlW(h) },
      P = p && plan(p);
    if (!P) {
      S.vl.push(t);
      view.stack.pop();
      render();
      sheet();
      toast('Vorlage gespeichert', () => {
        S.vl = S.vl.filter(x => x != t);
      });
      return;
    }
    const w = P.w;
    if (P.w == P.t.length) P.w++;
    P.t.push(t);
    view.stack.pop();
    view.stack.push({ t: 'plan', id: P.id });
    render();
    sheet();
    toast(`Hinzugefügt zu: ${P.n}`, () => {
      P.t = P.t.filter(x => x != t);
      P.w = w;
    });
  },
  vorl: () => open('vorl'),
  vneu: () => {
    const t = { id: neuId('t'), n: deutsch('Meine Vorlage'), items: [] };
    S.vl.push(t);
    view.stack.push({ t: 'ptag', p: 'vl', g: t.id });
    planNeu();
  },
  vkop: (p, t) => {
    const x = tagV(p, t),
      v = { id: neuId('t'), n: x.n, items: clone(x.items) };
    S.vl.push(v);
    const f = p == 'fv';
    if (f) {
      view.stack.pop();
      view.stack.push({ t: 'ptag', p: 'vl', g: v.id });
    }
    planNeu();
    if (f) D.querySelector('.db').scrollTop = 0;
    toast('Vorlage gespeichert', () => {
      S.vl = S.vl.filter(y => y != v);
      if (f) view.stack = view.stack.filter(s => s.g != v.id);
    });
  },
  fvorl: g => open('fvorl', { p: 'fv', g }),
  vweg: t => {
    const b = S.vl;
    S.vl = b.filter(x => x.id != t);
    view.stack.pop();
    planNeu();
    toast('Vorlage gelöscht', () => {
      S.vl = b;
    });
  },
});
