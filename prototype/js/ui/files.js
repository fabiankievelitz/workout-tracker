import { isoDate } from '../core/format.js';
import { state, damaged } from '../core/store.js';
import { IOS, NATIVE_TIMER } from '../core/platform.js';
import { ACTIONS } from './registry.js';
import { showToast } from './toast.js';

export async function saveFile(name, data, label) {
  if (NATIVE_TIMER)
    try {
      const x = await window.Capacitor.Plugins.Export.save({ name, data });
      if (x.saved) showToast(label + ' gespeichert');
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
          return;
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
  }
}
Object.assign(ACTIONS, {
  export: () => saveFile(`workout-tracker-${isoDate(new Date())}.json`, JSON.stringify(state, null, 1), 'Export'),
  defex: () => saveFile(`workout-tracker-defekt-${isoDate(new Date())}.txt`, damaged, 'Kopie'),
});
