"""Score + foley for the Join Guide film (src/join/cues.json).

The Concierge Guide's bed (pad, soft plucked arpeggio, light bass; no drums)
on this timeline, with its foley: whooshes on the whip-pans and titles, ticks
on the numbered steps, pops as documents land, cards and tasks drop in, clicks
for the cursor, chimes when the Knowledge Base is ready, the Twin goes live,
SpikedAI joins from the calendar and the tasks sync, and the football's impact.
No voice, so the bed sits a little higher than the guide's.

Foley times in cues.json are stage seconds (impactBeat is in beats).

Run: python3 scripts/make-join-score.py  ->  public/join/score.wav
"""
import json, pathlib, sys, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
synth = (ROOT / 'scripts/make-soundtrack.py').read_text(encoding='utf-8').split('# ---------- arrangement ----------')[0]
g = {'__file__': str(ROOT / 'scripts/make-soundtrack.py')}
exec(synth, g)

cues = json.loads((ROOT / 'src/join/cues.json').read_text(encoding='utf-8'))
SHORT = '--short' in sys.argv  # the faster cut: same foley, stage seconds warped (cues.short.warp)
if SHORT:
	S = cues['short']
	cues = {**cues, 'beats': S['beats'], 'sections': S['sections'], 'foley': {**cues['foley'], 'impactBeat': S['impactBeat']}}
	WX, WY = [k[1] for k in S['warp']], [k[0] for k in S['warp']]
	warp_out = lambda s: float(np.interp(s, WX, WY))  # source stage seconds -> short stage seconds
else:
	warp_out = lambda s: s
g['BEAT'] = BEAT = 60 / cues['bpm']
g['TOTAL'] = TOTAL = cues['beats'] * BEAT
g['N'] = N = int(TOTAL * g['SR'])
SR, Bus, t_of, tt = g['SR'], g['Bus'], g['t_of'], g['tt']
saw, fft_filter, reverb = g['saw'], g['fft_filter'], g['reverb']
pluck, bass_note = g['pluck'], g['bass_note']
impact, whoosh, bell, riser, tick, crash, click, pop, stab = g['impact'], g['whoosh'], g['bell'], g['riser'], g['tick'], g['crash'], g['click'], g['pop'], g['stab']

F = cues['foley']; sec = cues['sections']
beat = lambda s: sec['stage'][0] + warp_out(s) / BEAT  # stage seconds -> beats
CH = [(55.0, [220, 261.63, 329.63]), (43.65, [174.61, 220, 261.63]), (65.41, [196, 261.63, 329.63]), (49.0, [196, 246.94, 293.66])]

music, fx, verb = Bus(), Bus(), Bus()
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

out = ROOT / 'public/join'
out.mkdir(parents=True, exist_ok=True)
name = 'score-short.wav' if SHORT else 'score.wav'
with wave.open(str(out / name), 'wb') as w:
	w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
	w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
print('wrote', out / name, f'{TOTAL:.2f}s')
