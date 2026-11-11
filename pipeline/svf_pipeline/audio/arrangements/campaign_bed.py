"""Shared arrangement for second-timed campaign ads: the film bed plus foley, ducked under the voice.

The bed is a pad, a soft plucked arpeggio and a light bass (no drums) at the project's bpm under each asset, with its
foley (whoosh, tick, click, pop, chime, the logo's impact, a riser into the end card). The bed ducks under every
voice line using the measured lengths in vo-index.json. A project uses it with a two-line score.py:

    from svf_pipeline.audio.arrangements.campaign_bed import assets, build

Reads cues.json: `bpm`, and per asset `dur`, `vo` ([[id, seconds]]), `foley` (times in asset seconds; `tickRange`
is [[from, to, step]]) and optional `riserAt`. Writes <public>/score-<asset>.wav.

Tuning (optional, music.json): `duckDepth` (default 0.38; lower ducks harder under speech) and `bedGain` (default 0.55). If
`svf score check` says TOO LOUD, lower both, e.g. {"duckDepth": 0.2, "bedGain": 0.4}. Foley levels are fixed.

Random stream: all assets of ONE run share it (this arrangement does not set RESEED_PER_ASSET), so an asset generated alone differs from
the same asset generated after the others. The shipped Watch Ruby Work scores were made in one run; regenerate all assets together to reproduce them.
"""
import numpy as np

from svf_pipeline.audio.synth import (SR, Bus, bass_note, bell, click, crash, fft_filter, impact, pluck, pop,
                                      reverb, riser, saw, stab, tick, tt, whoosh)

CH = [(55.0, [220, 261.63, 329.63]), (43.65, [174.61, 220, 261.63]), (65.41, [196, 261.63, 329.63]), (49.0, [196, 246.94, 293.66])]


def assets(ctx):
	return list(ctx.cues['assets'])


def build(ctx, key):
	cues, vo_len = ctx.cues, ctx.vo_len
	BEAT = 60 / cues['bpm']
	spec = cues['assets'][key]
	total = spec['dur']
	N = int(total * SR)
	b = lambda s: s / BEAT  # seconds -> beats
	F = spec['foley']
	music, fx, verb = Bus(N, cues['bpm']), Bus(N, cues['bpm']), Bus(N, cues['bpm'])
	for bar in range(int(np.ceil(total / (4 * BEAT)))):
		b0 = bar * 4; root, chord = CH[bar % 4]
		t = tt(4 * BEAT); s = sum(saw(f, t, 3, 0.008) for f in chord) / 3
		env = np.minimum(1, t / 0.6) * np.minimum(1, (4 * BEAT - t) / 0.5)
		music.add(fft_filter(s, hi=1100) * env, b0, 0.16)
		verb.add(fft_filter(s, hi=900) * env, b0, 0.05)
		if bar == 0: continue
		notes = chord + [c * 2 for c in chord]; pat = [0, 2, 4, 5, 3, 1, 4, 2]
		for i in range(8):
			f = notes[pat[i]] * 2
			music.add(pluck(f, 0.5), b0 + i * 0.5, 0.07, pan=0.3 if i % 2 else -0.3); verb.add(pluck(f, 0.5), b0 + i * 0.5, 0.05)
		for h in [0, 2.5]: music.add(bass_note(root, 0.9), b0 + h, 0.22)

	for s in F.get('whoosh', []): fx.add(whoosh(), b(s), 0.5)
	for s in F.get('click', []): fx.add(click(), b(s), 0.8)
	ticks = list(F.get('tick', []))
	for a, z, step in F.get('tickRange', []): ticks += list(np.arange(a, z, step))
	for s in ticks: fx.add(tick(2600), b(s), 0.8)
	for s in F.get('pop', []): fx.add(pop(520), b(s), 0.6)
	for s in F.get('chime', []): fx.add(bell(1318.5), b(s), 0.3); fx.add(bell(1975.5, 1.6), b(s) + 0.02, 0.1); verb.add(bell(1318.5), b(s), 0.3)
	if 'riserAt' in spec: fx.add(riser(2.0 * BEAT), b(spec['riserAt']) - 2, 0.5)
	for s in F.get('impact', []):
		fx.add(impact(), b(s), 0.6); fx.add(crash(), b(s), 0.12)
		music.add(stab([220, 261.63, 329.63, 440]), b(s), 0.22)

	# duck the bed under every voice line
	DEPTH = ctx.music.get('duckDepth', 0.38)  # music.json: lower = the bed dips further under speech (0.38 = shipped value)
	duck = np.ones(N)
	for vid, at in spec['vo']:
		a = int(at * SR); z = min(N, int((at + vo_len.get(vid, 2.0)) * SR)); r = int(0.12 * SR)
		env = np.ones(N); env[a:z] = DEPTH
		env[max(0, a - r):a] = np.linspace(1, DEPTH, a - max(0, a - r))
		env[z:min(N, z + r)] = np.linspace(DEPTH, 1, min(N, z + r) - z)
		duck = np.minimum(duck, env)

	wet = reverb(verb.x, 2.4, 0.9)
	mix = (music.x + wet * 0.5) * duck[:, None] + fx.x
	gate = int((total - 0.1) * SR); mix[gate:] *= np.exp(-np.arange(N - gate) / SR * 60)[:, None]
	mix = np.tanh(mix * 1.1)
	mix /= np.abs(mix).max() / 0.84
	mix *= ctx.music.get('bedGain', 0.55)  # music.json: overall bed level (0.55 = shipped value)
	ctx.write(f'score-{key}.wav', mix)
	print(f'  {key}: {total:.2f}s')
