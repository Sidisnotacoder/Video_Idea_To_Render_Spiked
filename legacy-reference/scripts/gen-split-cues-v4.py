"""Lays out the split-screen Two Fridays ads (v4) and writes src/twofridays/cues.json.

Same buyer, same question, played twice at once: Without SpikedAI (left) and With SpikedAI (right).
Assets: hero (about 45 s), cutH1/H2/H3 (about 20 s) and a 6 s bumper. Timed from the voice lengths
in src/twofridays/vo-index.json, so a new voice re-times everything.

    python scripts/gen-split-cues.py && python scripts/make-fridays-score.py && node scripts/render-fridays.mjs --dir v4-draft

(The v3 timeline generator is scripts/gen-fridays-cues.py; its cues are kept in src/twofridays/cues.v3-backup.json.)
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = json.loads((ROOT / 'src/twofridays/vo-index.json').read_text(encoding='utf-8'))
SEASON = 'tgiving'
OUTCOME = {'tgiving': 'Next review after Thanksgiving', 'dec': 'Next review in January'}[SEASON]
OUT = {'left': OUTCOME, 'right': 'Security signed off'}
HOOKS = {
	'H1': ('V0', ['Same buyer.', 'Same question.']),
	'H2': ('V2', ['What happens when the buyer', "asks something you don't know?"]),
	'H3': ('V3', ['"Let me get back to you"', 'can cost you the week.']),
}
END_DUR = 3.8
CPS = 46
r = lambda x: round(x, 2)


def build(hook=None, hero=False):
	nid, lines = ('V1', ["Every deal has a question", "you can't answer on the spot."]) if hero else HOOKS[hook]
	vo, fx = [], {'whoosh': [0.05], 'tick': [], 'tickRange': [], 'click': [], 'pop': [], 'chime': [], 'impact': []}
	h1 = 0.35
	hook_end = h1 + VO[nid] + 0.45
	vo.append([nid, r(h1)])
	mid = 'V4h' if hero else 'V4'
	m0 = hook_end + 0.1
	m0e = m0 + VO[mid]
	vo.append([mid, r(m0)])
	h0 = m0e + 0.35
	h0e = h0 + VO['V5']
	vo.append(['V5', r(h0)])
	note_at = h0e + 0.6 if hero else None
	a0 = h0e + (2.0 if hero else 0.8)  # the hero lets the left side play out
	ask = 'S1c'
	a0e = a0 + VO[ask]
	vo.append([ask, r(a0)])
	ans = 'R1' if hero else 'R1c'
	rv = a0e + 0.4
	rve = rv + VO[ans]
	vo.append([ans, r(rv)])
	slide = rv + (0.6 if hero else 0.3)
	card = rv + (1.1 if hero else 0.9)
	question = m0e + 0.4
	summary = rve + 0.9 if hero else None
	friday = (summary + 3.8) if hero else rve + 1.6
	p = {'hookEnd': r(hook_end), 'maya': [r(m0), r(m0e)], 'hold': [r(h0), r(h0e)], 'ask': [r(a0), r(a0e)], 'ans': [r(rv), r(rve)], 'voFile': ans, 'questionAt': r(question), 'slideAt': r(slide), 'cardAt': r(card), 'fridayAt': r(friday), 'outcome': OUT}
	if hero:
		p['summaryAt'] = r(summary); p['noteAt'] = r(note_at)
		fx['tickRange'] += [[r(note_at + 0.3), r(note_at + 0.3 + 50 / 26), 0.09]]
		fx['pop'].append(r(summary))
	fx['pop'] += [r(question), r(slide), r(card)]
	fx['tickRange'].append([r(question + 0.15), r(question + 0.15 + 25 / 34), 0.09])
	fx['chime'].append(r(friday + 0.2))
	if hero:
		vo.append(['V0', r(friday + 0.5)])
	end0 = friday + (2.6 if not hero else 3.2)
	vo.append(['N5', r(end0 + 1.0)])
	segs = [
		{'scene': 'split', 'from': 0, 'to': r(end0 + 0.2), 'p': p},
		{'scene': 'hook', 'from': 0, 'to': r(hook_end), 'p': {'blocks': [{'lines': lines, 'from': r(h1), 'to': r(hook_end - 0.1), 'accent': 1}]}},
		{'scene': 'end', 'from': r(end0), 'to': r(end0 + END_DUR), 'p': {}},
	]
	fx['whoosh'] += [r(end0 - 0.1)]
	fx['impact'].append(r(end0 + 0.87))
	vo = sorted(vo, key=lambda x: x[1])
	return {'dur': r(end0 + END_DUR), 'segments': segs, 'vo': vo, 'foley': {k: v for k, v in fx.items() if v}, 'riserAt': r(end0)}


def bumper():
	vo = [['V0', 0.15], ['R1c', 2.4]]
	fx = {'whoosh': [0.05, 4.4], 'pop': [1.6, 2.6, 3.4], 'chime': [3.5], 'impact': [5.1]}
	p = {'hookEnd': 2.1, 'maya': [0, 0], 'hold': [0.9, 2.3], 'ask': [2.3, 2.3], 'ans': [2.4, r(2.4 + VO['R1c'])], 'voFile': 'R1c', 'questionAt': 1.6, 'slideAt': 2.6, 'cardAt': 3.4, 'fridayAt': 99, 'outcome': OUT}
	segs = [
		{'scene': 'split', 'from': 0, 'to': 4.7, 'p': p},
		{'scene': 'hook', 'from': 0, 'to': 2.2, 'p': {'blocks': [{'lines': ['Same buyer.', 'Same question.'], 'from': 0.15, 'to': 2.1, 'accent': 1}]}},
		{'scene': 'bump', 'from': 4.5, 'to': 6.0, 'p': {}},
	]
	return {'dur': 6.0, 'segments': segs, 'vo': vo, 'foley': fx}


assets = {'hero': build(hero=True), 'cutH1': build('H1'), 'cutH2': build('H2'), 'cutH3': build('H3'), 'bumper': bumper()}
for k, v in assets.items():
	print(f'{k:7s} {v["dur"]:6.2f} s  ({len(v["segments"])} segments, {len(v["vo"])} voice lines)')
(ROOT / 'src/twofridays/cues.json').write_text(json.dumps({'season': SEASON, 'bpm': 96, 'assets': assets}, indent='\t', ensure_ascii=False) + '\n', encoding='utf-8')
print('wrote src/twofridays/cues.json')
