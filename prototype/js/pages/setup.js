import { MEASUREMENTS } from '../data/labels.js';
import { daysAgo, formatNumber } from '../core/format.js';
import { shownUnit, toShown } from '../core/units.js';
import { state, save } from '../core/store.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $ } from '../ui/dom.js';
import { button, dialogHead } from '../ui/parts.js';
import { openDialog, closeDialogs } from '../ui/dialog.js';
import { setMeasure } from './body.js';
import { unitChoice, checkboxRow, restChoice, languageChoice, themeChoice } from './settings.js';

export const SETUP_STEPS = ['Willkommen', 'Über dich', 'Beim Training'];
export const measureInput = k => {
  const m = MEASUREMENTS[k],
    x = state[k].at(-1);
  return `<label class="sm mut" for="s${k}" style="display:block;margin-top:14px">${m.n} in ${shownUnit(m.f)}</label><input class="in" id="s${k}" inputmode="decimal" autocomplete="off" value="${x ? formatNumber(toShown(x[m.f], m.f)) : ''}" style="margin-top:6px">`;
};
Object.assign(DIALOGS, {
  start: ({ n = 0 }) =>
    dialogHead(SETUP_STEPS[n]) +
    `<div class="db"><p class="sm mut">Schritt ${n + 1} von 3</p>${[
      () => `<h2>Sprache</h2>${languageChoice()}<h2>Gewicht</h2>${unitChoice()}<h2>Aussehen</h2>${themeChoice()}`,
      () =>
        `${measureInput('gr')}${measureInput('bw')}<p class="sm mut" style="margin-top:14px">Beides ist freiwillig. Dein Gewicht zählt beim Volumen von Klimmzügen, Dips, Liegestützen und Ähnlichem mit. Den Verlauf findest du später unter Verlauf, Körper.</p>`,
      () =>
        `<h2>Pause</h2>${restChoice()}<h2>Im Workout</h2>${checkboxRow('wach', 'Bildschirm anlassen')}<h2>Du kommst von Strong?</h2><p class="sm mut" style="margin-bottom:10px">In Strong: Einstellungen, Daten exportieren. Die CSV-Datei hier auswählen.</p><input type="file" id="impf" hidden>${button('impf', 'Strong-Datei auswählen')}`,
    ][
      n
    ]()}</div><div class="df">${button('stweiter', n < 2 ? 'Weiter' : 'Loslegen', 'pri')}${n < 2 ? button('stende', 'Überspringen', 'txt', 'style="width:100%;margin-top:6px"') : '<p class="sm mut" style="text-align:center;margin-top:10px">Alles lässt sich später in den Einstellungen ändern.</p>'}</div>`,
});
Object.assign(ACTIONS, {
  stweiter: () => {
    const n = view.stack.at(-1).n || 0;
    if (n == 1) {
      const before = { gr: state.gr, bw: state.bw };
      for (const k of ['gr', 'bw']) {
        const v = $('#s' + k).value.trim(),
          x = state[k].at(-1);
        if (
          v &&
          (!x || v != formatNumber(toShown(x[MEASUREMENTS[k].f], MEASUREMENTS[k].f))) &&
          !setMeasure(k, daysAgo(0), v, daysAgo(0))
        ) {
          Object.assign(state, before);
          $('#s' + k).focus();
          return;
        }
      }
      save();
    }
    $('#toast').hidden = true;
    n < 2 ? openDialog('start', { n: n + 1 }) : closeDialogs();
  },
  stende: () => closeDialogs(),
});
