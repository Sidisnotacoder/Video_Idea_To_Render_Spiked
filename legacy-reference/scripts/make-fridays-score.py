"""Score + foley for the Two Fridays ads (src/twofridays/cues.json).

The film bed (pad, a soft plucked arpeggio, light bass; no drums) at 96 BPM under each ad,
with its foley (whoosh, tick, click, pop, chime, the football's impact, a riser into the
end card). The bed ducks under every voice line (VO and the call's voices) using the line
lengths in src/twofridays/vo-index.json.

Foley times in cues.json are asset seconds; `tickRange` is [[from, to, step]].

Run: python scripts/make-ad-score.py [asset ...]  ->  public/fridays/score-<asset>.wav
"""
import json, pathlib, sys, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
synth = (ROOT / 'scripts/make-soundtrack.py').read_text(encoding='utf-8').split('# ---------- arrangement ----------')[0]
g = {'__file__': str(ROOT / 'scripts/make-soundtrack.py')}
exec(synth, g)

cues = json.loads((ROOT / 'src/twofridays/cues.json').read_text(encoding='utf-8'))
vo_len = json.loads((ROOT / 'src/twofridays/vo-index.json').read_text(encoding='utf-8'))
BEAT = 60 / cues['bpm']
SR, Bus = g['SR'], g['Bus']
saw, fft_filter, reverb, tt = g['saw'], g['fft_filter'], g['reverb'], g['tt']
pluck, bass_note = g['pluck'], g['bass_note']
impact, whoosh, bell, riser, tick, crash, click, pop, stab = g['impact'], g['whoosh'], g['bell'], g['riser'], g['tick'], g['crash'], g['click'], g['pop'], g['stab']
CH = [(55.0, [220, 261.63, 329.63]), (43.65, [174.61, 220, 261.63]), (65.41, [196, 261.63, 329.63]), (49.0, [196, 246.94, 293.66])]
out = ROOT / 'public/fridays'
out.mkdir(parents=True, exist_ok=True)


def build(key):
	spec = cues['assets'][key]
	total = spec['dur']
	g['BEAT'] = BEAT; g['TOTAL'] = total; g['N'] = N = int(total * SR)
	b = lambda s: s / BEAT  # seconds -> beats
	F = spec['foley']
	music, fx, verb = Bus(), Bus(), Bus()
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
	duck = np.ones(N)
	for vid, at in spec['vo']:
		a = int(at * SR); z = min(N, int((at + vo_len.get(vid, 2.0)) * SR)); r = int(0.12 * SR)
		env = np.ones(N); env[a:z] = 0.38
		env[max(0, a - r):a] = np.linspace(1, 0.38, a - max(0, a - r))
		env[z:min(N, z + r)] = np.linspace(0.38, 1, min(N, z + r) - z)
		duck = np.minimum(duck, env)

	wet = reverb(verb.x, 2.4, 0.9)
	mix = (music.x + wet * 0.5) * duck[:, None] + fx.x
	gate = int((total - 0.1) * SR); mix[gate:] *= np.exp(-np.arange(N - gate) / SR * 60)[:, None]
	mix = np.tanh(mix * 1.1)
	mix /= np.abs(mix).max() / 0.84
	mix *= 0.55  # a bed under the voices
	path = out / f'score-{key}.wav'
	with wave.open(str(path), 'wb') as w:
		w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
		w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
	print('wrote', path, f'{total:.2f}s')


for key in (sys.argv[1:] or list(cues['assets'])):
	build(key)
