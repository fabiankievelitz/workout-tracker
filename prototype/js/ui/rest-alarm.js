import { ein } from '../core/settings.js';
import { EN } from '../core/language.js';
import { rest } from '../core/store.js';
import { TIMER } from '../core/platform.js';
import { A } from './registry.js';
import { view } from './view.js';
import { sheet } from './dialog.js';
import { toast } from './toast.js';

export let timerEnd = null;
export function syncTimer() {
  const end = rest && rest.end > Date.now() ? rest.end : null;
  if (!TIMER || end === timerEnd || (!end && rest)) return;
  timerEnd = end;
  (end ? TIMER.start({ endAt: end, englisch: !!EN, glocke: ein.glocke, impuls: ein.impuls }) : TIMER.cancel()).catch(
    e => toast('Pausen-Alarm nicht verfügbar: ' + (e.message || e)),
  );
}
/* Notifications: the question comes once, when the first rest is running. still = Android shows none, then the timer shows the way there */
export let still = false;
export async function alarm(frag) {
  if (!TIMER) return;
  try {
    let { notifications: an, neu } = await TIMER.check();
    if (!an && frag && neu) {
      an = (await TIMER.prepare()).notifications;
      if (an) {
        timerEnd = null;
        syncTimer();
      }
    }
    if (still == an) {
      still = !an;
      if (view.stack.at(-1)?.t == 'timer') sheet();
    }
  } catch {}
}
Object.assign(A, {
  notif: () => TIMER?.openSettings(),
});
export const setTimerEnd = v => {
  timerEnd = v;
  return v;
};
