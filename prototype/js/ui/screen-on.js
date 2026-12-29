import { ein } from '../core/settings.js';
import { S } from '../core/store.js';

/* Keep the screen on during a workout. The system releases the lock as soon as the app goes to the background, request it again after that */
export let licht = null;
export async function wach() {
  const an = !!(S.w && !S.w.edit && ein.wach && document.visibilityState == 'visible');
  if (an == !!licht) return;
  if (!an) {
    const l = licht;
    licht = null;
    l.release?.().catch(() => {});
    return;
  }
  licht = {};
  try {
    const l = await navigator.wakeLock.request('screen');
    licht = l;
    l.addEventListener('release', () => {
      if (licht == l) licht = null;
    });
  } catch {
    licht = null;
  }
}
