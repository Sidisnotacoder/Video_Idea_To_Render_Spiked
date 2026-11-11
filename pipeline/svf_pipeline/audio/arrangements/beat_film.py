"""Shared arrangement for the 2D pricing films (demo, story): score + UI foley on the 96 BPM beat grid.

The music ducks under Ruby's lines (real lengths from <public>/vo/*.wav when they exist, an estimate otherwise).
A project uses it with a two-line score.py:

    from svf_pipeline.audio.arrangements.beat_film import assets, build

and writes <public>/score.wav, where <public> is engine/public/<project namespace>.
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
	KICK = [0, 1.75, 2.5]
	groove = (sec['hook'][0], sec['end'][0])

	drums, bassb, music, fx, verb = Bus(N, cues['bpm']), Bus(N, cues['bpm']), Bus(N, cues['bpm']), Bus(N, cues['bpm']), Bus(N, cues['bpm'])
	for bar in range(int(np.ceil(cues['beats'] / 4))):
		b0 = bar * 4; root, chord = CH[bar % 4]
		if groove[0] <= b0 < groove[1]:
			for k in KICK: drums.add(kick(), b0 + k, 1.0)
			for c in (1, 3): drums.add(clap(), b0 + c, 0.5); verb.add(clap(), b0 + c, 0.16)
			busy = sec.get('included') or sec.get('compare')
			step = 0.25 if busy[0] <= b0 < busy[1] else 0.5
			for i in np.arange(0, 4, step): drums.add(hat(), b0 + i, 0.3 * (1.0 if (i % 1) == 0.5 else 0.55), pan=0.25)
			for h in [0, 1.75, 2.5, 3.5]: bassb.add(bass_note(root, 0.5), b0 + h, 0.5)
			notes = chord + [c * 2 for c in chord]; pat = [0, 2, 4, 1, 3, 5, 2, 4]
			for i in range(8):
				f = notes[pat[i]] * 2
				music.add(pluck(f), b0 + i * 0.5, 0.13, pan=0.35 if i % 2 else -0.35); verb.add(pluck(f), b0 + i * 0.5, 0.06)
		t = tt(4 * BEAT); s = sum(saw(f, t, 3, 0.008) for f in chord) / 3
		env = np.minimum(1, t / 0.4) * np.minimum(1, (4 * BEAT - t) / 0.3)
		music.add(fft_filter(s, hi=1400 if bar else 700) * env, b0, 0.15 if bar else 0.1)

	for a, z in F['blips']:
		for b in np.arange(a, z, 0.125):
			if rng.random() < 0.6: fx.add(blip(), float(b), 1.0, pan=float(rng.uniform(-0.7, 0.7)))
	fx.add(riser(2.0 * BEAT), 2.0, 0.9)
	for b in F['impact']: fx.add(impact(), b, 0.95); drums.add(crash(), b, 0.25)
	for b in F['chime']: fx.add(bell(1318.5), b, 0.5); fx.add(bell(1975.5, 1.6), b + 0.02, 0.18); verb.add(bell(1318.5), b, 0.4)
	for b in F['whoosh']: fx.add(whoosh(), b, 0.9)
	for b in F['click']: fx.add(click(), b, 1.0)
	for b in F['spark']: fx.add(spark(), b + 0.02, 0.8); verb.add(spark(), b, 0.25)
	for i, b in enumerate(F['pop']): fx.add(pop(620 * 1.26 ** (i % 4)), b, 0.9)
	for a, z in F['count']:
		for b in np.arange(a, z, 0.0625): fx.add(tick(float(2400 + 1800 * (b - a) / (z - a))), float(b), 0.3)
	for a, z in F['burst']:
		for b in np.arange(a, z, 0.25): fx.add(tick(2600 if (b * 4) % 2 else 1900), float(b), 0.7)
		for b in np.arange(a, z, 0.5): fx.add(whoosh(0.18), float(b), 0.35)
	fx.add(riser(2.0 * BEAT), sec['end'][0] - 2, 0.8)
	for b in F['final']:
		drums.add(kick(), b, 1.0); drums.add(crash(), b, 0.5); music.add(stab([220, 261.63, 329.63, 440]), b, 0.5); fx.add(impact(), b, 0.7)
	t = tt(3.5 * BEAT); s = sum(saw(f, t, 3, 0.01) for f in (110, 220, 261.63, 329.63)) / 4
	music.add(fft_filter(s, hi=2200) * np.minimum(1, t / 0.15) * np.exp(-t * 0.6), sec['end'][0], 0.18)

	vo_dir = ctx.public / 'vo'
	duck = np.ones(N)
	for line in cues['vo']:
		p = vo_dir / f"{line['id']}.wav"
		if p.exists():
			with wave.open(str(p)) as w: dur = w.getnframes() / w.getframerate()
		else:
			dur = len(line['text'].split()) / 2.45 + 0.3
		a = t_of(line['beat']); z = min(N, a + int(dur * SR)); r = int(0.12 * SR)
		env = np.ones(N); env[a:z] = 0.42
		env[max(0, a - r):a] = np.linspace(1, 0.42, a - max(0, a - r))
		env[z:min(N, z + r)] = np.linspace(0.42, 1, min(N, z + r) - z)
		duck = np.minimum(duck, env)

	wet = reverb(verb.x, 2.2, 0.9)
	mix = drums.x * (0.55 + 0.45 * duck)[:, None] + (bassb.x + music.x) * duck[:, None] + fx.x + wet * 0.5
	gate = t_of(cues['beats'] - 0.15); mix[gate:] *= np.exp(-np.arange(N - gate) / SR * 60)[:, None]
	mix = np.tanh(mix * 1.1)
	mix /= np.abs(mix).max() / 0.84
	mix *= 0.62  # a bed under the voice: Ruby sits on top
	ctx.write('score.wav', mix)
	print(f'  {TOTAL:.2f}s')
