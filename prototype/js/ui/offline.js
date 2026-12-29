import { IOS_BROWSER } from '../core/platform.js';
import { save } from '../core/store.js';
import { button } from './parts.js';
import { redraw } from './page.js';
import { ACTIONS } from './registry.js';
import { view } from './view.js';

/* Web app: state of loading for use without a network, comes from web-app.mjs. In Safari itself it does not count, the Home Screen loads separately */
export const offlineText = whenReady => {
  const o = window.OFFLINE;
  return !o || IOS_BROWSER
    ? ''
    : o.von && o.da >= o.von
      ? whenReady
        ? 'Offline bereit: Alles ist auf diesem Gerät gespeichert.'
        : ''
      : `Lädt für offline: ${o.von ? Math.floor((o.da / o.von) * 100) : 0} %. Bitte mit Internet geöffnet lassen.`;
};
addEventListener('offlinestand', () =>
  document.querySelectorAll('[data-off]').forEach(e => {
    const t = offlineText(e.dataset.off);
    if (e.dataset.t != t) {
      e.dataset.t = t;
      e.textContent = t;
    }
  }),
);

/* Web app: a new version is loaded and waits (window.UPDATE from web-app.mjs). It only takes over when tapped or once all tabs are closed.
   The start page and the settings show it, never the running workout */
export const updateTip = () =>
  window.UPDATE
    ? `<div class="tip" style="margin-top:16px"><p class="sm"><b>Neue Version bereit.</b> <span>Deine Einträge bleiben erhalten.</span></p>${button('update', 'Jetzt aktualisieren', 'txt', 'style="padding:0"')}</div>`
    : '';
addEventListener('updatebereit', () => {
  if (!view.stack.length && !view.pad) redraw();
});
ACTIONS.update = () => {
  save();
  window.UPDATE?.();
};
