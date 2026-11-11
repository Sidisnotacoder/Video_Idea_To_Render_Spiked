"""Score + foley for the Digital Concierge film (src/concierge/cues.json).

A mild bed in the showreel's chords (pad, a soft plucked arpeggio and a
light bass; no drums), whooshes on the scene changes, a chime when the
picker wheel lands, the football's impact, and the picker tick that
Question.jsx plays once per row. The bed ducks under the recordings
(cues.json -> duck).

Also renders mellowed copies of the recordings' voice: ref2-voice.wav (softer
top, the harsh 3 kHz range tamed, lightly compressed) for the answer scene,
and ref1-soft.wav / ref2-soft.wav (darker still, a voice in the room) for the
collage, which layers several of them over the music.

Run: python3 scripts/make-concierge-score.py  ->  public/concierge/score.wav, tick.wav, ref2-voice.wav, ref*-soft.wav
"""
import json, pathlib, subprocess, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
synth = (ROOT / 'scripts/make-soundtrack.py').read_text(encoding='utf-8').split('# ---------- arrangement ----------')[0]
g = {'__file__': str(ROOT / 'scripts/make-soundtrack.py')}
exec(synth, g)

cues = json.loads((ROOT / 'src/concierge/cues.json').read_text(encoding='utf-8'))
g['BEAT'] = BEAT = 60 / cues['bpm']
g['TOTAL'] = TOTAL = cues['beats'] * BEAT
g['N'] = N = int(TOTAL * g['SR'])
SR, Bus, t_of, tt = g['SR'], g['Bus'], g['t_of'], g['tt']
saw, fft_filter, reverb, rng = g['saw'], g['fft_filter'], g['reverb'], g['rng']
pluck, bass_note = g['pluck'], g['bass_note']
impact, whoosh, bell, riser, stab, tick, crash = g['impact'], g['whoosh'], g['bell'], g['riser'], g['stab'], g['tick'], g['crash']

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
for b in F['chime']: fx.add(bell(1318.5), b, 0.45); fx.add(bell(1975.5, 1.6), b + 0.02, 0.16); verb.add(bell(1318.5), b, 0.35)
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

out = ROOT / 'public/concierge'
out.mkdir(parents=True, exist_ok=True)

def write(path, x):
	with wave.open(str(path), 'wb') as w:
		w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
		w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())

write(out / 'score.wav', mix)
# the picker tick: a short, bright click with a little body
t = tt(0.05)
k = np.sin(2 * np.pi * 900 * t) * np.exp(-t * 160) * 0.25
k[:len(tt(0.02))] += tick(2600) * 1.6
write(out / 'tick.wav', np.stack([k, k], 1) * 0.8)
VOICE = 'highpass=f=90,lowpass=f=7000,treble=g=-5:f=4500,equalizer=f=3000:t=q:w=1.2:g=-4,acompressor=threshold=-22dB:ratio=2.5:attack=12:release=160,volume=1dB'
SOFT = 'highpass=f=140,lowpass=f=3800,treble=g=-8:f=3000,equalizer=f=2500:t=q:w=1.4:g=-5,acompressor=threshold=-24dB:ratio=3:attack=15:release=200,aecho=0.8:0.5:40:0.25'

def trim(name, s):
	"""out/Reference_*_new.mp4 -> public/concierge/<name>.mp4: trimmed, cropped to the app viewport,
	60 fps, and the HubSpot pill in the header blurred while it's on screen (cues.json -> sources)."""
	cx, cy, cw, ch = s['crop']
	chain, last = [f'[0:v]crop={cw}:{ch}:{cx}:{cy},fps=60[v0]'], 'v0'
	for i, (x, y, w, h, a, b) in enumerate(s['blur']):
		chain.append(f"[{last}]split[a{i}][b{i}];[b{i}]crop={w}:{h}:{x}:{y},boxblur=12:3:4:2[c{i}];[a{i}][c{i}]overlay={x}:{y}:enable='between(t,{a},{b})'[v{i + 1}]")
		last = f'v{i + 1}'
	subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s['ss']), '-t', str(s['t']), '-i', str(ROOT / s['file']), '-filter_complex', ';'.join(chain), '-map', f'[{last}]', '-map', '0:a',
		'-c:v', 'libx264', '-crf', '15', '-g', '60', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', str(out / f'{name}.mp4')], check=True)

for name, s in cues['sources'].items(): trim(name, s)

def render(src, af, dst):
	subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(ROOT / f'public/concierge/{src}.mp4'), '-vn', '-af', af, '-ar', str(SR), str(out / dst)], check=True)

render('ref2', VOICE, 'ref2-voice.wav')
render('ref1', SOFT, 'ref1-soft.wav')
render('ref2', SOFT, 'ref2-soft.wav')
print('wrote', out / 'score.wav', f'{TOTAL:.2f}s', ', tick.wav, ref2-voice.wav, ref1-soft.wav and ref2-soft.wav')
