import { iso } from '../core/format.js';
import { S, defekt } from '../core/store.js';
import { IOS, TIMER } from '../core/platform.js';
import { A } from './registry.js';
import { toast } from './toast.js';

export async function datei(name, data, was) {
  if (TIMER)
    try {
      const x = await window.Capacitor.Plugins.Export.save({ name, data });
      if (x.saved) toast(was + ' gespeichert');
    } catch (e) {
      toast(was + ' nicht gespeichert: ' + (e.message || e));
    }
  else {
    if (IOS)
      try {
        const f = new File([data], name, { type: name.endsWith('.json') ? 'application/json' : 'text/plain' });
        if (navigator.canShare?.({ files: [f] })) {
          await navigator.share({ files: [f] });
          toast(was + ' weitergegeben');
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
    toast(was + ' gespeichert');
  }
}
Object.assign(A, {
  export: () => datei(`workout-tracker-${iso(new Date())}.json`, JSON.stringify(S, null, 1), 'Export'),
  defex: () => datei(`workout-tracker-defekt-${iso(new Date())}.txt`, defekt, 'Kopie'),
});
