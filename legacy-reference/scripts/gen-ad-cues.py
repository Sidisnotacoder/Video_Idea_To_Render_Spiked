"""Lays out the Watch Ruby Work ads and writes src/ads/cues.json.

The three 30 s hook ads (A, B, C) share one middle and payoff and differ only in the opener, so
the hook test is clean. Every voice line is placed from its real duration (src/ads/vo-index.json),
anchored backward from the end card, so changing a voice or a line re-times everything:

    python scripts/make-ad-vo.py      # voices + durations
    python scripts/gen-ad-cues.py     # timelines -> src/ads/cues.json
    python scripts/make-ad-score.py   # score + foley from the timelines

Times are seconds from the start of each ad. Edit the look in src/ads/scenes/, not here.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = json.loads((ROOT / 'src/ads/vo-index.json').read_text(encoding='utf-8'))
base = json.loads((ROOT / 'src/ads/cues.json').read_text(encoding='utf-8'))

DUR = 30.0
END0 = 27.0            # the end card (football sting) runs END0 -> DUR
ACTION = 6.0           # length of the action scene
r = lambda x: round(x, 2)


def build(key):
	hook = {'A': ['VO-A1', 'VO-A2'], 'B': ['VO-B1', 'VO-B2'], 'C': ['VO-C1', 'VO-C2']}[key]
	vo, fx = [], {'whoosh': [], 'tick': [], 'tickRange': [], 'click': [], 'pop': [], 'chime': [], 'impact': []}

	# opener
	h1 = 0.35
	h2 = h1 + VO[hook[0]] + (0.5 if key == 'B' else 0.45)
	hook_end = h2 + VO[hook[1]] + 0.55
	vo += [[hook[0], r(h1)], [hook[1], r(h2)]]

	# payoff, anchored to the end card
	p2 = END0 - 0.25 - VO['VO-P2']
	p1 = p2 - 0.35 - VO['VO-P1']
	P0 = p1 - 0.4                       # the week fades back in
	vo += [['VO-P1', r(p1)], ['VO-P2', r(p2)], ['VO-END', r(END0 + 1.9)]]

	# action, then the live moment, anchored backward from the payoff
	A0 = P0 + 0.3 - ACTION
	a1 = A0 + 1.0
	vo.append(['VO-1', r(a1)])
	analyze = a1 + 0.15
	create = analyze + 1.5
	tasks = [r(create + 0.35 + 0.35 * i) for i in range(3)]
	toast = create + 1.3
	nxt = create + 1.7

	ruby_end = A0 + 0.2
	ruby = ruby_end - VO['RUBY']
	priya = ruby - 0.45 - VO['PRIYA']
	speak = [{'who': 'priya', 'from': r(priya), 'to': r(priya + VO['PRIYA'])}, {'who': 'ruby', 'from': r(ruby), 'to': r(ruby_end)}]
	vo += [['PRIYA', r(priya)], ['RUBY', r(ruby)]]
	if key != 'C':   # C shows the question as a bubble and lets the silence hang
		maya = priya - 0.35 - VO['MAYA']
		speak.insert(0, {'who': 'maya', 'from': r(maya), 'to': r(maya + VO['MAYA'])})
		vo.append(['MAYA', r(maya)])
	vo.sort(key=lambda x: x[1])
	evidence = ruby + 1.1
	live_end = A0 + 0.3

	meeting = {'speak': speak, 'evidenceAt': r(evidence), 'ruby': [r(ruby), r(ruby_end)]}
	segs = []
	hook_blocks = {
		'A': [{'lines': ['Everyone’s seen AI', 'answer a question.'], 'from': r(h1), 'to': r(h2 - 0.15), 'accent': 1}, {'lines': ['Watch it move', 'a deal forward.'], 'from': r(h2), 'to': r(hook_end - 0.1), 'accent': 1}],
		'B': [{'lines': ['10 meetings.', 'One week.'], 'from': r(h1), 'to': r(h2 - 0.15), 'accent': 1}, {'lines': ['Watch {name} work', 'every one.'], 'from': r(h2), 'to': r(hook_end - 0.1), 'accent': 1}],
		'C': [{'lines': ['Say “Hey {name}”', 'in your next meeting.'], 'from': r(h1), 'to': r(h2 - 0.15), 'accent': 1}, {'lines': ['Watch what', 'happens.'], 'from': r(h2), 'to': r(hook_end - 0.1), 'accent': 1}],
	}[key]
	fx['whoosh'].append(0.05)

	if key == 'A':
		segs.append({'scene': 'deal', 'from': 0, 'to': r(hook_end + 0.3), 'p': {'msg': {'who': 'Maya', 'text': 'Can you walk us through onboarding?', 'at': 1.0}, 'shudder': r(h2), 'tin': 0.01}})
		segs.append({'scene': 'hook', 'from': 0, 'to': r(hook_end), 'p': {'blocks': hook_blocks}})
		segs.append({'scene': 'meeting', 'from': r(hook_end - 0.2), 'to': r(live_end), 'p': meeting})
	elif key == 'B':
		segs.append({'scene': 'week', 'from': 0, 'to': r(hook_end + 0.3), 'p': {'drop': [0.15, 1.5], 'done': [[0, 0]], 'counter': [1.4, hook_end + 0.3, 'total'], 'chips': [], 'dim': 0.55, 'orbit': True, 'tin': 0.01}})
		segs.append({'scene': 'hook', 'from': 0, 'to': r(hook_end), 'p': {'blocks': hook_blocks}})
		segs.append({'scene': 'meeting', 'from': r(hook_end - 0.2), 'to': r(live_end), 'p': meeting})
	else:
		m = dict(meeting, bubble={'who': 'maya', 'text': 'Can you walk us through onboarding?', 'from': 0.5, 'to': r(priya + 0.1)}, dim=0.5, dimUntil=r(hook_end))
		segs.append({'scene': 'meeting', 'from': 0, 'to': r(live_end), 'p': dict(m, tin=0.01)})
		segs.append({'scene': 'hook', 'from': 0, 'to': r(hook_end), 'p': {'blocks': hook_blocks}})
	fx['whoosh'] += [r(hook_end - 0.2)]
	fx['pop'].append(r(evidence))

	segs.append({'scene': 'action', 'from': r(A0), 'to': r(P0 + 0.3), 'p': {'analyze': [r(analyze), r(analyze + 1.2)], 'create': r(create), 'tasks': tasks, 'toast': r(toast), 'nextStep': r(nxt), 'cursor': True}})
	fx['whoosh'].append(r(A0))
	fx['click'] += [r(analyze), r(create)]
	fx['pop'] += tasks
	fx['chime'].append(r(toast))

	# payoff: the week cascades to done, then the ten blocks fly into one summary card
	cas0 = P0 + 0.5
	cas1 = cas0 + 1.9
	fly0 = p2 - 0.15
	fly1 = fly0 + 1.15
	chips = [{'at': r(cas0 + 0.45), 'label': 'Answer sourced', 'ev': 0}, {'at': r(cas0 + 0.9), 'label': '3 tasks in your CRM', 'ev': 1}, {'at': r(cas0 + 1.35), 'label': 'Follow-up drafted', 'ev': 2}]
	segs.append({'scene': 'week', 'from': r(P0), 'to': r(END0 + 0.15), 'p': {'drop': [r(P0), r(P0 + 0.8)], 'done': [[0, 0], [r(cas0), 0], [r(cas1), 10]], 'chips': chips, 'counter': [r(P0 + 0.5), END0, 'n'], 'tag': [r(P0 + 0.5), END0], 'ff': [r(cas0), r(cas1)], 'fly': [r(fly0), r(fly1)], 'tilt': True}})
	segs.append({'scene': 'summary', 'from': r(fly0), 'to': r(END0 + 0.15), 'p': {'open': r(fly1 - 0.35)}})
	fx['whoosh'] += [r(P0), r(END0 - 0.12)]
	fx['tickRange'].append([r(cas0), r(cas1), 0.16])
	fx['pop'] += [c['at'] for c in chips]
	fx['chime'] += [r(cas1), r(fly1)]

	segs.append({'scene': 'end', 'from': END0, 'to': DUR, 'p': {}})
	fx['impact'].append(r(END0 + 0.87))
	out = {'dur': DUR, 'segments': segs, 'vo': vo, 'foley': {k: v for k, v in fx.items() if v}, 'riserAt': END0}
	assert vo[-2][1] + VO[vo[-2][0]] < END0 + 0.4, ('payoff voice runs into the end card', key)
	return out, {'hookEnd': r(hook_end), 'A0': r(A0), 'P0': r(P0), 'ruby': (r(ruby), r(ruby_end)), 'p1': r(p1), 'p2': r(p2)}


assets = {}
for k, name in [('A', 'cutA'), ('B', 'cutB'), ('C', 'cutC')]:
	assets[name], dbg = build(k)
	print(name, dbg)

# the 6 s bumper keeps its own short structure
assets['bumper'] = {
	'dur': 6.0,
	'segments': [
		{'scene': 'deal', 'from': 0, 'to': 2.3, 'p': {'shudder': 1.0, 'tin': 0.01}},
		{'scene': 'hook', 'from': 0, 'to': 2.2, 'p': {'blocks': [{'lines': ['Watch it move', 'a deal forward.'], 'from': 0.15, 'to': 2.1, 'accent': 1}]}},
		{'scene': 'action', 'from': 2.0, 'to': 5.1, 'p': {'create': 2.6, 'tasks': [3.0, 3.3, 3.6], 'toast': 3.8, 'nextStep': 4.1, 'cursor': True}},
		{'scene': 'bump', 'from': 5.0, 'to': 6.0, 'p': {}},
	],
	'vo': [['VO-A2', 0.3]],
	'foley': {'whoosh': [0.05, 2.0, 4.95], 'click': [2.55], 'pop': [3.0, 3.3, 3.6], 'chime': [3.85], 'impact': [5.05]},
}

base['assets'] = assets
(ROOT / 'src/ads/cues.json').write_text(json.dumps(base, indent='\t', ensure_ascii=False) + '\n', encoding='utf-8')
print('wrote src/ads/cues.json')
