"""Score + foley for the Concierge Guide film (src/guide/cues.json).

The Digital Concierge film's bed (pad, soft plucked arpeggio, light bass; no
drums) stretched to this timeline, with its foley: whooshes on the scene
changes, a click when the cursor opens the Concierge, ticks as each question
is asked, chimes when objectives land and Autopilot turns on, pops as an
answer card or chip appears, and the football's impact. The bed ducks under
the two recorded answers (cues.json -> duck).

Also renders ref1-voice.wav (the Autopilot answer) and ref2-voice.wav (the
meeting-objectives answer): the new recordings' voice, mellowed.

Run: python3 scripts/make-guide-score.py  ->  public/guide/score.wav, public/concierge/ref{1,2}-voice.wav
"""
import json, pathlib, subprocess, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
synth = (ROOT / 'scripts/make-soundtrack.py').read_text(encoding='utf-8').split('# ---------- arrangement ----------')[0]
g = {'__file__': str(ROOT / 'scripts/make-soundtrack.py')}
exec(synth, g)

cues = json.loads((ROOT / 'src/guide/cues.json').read_text(encoding='utf-8'))
g['BEAT'] = BEAT = 60 / cues['bpm']
g['TOTAL'] = TOTAL = cues['beats'] * BEAT
g['N'] = N = int(TOTAL * g['SR'])
SR, Bus, t_of, tt = g['SR'], g['Bus'], g['t_of'], g['tt']
saw, fft_filter, reverb = g['saw'], g['fft_filter'], g['reverb']
pluck, bass_note = g['pluck'], g['bass_note']
impact, whoosh, bell, riser, stab, tick, crash, click, pop = g['impact'], g['whoosh'], g['bell'], g['riser'], g['stab'], g['tick'], g['crash'], g['click'], g['pop']

F = cues['foley']; sec = cues['sections']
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

out = ROOT / 'public/guide'
out.mkdir(parents=True, exist_ok=True)
with wave.open(str(out / 'score.wav'), 'wb') as w:
	w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
	w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())

VOICE = 'highpass=f=90,lowpass=f=7000,treble=g=-5:f=4500,equalizer=f=3000:t=q:w=1.2:g=-4,acompressor=threshold=-22dB:ratio=2.5:attack=12:release=160,volume=1dB'
for n in ('ref1', 'ref2'):  # the new recordings: ref1 = Autopilot answer, ref2 = meeting objectives
	subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(ROOT / f'public/concierge/{n}.mp4'), '-vn', '-af', VOICE, '-ar', str(SR), str(ROOT / f'public/concierge/{n}-voice.wav')], check=True)
print('wrote', out / 'score.wav', f'{TOTAL:.2f}s', 'and public/concierge/ref1-voice.wav, ref2-voice.wav')
