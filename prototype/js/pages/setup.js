import { MESS } from '../data/labels.js';
import { ago, num } from '../core/format.js';
import { mu, mz } from '../core/units.js';
import { S, save } from '../core/store.js';
import { A, DLG } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $ } from '../ui/dom.js';
import { btn, head } from '../ui/parts.js';
import { open, shut } from '../ui/dialog.js';
import { messSetz } from './body.js';
import { einheitW, ja, pauseW, spracheW, themaW } from './settings.js';

export const START = ['Willkommen', 'Über dich', 'Beim Training'];
export const messW = k => {
  const m = MESS[k],
    x = S[k].at(-1);
  return `<label class="sm mut" for="s${k}" style="display:block;margin-top:14px">${m.n} in ${mu(m.f)}</label><input class="in" id="s${k}" inputmode="decimal" autocomplete="off" value="${x ? num(mz(x[m.f], m.f)) : ''}" style="margin-top:6px">`;
};
Object.assign(DLG, {
  start: ({ n = 0 }) =>
    head(START[n]) +
    `<div class="db"><p class="sm mut">Schritt ${n + 1} von 3</p>${[
      () => `<h2>Sprache</h2>${spracheW()}<h2>Gewicht</h2>${einheitW()}<h2>Aussehen</h2>${themaW()}`,
      () =>
        `${messW('gr')}${messW('bw')}<p class="sm mut" style="margin-top:14px">Beides ist freiwillig. Dein Gewicht zählt beim Volumen von Klimmzügen, Dips, Liegestützen und Ähnlichem mit. Den Verlauf findest du später unter Verlauf, Körper.</p>`,
      () =>
        `<h2>Pause</h2>${pauseW()}<h2>Im Workout</h2>${ja('wach', 'Bildschirm anlassen')}<h2>Du kommst von Strong?</h2><p class="sm mut" style="margin-bottom:10px">In Strong: Einstellungen, Daten exportieren. Die CSV-Datei hier auswählen.</p><input type="file" id="impf" hidden>${btn('impf', 'Strong-Datei auswählen')}`,
    ][
      n
    ]()}</div><div class="df">${btn('stweiter', n < 2 ? 'Weiter' : 'Loslegen', 'pri')}${n < 2 ? btn('stende', 'Überspringen', 'txt', 'style="width:100%;margin-top:6px"') : '<p class="sm mut" style="text-align:center;margin-top:10px">Alles lässt sich später in den Einstellungen ändern.</p>'}</div>`,
});
Object.assign(A, {
  stweiter: () => {
    const n = view.stack.at(-1).n || 0;
    if (n == 1) {
      const alt = { gr: S.gr, bw: S.bw };
      for (const k of ['gr', 'bw']) {
        const v = $('#s' + k).value.trim(),
          x = S[k].at(-1);
        if (v && (!x || v != num(mz(x[MESS[k].f], MESS[k].f))) && !messSetz(k, ago(0), v, ago(0))) {
          Object.assign(S, alt);
          $('#s' + k).focus();
          return;
        }
      }
      save();
    }
    $('#toast').hidden = true;
    n < 2 ? open('start', { n: n + 1 }) : shut();
  },
  stende: () => shut(),
});
