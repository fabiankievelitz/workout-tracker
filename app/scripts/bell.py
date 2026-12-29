"""Creates the bell at the end of a rest: two short strikes in quick succession, like in a boxing ring.
Usage: python app/scripts/bell.py   beep() in prototype/js/ui/sound.js uses the same partials."""
import wave
from pathlib import Path
import numpy as np

RATE, GRUND, ABSTAND, DAUER, SPITZE = 44100, 940, .24, 1.7, .75
# Multiple of the fundamental, strength, decay per second. Uneven ratios sound metallic, the pair around 1 beats slightly
TEILE = [(1, 1, 4.2), (1.006, .5, 4.2), (2.03, .55, 5.5), (2.74, .45, 7), (4.12, .25, 10), (5.43, .14, 15)]

t = np.arange(int(RATE * DAUER)) / RATE
ton = np.zeros_like(t)
for start, staerke in ((0, .85), (ABSTAND, 1)):
    x = np.clip(t - start, 0, None)
    schlag = sum(v * np.exp(-d * x) * np.sin(2 * np.pi * GRUND * f * x) for f, v, d in TEILE)
    # On the second strike the clapper dampens what is left of the first
    ton = np.where(t < start, ton, ton * np.exp(-25 * x) + staerke * schlag * np.minimum(1, x / .0015))
ton *= np.minimum(1, (DAUER - t) / .15)
ton *= SPITZE / np.abs(ton).max()
ziel = Path(__file__).parent.parent / 'android/app/src/main/res/raw/rest_bell.wav'
with wave.open(str(ziel), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
    w.writeframes((ton * 32767).astype('<i2').tobytes())
