"""Lays out the v5 split-screen ad ("Q4 moves fast...") and writes src/twofridays/cues.json (one asset: hero).

Same buyer question played twice at once: Without SpikedAI (left), With SpikedAI (right, where Ruby joins and
surfaces the answer on the rep's screen). Everything is timed from the real voice lengths in
src/twofridays/vo-index.json, so replacing a placeholder with an ElevenLabs file re-times the whole film.
Nothing is sped up: if the lines do not fit the 30 s target, the film is longer and the report says so.

    python scripts/gen-split-cues.py && python scripts/make-fridays-score.py && node scripts/render-fridays.mjs --dir <new-dir>

(The v4 generator is scripts/gen-split-cues-v4.py; its data is in src/twofridays/*.v4-backup.json.)
"""
import json, pathlib, re, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = json.loads((ROOT / 'src/twofridays/vo-index.json').read_text(encoding='utf-8'))
OUT = {'left': 'Pending technical clarification', 'right': 'Ready for procurement'}
HOOK = ['But what if', 'you had some help?']
HOOK_LEN = 2.7
OPEN1 = ['Q4 moves fast.']
OPEN2 = ['And sometimes,', 'one Friday can make', 'all the difference.']  # on screen with the narrator's opening line


def sentence_break(vid, first_chars, total_chars):
	"""Seconds into the voice file where the second sentence starts: the end of the first real pause
	(0.3 s or longer) in the audio, so it follows any recording; falls back to the character share."""
	wav = ROOT / f'public/fridays/vo/{vid}.wav'
	try:
		err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(wav), '-af', 'silencedetect=noise=-38dB:d=0.15', '-f', 'null', '-'], capture_output=True, text=True).stderr
		ends = [(float(a), float(b)) for a, b in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', err)]
		for end, dur in ends:
			if dur >= 0.3 and end > 0.5:
				return end
	except OSError:
		pass
	return VO[vid] * first_chars / total_chars + 0.3
r = lambda x: round(x, 2)

vo, fx = [], {'whoosh': [0.05], 'tick': [], 'tickRange': [], 'click': [], 'pop': [], 'chime': [], 'impact': []}

# 0:00 opening: both scenarios appear
w0 = 0.3
w0e = w0 + VO['W0']
break2 = w0 + sentence_break('W0', len('Q4 moves fast.'), len('Q4 moves fast. And sometimes, one Friday can make all the difference.'))
vo.append(['W0', r(w0)])
# the problem: the buyer asks, the rep hesitates (the same on both sides)
m0 = w0e + 0.4
m0e = m0 + VO['W1']
vo.append(['W1', r(m0)])
h0 = m0e + 0.4
h0e = h0 + VO['W2']
vo.append(['W2', r(h0)])
question = m0 + 0.1
postponed = h0e + 0.3
# the hook, over the split
hook0 = h0e + 1.3
hook1 = hook0 + HOOK_LEN
# Ruby joins and surfaces the answer
ruby = hook1 - 0.2
w4 = ruby + 0.4
w4e = w4 + VO['W4']
vo.append(['W4', r(w4)])
surface = ruby + 0.8
guide, info, answer = surface + 2.6, surface + 2.8, surface + 0.9
# the rep answers, the follow-up is captured
w5 = w4e + 0.35
w5e = w5 + VO['W5']
vo.append(['W5', r(w5)])
summary = w5 + 2.0
# Friday outcome
friday = w5e + 0.6
w6 = friday + 0.4
w6e = w6 + VO['W6']
vo.append(['W6', r(w6)])
end0 = max(w6e, friday + 3.2) + 0.3
w7 = end0 + 1.2
vo.append(['W7', r(w7)])
END_DUR = max(3.8, 1.2 + VO['W7'] + 0.7)

p = {
	'dimWindows': [[0, r(w0e + 0.2)], [r(hook0), r(hook1)]],
	'maya': [r(m0), r(m0e)], 'hold': [r(h0), r(h0e)], 'rep': [r(w5), r(w5e)],
	'questionAt': r(question), 'postponedAt': r(postponed), 'rubyAt': r(ruby), 'surfaceAt': r(surface),
	'guideAt': r(guide), 'infoAt': r(info), 'answerAt': r(answer), 'summaryAt': r(summary), 'fridayAt': r(friday), 'outcome': OUT,
}
fx['whoosh'] += [r(hook0), r(ruby), r(end0 - 0.1)]
fx['pop'] += [r(postponed), r(surface), r(guide), r(info), r(answer), r(summary)]
fx['chime'] += [r(ruby + 0.3), r(friday + 0.2)]
fx['tickRange'].append([r(question), r(question + len('Can our reps sign in using Gmail?') / 34), 0.09])
fx['impact'].append(r(end0 + 0.87))
segs = [
	{'scene': 'split', 'from': 0, 'to': r(end0 + 0.2), 'p': p},
	{'scene': 'hook', 'from': 0, 'to': r(w0e + 0.35), 'p': {'blocks': [
		{'lines': OPEN1, 'from': r(w0), 'to': r(break2 - 0.15), 'accent': 0},
		{'lines': OPEN2, 'from': r(break2), 'to': r(w0e + 0.2), 'accent': 2},
	]}},
	{'scene': 'hook', 'from': r(hook0 - 0.1), 'to': r(hook1), 'p': {'blocks': [{'lines': HOOK, 'from': r(hook0), 'to': r(hook1 - 0.1), 'accent': 1}]}},
	{'scene': 'end', 'from': r(end0), 'to': r(end0 + END_DUR), 'p': {'lines': ['DIGITAL COLLEAGUES.', 'FOR YOU.'], 'sub': '', 'url': 'BOOK YOUR LIVE DEMO → spiked.ai', 'cutBeat': 999}},  # cutBeat 999: hold the final screen to the end (no hard cut to black)
]
vo = sorted(vo, key=lambda x: x[1])
# music: the sections the v9 score follows, each landing on a film event (scripts/make-fridays-score-v2.py)
endhit = end0 + 0.87  # the logo's impact
music = {'score': 'fridays/score-hero-v9.wav', 'sections': [['open', 0], ['problem', r(w0e + 0.2)], ['build', r(hook0)], ['lift', r(ruby)], ['resolve', r(friday)], ['end', r(endhit)]], 'summaryAt': r(summary)}
hero = {'dur': r(end0 + END_DUR), 'segments': segs, 'vo': vo, 'foley': {k: v for k, v in fx.items() if v}, 'riserAt': r(end0), 'music': music, 'score': music['score']}
print(f'hero {hero["dur"]:.2f} s (target 30 s), {len(vo)} voice lines')
for lid, at in vo:
	print(f'  {lid:3s} {at:6.2f} to {at + VO[lid]:6.2f}')
(ROOT / 'src/twofridays/cues.json').write_text(json.dumps({'season': 'none', 'bpm': 96, 'assets': {'hero': hero}}, indent='\t', ensure_ascii=False) + '\n', encoding='utf-8')
print('wrote src/twofridays/cues.json')
