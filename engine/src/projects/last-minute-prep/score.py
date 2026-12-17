"""Score + foley for the Last-minute prep film (cues.json). No voice, so nothing is ducked. Both versions (A and B)
share this one score: same beats, same picture timing.

Started from deck-handoff v2 (the approved chill-house bed): a modern chill-house bed at the house 96 BPM. Fmaj9 - Em7 - Dm9 - Cmaj9, one chord per bar; an electric-piano
comp on the off-beats, a warm detuned pad and a sub bass, all pumped by a sidechain envelope on every beat; soft
drums (kick, rimmed clap through reverb, swung hats) from the countdown; a sparse pentatonic top line from card 01;
a drop-out and riser into the end card, then a held chord and the logo impact. Foley: cues.foley.<section> in that
section's seconds; whooshBeats and impactBeat in beats.

    svf score last-minute-prep   ->  engine/public/last-minute-prep/score.wav
"""
import numpy as np

from svf_pipeline.audio import synth
from svf_pipeline.audio.synth import (SR, Bus, bell, clap, click, crash, fft_filter, hat, impact, kick, pop, reverb, riser,
                                      saw, tick, tt, whoosh)

# (root Hz, voicing Hz): Fmaj9, Em7, Dm9, Cmaj9
CH = [
	(87.31, [220.0, 261.63, 329.63, 392.0]),
	(82.41, [196.0, 246.94, 293.66, 329.63]),
	(73.42, [174.61, 220.0, 261.63, 329.63]),
	(65.41, [164.81, 196.0, 246.94, 293.66]),
]
# a two-bar top line on C major pentatonic: (beat in the 8-beat phrase, Hz)
MELODY = [(0, 659.25), (0.75, 783.99), (1.5, 880.0), (2.5, 783.99), (3, 659.25), (4.5, 587.33), (5, 659.25), (6, 523.25)]


def assets(ctx):
	return ['main']


def epiano(f, dur=1.2):
	"""Rhodes-ish tine: a sine with a decaying FM bite, a soft bell partial and a gentle tremolo."""
	t = tt(dur)
	idx = 1.4 * np.exp(-t * 7)
	s = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) + 0.12 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 9)
	env = np.minimum(1, t / 0.004) * np.exp(-t * 2.6)
	return s * env * (1 + 0.08 * np.sin(2 * np.pi * 5.2 * t)) * 0.5


def sub(f, dur):
	t = tt(dur)
	env = np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.05)
	return np.tanh(1.4 * np.sin(2 * np.pi * f * t)) * env


def lead(f, dur=0.9):
	"""A soft glassy pluck for the top line."""
	t = tt(dur)
	s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 6) + 0.15 * saw(f, t, 2, 0.004)
	return fft_filter(s * np.minimum(1, t / 0.006) * np.exp(-t * 4.5), hi=5200) * 0.45


def build(ctx, key):
	cues = ctx.cues
	BEAT = 60 / cues['bpm']
	TOTAL = cues['beats'] * BEAT
	N = int(TOTAL * SR)
	t_of = lambda b: int(round(b * BEAT * SR))

	F = cues['foley']; sec = cues['sections']
	beat = lambda name, s: sec[name][0] + s / BEAT  # section seconds -> beats
	GROOVE = sec['countdown'][0]      # drums and bass come in with the countdown
	foley = lambda kind: [beat(name, s) for name, d in F.items() if isinstance(d, dict) for s in d.get(kind, [])]
	DROP = sec['end'][0] - 2          # everything but the pad drops out two beats before the end card
	END = sec['end'][0]

	pumped, drums, fx, verb = (Bus(N, cues['bpm']) for _ in range(4))

	for bar in range(int(END / 4)):
		b0 = bar * 4; root, chord = CH[bar % 4]
		# pad: detuned saws, the filter opening across the hook
		t = tt(4 * BEAT); s = sum(saw(f, t, 3, 0.01) for f in chord) / 4
		env = np.minimum(1, t / 0.35) * np.minimum(1, (4 * BEAT - t) / 0.3)
		hi = 650 + 900 * min(1, b0 / GROOVE) if b0 < GROOVE else 1700
		pumped.add(fft_filter(s, hi=hi) * env, b0, 0.15)
		verb.add(fft_filter(s, hi=1200) * env, b0, 0.05)
		# electric piano comp: on the one, then pushed off-beats
		for h, g in [(0, 0.5), (1.5, 0.32), (2.5, 0.38), (3.5, 0.26)] if b0 >= 4 else [(0, 0.45)]:
			if b0 + h >= DROP: continue
			for i, f in enumerate(chord):
				pumped.add(epiano(f), b0 + h + i * 0.01, g * 0.16, pan=-0.25 + 0.5 * i / 3)
			verb.add(sum(epiano(f) for f in chord) / 4, b0 + h, g * 0.12)
		if b0 < GROOVE or b0 >= DROP: continue
		# sub bass: the root on the one, a push on the and-of-two
		for h, d in [(0, 1.4), (2.5, 0.9), (3.5, 0.4)]:
			if b0 + h < DROP: pumped.add(sub(root, d * BEAT), b0 + h, 0.42 if h == 0 else 0.3)

	# drums: four-on-the-floor soft kick, clap on 2 and 4, swung 16th hats; a hat roll into each card
	for b in np.arange(GROOVE, DROP, 1.0):
		drums.add(fft_filter(kick(), hi=2400), b, 0.55)
		if int(b) % 2 == 1:
			c = clap(); drums.add(c, b, 0.18); verb.add(c, b, 0.12)
		for k, g in [(0.5, 0.11), (0.25, 0.04), (0.75, 0.06)]:
			drums.add(hat(), b + k + (0.04 if k != 0.5 else 0), g, pan=0.2)
		if int(b) % 4 == 3: drums.add(hat(open_=True), b + 0.5, 0.05, pan=-0.2)
	for card in ('card1', 'card2', 'card3', 'card4', 'turn'):
		a = sec[card][0]
		for i in range(4): drums.add(hat(), a - 0.5 + i * 0.125, 0.05 + 0.02 * i, pan=0.3)

	# top line over the dashboard
	for p0 in range(sec['card1'][0], DROP, 8):
		for b, f in MELODY:
			if p0 + b >= DROP: continue
			m = lead(f)
			pumped.add(m, p0 + b, 0.11, pan=0.15); verb.add(m, p0 + b, 0.09)

	# end card: a held Fmaj9 that blooms under the logo
	root, chord = CH[0]
	t = tt(8 * BEAT); s = sum(saw(f, t, 3, 0.01) for f in chord + [523.25]) / 5
	env = np.minimum(1, t / 0.25) * np.exp(-t / 3.2)
	fx.add(fft_filter(s, hi=2200) * env, END, 0.2); verb.add(fft_filter(s, hi=1500) * env, END, 0.08)
	for i, f in enumerate(chord): fx.add(epiano(f, 3.0), END + i * 0.03, 0.14)
	fx.add(sub(root, 3.0), END, 0.3)
	fx.add(riser(2.0 * BEAT), DROP, 0.45)

	# foley
	for b in foley('whoosh'): fx.add(whoosh(), b, 0.5)
	for b in F['whooshBeats']: fx.add(whoosh(), b, 0.4)
	for b in foley('click'): fx.add(click(), b, 0.6)
	for b in foley('tick'): fx.add(tick(2600), b, 0.7)
	for b in foley('pop'): fx.add(pop(520), b, 0.45)
	for b in foley('chime'): fx.add(bell(1318.5), b, 0.35); fx.add(bell(1975.5, 1.6), b + 0.02, 0.12); verb.add(bell(1318.5), b, 0.25)
	for b in F['impactBeat']:
		fx.add(impact(), b, 0.7); fx.add(crash(), b, 0.15)
		for f in [440.0, 523.25, 659.25, 783.99]: fx.add(epiano(f, 2.5), b, 0.12)

	# sidechain: everything pumped dips on each beat while the kick plays, gently during the hook
	n = np.arange(N) / SR / BEAT          # time in beats
	since = n % 1.0
	depth = np.where((n >= GROOVE) & (n < DROP), 0.55, 0.2)
	pump = 1 - depth * np.exp(-since / 0.22)

	wet = reverb(verb.x, 2.8, 0.9)
	mix = pumped.x * pump[:, None] + drums.x + wet * 0.45 + fx.x
	gate = t_of(cues['beats'] - 0.15); mix[gate:] *= np.exp(-np.arange(N - gate) / SR * 60)[:, None]
	mix = np.tanh(mix * 1.1)
	mix /= np.abs(mix).max() / 0.84
	mix *= 0.7

	ctx.write('score.wav', mix)
	print(f'  {TOTAL:.2f}s')
