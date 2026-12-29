import { IOS_BROWSER } from '../core/platform.js';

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
