"""Original soundtrack + UI foley for the showreel, synthesised with numpy.

96 BPM, A minor (Am-F-C-G, one chord per bar), 12 bars = 30s. Every hit is read from
cues.json, the same cue sheet the video's timeline uses, so the cuts land on the music.

    svf score showreel   ->  engine/public/soundtrack.wav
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
	drums, bassb, music, fx, verb = Bus(N, cues['bpm']), Bus(N, cues['bpm']), Bus(N, cues['bpm']), Bus(N, cues['bpm']), Bus(N, cues['bpm'])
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
	ctx.write('soundtrack.wav', mix)
	print(f'  {TOTAL:.2f}s')
