import { PAGES } from '../ui/registry.js';
import { vLive } from './workout.js';
import { FV0 } from '../data/plans.js';
import { esc, nW } from '../core/format.js';
import { S, defekt } from '../core/store.js';
import { ex } from '../core/exercises.js';
import { KURZW, VOLLW, gruppen, inWoche, kurz, woche } from '../core/week.js';
import { dran, plan } from '../core/plans.js';
import { LOSE } from '../core/platform.js';
import { IC } from '../ui/icons.js';
import { btn, kopf, leerB, zeile } from '../ui/parts.js';
import { offl } from '../ui/offline.js';
import { bodyMap, heat } from '../ui/figure.js';
import { gBalken } from '../ui/muscle-load.js';
import { wList } from '../ui/workout-cards.js';
import { fvZeile, vlListe, vlZeile } from './plans.js';

export function vStart() {
  const vp = vPlan();
  return `${kopf('Training')}${vp || vWoche(1)}
 ${LOSE ? `<div class="tip" style="margin-top:16px"><p class="sm"><b>Erst zum Home-Bildschirm hinzufügen.</b> <span>Tippe in Safari auf Teilen, dann auf „Zum Home-Bildschirm“. Öffne sie dort einmal mit Internet, danach läuft sie auch ohne Netz, und deine Einträge sind besser vor dem automatischen Löschen durch Safari geschützt.</span></p><p class="sm">Einträge von hier kommen dort nicht automatisch an. Nimm sie mit „Export speichern“ und „Export einlesen“ mit.</p></div>` : ''}
 ${defekt ? `<div class="tip" style="margin-top:16px"><p class="sm"><b>Deine bisherigen Daten sind nicht lesbar.</b> Sie sind als Kopie aufgehoben, nichts davon wurde überschrieben.</p><div class="row" style="gap:16px">${btn('defex', 'Kopie speichern', 'txt', 'style="padding:0"')}${btn('defweg', 'Kopie löschen', 'txt', 'style="padding:0"')}</div></div>` : ''}${vp ? vWoche() : ''}${vVorl()}<p class="sm mut" data-off="" style="margin-top:8px">${offl()}</p>${S.hist.length ? `<h2>Zuletzt</h2>${wList()}` : ''}`;
}
export const VLN = 4;
export const vVorl = () =>
  `<div class="row sp" style="margin:24px 0 4px"><h2 style="margin:0">Vorlagen</h2>${btn('vneu', '+ Neue', 'txt', 'aria-label="Neue Vorlage"')}</div>${S.vl.length ? '' : '<p class="sm mut" style="margin-bottom:8px">Ein einzelnes Workout, das du mit einem Tippen startest. Nimm eine fertige Vorlage, stell eine zusammen oder speichere ein gemachtes Workout.</p>'}<div class="vl">${(S.vl.length ? vlListe().slice(0, VLN).map(vlZeile) : FV0.map(fvZeile)).join('')}${zeile('vorl', S.vl.length ? 'Meine und fertige Vorlagen' : 'Alle fertigen Vorlagen')}</div><div class="vl" style="margin-top:8px">${zeile('plaene', S.pl.length ? 'Meine und fertige Pläne' : 'Plan auswählen oder anlegen', S.pl.length ? '' : 'Mehrere Workouts für die ganze Woche, der Reihe nach.')}</div>`;
export function vPlan() {
  const p = plan(S.akt),
    t = p && p.t.length && dran(p);
  if (!t) return '';
  return `<div class="haupt"><span class="sm mut">Als Nächstes aus <span>${esc(p.n)}</span></span><span class="hl" style="margin-bottom:8px">${esc(t.n)}</span><span class="xl" style="border:0;padding:0">${
    t.items
      .filter(i => ex(i.e))
      .map(i => `<span><span>${i.n}×</span><span>${esc(ex(i.e).n)}</span><span></span></span>`)
      .join('') || '<span class="mut">Noch leer</span>'
  }</span>${t.items.length ? btn(`pstart:${p.id}:${t.id}`, 'Workout starten', 'pri') : ''}<div class="row sp" style="margin:4px 0 -8px">${btn('plan:' + p.id, 'Plan ansehen', 'txt')}${p.t.length > 1 ? btn(`pwahl:${p.id}`, 'Anderes Workout', 'txt') : ''}</div></div>${leerB('sec')}`;
}
/* mit = start button in the card. The sentence names the groups furthest below the guide value, if all are above it, single muscles */
export function vWoche(mit) {
  if (!S.hist.length)
    return mit
      ? `<div class="haupt"><span class="hl" style="margin:0 0 8px">Bereit für dein erstes Workout</span><p class="mut">Nach dem ersten Workout siehst du hier Volumen, Rekorde und trainierte Muskeln. Deine Eingaben werden auf diesem Gerät gespeichert.</p>${leerB('pri')}</div>`
      : '';
  const o = woche(),
    n = inWoche().length,
    G = gruppen(o)
      .filter(x => x.v < KURZW)
      .sort((a, b) => a.v - b.v)
      .map(x => x.g),
    L = (G.length ? G : kurz(o).map(x => x.n)).slice(0, 3).map(x => `<span>${x}</span>`);
  return `<div class="haupt"${mit ? '' : ' style="margin-top:24px"'}><button class="hw" data-a="woche"><span class="row sp sm mut"><span><span>Letzte 7 Tage</span>, <span>${nW(n)}</span></span>${IC.vor}</span>${n && L.length ? `<span class="hl kl">Zeit für ${L.length > 1 ? L.slice(0, -1).join(', ') + ' und ' + L.at(-1) : L[0]}</span>` : `<span class="hl">${n ? 'Alles gut abgedeckt' : 'Zeit für dein nächstes Workout'}</span>`}<span class="hz">${gBalken(o)}<span>${bodyMap(heat(o, VOLLW), '', '', 2)}</span></span></button>${mit ? leerB('pri') : ''}</div>`;
}
PAGES.train = () => (S.w ? vLive() : vStart());
