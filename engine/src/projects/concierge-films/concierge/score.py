"""Score + foley for the Digital Concierge film (cues.json).

A mild bed in the showreel's chords (pad, a soft plucked arpeggio and a light bass; no drums), whooshes on the
scene changes, a chime when the picker wheel lands, the football's impact, and the picker tick that Question.jsx
plays once per row. The bed ducks under the recordings (cues.json -> duck).

The trimmed recordings and their mellowed voice copies (ref2-voice.wav, ref*-soft.wav) are made by
`svf footage concierge`, not here.

    svf score concierge   ->  engine/public/concierge/score.wav, tick.wav
"""
import wave

import numpy as np

from svf_pipeline.audio import synth
from svf_pipeline.audio.synth import (SR, Bus, bass_note, bell, blip, clap, click, crash, fft_filter, hat, impact, kick,
                                      pluck, pop, reverb, riser, saw, spark, stab, tick, tt, whoosh)


def assets(ctx):
	return ['main']


def build(ctx, key):
	cues = ctx.cues
	rng = synth.rng  # seeded by the runner before build() (music.json "seed", default 7)
	BEAT = 60 / cues['bpm']
	TOTAL = cues['beats'] * BEAT
	N = int(TOTAL * SR)
	t_of = lambda b: int(round(b * BEAT * SR))

	F = cues['foley']; sec = cues['sections']
	CH = [(55.0, [220, 261.63, 329.63]), (43.65, [174.61, 220, 261.63]), (65.41, [196, 261.63, 329.63]), (49.0, [196, 246.94, 293.66])]

	music, fx, verb = Bus(N, cues['bpm']), Bus(N, cues['bpm']), Bus(N, cues['bpm'])
	for bar in range(int(np.ceil(sec['end'][0] / 4))):
		b0 = bar * 4; root, chord = CH[bar % 4]
		t = tt(4 * BEAT); s = sum(saw(f, t, 3, 0.008) for f in chord) / 3
		env = np.minimum(1, t / 0.6) * np.minimum(1, (4 * BEAT - t) / 0.5)
		music.add(fft_filter(s, hi=1100) * env, b0, 0.16)
		verb.add(fft_filter(s, hi=900) * env, b0, 0.05)
		if bar == 0: continue  # the arpeggio and bass come in after the first bar
		notes = chord + [c * 2 for c in chord]; pat = [0, 2, 4, 5, 3, 1, 4, 2]
		for i in range(8):
			f = notes[pat[i]] * 2
			music.add(pluck(f, 0.5), b0 + i * 0.5, 0.07, pan=0.3 if i % 2 else -0.3); verb.add(pluck(f, 0.5), b0 + i * 0.5, 0.05)
		for h in [0, 2.5]: music.add(bass_note(root, 0.9), b0 + h, 0.22)


	for b in F['whoosh']: fx.add(whoosh(), b, 0.8)
	for b in F['chime']: fx.add(bell(1318.5), b, 0.45); fx.add(bell(1975.5, 1.6), b + 0.02, 0.16); verb.add(bell(1318.5), b, 0.35)
	fx.add(riser(2.0 * BEAT), sec['end'][0] - 2, 0.6)
	for b in F['impact']:
		fx.add(impact(), b, 0.9); fx.add(crash(), b, 0.25)
		music.add(stab([220, 261.63, 329.63, 440]), b, 0.4)

	duck = np.ones(N)
	for a, z, level in cues['duck']:
		a, z, r = t_of(a), min(N, t_of(z)), int(0.25 * SR)
		env = np.ones(N); env[a:z] = level
		env[max(0, a - r):a] = np.linspace(1, level, a - max(0, a - r))
		env[z:min(N, z + r)] = np.linspace(level, 1, min(N, z + r) - z)
		duck = np.minimum(duck, env)

	wet = reverb(verb.x, 2.4, 0.9)
	mix = (music.x + wet * 0.5) * duck[:, None] + fx.x
	gate = t_of(cues['beats'] - 0.15); mix[gate:] *= np.exp(-np.arange(N - gate) / SR * 60)[:, None]
	mix = np.tanh(mix * 1.1)
	mix /= np.abs(mix).max() / 0.84
	mix *= 0.5  # a bed under the recordings' voice

	ctx.write('score.wav', mix)
	# the picker tick: a short, bright click with a little body
	t = tt(0.05)
	k = np.sin(2 * np.pi * 900 * t) * np.exp(-t * 160) * 0.25
	k[:len(tt(0.02))] += tick(2600) * 1.6
	ctx.write('tick.wav', np.stack([k, k], 1) * 0.8)
	print(f'  {TOTAL:.2f}s (+ tick.wav). Voice/footage derivatives: svf footage concierge')
