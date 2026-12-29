import { settings } from '../core/settings.js';
import { rest } from '../core/store.js';
import { NATIVE_TIMER } from '../core/platform.js';

export let audio = null;
/* Browsers only allow sound after a tap, and the iPhone stops it once the app was in the background.
 Not in the Android app: RestBell rings there, and an open audio channel would count as playing music */
export function unlockAudio() {
  if (NATIVE_TIMER) return;
  try {
    audio = audio || new (window.AudioContext || webkitAudioContext)();
    if (audio.state != 'running') audio.resume().catch(() => {});
  } catch {}
}
if (!NATIVE_TIMER) {
  document.addEventListener('click', () => {
    if (rest) unlockAudio();
  });
  document.addEventListener('visibilitychange', () => {
    if (rest && audio && document.visibilityState == 'visible') unlockAudio();
  });
}
/* Bell in the browser. In the app the system plays the same bell, also on a locked phone */
export function playBell() {
  if (NATIVE_TIMER) return;
  if (settings.impuls) navigator.vibrate?.(450);
  if (!settings.glocke) return;
  try {
    const n = audio.currentTime;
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
        const o = audio.createOscillator(),
          g = audio.createGain(),
          a = n + s,
          e = s ? a + 6 / d : n + 0.24;
        o.frequency.value = 940 * f;
        g.gain.setValueAtTime(0.15 * v * l, a);
        g.gain.exponentialRampToValueAtTime(0.15 * v * l * Math.exp(-d * (e - a)), e);
        o.connect(g).connect(audio.destination);
        o.start(a);
        o.stop(e);
      });
  } catch {}
}
