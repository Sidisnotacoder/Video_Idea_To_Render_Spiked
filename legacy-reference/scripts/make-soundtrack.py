"""Original soundtrack + UI foley for the showreel, synthesised with numpy.

96 BPM, A minor (Am-F-C-G, one chord per bar), 12 bars = 30s. Every hit is
read from src/cues.json, the same cue sheet the video's timeline uses, so the
cuts land on the music. Run: python3 scripts/make-soundtrack.py
"""
import json, wave, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
cues = json.loads((ROOT / 'src/cues.json').read_text())
SR = 48000
BPM = cues['bpm']
BEAT = 60 / BPM
TOTAL = cues['beats'] * BEAT
N = int(TOTAL * SR)
rng = np.random.default_rng(7)

def t_of(b): return int(round(b * BEAT * SR))
def tt(sec): return np.arange(int(sec * SR)) / SR

class Bus:
	def __init__(self): self.x = np.zeros((N, 2))
	def add(self, sig, b, gain=1.0, pan=0.0):
		start = t_of(b) if not isinstance(b, int) or True else b
		if start >= N: return
		sig = np.asarray(sig, dtype=float)
		if sig.ndim == 1:
			l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
			sig = np.stack([sig * l, sig * r], 1) * np.sqrt(2)
		end = min(N, start + len(sig))
		self.x[start:end] += sig[: end - start] * gain

def fft_filter(sig, lo=0, hi=None):
	n = len(sig); f = np.fft.rfftfreq(n, 1 / SR); S = np.fft.rfft(sig)
	m = np.ones_like(f)
	if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
	if hi: m *= 1 / (1 + (f / hi) ** 4)
	return np.fft.irfft(S * m, n)

def sweep_noise(dur, f0, f1, q=0.6, chunk=1024):
	n = int(dur * SR); noise = rng.standard_normal(n + chunk); out = np.zeros(n)
	win = np.hanning(chunk * 2)
	for i in range(0, n, chunk):
		p = i / n; fc = f0 * (f1 / f0) ** p
		seg = noise[i:i + chunk * 2]
		if len(seg) < chunk * 2: seg = np.pad(seg, (0, chunk * 2 - len(seg)))
		y = fft_filter(seg, fc * (1 - q / 2), fc * (1 + q)) * win
		e = min(n, i + chunk * 2); out[i:e] += y[: e - i]
	return out / (np.abs(out).max() + 1e-9)

def reverb(sig, secs=1.8, mix=0.3, tone=5000):
	n = int(secs * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 5.5 / secs)[:, None]
	ir[:, 0] = fft_filter(ir[:, 0], hi=tone); ir[:, 1] = fft_filter(ir[:, 1], hi=tone)
	out = np.zeros_like(sig)
	L = len(sig) + n
	for c in range(2):
		y = np.fft.irfft(np.fft.rfft(sig[:, c], L) * np.fft.rfft(ir[:, c], L), L)[: len(sig)]
		out[:, c] = y
	out /= np.abs(out).max() + 1e-9
	return sig + out * mix * (np.abs(sig).max() + 1e-9)

def saw(f, t, voices=1, detune=0.0):
	s = 0
	for v in range(voices):
		d = 1 + detune * (v - (voices - 1) / 2)
		ph = (f * d * t + rng.random()) % 1
		s = s + (2 * ph - 1)
	return s / voices

# ---------- instruments ----------
def kick(gain=1.0):
	t = tt(0.45); f = 45 + 110 * np.exp(-t * 38); ph = 2 * np.pi * np.cumsum(f) / SR
	body = np.sin(ph) * np.exp(-t * 7.5)
	click = rng.standard_normal(len(t)) * np.exp(-t * 400) * 0.25
	return np.tanh((body + click) * 1.6) * gain

def clap():
	t = tt(0.32); n = rng.standard_normal(len(t)); env = np.exp(-t * 18)
	for o in (0.0, 0.011, 0.022): env = env + np.where((t >= o) & (t < o + 0.008), 1.0, 0) * 0.8
	return fft_filter(n * env, 900, 5200) * 0.9

def hat(open_=False):
	t = tt(0.22 if open_ else 0.05); n = rng.standard_normal(len(t))
	return fft_filter(n, 7000) * np.exp(-t * (14 if open_ else 90)) * 0.5

def crash():
	t = tt(2.0); n = rng.standard_normal(len(t))
	return fft_filter(n, 3500) * np.exp(-t * 2.2) * 0.35

def bass_note(f, dur):
	t = tt(dur); env = np.minimum(1, t * 200) * np.exp(-t * 3.5)
	s = np.sin(2 * np.pi * f * t) + 0.35 * np.tanh(3 * saw(f, t))
	return fft_filter(np.tanh(s * 1.2) * env, hi=900)

def pluck(f, dur=0.35):
	t = tt(dur); s = saw(f, t, 2, 0.006) + 0.5 * np.sin(2 * np.pi * f * 2 * t)
	return fft_filter(s * np.exp(-t * 11), hi=3800) * 0.5

def bell(f, dur=2.2):
	t = tt(dur); s = 0
	for ratio, amp, dec in ((1, 1, 2.2), (2.756, 0.5, 3.4), (5.404, 0.28, 5), (8.933, 0.14, 7), (13.34, 0.07, 9)):
		s = s + amp * np.sin(2 * np.pi * f * ratio * t + rng.random()) * np.exp(-t * dec)
	return s * np.minimum(1, t * 800) * 0.4

def impact():
	t = tt(1.4); f = 30 + 50 * np.exp(-t * 4); ph = 2 * np.pi * np.cumsum(f) / SR
	sub = np.sin(ph) * np.exp(-t * 2.4)
	n = fft_filter(rng.standard_normal(len(t)), 200, 3000) * np.exp(-t * 9) * 0.4
	return np.tanh((sub + n) * 1.4) * 0.8

def whoosh(dur=0.5):
	a = sweep_noise(dur * 0.6, 400, 6000); b = sweep_noise(dur * 0.4, 6000, 900)
	s = np.concatenate([a * np.linspace(0, 1, len(a)) ** 2, b * np.linspace(1, 0, len(b)) ** 1.5])
	p = np.linspace(-0.8, 0.8, len(s))
	return np.stack([s * np.cos((p + 1) * np.pi / 4), s * np.sin((p + 1) * np.pi / 4)], 1) * 0.35

def click():
	t = tt(0.03); return (np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 300) + rng.standard_normal(len(t)) * np.exp(-t * 600) * 0.3) * 0.5

def tick(f=2400):
	t = tt(0.02); return np.sin(2 * np.pi * f * t) * np.exp(-t * 400) * 0.35

def pop(base):
	t = tt(0.09); f = base * (1 + 0.8 * np.minimum(1, t / 0.03)); ph = 2 * np.pi * np.cumsum(f) / SR
	return np.sin(ph) * np.exp(-t * 40) * 0.45

def spark():
	t = tt(0.45); imp = (rng.random(len(t)) > 0.996) * rng.standard_normal(len(t)) * np.exp(-t * 7)
	chirp = np.sin(2 * np.pi * np.cumsum(2000 + 5000 * t) / SR) * np.exp(-t * 14) * 0.25
	return fft_filter(imp * 3, 2500) + chirp

def blip():
	f = rng.choice([880, 1175, 1318, 1760, 2349]); t = tt(0.05)
	sq = np.sign(np.sin(2 * np.pi * f * t)); sq = np.round(sq * 4) / 4
	return sq * np.exp(-t * 60) * 0.12

def riser(dur):
	s = sweep_noise(dur, 300, 9000, q=0.5); return s * np.linspace(0, 1, len(s)) ** 2.2 * 0.35

def stab(freqs):
	t = tt(0.8); s = sum(saw(f, t, 3, 0.01) for f in freqs) / len(freqs)
	return fft_filter(s, hi=4200) * np.exp(-t * 4) * 0.7

# ---------- arrangement ----------
drums, bassb, music, fx, verb = Bus(), Bus(), Bus(), Bus(), Bus()
CH = [(55.0, [220, 261.63, 329.63]), (43.65, [174.61, 220, 261.63]), (65.41, [196, 261.63, 329.63]), (49.0, [196, 246.94, 293.66])]
sec = cues['sections']; F = cues['foley']
def in_sec(b, *names): return any(sec[n][0] <= b < sec[n][1] for n in names)
def drop_out(b):  # last 8th before each section change is silent for the drums
	return any(abs(sec[n][0] - b) <= 0.5 and b < sec[n][0] for n in sec if sec[n][0] > 4)

KICK = [0, 1.75, 2.5]  # half-time-ish pattern per bar, in beats
for bar in range(12):
	b0 = bar * 4; root, chord = CH[bar % 4]
	groove = in_sec(b0, 'hook', 'before', 'during', 'after', 'blitz', 'proof')
	if groove:
		for k in KICK:
			if not drop_out(b0 + k): drums.add(kick(), b0 + k, 1.0)
		for c in (1, 3):
			if not drop_out(b0 + c): drums.add(clap(), b0 + c, 0.55); verb.add(clap(), b0 + c, 0.18)
		step = 0.25 if in_sec(b0, 'blitz', 'during', 'proof') else 0.5
		for i in np.arange(0, 4, step):
			if drop_out(b0 + i): continue
			acc = 1.0 if (i % 1) == 0.5 else 0.55
			drums.add(hat(open_=(i % 2 == 1.5)), b0 + i, 0.32 * acc, pan=0.25)
		# bass follows the kick, octave pump in the blitz
		hits = [0, 1.75, 2.5, 3.5] if not in_sec(b0, 'blitz') else list(np.arange(0, 4, 0.5))
		for j, h in enumerate(hits):
			if drop_out(b0 + h): continue
			f = root * (2 if in_sec(b0, 'blitz') and j % 2 else 1)
			bassb.add(bass_note(f, 0.5 if not in_sec(b0, 'blitz') else 0.28), b0 + h, 0.55)
	if in_sec(b0, 'loop'):
		drums.add(kick(), b0, 1.0); drums.add(kick(0.7), b0 + 2.5, 1.0)
		drums.add(clap(), b0 + 3, 0.35); verb.add(clap(), b0 + 3, 0.3)
		bassb.add(bass_note(root, 1.6), b0, 0.5)
	# pad on every bar but the end card's tail
	if bar < 12:
		t = tt(4 * BEAT); s = sum(saw(f, t, 3, 0.008) for f in chord) / 3
		env = np.minimum(1, t / 0.4) * np.minimum(1, (4 * BEAT - t) / 0.3)
		music.add(fft_filter(s, hi=1400 if bar else 700) * env, b0, 0.16 if bar else 0.1)
	# arpeggio in the product sections and the loop
	if in_sec(b0, 'during', 'loop', 'proof', 'blitz'):
		notes = chord + [chord[0] * 2, chord[1] * 2, chord[2] * 2]
		pat = [0, 2, 4, 1, 3, 5, 2, 4]
		for i in range(16):
			b = b0 + i * 0.25; f = notes[pat[i % 8]] * 2
			music.add(pluck(f), b, 0.22, pan=0.35 if i % 2 else -0.35); verb.add(pluck(f), b, 0.08)

# intro: low pad already on bar 0, plus data blips and the riser into the drop
for a, z in F['blips']:
	for b in np.arange(a, z, 0.125):
		if rng.random() < 0.6: fx.add(blip(), float(b), 1.0, pan=float(rng.uniform(-0.7, 0.7)))
fx.add(riser(2.0 * BEAT), 2.0, 0.9)

for b in F['impact']: fx.add(impact(), b, 0.9 if b != 4 else 1.1); drums.add(crash(), b, 0.3 if b in (4, 16, 28, 44) else 0.0)
for b in F['chime']: fx.add(bell(1318.5), b, 0.5); fx.add(bell(1975.5, 1.6), b + 0.02, 0.18); verb.add(bell(1318.5), b, 0.4)
for b in F['whoosh']: fx.add(whoosh(), b, 1.0)
for a, z in F['burst']:
	for b in np.arange(a, z, 0.25): fx.add(tick(2600 if (b * 4) % 2 else 1900), float(b), 0.9)
for a, z in F['typing']:
	b = a
	while b < z:
		fx.add(tick(float(rng.uniform(3000, 4200))) * 0.5, b, 0.6, pan=float(rng.uniform(-0.3, 0.3))); b += float(rng.uniform(0.09, 0.16))
for i, b in enumerate(F['ping']): fx.add(bell(1760 if i % 2 == 0 else 2637, 0.8), b, 0.35); verb.add(bell(1760, 0.8), b, 0.2)
for b in F['click']: fx.add(click(), b, 1.0)
for b in F['spark']: fx.add(spark(), b + 0.02, 0.9); verb.add(spark(), b, 0.3)
for i, b in enumerate(F['pop']): fx.add(pop(620 * 1.26 ** i), b, 1.0)
for a, z in F['blitzTicks']:
	for b in np.arange(a, z, 0.25): fx.add(tick(1800 + 300 * ((b * 4) % 4)), float(b), 0.5, pan=float(rng.uniform(-0.5, 0.5)))
for b in F['final']:
	drums.add(kick(), b, 1.0); drums.add(crash(), b, 0.5); music.add(stab([220, 261.63, 329.63, 440]), b, 0.5); fx.add(impact(), b, 0.7)
# end card: pad swell under the wordmark
t = tt(3.5 * BEAT); s = sum(saw(f, t, 3, 0.01) for f in (110, 220, 261.63, 329.63)) / 4
music.add(fft_filter(s, hi=2200) * np.minimum(1, t / 0.15) * np.exp(-t * 0.6), 44, 0.18)

# sidechain: duck music + bass on every kick
duck = np.ones(N)
for bar in range(12):
	b0 = bar * 4
	if in_sec(b0, 'hook', 'before', 'during', 'after', 'blitz', 'proof', 'loop'):
		for k in KICK:
			s0 = t_of(b0 + k); n = int(0.28 * SR); e = min(N, s0 + n)
			duck[s0:e] = np.minimum(duck[s0:e], 1 - 0.6 * np.exp(-np.arange(e - s0) / SR * 14))

wet = reverb(verb.x, 2.2, 0.9)
mix = drums.x + (bassb.x + music.x) * duck[:, None] + fx.x + wet * 0.5
# hard cut: silence after the final beat's hit gate (b47.5 + 0.35 beat), matching the cut to black
gate = t_of(47.85); mix[gate:] *= np.exp(-np.arange(N - gate) / SR * 60)[:, None]
mix = np.tanh(mix * 1.1)
mix /= np.abs(mix).max() / 0.84
out = ROOT / 'public/soundtrack.wav'
with wave.open(str(out), 'wb') as w:
	w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
	w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', out, f'{TOTAL:.2f}s')
