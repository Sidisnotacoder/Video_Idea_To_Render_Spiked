"""Lays out the Two Fridays ads and writes src/twofridays/cues.json.

Assets: hero (about 45 to 50 s), cutH1 / cutH2 / cutH3 (about 20 to 22 s, one per hook) and a 6 s bumper.
Every scene, voice line and sound cue is placed from the real voice durations (src/twofridays/vo-index.json),
so changing a voice or a line re-times the whole film:

    python scripts/make-fridays-vo.py      # voices + durations
    python scripts/gen-fridays-cues.py     # timelines -> src/twofridays/cues.json
    python scripts/make-fridays-score.py   # score + foley
    node scripts/render-fridays.mjs        # renders to the campaign folder

SEASON picks the review-date wording: 'tgiving' (after Thanksgiving) or 'dec' (in January).
Times are seconds from the start of each asset.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = json.loads((ROOT / 'src/twofridays/vo-index.json').read_text(encoding='utf-8'))
SEASON = 'tgiving'
TEXT = {
	'tgiving': {
		'slip': 'At risk · next review after Thanksgiving',
		'reply_full': "Thanks! Security met yesterday. Their next review is after Thanksgiving. I'll ask procurement what that does to our December date.",
		'reply_short': 'Security met yesterday. Next review is after Thanksgiving.',
	},
	'dec': {
		'slip': 'At risk · next review in January',
		'reply_full': "Thanks! Security met yesterday. Their next review is in January. I'll ask procurement what that does to our signing date.",
		'reply_short': 'Security met yesterday. Next review is in January.',
	},
}[SEASON]
HOOKS = {
	'H1': ('N1', ['Same buyer. Same call.', 'Two very different Fridays.']),
	'H2': ('N1b', ["What's still between", 'this deal and signature?']),
	'H3': ('N1c', ['Security meets Thursday.', 'Is your follow-up ready?']),
}
END_DUR = 3.8
CPS = 46
r = lambda x: round(x, 2)


def finish(dur, segs, vo, fx, end0):
	vo = sorted(vo, key=lambda x: x[1])
	return {'dur': r(dur), 'segments': segs, 'vo': vo, 'foley': {k: v for k, v in fx.items() if v}, 'riserAt': r(end0)}


def hero(hook):
	nid, lines = HOOKS[hook]
	vo, fx = [], {'whoosh': [0.05], 'tick': [], 'tickRange': [], 'click': [], 'pop': [], 'chime': [], 'impact': []}
	segs = []
	# hook over the forecast row
	h1 = 0.35
	hook_end = h1 + VO[nid] + 0.4
	vo.append([nid, r(h1)])
	segs.append({'scene': 'forecast', 'from': 0, 'to': r(hook_end + 0.3), 'p': {'states': [[0, 'pending']], 'chipAt': 99, 'tin': 0.01}})
	segs.append({'scene': 'hook', 'from': 0, 'to': r(hook_end), 'p': {'blocks': [{'lines': lines, 'from': r(h1), 'to': r(hook_end - 0.1), 'accent': 1}]}})
	# Wednesday, the call
	w0 = hook_end - 0.2
	b1 = w0 + 0.9
	b1e = b1 + VO['B1']
	b2 = b1e + 0.4
	b2e = b2 + VO['B2']
	w1 = b2e + 0.6
	vo += [['B1', r(b1)], ['B2', r(b2)]]
	segs.append({'scene': 'call', 'from': r(w0), 'to': r(w1), 'p': {'speak': [{'who': 'maya', 'from': r(b1), 'to': r(b1e)}, {'who': 'maya', 'from': r(b2), 'to': r(b2e)}], 'dayTag': 'Wednesday · the call', 'chipAt': r(b2)}})
	fx['whoosh'].append(r(w0)); fx['pop'].append(r(b2))
	# Friday, take one
	e0 = w1 - 0.2
	sent = e0 + 0.7
	rep = sent + 1.5
	type_dur = len(TEXT['reply_full']) / CPS
	slip = rep + 2.2
	e1 = rep + type_dur + 1.2
	vo.append(['N2', r(e0 + 0.4)])
	segs.append({'scene': 'email', 'from': r(e0), 'to': r(e1), 'p': {'dayTag': 'Friday · take one', 'sent': {'at': r(sent), 'label': 'Sent Fri 9:02 AM'}, 'reply': {'at': r(rep), 'text': TEXT['reply_full'], 'cps': CPS}, 'rowStates': [[0, 'pending'], [r(slip), 'slip']], 'slipText': TEXT['slip']}})
	fx['whoosh'].append(r(e0)); fx['click'].append(r(sent)); fx['tickRange'].append([r(rep), r(rep + type_dur), 0.09]); fx['pop'].append(r(slip))
	# rewind
	r0 = e1 - 0.3
	n3 = r0 + 0.4
	r1 = n3 + VO['N3'] + 0.5
	vo.append(['N3', r(n3)])
	segs.append({'scene': 'rewind', 'from': r(r0), 'to': r(r1), 'p': {'label': 'Rewind to Wednesday', 'from': 'FRI', 'to': 'WED'}})
	fx['whoosh'].append(r(r0)); fx['tickRange'].append([r(r0 + 0.2), r(r1 - 0.2), 0.06])
	# title card: Ruby named here
	t0 = r1 - 0.2
	nt = t0 + 0.35
	t1 = nt + VO['NT'] + 0.3
	vo.append(['NT', r(nt)])
	segs.append({'scene': 'title', 'from': r(t0), 'to': r(t1), 'p': {'at': r(t0 + 0.1)}})
	fx['whoosh'].append(r(t0)); fx['chime'].append(r(nt + 0.1))
	# with the Digital Colleague
	c0 = t1 - 0.2
	s1 = c0 + 0.9
	s1e = s1 + VO['S1']
	rv = s1e + 0.45
	rve = rv + VO['R1']
	slide = rv + 0.6
	card = rv + 1.1
	b2b = rve + 0.45
	b2be = b2b + VO['B2']
	c1 = b2be + 0.5
	vo += [['S1', r(s1)], ['R1', r(rv)], ['B2', r(b2b)]]
	segs.append({'scene': 'colleague', 'from': r(c0), 'to': r(c1), 'p': {'speak': [{'who': 'seller', 'from': r(s1), 'to': r(s1e)}, {'who': 'colleague', 'from': r(rv), 'to': r(rve)}, {'who': 'maya', 'from': r(b2b), 'to': r(b2be)}], 'colleague': [r(rv), r(rve)], 'questionAt': r(s1 + 1.0), 'slideAt': r(slide), 'cardAt': r(card), 'voFile': 'R1'}})
	fx['whoosh'].append(r(c0)); fx['pop'] += [r(slide), r(card)]
	# after the call
	a0 = c1 - 0.2
	note_end = a0 + 2.5
	sent2 = note_end - 0.2
	rep2 = sent2 + 1.2
	reply2 = "Forwarded to security. We're on Thursday's agenda."
	a1 = rep2 + len(reply2) / CPS + 1.0
	segs.append({'scene': 'note', 'from': r(a0), 'to': r(note_end + 0.2), 'p': {'at': r(a0 + 0.3), 'dayTag': 'Wednesday · after the call'}})
	segs.append({'scene': 'email', 'from': r(sent2 - 0.3), 'to': r(a1), 'p': {'dayTag': 'Wednesday · that afternoon', 'sent': {'at': r(sent2), 'label': 'Sent Wed 4:12 PM'}, 'reply': {'at': r(rep2), 'text': reply2, 'cps': CPS}, 'rowStates': [[0, 'pending']], 'slipText': TEXT['slip'], 'tin': 0.3}})
	fx['whoosh'].append(r(a0)); fx['pop'].append(r(a0 + 0.6)); fx['click'].append(r(sent2)); fx['tickRange'].append([r(rep2), r(rep2 + len(reply2) / CPS), 0.09])
	# Friday, take two
	k0 = a1 - 0.2
	reply3 = 'Security signed off yesterday. Procurement has the green light.'
	k_rep = k0 + 0.9
	k1 = k_rep + len(reply3) / CPS + 0.9
	vo.append(['N4', r(k0 + 0.3)])
	segs.append({'scene': 'forecast', 'from': r(k0), 'to': r(k1), 'p': {'states': [[r(k0), 'slip'], [r(k0 + 0.7), 'green']], 'reply': {'at': r(k_rep), 'text': reply3, 'cps': CPS}, 'dayTag': 'Friday · take two', 'chipAt': 99, 'slipText': TEXT['slip'], 'tin': 0.3}})
	fx['whoosh'].append(r(k0)); fx['chime'].append(r(k0 + 0.8)); fx['tickRange'].append([r(k_rep), r(k_rep + len(reply3) / CPS), 0.09])
	# end card
	end0 = k1 - 0.2
	vo.append(['N5', r(end0 + 1.0)])
	segs.append({'scene': 'end', 'from': r(end0), 'to': r(end0 + END_DUR), 'p': {}})
	fx['whoosh'].append(r(end0 - 0.1)); fx['impact'].append(r(end0 + 0.87))
	return finish(end0 + END_DUR, segs, vo, fx, end0)


def cut(hook):
	nid, lines = HOOKS[hook]
	vo, fx = [], {'whoosh': [0.05], 'tick': [], 'tickRange': [], 'click': [], 'pop': [], 'chime': [], 'impact': []}
	segs = []
	h1 = 0.35
	hook_end = h1 + VO[nid] + 0.35
	vo.append([nid, r(h1)])
	segs.append({'scene': 'forecast', 'from': 0, 'to': r(hook_end + 0.3), 'p': {'states': [[0, 'pending']], 'chipAt': r(h1 + 0.5), 'tin': 0.01}})
	segs.append({'scene': 'hook', 'from': 0, 'to': r(hook_end), 'p': {'blocks': [{'lines': lines, 'from': r(h1), 'to': r(hook_end - 0.1), 'accent': 1}]}})
	# Friday, take one (short)
	e0 = hook_end - 0.2
	sent = e0 + 0.5
	rep = sent + 0.9
	td = len(TEXT['reply_short']) / CPS
	slip = rep + 1.0
	e1 = rep + td + 0.9
	vo.append(['N2', r(e0 + 0.3)])
	segs.append({'scene': 'email', 'from': r(e0), 'to': r(e1), 'p': {'dayTag': 'Friday · take one', 'sent': {'at': r(sent), 'label': 'Sent Fri 9:02 AM'}, 'reply': {'at': r(rep), 'text': TEXT['reply_short'], 'cps': CPS}, 'rowStates': [[0, 'pending'], [r(slip), 'slip']], 'slipText': TEXT['slip']}})
	fx['whoosh'].append(r(e0)); fx['click'].append(r(sent)); fx['tickRange'].append([r(rep), r(rep + td), 0.09]); fx['pop'].append(r(slip))
	# rewind
	r0 = e1 - 0.2
	r1 = r0 + 1.3
	vo.append(['N3s', r(r0 + 0.3)])
	segs.append({'scene': 'rewind', 'from': r(r0), 'to': r(r1), 'p': {'label': 'Rewind', 'from': 'FRI', 'to': 'WED'}})
	fx['whoosh'].append(r(r0)); fx['tickRange'].append([r(r0 + 0.15), r(r1 - 0.15), 0.06])
	# compact title card (Ruby named), text only
	t0 = r1 - 0.2
	t1 = t0 + 1.5
	segs.append({'scene': 'title', 'from': r(t0), 'to': r(t1), 'p': {'at': r(t0 + 0.1), 'compact': True}})
	fx['chime'].append(r(t0 + 0.2))
	# with the Digital Colleague (shorter lines)
	c0 = t1 - 0.2
	s1 = c0 + 0.7
	s1e = s1 + VO['S1c']
	rv = s1e + 0.4
	rve = rv + VO['R1c']
	c1 = rve + 0.6
	vo += [['S1c', r(s1)], ['R1c', r(rv)]]
	segs.append({'scene': 'colleague', 'from': r(c0), 'to': r(c1), 'p': {'speak': [{'who': 'seller', 'from': r(s1), 'to': r(s1e)}, {'who': 'colleague', 'from': r(rv), 'to': r(rve)}], 'colleague': [r(rv), r(rve)], 'questionAt': r(s1 + 0.6), 'slideAt': r(rv + 0.3), 'cardAt': r(rv + 0.7), 'voFile': 'R1c'}})
	fx['whoosh'].append(r(c0)); fx['pop'] += [r(rv + 0.3), r(rv + 0.7)]
	# Friday, take two
	k0 = c1 - 0.2
	reply3 = 'Security signed off yesterday.'
	k_rep = k0 + 0.8
	k1 = k_rep + len(reply3) / CPS + 1.0
	vo.append(['N4', r(k0 + 0.3)])
	segs.append({'scene': 'forecast', 'from': r(k0), 'to': r(k1), 'p': {'states': [[r(k0), 'slip'], [r(k0 + 0.7), 'green']], 'reply': {'at': r(k_rep), 'text': reply3, 'cps': CPS}, 'dayTag': 'Friday · take two', 'chipAt': 99, 'slipText': TEXT['slip'], 'tin': 0.3}})
	fx['whoosh'].append(r(k0)); fx['chime'].append(r(k0 + 0.8))
	end0 = k1 - 0.2
	vo.append(['N5', r(end0 + 1.0)])
	segs.append({'scene': 'end', 'from': r(end0), 'to': r(end0 + END_DUR), 'p': {}})
	fx['whoosh'].append(r(end0 - 0.1)); fx['impact'].append(r(end0 + 0.87))
	return finish(end0 + END_DUR, segs, vo, fx, end0)


def bumper():
	vo = [['N4', 0.3]]
	fx = {'whoosh': [0.05, 4.1], 'chime': [2.0], 'tickRange': [[2.3, 3.6, 0.09]], 'impact': [4.9]}
	segs = [
		{'scene': 'forecast', 'from': 0, 'to': 4.4, 'p': {'states': [[0, 'slip'], [1.9, 'green']], 'reply': {'at': 2.3, 'text': 'Security signed off yesterday. Procurement has the green light.', 'cps': 46}, 'chipAt': 99, 'slipText': TEXT['slip'], 'tin': 0.01}},
		{'scene': 'hook', 'from': 0, 'to': 1.9, 'p': {'blocks': [{'lines': ['Friday,', 'take two.'], 'from': 0.15, 'to': 1.8, 'accent': 1}]}},
		{'scene': 'bump', 'from': 4.2, 'to': 6.0, 'p': {}},
	]
	return {'dur': 6.0, 'segments': segs, 'vo': vo, 'foley': fx}


assets = {'hero': hero('H1'), 'cutH1': cut('H1'), 'cutH2': cut('H2'), 'cutH3': cut('H3'), 'bumper': bumper()}
for k, v in assets.items():
	print(f'{k:7s} {v["dur"]:6.2f} s  ({len(v["segments"])} segments, {len(v["vo"])} voice lines)')
cues = {'season': SEASON, 'bpm': 96, 'assets': assets}
(ROOT / 'src/twofridays/cues.json').write_text(json.dumps(cues, indent='\t', ensure_ascii=False) + '\n', encoding='utf-8')
print('wrote src/twofridays/cues.json')
