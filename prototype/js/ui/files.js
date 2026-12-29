import { isoDate, daysAgo } from '../core/format.js';
import { REMIND } from '../core/backup.js';
import { settings } from '../core/settings.js';
import { state, damaged, save } from '../core/store.js';
import { IOS, NATIVE_TIMER } from '../core/platform.js';
import { redraw } from './page.js';
import { ACTIONS } from './registry.js';
import { showToast } from './toast.js';

/* Returns true if the file was saved or passed on, not if it was canceled */
export async function saveFile(name, data, label) {
  if (NATIVE_TIMER)
    try {
      const x = await window.Capacitor.Plugins.Export.save({ name, data });
      if (x.saved) showToast(label + ' gespeichert');
      return !!x.saved;
    } catch (e) {
      showToast(label + ' nicht gespeichert: ' + (e.message || e));
    }
  else {
    if (IOS)
      try {
        const f = new File([data], name, { type: name.endsWith('.json') ? 'application/json' : 'text/plain' });
        if (navigator.canShare?.({ files: [f] })) {
          await navigator.share({ files: [f] });
          showToast(label + ' weitergegeben');
          return true;
        }
      } catch (e) {
        if (e.name == 'AbortError') return;
      } /* Share menu, including "Save to Files" */
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
    showToast(label + ' gespeichert');
    return true;
  }
}
Object.assign(ACTIONS, {
  export: async () => {
    const d = isoDate(new Date());
    if (!(await saveFile(`workout-tracker-${d}.json`, JSON.stringify(state, null, 1), 'Export'))) return;
    settings.export = d;
    save();
    redraw();
  },
  spaeter: () => {
    settings.spaeter = daysAgo(-REMIND.pause);
    save();
    redraw();
  },
  defex: () => saveFile(`workout-tracker-defekt-${isoDate(new Date())}.txt`, damaged, 'Kopie'),
});
