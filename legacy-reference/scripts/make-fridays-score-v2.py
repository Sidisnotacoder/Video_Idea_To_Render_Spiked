"""Original ad score for the Two Fridays hero (v9): written to public/fridays/score-hero-v9.wav.

The music tells the film's story in sections that land exactly on its events (src/twofridays/cues.json ->
assets.hero.music.sections):  open (sparse pad + heartbeat)  ->  problem (suspended, unresolved, no drums)
-> build (riser, rising hats, the last beat drops out)  ->  lift (bright major, full groove: kick, clap, hats,
bass, arpeggio, pumping pad)  ->  resolve (settles on the tonic, drums thin out, bells)  ->  end (the logo's
impact, a big sustained chord that rings to the last frame).

Each section gets its own tempo (near `targetBpm`) so it is a whole number of beats long: the downbeats fall on the
hook, Ruby's entrance, Friday and the end card whatever the voice lengths. The music is split into bands and the
speech band (250 Hz to 4 kHz) ducks under every voice line, so the bed stays full and the words stay clear.
Foley (whoosh, pop, tick, chime, impact) keeps its cue times from cues.json. Everything is synthesised here:
no samples, no third-party rights, nothing to license or attribute.

    python scripts/make-fridays-score-v2.py [--report]

Tuning knobs: src/twofridays/music.json (targetBpm, drums, brightness, musicDb, voiceDuckDb, seed).
"""
import json, pathlib, sys, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
synth = (ROOT / 'scripts/make-soundtrack.py').read_text(encoding='utf-8').split('# ---------- arrangement ----------')[0]
g = {'__file__': str(ROOT / 'scripts/make-soundtrack.py')}
exec(synth, g)
SR, tt, saw, fft_filter, reverb = g['SR'], g['tt'], g['saw'], g['fft_filter'], g['reverb']
kick, clap, hat, crash, pluck, bell = g['kick'], g['clap'], g['hat'], g['crash'], g['pluck'], g['bell']
impact, whoosh, riser, tick, click, pop, sweep_noise = g['impact'], g['whoosh'], g['riser'], g['tick'], g['click'], g['pop'], g['sweep_noise']

cues = json.loads((ROOT / 'src/twofridays/cues.json').read_text(encoding='utf-8'))
vo_len = json.loads((ROOT / 'src/twofridays/vo-index.json').read_text(encoding='utf-8'))
K = json.loads((ROOT / 'src/twofridays/music.json').read_text(encoding='utf-8'))
g['rng'] = rng = np.random.default_rng(K['seed'])
spec = cues['assets']['hero']
DUR = spec['dur']
N = int(DUR * SR)
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)

# chords: name -> (bass midi, pad midi notes)
CH = {
	'Am': (45, [57, 60, 64]), 'Fmaj7': (41, [57, 60, 64, 65]), 'Csus2': (36, [55, 60, 62, 67]), 'Gsus4': (43, [55, 60, 62, 67]),
	'C9': (36, [60, 64, 67, 74]), 'G': (43, [59, 62, 67, 71]), 'Am7': (45, [57, 60, 64, 67]), 'F': (41, [57, 60, 65, 69]),
	'Cmaj': (36, [60, 64, 67, 72, 76]),
}
PROG = {
	'open': ['Am'], 'problem': ['Am', 'Fmaj7', 'Csus2', 'Gsus4'], 'build': ['Gsus4'],
	'lift': ['C9', 'G', 'Am7', 'F'], 'resolve': ['F', 'C9'], 'end': ['Cmaj'],
}


class Bus:
	def __init__(self): self.x = np.zeros((N, 2))
	def add(self, sig, t, gain=1.0, pan=0.0):
		a = int(round(t * SR))
		if a >= N or a < 0: return
		sig = np.asarray(sig, dtype=float)
		if sig.ndim == 1:
			l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
			sig = np.stack([sig * l, sig * r], 1) * np.sqrt(2)
		e = min(N, a + len(sig))
		self.x[a:e] += sig[: e - a] * gain


def pad(notes, dur, hi, att=0.45, rel=0.7):
	t = tt(dur)
	ch = []
	for _ in range(2):  # two decorrelated channels for width
		s = sum(saw(mtof(n), t, 3, 0.012) for n in notes) / len(notes)
		ch.append(fft_filter(s, hi=hi))
	env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur - t)) / rel)
	return np.stack([ch[0] * env, ch[1] * env], 1) * 0.6


def drone(f, dur):
	t = tt(dur)
	return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.6) * np.minimum(1, np.maximum(0, dur - t) / 0.6) * 0.5


def sub(f, dur, decay=2.0):
	t = tt(dur)
	return np.tanh(1.6 * np.sin(2 * np.pi * f * t)) * np.minimum(1, t * 120) * np.exp(-t * decay) * 0.55


def bassn(f, dur):
	t = tt(dur)
	s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.2 * np.tanh(3 * saw(f, t))
	return fft_filter(np.tanh(s) * np.minimum(1, t * 150) * np.minimum(1, np.maximum(0, dur - t) / 0.05), hi=700) * 0.7


M, P, V, RB, FX = Bus(), Bus(), Bus(), Bus(), Bus()  # music, pumped pad/arp, reverb send, riser (never gated), foley
kicks = []  # kick times, for the pump

secs = spec['music']['sections']
bounds = [(name, a, (secs[i + 1][1] if i + 1 < len(secs) else DUR)) for i, (name, a) in enumerate(secs)]
report = []
brt = K['brightness']
drums = K['drums']

for name, a, b in bounds:
	d = b - a
	beats = max(2, round(d * K['targetBpm'] / 60))
	bs = d / beats
	bt = lambda k, a=a, bs=bs: a + k * bs
	prog = PROG[name]
	chord_at = lambda k, prog=prog, name=name: prog[(k // 4) % len(prog)] if name in ('open', 'problem', 'lift') else prog[min(k // 4, len(prog) - 1)]
	report.append((name, a, b, beats, 60 / bs))
	cut = {'open': 760, 'problem': 1000, 'build': 1400, 'lift': 3000, 'resolve': 2400, 'end': 3400}[name] * brt

	# pad: one note block per chord change, overlapping slightly so it never gaps
	k = 0
	while k < beats:
		nm = chord_at(k)
		k2 = k
		while k2 < beats and chord_at(k2) == nm: k2 += 1
		last = k2 >= beats
		blk = (k2 - k) * bs + (0.6 if not last else 0.2) + (1.5 if name == 'end' else 0)
		pw = pad(CH[nm][1], blk, cut, rel=0.9 if name != 'end' else 2.0)
		(P if name in ('lift',) else M).add(pw, bt(k), 0.5 if name != 'end' else 0.7)
		V.add(pw, bt(k), 0.18)
		bnote = CH[nm][0]
		if name in ('open', 'problem', 'build'):
			dr = drone(mtof(bnote), blk)
			M.add(dr, bt(k), 0.5)
		k = k2

	if name == 'open':  # heartbeat
		for kk in range(beats):
			if kk % 4 in (0, 1): M.add(kick(0.3), bt(kk), 0.3 * drums); kicks.append(bt(kk))
	if name == 'problem':  # tense, unresolved: a quiet 8th-note tick and nothing else
		for kk in range(beats * 2):
			M.add(hat(), bt(kk / 2), 0.12 * drums)
		for kk in range(0, beats, 4):
			M.add(pluck(mtof(CH[chord_at(kk)][1][0] + 12), 1.2), bt(kk), 0.12, pan=-0.2)
	if name == 'build':  # riser + hats that speed up + a clap roll, the last beat drops out
		RB.add(riser(d), a, 0.55)
		for kk in range(int(beats * 4)):
			frac = kk / (beats * 4)
			if kk % (4 if frac < 0.4 else 2 if frac < 0.75 else 1) == 0:
				M.add(hat(), bt(kk / 4), (0.12 + 0.3 * frac) * drums)
		for kk in range(int(beats * 2)):
			if kk / (beats * 2) > 0.6: M.add(clap(), bt(kk / 2), (0.18 + 0.4 * kk / (beats * 2)) * drums)
		M.add(kick(0.7), bt(0), 0.6 * drums); kicks.append(bt(0))
		# vacuum on the last beat: handled below with a gate on the music bus
	if name == 'lift':
		arp_pat = [0, 1, 2, 3, 2, 1, 2, 3]
		for kk in range(beats):
			p = kk % 4
			nm = chord_at(kk)
			root = CH[nm][0]
			if p in (0, 2):
				M.add(kick(), bt(kk), 0.85 * drums); kicks.append(bt(kk))
			if p == 3 and (kk // 4) % 2 == 1:
				M.add(kick(0.6), bt(kk + 0.5), 0.55 * drums); kicks.append(bt(kk + 0.5))
			if p in (1, 3):
				M.add(clap(), bt(kk), 0.42 * drums)
			for h in range(4):
				M.add(hat(open_=(h == 2 and p == 3)), bt(kk + h / 4), (0.34 if h == 2 else 0.1 if h else 0.2) * drums)
			# bass: syncopated roots
			if p == 0: M.add(bassn(mtof(root), bs * 1.4), bt(kk), 0.85)
			if p == 1: M.add(bassn(mtof(root), bs * 0.45), bt(kk + 0.5), 0.6)
			if p == 2: M.add(bassn(mtof(root + (12 if (kk // 4) % 2 else 0)), bs * 1.2), bt(kk), 0.7)
			if p == 3: M.add(bassn(mtof(root), bs * 0.45), bt(kk + 0.5), 0.55)
			# arpeggio: 8ths, ping-pong
			notes = [n + 12 for n in CH[nm][1]]
			for h in range(2):
				idx = arp_pat[(kk * 2 + h) % 8] % len(notes)
				pl = pluck(mtof(notes[idx]), 0.4)
				pn = -0.4 if (kk * 2 + h) % 2 else 0.4
				P.add(pl, bt(kk + h / 2), 0.3, pan=pn)
				V.add(pl, bt(kk + h / 2), 0.16, pan=pn)
		# Ruby's entrance: a crash and sub hit on the downbeat, then a bright figure
		M.add(crash(), bt(0), 0.5); M.add(sub(mtof(36), 2.2, 2.5), bt(0), 0.9)
		for i, n in enumerate((76, 79, 84)):
			bl = bell(mtof(n), 1.8)
			M.add(bl, bt(i * 0.5), 0.3); V.add(bl, bt(i * 0.5), 0.2)
	if name == 'resolve':
		for kk in range(beats):
			p = kk % 4
			nm = chord_at(kk)
			if p == 0 and kk < 8:
				M.add(kick(0.8), bt(kk), 0.6 * drums); kicks.append(bt(kk))
				M.add(bassn(mtof(CH[nm][0]), bs * 3), bt(kk), 0.75)
			if kk >= 8 and p == 0:
				M.add(bassn(mtof(CH[nm][0]), bs * 3.6), bt(kk), 0.7)
			if p in (0, 2):
				ns = [n + 12 for n in CH[nm][1]]
				bl = bell(mtof(ns[(kk // 2) % len(ns)]), 1.6)
				M.add(bl, bt(kk), 0.22); V.add(bl, bt(kk), 0.16)
	if name == 'end':
		M.add(sub(mtof(36), d + 0.5, 0.35), a, 0.8)
		for n in (84, 79, 76):
			bl = bell(mtof(n), 3.2)
			M.add(bl, a + 0.02, 0.28); V.add(bl, a + 0.02, 0.2)
		M.add(crash(), a, 0.55)

# foley (cue times from cues.json), not ducked
F = spec['foley']
for s in F.get('whoosh', []): FX.add(whoosh(), s, 0.5)
for s in F.get('click', []): FX.add(click(), s, 0.8)
tk = list(F.get('tick', []))
for a0, z0, st in F.get('tickRange', []): tk += list(np.arange(a0, z0, st))
for s in tk: FX.add(tick(2600), s, 0.7)
for s in F.get('pop', []): FX.add(pop(520), s, 0.55)
for s in F.get('chime', []):
	FX.add(bell(1318.5), s, 0.28); FX.add(bell(1975.5, 1.6), s + 0.02, 0.1); V.add(bell(1318.5), s, 0.25)
for s in F.get('impact', []): FX.add(impact(), s, 0.6)
if 'riserAt' in spec: FX.add(riser(2.0), spec['riserAt'] - 1.2, 0.4)

# the build's last beat drops out (fast fades, so no click), then the lift's downbeat lands in a vacuum
bname, ba, bb = [x for x in bounds if x[0] == 'build'][0]
beat_len = (bb - ba) / max(2, round((bb - ba) * K['targetBpm'] / 60))
g0, g1 = int((bb - beat_len * 0.9) * SR), int(bb * SR)
gate = np.ones(N)
f = int(0.03 * SR)
gate[g0:g1] = 0
gate[g0 - f:g0] = np.linspace(1, 0, f)
gate[g1 - f:g1] = np.linspace(0, 1, f)  # back up to full exactly on the downbeat, so the hit lands on time
gate[g0:g1 - f] = 0
M.x *= gate[:, None]
P.x *= gate[:, None]

# pump: the pad and arpeggio duck briefly on every kick
pump = np.ones(N)
tN = np.arange(N) / SR
for kt in kicks:
	i = int(kt * SR)
	seg = slice(i, min(N, i + int(0.5 * SR)))
	pump[seg] = np.minimum(pump[seg], 1 - 0.5 * np.exp(-(tN[seg] - kt) / 0.11))
music = M.x + P.x * pump[:, None]
wet = reverb(V.x, 2.4, 0.9)
music = music + wet * 0.55

# voice-first mixing: speech band ducks under every line, bass and air barely
w = np.zeros(N)
for vid, at in spec['vo']:
	a0, z0 = max(0, int((at - 0.12) * SR)), min(N, int((at + vo_len.get(vid, 2.0) + 0.1) * SR))
	w[a0:z0] = 1
k_s = int(0.14 * SR)
duck = np.convolve(w, np.ones(k_s) / k_s, mode='same')
duck = np.maximum(duck, np.roll(duck, -int(0.05 * SR)))  # a little look-ahead
db = lambda x: 10 ** (-x / 20)
low = np.stack([fft_filter(music[:, c], hi=250) for c in range(2)], 1)
rest = music - low
midb = np.stack([fft_filter(rest[:, c], hi=4000) for c in range(2)], 1)
top = rest - midb
dmid = K['voiceDuckDb']
music = low * (1 - duck * (1 - db(2.0)))[:, None] + midb * (1 - duck * (1 - db(dmid)))[:, None] + top * (1 - duck * (1 - db(5.0)))[:, None]

# level: the lift section's music (before voices) at musicDb RMS
la, lb = [x for x in bounds if x[0] == 'lift'][0][1:]
seg = music[int(la * SR):int(lb * SR)]
rms = np.sqrt(np.mean(seg ** 2))
music *= 10 ** (K['musicDb'] / 20) / (rms + 1e-9)
mix = music + FX.x * 0.5 + RB.x * 0.55 * 10 ** (K['musicDb'] / 20) / 0.07
# end: a gentle 0.7 s fade (the ringing chord is the last thing you hear)
fade = int(0.7 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
peak = np.abs(mix).max()
mix = np.tanh(mix * (0.9 / peak)) * 0.9  # safety soft clip
out = ROOT / 'public/fridays' / pathlib.Path(spec['music']['score']).name
with wave.open(str(out), 'wb') as wv:
	wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR)
	wv.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
print('wrote', out, f'{DUR:.2f}s')
if '--report' in sys.argv or True:
	for nm, a, b, bts, bpm in report:
		print(f'  {nm:8s} {a:6.2f} to {b:6.2f} s  {bts:3d} beats  {bpm:5.1f} BPM')
