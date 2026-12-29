import { settings } from '../core/settings.js';
import { state } from '../core/store.js';

/* Keep the screen on during a workout. The system releases the lock as soon as the app goes to the background, request it again after that */
export let wakeLock = null;
export async function keepAwake() {
  const an = !!(state.w && !state.w.edit && settings.wach && document.visibilityState == 'visible');
  if (an == !!wakeLock) return;
  if (!an) {
    const l = wakeLock;
    wakeLock = null;
    l.release?.().catch(() => {});
    return;
  }
  wakeLock = {};
  try {
    const l = await navigator.wakeLock.request('screen');
    wakeLock = l;
    l.addEventListener('release', () => {
      if (wakeLock == l) wakeLock = null;
    });
  } catch {
    wakeLock = null;
  }
}
