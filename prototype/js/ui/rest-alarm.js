import { settings } from '../core/settings.js';
import { EN } from '../core/language.js';
import { rest } from '../core/store.js';
import { NATIVE_TIMER } from '../core/platform.js';
import { ACTIONS } from './registry.js';
import { view } from './view.js';
import { renderDialog } from './dialog.js';
import { showToast } from './toast.js';

export let nativeEnd = null;
export function syncTimer() {
  const end = rest && rest.end > Date.now() ? rest.end : null;
  if (!NATIVE_TIMER || end === nativeEnd || (!end && rest)) return;
  nativeEnd = end;
  (end
    ? NATIVE_TIMER.start({ endAt: end, englisch: !!EN, glocke: settings.glocke, impuls: settings.impuls })
    : NATIVE_TIMER.cancel()
  ).catch(e => showToast('Pausen-Alarm nicht verfügbar: ' + (e.message || e)));
}
/* Notifications: the question comes once, when the first rest is running. alarmsBlocked = Android shows none, then the timer shows the way there */
export let alarmsBlocked = false;
export async function checkAlarm(mayAsk) {
  if (!NATIVE_TIMER) return;
  try {
    let { notifications: an, neu } = await NATIVE_TIMER.check();
    if (!an && mayAsk && neu) {
      an = (await NATIVE_TIMER.prepare()).notifications;
      if (an) {
        nativeEnd = null;
        syncTimer();
      }
    }
    if (alarmsBlocked == an) {
      alarmsBlocked = !an;
      if (view.stack.at(-1)?.t == 'timer') renderDialog();
    }
  } catch {}
}
Object.assign(ACTIONS, {
  notif: () => NATIVE_TIMER?.openSettings(),
});
export const setNativeEnd = v => {
  nativeEnd = v;
  return v;
};
