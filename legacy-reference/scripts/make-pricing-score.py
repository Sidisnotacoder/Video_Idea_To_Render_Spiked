"""Score + foley for the pricing film, on the showreel's synth (same 96 BPM, A minor).

Reuses the instrument and effect definitions from make-soundtrack.py (everything
above its arrangement), then arranges for src/pricing/cues.json:
  - the showreel groove under before / during / after
  - drums drop out as the UI peels away; a sub drop and a cinematic pad under the
    glass studio, a heartbeat kick, a slam on "$55"
  - bell shimmer under the 18%, a half-time pulse under the plans
  - the groove returns for pay as you go, a slam on the $5 slab, then the end hit
Music ducks under Ruby's lines (real lengths if public/pricing/vo/*.wav exist,
an estimate otherwise).

Run: python3 scripts/make-pricing-score.py  →  public/pricing/score.wav
"""
import json, pathlib, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
synth = (ROOT / 'scripts/make-soundtrack.py').read_text().split('# ---------- arrangement ----------')[0]
g = {'__file__': str(ROOT / 'scripts/make-soundtrack.py')}
exec(synth, g)

cues = json.loads((ROOT / 'src/pricing/cues.json').read_text())
g['cues'] = cues
g['BEAT'] = BEAT = 60 / cues['bpm']
g['TOTAL'] = TOTAL = cues['beats'] * BEAT
g['N'] = N = int(TOTAL * g['SR'])
SR = g['SR']
Bus, t_of, tt = g['Bus'], g['t_of'], g['tt']
kick, clap, hat, crash, bass_note, pluck, bell = g['kick'], g['clap'], g['hat'], g['crash'], g['bass_note'], g['pluck'], g['bell']
impact, whoosh, click, tick, pop, spark, blip, riser, stab = g['impact'], g['whoosh'], g['click'], g['tick'], g['pop'], g['spark'], g['blip'], g['riser'], g['stab']
saw, fft_filter, reverb, rng = g['saw'], g['fft_filter'], g['reverb'], g['rng']

sec = cues['sections']; F = cues['foley']; S0 = sec['studio'][0]
def in_sec(b, *names): return any(sec[n][0] <= b < sec[n][1] for n in names)

def subdrop(dur=1.8):
	t = tt(dur); f = 30 + 70 * np.exp(-t * 2.2)
	return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.4) * np.minimum(1, t / 0.01)

def cine_pad(chord, dur, hi=900):
	t = tt(dur); s = sum(saw(f, t, 4, 0.012) for f in chord) / len(chord)
	env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 0.8)
	return fft_filter(s, hi=hi) * env

drums, bassb, music, fx, verb = Bus(), Bus(), Bus(), Bus(), Bus()
CH = [(55.0, [220, 261.63, 329.63]), (43.65, [174.61, 220, 261.63]), (65.41, [196, 261.63, 329.63]), (49.0, [196, 246.94, 293.66])]
KICK = [0, 1.75, 2.5]
BARS = int(np.ceil(cues['beats'] / 4))

for bar in range(BARS):
	b0 = bar * 4; root, chord = CH[bar % 4]
	groove = in_sec(b0, 'before', 'during', 'after') or S0 + 25 <= b0 < S0 + 38
	if groove:
		for k in KICK: drums.add(kick(), b0 + k, 1.0)
		for c in (1, 3): drums.add(clap(), b0 + c, 0.5); verb.add(clap(), b0 + c, 0.16)
		step = 0.25 if in_sec(b0, 'during') else 0.5
		for i in np.arange(0, 4, step):
			drums.add(hat(), b0 + i, 0.3 * (1.0 if (i % 1) == 0.5 else 0.55), pan=0.25)
		for h in [0, 1.75, 2.5, 3.5]: bassb.add(bass_note(root, 0.5), b0 + h, 0.5)
	if in_sec(b0, 'cold', 'before', 'during', 'after', 'end'):
		t = tt(4 * BEAT); s = sum(saw(f, t, 3, 0.008) for f in chord) / 3
		env = np.minimum(1, t / 0.4) * np.minimum(1, (4 * BEAT - t) / 0.3)
		music.add(fft_filter(s, hi=1400 if bar else 700) * env, b0, 0.15 if bar else 0.1)
	if in_sec(b0, 'during'):
		notes = chord + [c * 2 for c in chord]; pat = [0, 2, 4, 1, 3, 5, 2, 4]
		for i in range(16):
			f = notes[pat[i % 8]] * 2
			music.add(pluck(f), b0 + i * 0.25, 0.2, pan=0.35 if i % 2 else -0.35); verb.add(pluck(f), b0 + i * 0.25, 0.08)
	# the studio: wide, slow pad, an octave down, lots of air
	if S0 + 2 <= b0 < S0 + 38:
		music.add(cine_pad([c / 2 for c in chord] + [chord[0]], 4 * BEAT + 0.6, hi=1100), b0, 0.2)
		verb.add(cine_pad(chord, 4 * BEAT, hi=2400), b0, 0.05)
		bassb.add(bass_note(root / 2, 1.8), b0, 0.42)

# heartbeat under the money shot, half-time pulse under the plans
for b in np.arange(S0 + 2, S0 + 13, 2): drums.add(kick(0.75), float(b), 0.75)
for b in np.arange(S0 + 18, S0 + 25, 2):
	drums.add(kick(), float(b), 0.9); drums.add(clap(), float(b) + 1, 0.4); verb.add(clap(), float(b) + 1, 0.25)

# cold open: data blips + riser into the lock, as in the showreel
for a, z in F['blips']:
	for b in np.arange(a, z, 0.125):
		if rng.random() < 0.6: fx.add(blip(), float(b), 1.0, pan=float(rng.uniform(-0.7, 0.7)))
fx.add(riser(2.0 * BEAT), 2.0, 0.9)

for b in F['impact']: fx.add(impact(), b, 1.0); drums.add(crash(), b, 0.28)
for b in F['chime']: fx.add(bell(1318.5), b, 0.5); fx.add(bell(1975.5, 1.6), b + 0.02, 0.18); verb.add(bell(1318.5), b, 0.4)
for b in F['whoosh']: fx.add(whoosh(), b, 1.0)
for a, z in F['burst']:
	for b in np.arange(a, z, 0.25): fx.add(tick(2600 if (b * 4) % 2 else 1900), float(b), 0.8)
for a, z in F['typing']:
	b = a
	while b < z:
		fx.add(tick(float(rng.uniform(3000, 4200))) * 0.5, b, 0.5, pan=float(rng.uniform(-0.3, 0.3))); b += float(rng.uniform(0.09, 0.16))
for i, b in enumerate(F['ping']): fx.add(bell(1760 if i % 2 == 0 else 2637, 0.8), b, 0.35); verb.add(bell(1760, 0.8), b, 0.2)
for b in F['click']: fx.add(click(), b, 1.0)
for b in F['spark']: fx.add(spark(), b + 0.02, 0.9); verb.add(spark(), b, 0.3)
for i, b in enumerate(F['pop']): fx.add(pop(620 * 1.26 ** i), b, 1.0)
for b in F['tick']: fx.add(bell(2349, 0.6), b, 0.22); fx.add(tick(3400), b, 0.5)
for b in F['subdrop']: fx.add(subdrop(), b, 1.0); fx.add(crash(), b, 0.25)
for b in F['slam']: fx.add(impact(), b, 1.15); drums.add(kick(1.2), b, 1.0); music.add(stab([110, 220, 261.63, 329.63]), b, 0.4)
for a, z in F['shimmer']:
	notes = [880, 1046.5, 1318.5, 1760, 2093, 2637]
	for i, b in enumerate(np.arange(a, z, 0.25)):
		f = notes[i % len(notes)] * (1 if i < 8 else 1.5)
		fx.add(bell(f, 1.2), float(b), 0.12 + 0.012 * i, pan=0.4 if i % 2 else -0.4); verb.add(bell(f, 1.2), float(b), 0.08)
for b in F['draw']: fx.add(whoosh(0.35), b, 0.7); fx.add(bell(1568, 1.0), b + 0.4, 0.3)
fx.add(riser(2.0 * BEAT), sec['end'][0] - 2, 0.8)
for b in F['final']:
	drums.add(kick(), b, 1.0); drums.add(crash(), b, 0.5); music.add(stab([220, 261.63, 329.63, 440]), b, 0.5); fx.add(impact(), b, 0.7)
t = tt(3.5 * BEAT); s = sum(saw(f, t, 3, 0.01) for f in (110, 220, 261.63, 329.63)) / 4
music.add(fft_filter(s, hi=2200) * np.minimum(1, t / 0.15) * np.exp(-t * 0.6), sec['end'][0], 0.18)

# duck music under Ruby (and a little under every kick)
vo_dir = ROOT / 'public/pricing/vo'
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

wet = reverb(verb.x, 2.6, 0.9)
mix = drums.x * (0.55 + 0.45 * duck)[:, None] + (bassb.x + music.x) * duck[:, None] + fx.x + wet * 0.5
gate = t_of(cues['beats'] - 0.15); mix[gate:] *= np.exp(-np.arange(N - gate) / SR * 60)[:, None]
mix = np.tanh(mix * 1.1)
mix /= np.abs(mix).max() / 0.84
mix *= 0.62  # a bed under the voice: about -16 LUFS on its own, Ruby sits on top
out = ROOT / 'public/pricing/score.wav'
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), 'wb') as w:
	w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
	w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', out, f'{TOTAL:.2f}s')
