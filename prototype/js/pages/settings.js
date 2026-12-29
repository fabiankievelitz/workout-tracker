import { NEU, VERSION } from '../data/release.js';
import { ein } from '../core/settings.js';
import { EN } from '../core/language.js';
import { esc, mmss, nW, num } from '../core/format.js';
import { KG, LB } from '../core/units.js';
import { KEYD, S, defekt, save, setDefekt, setRest, setS, zurueck } from '../core/store.js';
import { ART, hab } from '../core/equipment.js';
import { TIMER } from '../core/platform.js';
import { A, DLG } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $, D } from '../ui/dom.js';
import { btn, chipW, head } from '../ui/parts.js';
import { thema } from '../ui/theme.js';
import { offl } from '../ui/offline.js';
import { open, sheet, shut } from '../ui/dialog.js';
import { toast } from '../ui/toast.js';
import { render } from '../ui/page.js';
import { gSetz, geraetW } from '../ui/number-pad.js';
import { PZ } from './workout.js';

export const ja = (k, l) =>
  `<label class="row" style="min-height:48px"><input type="checkbox" data-ein="${k}" ${ein[k] ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--ac)">${l}</label>`;
export const spracheW = () =>
  chipW(
    'ein:lang:',
    [
      ['auto', 'System'],
      ['de', 'Deutsch'],
      ['en', 'English'],
    ],
    ein.lang,
  );
export const themaW = () =>
  chipW(
    'ein:theme:',
    [
      ['auto', 'System'],
      ['light', 'Hell'],
      ['dark', 'Dunkel'],
    ],
    ein.theme,
  );
export const einheitW = () =>
  chipW(
    'ein:einheit:',
    [
      ['kg', 'Kilogramm'],
      ['lb', 'Pfund (lb)'],
    ],
    ein.einheit,
  );
export const pauseW = () =>
  `<label class="sm mut" for="ep">Pause, wenn für die Übung nichts eingestellt ist</label><select class="in" id="ep" data-ein="pause" style="margin:6px 0">${PZ.map(p => `<option value="${p}" ${p == ein.pause ? 'selected' : ''}>${p ? mmss(p) : 'Aus'}</option>`).join('')}</select><p class="sm mut">Halteübungen bleiben bei 1:00, Cardio ohne Pause.</p>${ja('glocke', 'Glocke am Ende der Pause')}${TIMER || navigator.vibrate ? ja('impuls', 'Vibration am Ende der Pause') : ''}`;
Object.assign(DLG, {
  opt: () => {
    return (
      head('Einstellungen') +
      `<div class="db"><h2 style="margin-top:6px">Sprache</h2>${spracheW()}
 <h2>Gewicht</h2>${einheitW()}
 <h2>Meine Geräte</h2><p class="sm mut" style="margin-bottom:10px">Scheiben, Stangen, Kurzhanteln, Kettlebells, Medizinbälle und Bänder, die du hast.</p>${btn('geraet', 'Gewichte auswählen', 'sec', 'style="width:100%"')}
 <h2>Aussehen</h2>${themaW()}
 <h2>Pause</h2>${pauseW()}
 <h2>Im Workout</h2>${ja('wach', 'Bildschirm anlassen')}
 <h2>Daten</h2><div class="row wrap">${btn('export', 'Export speichern')}${btn('impf', 'Export einlesen')}${btn('leeren', 'Alles löschen')}</div><p class="sm mut" style="margin-top:10px">Der Export ist deine Sicherung. Beim Einlesen kommt dazu, was hier fehlt, Vorhandenes bleibt unverändert.</p>${TIMER ? '<p class="sm mut" style="margin-top:8px">Android sichert deine Daten zusätzlich verschlüsselt im Google-Konto, wenn die Sicherung am Handy eingeschaltet ist und eine Displaysperre eingerichtet ist.</p>' : '<p class="sm mut" style="margin-top:8px">Deine Daten liegen nur auf diesem Gerät. Speichere regelmäßig einen Export.</p>'}<p class="sm mut" data-off="1" style="margin-top:8px">${offl(1)}</p>
 <h2>Aus anderer App übernehmen</h2><p class="sm mut" style="margin-bottom:10px">Strong: Einstellungen, Daten exportieren. Die CSV-Datei hier auswählen, vor dem Speichern siehst du, was übernommen wird.</p><input type="file" id="impf" hidden>${btn('impf', 'Strong-Datei auswählen')}
 <h2>Über die App</h2><p>Version ${VERSION || '–'}</p>${NEU.length ? btn('neu', 'Was ist neu', 'sec', 'style="width:100%;margin:10px 0 14px"') : ''}<p class="sm mut">Figur: Muskeln nach Z-Anatomy, The open source atlas of anatomy (CC BY-SA 4.0) und BodyParts3D, The Database Center for Life Science (CC BY-SA 2.1 Japan), angepasst. Körper aus MakeHuman (CC0).</p>${btn('ki', 'Hinweis zu KI', 'sec', 'style="width:100%;margin-top:14px"')}${btn('liz', 'Lizenzen', 'sec', 'style="width:100%;margin-top:10px"')}</div>`
    );
  },
  geraet: () =>
    head('Meine Geräte') +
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
          `<h2>${ART[a].n}</h2>${t ? `<p class="sm mut" style="margin-bottom:10px">${t}</p>` : ''}${geraetW(a)}`,
      )
      .join(
        '',
      )}<p class="sm mut" style="margin-top:18px">Außer bei Scheiben und Stangen springen Plus und Minus zum nächsten Gewicht, das du hast. Auch Steigerungen, Aufwärm- und Drop-Sätze richten sich danach. Ohne Eintrag ist jedes Gewicht möglich, und eintippen kannst du immer alles.</p></div>`,
  neu: () =>
    head('Was ist neu') +
    `<div class="db">${NEU.map(([v, en, de], i) => `<h2${i ? '' : ' style="margin-top:6px"'}>Version ${v}</h2><ul translate="no">${(EN ? en : de).map(x => `<li style="margin-top:6px">${esc(x)}</li>`).join('')}</ul>`).join('')}</div>`,
  liz: ({ txt }) =>
    head('Lizenzen') +
    `<div class="db"><p class="sm" translate="no" style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:8px">${esc(txt)}</p></div>`,
  ki: () =>
    head('Hinweis zu KI') +
    `<div class="db"><p style="margin-top:8px">Diese App ist mit Hilfe von KI (Claude von Anthropic) entstanden. Idee, Vorgaben und Auswahl kommen von einem Menschen.</p><h2>Mit KI gemacht</h2><ul style="padding-left:20px"><li style="margin-top:6px">Programmcode und Gestaltung der App</li><li style="margin-top:6px">Texte zu den Übungen, auch Tipps, Steigerungen und die englische Übersetzung</li><li style="margin-top:6px">Fertige Pläne und Vorschläge für Übungen</li><li style="margin-top:6px">Zuordnung der Muskeln zu den Übungen und wie viel ein Satz jeweils zählt</li><li style="margin-top:6px">Haltungen und Bewegungen der Figur. Die Bilder sind aus einem 3D-Modell berechnet, nicht von einem Bildgenerator erzeugt</li></ul><h2>Nicht mit KI gemacht</h2><p style="margin-top:8px">Muskeln, Knochen und Körper der Figur stammen aus den offenen Modellen, die unter "Über die App" genannt sind. Sie wurden mit KI-Hilfe angepasst.</p><h2>Bitte beachten</h2><p style="margin-top:8px">Die KI hat für die Übungen Studien und Fachquellen ausgewertet. Trainer oder Ärzte haben die Inhalte nicht geprüft, Fehler sind möglich.</p><p style="margin-top:8px">Die App ersetzt keine medizinische Beratung. Bei Schmerzen aufhören und bei Beschwerden ärztlich abklären lassen.</p><p style="margin-top:8px">In der App selbst läuft keine KI.</p></div>`,
  leeren: () => {
    const n = S.hist.length;
    return (
      head('Alles löschen?') +
      `<div class="db"><p>${n ? nW(n) + ' und alle' : 'Alle'} Einträge zu Körpergewicht und Größe werden gelöscht.${S.w ? ' Auch das laufende Workout.' : ''}</p><p class="sm mut" style="margin-top:8px">Eigene Übungen, Pläne, Vorlagen, Pausenzeiten und Einstellungen bleiben.</p></div><div class="df">${btn('empty', n ? nW(n) + ' löschen' : 'Einträge löschen', 'pri', 'style="background:var(--del);color:light-dark(#fff,#1c0705)"')}${btn('export', 'Vorher Export speichern', 'txt', 'style="width:100%;margin-top:6px"')}</div>`
    );
  },
});
Object.assign(A, {
  geraet: () => open('geraet'),
  gt: (a, p) => {
    const L = hab(a),
      da = L.includes(+p);
    gSetz(a, da ? L.filter(x => x != p) : L.concat(+p));
    if (da && !ART[a].std.includes(+p)) toast(`${num(+p)} ${KG} entfernt`, () => gSetz(a, hab(a).concat(+p)));
  },
  gadd: a => {
    const z = i => parseFloat($('#g' + i)?.value.replace(',', '.')),
      v = z(a),
      b = z('bis'),
      t = z('st'),
      ok = x => x >= 0.25 && x <= 200 && Number.isInteger(x * 4),
      N = [v];
    if (!ok(v) || (!isNaN(b) && (!ok(b) || b < v)) || (!isNaN(t) && !ok(t))) {
      toast(`Bitte Gewichte von ${num(0.25)} bis 200 in Schritten von ${num(0.25)} eingeben`);
      $('#g' + a).focus();
      return;
    }
    if (b > v) for (let x = v + (t || (LB ? 5 : 2)); x <= b && N.length < 100; x += t || (LB ? 5 : 2)) N.push(x);
    gSetz(a, [...new Set(hab(a).concat(N))]);
  },
  opt: () => open('opt'),
  /* The language is part of names and numbers, so the page reloads for it and opens the settings again */
  ein: (k, v) => {
    if (ein[k] == v) return;
    ein[k] = v;
    save();
    if (k == 'lang' || k == 'einheit') {
      if (!view.einr)
        try {
          sessionStorage.setItem('opt', 1);
        } catch {}
      location.reload();
      return;
    }
    thema();
    const y = D.querySelector('.db').scrollTop;
    render();
    sheet();
    D.querySelector('.db').scrollTop = y;
  },
  ki: () => open('ki'),
  liz: () =>
    fetch('licenses.txt')
      .then(r => (r.ok ? r.text() : Promise.reject()))
      .then(txt => open('liz', { txt }))
      .catch(() => toast('Lizenzen konnten nicht geladen werden')),
  neu: () => open('neu'),
  defweg: () => {
    const b = defekt;
    localStorage.removeItem(KEYD);
    setDefekt(null);
    render();
    toast('Kopie gelöscht', () => {
      localStorage.setItem(KEYD, b);
      setDefekt(b);
    });
  },
  leeren: () => open('leeren'),
  empty: () => {
    ein.fertig = true;
    const b = S;
    setS({
      hist: [],
      own: S.own,
      bw: [],
      gr: [],
      rest: S.rest,
      uni: S.uni,
      per: S.per,
      pl: S.pl,
      akt: S.akt,
      vl: S.vl,
      w: null,
    });
    setRest(null);
    view.sel = null;
    shut();
    render();
    toast('Alles gelöscht', zurueck(b));
  },
});
