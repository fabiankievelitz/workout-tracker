import { ein } from '../core/settings.js';
import { rest } from '../core/store.js';
import { TIMER } from '../core/platform.js';

export let ac = null;
/* Browsers only allow sound after a tap, and the iPhone stops it once the app was in the background.
 Not in the Android app: RestBell rings there, and an open audio channel would count as playing music */
export function ton() {
  if (TIMER) return;
  try {
    ac = ac || new (window.AudioContext || webkitAudioContext)();
    if (ac.state != 'running') ac.resume().catch(() => {});
  } catch {}
}
if (!TIMER) {
  document.addEventListener('click', () => {
    if (rest) ton();
  });
  document.addEventListener('visibilitychange', () => {
    if (rest && ac && document.visibilityState == 'visible') ton();
  });
}
/* Bell in the browser. In the app the system plays the same bell, also on a locked phone */
export function beep() {
  if (TIMER) return;
  if (ein.impuls) navigator.vibrate?.(450);
  if (!ein.glocke) return;
  try {
    const n = ac.currentTime;
    for (const [s, l] of [
      [0, 0.85],
      [0.24, 1],
    ])
      [
        [1, 1, 4.2],
        [1.006, 0.5, 4.2],
        [2.03, 0.55, 5.5],
        [2.74, 0.45, 7],
        [4.12, 0.25, 10],
        [5.43, 0.14, 15],
      ].forEach(([f, v, d]) => {
        const o = ac.createOscillator(),
          g = ac.createGain(),
          a = n + s,
          e = s ? a + 6 / d : n + 0.24;
        o.frequency.value = 940 * f;
        g.gain.setValueAtTime(0.15 * v * l, a);
        g.gain.exponentialRampToValueAtTime(0.15 * v * l * Math.exp(-d * (e - a)), e);
        o.connect(g).connect(ac.destination);
        o.start(a);
        o.stop(e);
      });
  } catch {}
}
