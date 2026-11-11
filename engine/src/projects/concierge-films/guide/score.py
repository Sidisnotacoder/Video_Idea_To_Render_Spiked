"""Score + foley for the Concierge Guide film (cues.json).

The Digital Concierge film's bed (pad, soft plucked arpeggio, light bass; no drums) stretched to this timeline, with
its foley: whooshes on the scene changes, a click when the cursor opens the Concierge, ticks as each question is
asked, chimes when objectives land and Autopilot turns on, pops as an answer card or chip appears, and the
football's impact. The bed ducks under the two recorded answers (cues.json -> duck).

ref1-voice.wav / ref2-voice.wav (the recordings' voice, mellowed) are made by `svf footage guide`.

    svf score guide   ->  engine/public/guide/score.wav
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
	for b in F['click']: fx.add(click(), b, 0.9)
	for b in F['open']: fx.add(whoosh(0.35), b, 0.4); fx.add(bell(1760, 0.8), b, 0.12)
	for b in F['tick']: fx.add(tick(2600), b, 0.9)
	for b in F['pop']: fx.add(pop(520), b, 0.7)
	for b in F['chime']: fx.add(bell(1318.5), b, 0.4); fx.add(bell(1975.5, 1.6), b + 0.02, 0.14); verb.add(bell(1318.5), b, 0.3)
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
	print(f'  {TOTAL:.2f}s')
