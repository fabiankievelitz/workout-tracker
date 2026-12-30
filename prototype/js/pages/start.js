import { groupName } from '../core/language.js';
import { PAGES } from '../ui/registry.js';
import { workoutPage } from './workout.js';
import { FIRST_TEMPLATES } from '../data/plans.js';
import { escapeHtml, workoutCount } from '../core/format.js';
import { state, damaged } from '../core/store.js';
import { backupReminder } from '../core/backup.js';
import { exercise } from '../core/exercises.js';
import {
  WEEK_SHORT,
  WEEK_FULL,
  groupLoads,
  weekWorkouts,
  realWorkouts,
  shortMuscles,
  weekEffort,
} from '../core/week.js';
import { nextTemplate, findPlan } from '../core/plans.js';
import { IOS_BROWSER } from '../core/platform.js';
import { ICONS } from '../ui/icons.js';
import { button, pageHead, emptyWorkoutButton, listRow } from '../ui/parts.js';
import { offlineText, updateTip } from '../ui/offline.js';
import { bodyMap, heatFill } from '../ui/figure.js';
import { groupBar } from '../ui/muscle-load.js';
import { workoutList } from '../ui/workout-cards.js';
import { looseLink, looseSection } from './loose.js';
import { readyRow, templateList, templateRow } from './plans.js';

export function startPage() {
  const vp = planCard();
  return `${pageHead('Training')}${vp || weekCard(1)}${looseSection()}
 ${IOS_BROWSER ? `<div class="tip" style="margin-top:16px"><p class="sm"><b>Erst zum Home-Bildschirm hinzufügen.</b> <span>Tippe in Safari auf Teilen, dann auf „Zum Home-Bildschirm“. Öffne sie dort einmal mit Internet, danach läuft sie auch ohne Netz, und deine Einträge sind besser vor dem automatischen Löschen durch Safari geschützt.</span></p><p class="sm">Einträge von hier kommen dort nicht automatisch an. Nimm sie mit „Export speichern“ und „Export einlesen“ mit.</p></div>` : ''}
 ${damaged ? `<div class="tip" style="margin-top:16px"><p class="sm"><b>Deine bisherigen Daten sind nicht lesbar.</b> Sie sind als Kopie aufgehoben, nichts davon wurde überschrieben.</p><div class="row" style="gap:16px">${button('defex', 'Kopie speichern', 'txt', 'style="padding:0"')}${button('defweg', 'Kopie löschen', 'txt', 'style="padding:0"')}</div></div>` : ''}${updateTip()}${backupTip()}${vp ? weekCard() : ''}${templatesSection()}<p class="sm mut" data-off="" style="margin-top:8px">${offlineText()}</p>${state.hist.length ? `<h2>Zuletzt</h2>${workoutList()}` : ''}`;
}
const backupTip = () => {
  const r = backupReminder();
  return r
    ? `<div class="tip" style="margin-top:16px"><p class="sm"><b>Zeit für einen Export.</b> <span>${r.last ? `${r.n} Workouts seit dem letzten Export gibt es nur auf diesem Gerät.` : `Deine ${r.n} Workouts gibt es nur auf diesem Gerät.`}</span></p><div class="row" style="gap:16px">${button('export', 'Export speichern', 'txt', 'style="padding:0"')}${button('spaeter', 'Später', 'txt', 'style="padding:0"')}</div></div>`
    : '';
};
export const TEMPLATES_SHOWN = 4;
export const templatesSection = () =>
  `<div class="row sp" style="margin:24px 0 4px"><h2 style="margin:0">Vorlagen</h2>${button('vneu', '+ Neue', 'txt', 'aria-label="Neue Vorlage"')}</div>${state.vl.length ? '' : '<p class="sm mut" style="margin-bottom:8px">Ein einzelnes Workout, das du mit einem Tippen startest. Nimm eine fertige Vorlage, stell eine zusammen oder speichere ein gemachtes Workout.</p>'}<div class="vl">${(state.vl.length ? templateList().slice(0, TEMPLATES_SHOWN).map(templateRow) : FIRST_TEMPLATES.map(readyRow)).join('')}${listRow('vorl', state.vl.length ? 'Meine und fertige Vorlagen' : 'Alle fertigen Vorlagen')}</div><div class="vl" style="margin-top:8px">${listRow('plaene', state.pl.length ? 'Meine und fertige Pläne' : 'Plan auswählen oder anlegen', state.pl.length ? '' : 'Mehrere Workouts für die ganze Woche, der Reihe nach.')}</div>`;
export function planCard() {
  const p = findPlan(state.akt),
    t = p && p.t.length && nextTemplate(p);
  if (!t) return '';
  return `<div class="haupt"><span class="sm mut">Als Nächstes aus <span>${escapeHtml(p.n)}</span></span><span class="hl" style="margin-bottom:8px">${escapeHtml(t.n)}</span><span class="xl" style="border:0;padding:0">${
    t.items
      .filter(i => exercise(i.e))
      .map(i => `<span><span>${i.n}×</span><span>${escapeHtml(exercise(i.e).n)}</span><span></span></span>`)
      .join('') || '<span class="mut">Noch leer</span>'
  }</span>${t.items.length ? button(`pstart:${p.id}:${t.id}`, 'Workout starten', 'pri') : ''}<div class="row sp" style="margin:4px 0 -8px">${button('plan:' + p.id, 'Plan ansehen', 'txt')}${p.t.length > 1 ? button(`pwahl:${p.id}`, 'Anderes Workout', 'txt') : ''}</div></div>${emptyWorkoutButton('sec')}${looseLink()}`;
}
/* withEmpty = start button in the card. The sentence names the groups furthest below the guide value, if all are above it, single muscles */
export function weekCard(withEmpty) {
  if (!state.hist.length)
    return withEmpty
      ? `<div class="haupt"><span class="hl" style="margin:0 0 8px">Bereit für dein erstes Workout</span><p class="mut">Nach dem ersten Workout siehst du hier Volumen, Rekorde und trainierte Muskeln. Deine Eingaben werden auf diesem Gerät gespeichert.</p>${emptyWorkoutButton('pri')}${looseLink()}</div>`
      : '';
  const o = weekEffort(),
    n = realWorkouts(weekWorkouts()).length,
    G = groupLoads(o)
      .filter(x => x.v < WEEK_SHORT)
      .sort((a, b) => a.v - b.v)
      .map(x => groupName(x.g)),
    L = (G.length ? G : shortMuscles(o).map(x => x.n)).slice(0, 3).map(x => `<span>${x}</span>`);
  return `<div class="haupt"${withEmpty ? '' : ' style="margin-top:24px"'}><button class="hw" data-a="woche"><span class="row sp sm mut"><span><span>Letzte 7 Tage</span>, <span>${workoutCount(n)}</span></span>${ICONS.vor}</span>${n && L.length ? `<span class="hl kl">Zeit für ${L.length > 1 ? L.slice(0, -1).join(', ') + ' und ' + L.at(-1) : L[0]}</span>` : `<span class="hl">${n ? 'Alles gut abgedeckt' : 'Zeit für dein nächstes Workout'}</span>`}<span class="hz">${groupBar(o)}<span>${bodyMap(heatFill(o, WEEK_FULL), '', '', 2)}</span></span></button>${withEmpty ? emptyWorkoutButton('pri') + looseLink() : ''}</div>`;
}
PAGES.train = () => (state.w ? workoutPage() : startPage());
