"""Score + foley for the Join Guide film (cues.json).

Foley times in cues.json are stage seconds (impactBeat is in beats). `short` is the faster cut: same foley,
stage seconds warped (cues.short.warp).

    svf score join [main|short]   ->  engine/public/join/score.wav | score-short.wav
"""
import wave

import numpy as np

from svf_pipeline.audio import synth
from svf_pipeline.audio.synth import (SR, Bus, bass_note, bell, blip, clap, click, crash, fft_filter, hat, impact, kick,
                                      pluck, pop, reverb, riser, saw, spark, stab, tick, tt, whoosh)


# The main and short cuts were always generated in separate runs, each from a fresh seed: keep that.
RESEED_PER_ASSET = True


def assets(ctx):
	return ['main', 'short']


def build(ctx, key):
	cues = ctx.cues
	rng = synth.rng  # seeded by the runner before build() (music.json "seed", default 7)
	SHORT = key == 'short'  # the faster cut: same foley, stage seconds warped (cues.short.warp)
	if SHORT:
		S = cues['short']
		cues = {**cues, 'beats': S['beats'], 'sections': S['sections'], 'foley': {**cues['foley'], 'impactBeat': S['impactBeat']}}
		WX, WY = [k[1] for k in S['warp']], [k[0] for k in S['warp']]
		warp_out = lambda s: float(np.interp(s, WX, WY))  # source stage seconds -> short stage seconds
	else:
		warp_out = lambda s: s
	BEAT = 60 / cues['bpm']
	TOTAL = cues['beats'] * BEAT
	N = int(TOTAL * SR)
	t_of = lambda b: int(round(b * BEAT * SR))

	F = cues['foley']; sec = cues['sections']
	beat = lambda s: sec['stage'][0] + warp_out(s) / BEAT  # stage seconds -> beats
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

	for s in F['whoosh']: fx.add(whoosh(), beat(s), 0.7)
	for s in F['click']: fx.add(click(), beat(s), 0.8)
	for s in F['tick']: fx.add(tick(2600), beat(s), 0.9)
	for s in F['pop']: fx.add(pop(520), beat(s), 0.6)
	for s in F['chime']: fx.add(bell(1318.5), beat(s), 0.4); fx.add(bell(1975.5, 1.6), beat(s) + 0.02, 0.14); verb.add(bell(1318.5), beat(s), 0.3)
	fx.add(riser(2.0 * BEAT), sec['end'][0] - 2, 0.6)
	for b in F['impactBeat']:
		fx.add(impact(), b, 0.9); fx.add(crash(), b, 0.25)
		music.add(stab([220, 261.63, 329.63, 440]), b, 0.4)

	wet = reverb(verb.x, 2.4, 0.9)
	mix = music.x + wet * 0.5 + fx.x
	gate = t_of(cues['beats'] - 0.15); mix[gate:] *= np.exp(-np.arange(N - gate) / SR * 60)[:, None]
	mix = np.tanh(mix * 1.1)
	mix /= np.abs(mix).max() / 0.84
	mix *= 0.7

	ctx.write('score-short.wav' if SHORT else 'score.wav', mix)
	print(f'  {TOTAL:.2f}s')
