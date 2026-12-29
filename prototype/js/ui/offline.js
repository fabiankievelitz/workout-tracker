import { LOSE } from '../core/platform.js';

/* Web app: state of loading for use without a network, comes from web-app.mjs. In Safari itself it does not count, the Home Screen loads separately */
export const offl = fertig => {
  const o = window.OFFLINE;
  return !o || LOSE
    ? ''
    : o.von && o.da >= o.von
      ? fertig
        ? 'Offline bereit: Alles ist auf diesem Gerät gespeichert.'
        : ''
      : `Lädt für offline: ${o.von ? Math.floor((o.da / o.von) * 100) : 0} %. Bitte mit Internet geöffnet lassen.`;
};
addEventListener('offlinestand', () =>
  document.querySelectorAll('[data-off]').forEach(e => {
    const t = offl(e.dataset.off);
    if (e.dataset.t != t) {
      e.dataset.t = t;
      e.textContent = t;
    }
  }),
);
