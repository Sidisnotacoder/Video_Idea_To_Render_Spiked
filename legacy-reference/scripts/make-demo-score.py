"""Score + UI foley for the 2D pricing films (src/<film>/cues.json).

The showreel's instruments (everything above the arrangement in
make-soundtrack.py), arranged as the showreel's groove from the hook to the end
card, with the film's UI foley (clicks, sparks, pops, number rolls, the
keyword burst) on the cue sheet's beats. Music ducks under Ruby's lines (real
lengths if public/<film>/vo/*.wav exist, an estimate otherwise).

Run: python3 scripts/make-demo-score.py         →  public/demo/score.wav
     python3 scripts/make-demo-score.py story   →  public/story/score.wav
"""
import json, pathlib, sys, wave
import numpy as np

FILM = sys.argv[1] if len(sys.argv) > 1 else 'demo'

ROOT = pathlib.Path(__file__).resolve().parent.parent
synth = (ROOT / 'scripts/make-soundtrack.py').read_text(encoding='utf-8').split('# ---------- arrangement ----------')[0]
g = {'__file__': str(ROOT / 'scripts/make-soundtrack.py')}
exec(synth, g)

cues = json.loads((ROOT / f'src/{FILM}/cues.json').read_text(encoding='utf-8'))
g['BEAT'] = BEAT = 60 / cues['bpm']
g['TOTAL'] = TOTAL = cues['beats'] * BEAT
g['N'] = N = int(TOTAL * g['SR'])
SR, Bus, t_of, tt = g['SR'], g['Bus'], g['t_of'], g['tt']
kick, clap, hat, crash, bass_note, pluck, bell = g['kick'], g['clap'], g['hat'], g['crash'], g['bass_note'], g['pluck'], g['bell']
impact, whoosh, click, tick, pop, spark, blip, riser, stab = g['impact'], g['whoosh'], g['click'], g['tick'], g['pop'], g['spark'], g['blip'], g['riser'], g['stab']
saw, fft_filter, reverb, rng = g['saw'], g['fft_filter'], g['reverb'], g['rng']

F = cues['foley']; sec = cues['sections']
CH = [(55.0, [220, 261.63, 329.63]), (43.65, [174.61, 220, 261.63]), (65.41, [196, 261.63, 329.63]), (49.0, [196, 246.94, 293.66])]
KICK = [0, 1.75, 2.5]
groove = (sec['hook'][0], sec['end'][0])

drums, bassb, music, fx, verb = Bus(), Bus(), Bus(), Bus(), Bus()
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

vo_dir = ROOT / f'public/{FILM}/vo'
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
out = ROOT / f'public/{FILM}/score.wav'
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), 'wb') as w:
	w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
	w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', out, f'{TOTAL:.2f}s')
