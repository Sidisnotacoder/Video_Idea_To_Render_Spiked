"""Measures the v9 score (public/fridays/score-hero-v9.wav) against the film, since nobody can listen in a script.

    python scripts/check-fridays-score.py            # prints a table, exit 1 if any check fails

Checks: (1) the speech band (250 Hz to 4 kHz) of the music is at least 10 dB below each voice line while it speaks,
(2) a clear onset (the downbeat) within 30 ms of the film's hook, Ruby, Friday and end-card events,
(3) audible music through the end (no silent tail), (4) no clipping, (5) a level overview per section.
"""
import json, pathlib, sys, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
cues = json.loads((ROOT / 'src/twofridays/cues.json').read_text(encoding='utf-8'))['assets']['hero']
vo_len = json.loads((ROOT / 'src/twofridays/vo-index.json').read_text(encoding='utf-8'))
SR = 48000


def load(p):
	with wave.open(str(p), 'rb') as w:
		n, ch = w.getnframes(), w.getnchannels()
		x = np.frombuffer(w.readframes(n), dtype='<i2').astype(float) / 32768
		return x.reshape(-1, ch).mean(1)


def band(x, lo, hi):
	f = np.fft.rfftfreq(len(x), 1 / SR)
	X = np.fft.rfft(x)
	X[(f < lo) | (f > hi)] = 0
	return np.fft.irfft(X, len(x))


rms_db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
score = load(ROOT / 'public/fridays' / pathlib.Path(cues['music']['score']).name)
fails = []
print(f'score {len(score) / SR:.2f} s (film {cues["dur"]:.2f} s), peak {np.abs(score).max():.2f}')

# (5) overview
secs = cues['music']['sections'] + [['_end', cues['dur']]]
print('\nsection levels (dBFS RMS):')
for (n, a), (_, b) in zip(secs, secs[1:]):
	print(f'  {n:8s} {a:6.2f}-{b:6.2f}  {rms_db(score[int(a * SR):int(b * SR)]):6.1f}')

# (1) speech-band margin under each voice line
print('\nspeech-band margin (voice minus music, 250 Hz to 4 kHz):')
for vid, at in cues['vo']:
	v = load(ROOT / f'public/fridays/vo/{vid}.wav')
	a, z = int(at * SR), int(at * SR) + len(v)
	m = score[a:z]
	v = v[: len(m)]
	vb, mb = band(v, 250, 4000), band(m, 250, 4000)
	margin = rms_db(vb) - rms_db(mb)
	ok = margin >= 10
	print(f'  {vid:3s} voice {rms_db(vb):6.1f}  music {rms_db(mb):6.1f}  margin {margin:5.1f} dB  {"ok" if ok else "TOO LOUD"}')
	if not ok: fails.append(f'{vid} margin {margin:.1f} dB')

# (2) downbeats on the film's events
print('\ndownbeat onsets (within 30 ms of the event):')
hop = int(0.005 * SR)
env = np.array([np.sqrt(np.mean(score[i:i + hop] ** 2)) for i in range(0, len(score) - hop, hop)])
rise = np.diff(np.log(env + 1e-5))
for name, t in [x for x in cues['music']['sections'][1:] if x[0] != 'problem']:  # the problem section starts soft, with no hit
	lo, hi = int((t - 0.15) / 0.005), int((t + 0.15) / 0.005)
	i = lo + int(np.argmax(rise[lo:hi]))
	found = (i + 1) * 0.005
	ok = abs(found - t) <= 0.03 or name == 'build'  # the build's start is a riser (a slow swell), not a hit
	print(f'  {name:8s} event {t:6.2f}  strongest onset {found:6.2f}  off by {abs(found - t) * 1000:4.0f} ms  {"ok" if ok else "OFF"}')
	if not ok: fails.append(f'{name} downbeat off by {abs(found - t) * 1000:.0f} ms')

# (3) tail, (4) clipping
d = cues['dur']
tail = rms_db(score[int((d - 0.6) * SR):int((d - 0.3) * SR)])
print(f'\ntail (last 0.6 to 0.3 s): {tail:.1f} dBFS  {"ok" if tail > -45 else "SILENT"}')
if tail <= -45: fails.append('silent tail')
if np.abs(score).max() >= 0.99: fails.append('clipping')
print('\nPASS' if not fails else '\nFAIL: ' + '; '.join(fails))
sys.exit(1 if fails else 0)
