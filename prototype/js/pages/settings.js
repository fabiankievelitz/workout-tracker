import { NOTES, VERSION } from '../data/release.js';
import { FOCUS_GROUPS, GOALS, SPLITS } from '../data/goals.js';
import { settings } from '../core/settings.js';
import { focusGroups, goal, split } from '../core/goals.js';
import { EN } from '../core/language.js';
import { formatDate, escapeHtml, formatTime, workoutCount, formatNumber } from '../core/format.js';
import { KG, LB } from '../core/units.js';
import { DAMAGED_KEY, state, damaged, save, setDamaged, setRest, setState, restoreState } from '../core/store.js';
import { GEAR_KINDS, ownedWeights } from '../core/equipment.js';
import { NATIVE_TIMER } from '../core/platform.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $, dialogEl } from '../ui/dom.js';
import { button, chipChoice, dialogHead, listRow } from '../ui/parts.js';
import { applyTheme } from '../ui/theme.js';
import { offlineText, updateTip } from '../ui/offline.js';
import { openDialog, renderDialog, closeDialogs } from '../ui/dialog.js';
import { showToast } from '../ui/toast.js';
import { redraw, render } from '../ui/page.js';
import { REST_CHOICES } from './workout.js';

/* Selection of a list. Dumbbells can be entered as a series, from, to, step */
const gearChoice = a => {
  const L = ownedWeights(a),
    A = GEAR_KINDS[a],
    f = (id, t) =>
      `<input class="in" id="g${id}" inputmode="decimal" autocomplete="off" placeholder="${t}" aria-label="${A.n}: ${t}" style="min-width:0${a == 'kh' ? ';padding:0 8px' : ''}">`;
  return `<div class="chips wrapc">${[...new Set(A.std.concat(L))]
    .sort((x, y) => (A.ab ? y - x : x - y))
    .map(p => button(`gt:${a}:${p}`, formatNumber(p), 'chip', `aria-pressed="${L.includes(p)}"`))
    .join(
      '',
    )}</div><div class="row" style="gap:8px;margin-top:4px">${a == 'kh' ? f(a, 'von') + f('bis', 'bis') + f('st', 'Schritt') : f(a, 'Andere in ' + KG)}${button('gadd:' + a, 'Hinzufügen', 'sec')}</div>`;
};
const setGear = (a, n) => {
  settings[a + KG] = n;
  save();
  if (!view.stack.length) return;
  const y = dialogEl.querySelector('.db').scrollTop;
  renderDialog();
  dialogEl.querySelector('.db').scrollTop = y;
};
export const checkboxRow = (k, l) =>
  `<label class="row" style="min-height:48px"><input type="checkbox" data-ein="${k}" ${settings[k] ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--ac)">${l}</label>`;
const LANGUAGES = [
  ['auto', 'System'],
  ['de', 'Deutsch'],
  ['en', 'English'],
];
const THEMES = [
  ['auto', 'System'],
  ['light', 'Hell'],
  ['dark', 'Dunkel'],
];
const UNITS = [
  ['kg', 'Kilogramm'],
  ['lb', 'Pfund (lb)'],
];
export const languageChoice = () => chipChoice('ein:lang:', LANGUAGES, settings.lang);
const nameLanguage = (k, l) =>
  `<h2>${l}</h2>${chipChoice(
    `ein:${k}:`,
    [
      ['app', 'Wie die App'],
      ['de', 'Deutsch'],
      ['en', 'English'],
    ],
    settings[k],
  )}`;
export const themeChoice = () => chipChoice('ein:theme:', THEMES, settings.theme);
export const unitChoice = () => chipChoice('ein:einheit:', UNITS, settings.einheit);
export const restChoice = () =>
  `<label class="sm mut" for="ep">Pause, wenn für die Übung nichts eingestellt ist</label><select class="in" id="ep" data-ein="pause" style="margin:6px 0">${REST_CHOICES.map(p => `<option value="${p}" ${p == settings.pause ? 'selected' : ''}>${p ? formatTime(p) : 'Aus'}</option>`).join('')}</select><p class="sm mut">Halteübungen bleiben bei 1:00, Cardio ohne Pause.</p>${checkboxRow('glocke', 'Glocke am Ende der Pause')}${NATIVE_TIMER || navigator.vibrate ? checkboxRow('impuls', 'Vibration am Ende der Pause') : ''}`;
const names = o => Object.entries(o).map(([k, x]) => [k, x.n]);
/* What is chosen, below the name of each submenu. One element per value, so that each is translated */
const values = (...L) => L.map(x => `<span>${x}</span>`).join(' · ');
const nameOf = (L, k) => L.find(x => x[0] == k)?.[1] ?? L[0][1];
const goalText = () => values(goal().n, split().n, ...focusGroups().map(k => FOCUS_GROUPS[k][0]));
const gearText = () =>
  values(
    ...Object.keys(GEAR_KINDS)
      .filter(a => ownedWeights(a).length)
      .map(a => GEAR_KINDS[a].n),
  );
const restText = () =>
  values(
    settings.pause ? `Pause ${formatTime(settings.pause)}` : 'Keine Pause',
    settings.wach ? 'Bildschirm bleibt an' : 'Bildschirm geht aus',
  );
const languageText = () =>
  values(
    nameOf(LANGUAGES, settings.lang),
    ...(settings.langUe != 'app' || settings.langMu != 'app' ? ['Namen eigens gewählt'] : []),
  );
Object.assign(DIALOGS, {
  ziele: () =>
    dialogHead('Meine Ziele') +
    `<div class="db"><p class="sm mut">Die Ziele ändern nur, was beim Hinzufügen oben steht. Auswählen kannst du immer alles.</p>
 <h2>Ziel</h2>${chipChoice('ein:ziel:', names(GOALS), settings.ziel)}<p class="sm mut" style="margin-top:8px">${
   {
     muskel: 'Große Übungen zuerst, danach kleine für Muskeln, die diese Woche noch fehlen.',
     kraft: 'Bis zum Schluss große Übungen, und öfter die, die du immer machst.',
     fit: 'Weniger Sätze je Muskel und Woche genügen, dafür kommen alle Muskeln dran.',
   }[settings.ziel]
 }</p>
 <h2>Aufteilung</h2>${chipChoice('ein:split:', names(SPLITS), settings.split)}${split().days?.length > 1 ? '<p class="sm mut" style="margin-top:8px">Empfohlen wird der Teil, der am längsten her ist. Beginnst du mit einem anderen, richtet sich der Rest danach.</p>' : ''}
 <h2>Schwerpunkte</h2><p class="sm mut" style="margin-bottom:10px">Diese Muskeln kommen öfter dran. Ohne Auswahl zählen alle gleich.</p><div class="chips wrapc">${Object.entries(
   FOCUS_GROUPS,
 )
   .map(([k, [n]]) => button('fokus:' + k, n, 'chip', `aria-pressed="${focusGroups().includes(k)}"`))
   .join('')}</div></div>`,
  opt: () =>
    dialogHead('Einstellungen') +
    `<div class="db">${updateTip()}${[
      ['ziele', 'Meine Ziele', goalText()],
      ['geraet', 'Meine Geräte', gearText()],
      ['beim', 'Beim Training', restText()],
      ['sprache', 'Sprache', languageText()],
      ['anzeige', 'Einheit und Aussehen', values(nameOf(UNITS, settings.einheit), nameOf(THEMES, settings.theme))],
      [
        'daten',
        'Daten',
        settings.export
          ? `Letzter Export: ${formatDate(settings.export, { day: 'numeric', month: 'long', year: 'numeric' })}`
          : 'Sichern, einlesen, löschen',
      ],
      ['ueber', 'Über die App', `Version ${VERSION || '–'}`],
    ]
      .map(x => listRow(...x))
      .join('')}</div>`,
  beim: () =>
    dialogHead('Beim Training') +
    `<div class="db"><h2 style="margin-top:6px">Pause</h2>${restChoice()}<h2>Bildschirm</h2>${checkboxRow('wach', 'Bildschirm anlassen')}</div>`,
  sprache: () =>
    dialogHead('Sprache') +
    `<div class="db"><h2 style="margin-top:6px">App</h2>${languageChoice()}${nameLanguage('langUe', 'Namen der Übungen')}${nameLanguage('langMu', 'Namen der Muskeln')}<p class="sm mut" style="margin-top:14px">Die Suche findet immer deutsche und englische Namen.</p></div>`,
  anzeige: () =>
    dialogHead('Einheit und Aussehen') +
    `<div class="db"><h2 style="margin-top:6px">Gewicht</h2>${unitChoice()}<h2>Aussehen</h2>${themeChoice()}</div>`,
  daten: () =>
    dialogHead('Daten') +
    `<div class="db"><h2 style="margin-top:6px">Sicherung</h2><div class="row wrap">${button('export', 'Export speichern')}${button('impf', 'Export einlesen')}</div>${settings.export ? `<p class="sm" style="margin-top:10px">Letzter Export: ${formatDate(settings.export, { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}${checkboxRow('erinnern', 'An den Export erinnern')}<p class="sm mut" style="margin-top:10px">Der Export ist deine Sicherung. Beim Einlesen kommt dazu, was hier fehlt, Vorhandenes bleibt unverändert.</p>${NATIVE_TIMER ? '<p class="sm mut" style="margin-top:8px">Android sichert deine Daten zusätzlich verschlüsselt im Google-Konto, wenn die Sicherung am Handy eingeschaltet ist und eine Displaysperre eingerichtet ist.</p>' : '<p class="sm mut" style="margin-top:8px">Deine Daten liegen nur auf diesem Gerät. Speichere regelmäßig einen Export.</p>'}<p class="sm mut" data-off="1" style="margin-top:8px">${offlineText(1)}</p>
 <h2>Aus anderer App übernehmen</h2><p class="sm mut" style="margin-bottom:10px">Strong: Einstellungen, Daten exportieren. Die CSV-Datei hier auswählen, vor dem Speichern siehst du, was übernommen wird.</p><input type="file" id="impf" hidden>${button('impf', 'Strong-Datei auswählen')}
 <h2>Löschen</h2>${button('leeren', 'Alles löschen')}</div>`,
  ueber: () =>
    dialogHead('Über die App') +
    `<div class="db"><p>Version ${VERSION || '–'}</p>${NOTES.length ? button('neu', 'Was ist neu', 'sec', 'style="width:100%;margin:10px 0 14px"') : ''}<p class="sm mut">Figur: Muskeln nach Z-Anatomy, The open source atlas of anatomy (CC BY-SA 4.0) und BodyParts3D, The Database Center for Life Science (CC BY-SA 2.1 Japan), angepasst. Körper aus MakeHuman (CC0).</p>${button('ki', 'Hinweis zu KI', 'sec', 'style="width:100%;margin-top:14px"')}${button('liz', 'Lizenzen', 'sec', 'style="width:100%;margin-top:10px"')}</div>`,
  geraet: () =>
    dialogHead('Meine Geräte') +
    `<div class="db"><p class="sm mut">Tipp an, was du hast, oder trag es ein. Alles in ${KG}.</p>${[
      ['pl', 'Damit rechnet die Hantel-Taste im Ziffernblock aus, was auf die Stange kommt.'],
      ['ba', 'Welche Stange du nimmst, wählst du dort je Übung.'],
      ['kh', 'Gewicht einer Hantel. Mehrere auf einmal: von 2 bis 30, Schritt 2.'],
      ['kb', ''],
      ['mb', ''],
      [
        'bd',
        'Kraft laut Aufdruck. Steht dort ein Bereich, nimm immer denselben Wert, zum Beispiel die Mitte. Beim Klimmzug zählt das Band als Hilfe, also mit Minus.',
      ],
    ]
      .map(
        ([a, t]) =>
          `<h2>${GEAR_KINDS[a].n}</h2>${t ? `<p class="sm mut" style="margin-bottom:10px">${t}</p>` : ''}${gearChoice(a)}`,
      )
      .join(
        '',
      )}<p class="sm mut" style="margin-top:18px">Außer bei Scheiben und Stangen springen Plus und Minus zum nächsten Gewicht, das du hast. Auch Steigerungen, Aufwärm- und Drop-Sätze richten sich danach. Ohne Eintrag ist jedes Gewicht möglich, und eintippen kannst du immer alles.</p></div>`,
  neu: () =>
    dialogHead('Was ist neu') +
    `<div class="db">${NOTES.map(([v, en, de], i) => `<h2${i ? '' : ' style="margin-top:6px"'}>Version ${v}</h2><ul translate="no">${(EN ? en : de).map(x => `<li style="margin-top:6px">${escapeHtml(x)}</li>`).join('')}</ul>`).join('')}</div>`,
  liz: ({ txt }) =>
    dialogHead('Lizenzen') +
    `<div class="db"><p class="sm" translate="no" style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:8px">${escapeHtml(txt)}</p></div>`,
  ki: () =>
    dialogHead('Hinweis zu KI') +
    `<div class="db"><p style="margin-top:8px">Diese App ist mit Hilfe von KI (Claude von Anthropic) entstanden. Idee, Vorgaben und Auswahl kommen von einem Menschen.</p><h2>Mit KI gemacht</h2><ul style="padding-left:20px"><li style="margin-top:6px">Programmcode und Gestaltung der App</li><li style="margin-top:6px">Texte zu den Übungen, auch Tipps, Steigerungen und die englische Übersetzung</li><li style="margin-top:6px">Fertige Pläne und Vorschläge für Übungen</li><li style="margin-top:6px">Zuordnung der Muskeln zu den Übungen und wie viel ein Satz jeweils zählt</li><li style="margin-top:6px">Haltungen und Bewegungen der Figur. Die Bilder sind aus einem 3D-Modell berechnet, nicht von einem Bildgenerator erzeugt</li></ul><h2>Nicht mit KI gemacht</h2><p style="margin-top:8px">Muskeln, Knochen und Körper der Figur stammen aus den offenen Modellen, die unter "Über die App" genannt sind. Sie wurden mit KI-Hilfe angepasst.</p><h2>Bitte beachten</h2><p style="margin-top:8px">Die KI hat für die Übungen Studien und Fachquellen ausgewertet. Trainer oder Ärzte haben die Inhalte nicht geprüft, Fehler sind möglich.</p><p style="margin-top:8px">Die App ersetzt keine medizinische Beratung. Bei Schmerzen aufhören und bei Beschwerden ärztlich abklären lassen.</p><p style="margin-top:8px">In der App selbst läuft keine KI.</p></div>`,
  leeren: () => {
    const n = state.hist.length;
    return (
      dialogHead('Alles löschen?') +
      `<div class="db"><p>${n ? workoutCount(n) + ' und alle' : 'Alle'} Einträge zu Körpergewicht und Größe werden gelöscht.${state.w ? ' Auch das laufende Workout.' : ''}</p><p class="sm mut" style="margin-top:8px">Eigene Übungen, Pläne, Vorlagen, Pausenzeiten und Einstellungen bleiben.</p></div><div class="df">${button('empty', n ? workoutCount(n) + ' löschen' : 'Einträge löschen', 'pri', 'style="background:var(--del);color:light-dark(#fff,#1c0705)"')}${button('export', 'Vorher Export speichern', 'txt', 'style="width:100%;margin-top:6px"')}</div>`
    );
  },
});
Object.assign(ACTIONS, {
  geraet: () => openDialog('geraet'),
  gt: (a, p) => {
    const L = ownedWeights(a),
      da = L.includes(+p);
    setGear(a, da ? L.filter(x => x != p) : L.concat(+p));
    if (da && !GEAR_KINDS[a].std.includes(+p))
      showToast(`${formatNumber(+p)} ${KG} entfernt`, () => setGear(a, ownedWeights(a).concat(+p)));
  },
  gadd: a => {
    const z = i => parseFloat($('#g' + i)?.value.replace(',', '.')),
      v = z(a),
      b = z('bis'),
      t = z('st'),
      ok = x => x >= 0.25 && x <= 200 && Number.isInteger(x * 4),
      N = [v];
    if (!ok(v) || (!isNaN(b) && (!ok(b) || b < v)) || (!isNaN(t) && !ok(t))) {
      showToast(`Bitte Gewichte von ${formatNumber(0.25)} bis 200 in Schritten von ${formatNumber(0.25)} eingeben`);
      $('#g' + a).focus();
      return;
    }
    if (b > v) for (let x = v + (t || (LB ? 5 : 2)); x <= b && N.length < 100; x += t || (LB ? 5 : 2)) N.push(x);
    setGear(a, [...new Set(ownedWeights(a).concat(N))]);
  },
  beim: () => openDialog('beim'),
  sprache: () => openDialog('sprache'),
  anzeige: () => openDialog('anzeige'),
  daten: () => openDialog('daten'),
  ueber: () => openDialog('ueber'),
  ziele: () => openDialog('ziele'),
  fokus: k => {
    const L = focusGroups();
    settings.fokus = L.includes(k) ? L.filter(x => x != k) : L.concat(k);
    save();
    redraw();
  },
  opt: () => openDialog('opt'),
  /* The language is part of names and numbers, so the page reloads for it and opens the same dialogs again */
  ein: (k, v) => {
    if (settings[k] == v) return;
    settings[k] = v;
    save();
    if (['lang', 'langUe', 'langMu', 'einheit'].includes(k)) {
      if (!view.setup)
        try {
          sessionStorage.setItem('opt', view.stack.map(s => s.t).join());
        } catch {}
      location.reload();
      return;
    }
    applyTheme();
    const y = dialogEl.querySelector('.db').scrollTop;
    render();
    renderDialog();
    dialogEl.querySelector('.db').scrollTop = y;
  },
  ki: () => openDialog('ki'),
  liz: () => {
    const from = view.stack.at(-1);
    fetch('licenses.txt')
      .then(r => (r.ok ? r.text() : Promise.reject()))
      /* Only if you have not moved on while it was loading */
      .then(txt => view.stack.at(-1) == from && openDialog('liz', { txt }))
      .catch(() => showToast('Lizenzen konnten nicht geladen werden'));
  },
  neu: () => openDialog('neu'),
  defweg: () => {
    const b = damaged;
    localStorage.removeItem(DAMAGED_KEY);
    setDamaged(null);
    render();
    showToast('Kopie gelöscht', () => {
      localStorage.setItem(DAMAGED_KEY, b);
      setDamaged(b);
    });
  },
  leeren: () => openDialog('leeren'),
  empty: () => {
    settings.fertig = true;
    const b = state;
    setState({
      hist: [],
      own: state.own,
      bw: [],
      gr: [],
      rest: state.rest,
      uni: state.uni,
      climb: state.climb,
      per: state.per,
      pl: state.pl,
      akt: state.akt,
      vl: state.vl,
      w: null,
    });
    setRest(null);
    view.selected = null;
    closeDialogs();
    render();
    showToast('Alles gelöscht', restoreState(b));
  },
});
