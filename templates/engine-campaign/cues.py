"""Starter layout for {{title}}: the hook, then each line of lines.json in order, then the end card.

Replace this with your choreography (see engine/src/projects/two-fridays/cues.py for a worked example). The rule that
makes the whole pipeline work: place everything from the REAL voice lengths (ctx.vo, from vo-index.json), never from
guesses, so swapping a draft voice for a real one and running `svf cues {{id}}` re-times the film.

    svf vo draft {{id}} && svf cues {{id}} && svf score {{id}} && svf render {{id}} --dir v1-draft
"""
r = lambda x: round(x, 2)
HOOK_LEN = 2.6
END_DUR = 4.0
GAP = 0.4


def build(ctx):
    ids = list(ctx.lines)
    if not ids:
        raise SystemExit('add spoken lines to lines.json first')
    words = ctx.lines[ids[0]]['text'].split()
    half = max(1, len(words) // 2)
    hook = [' '.join(words[:half]), ' '.join(words[half:])]

    t = 0.4
    vo = []
    for lid in ids:
        vo.append([lid, r(t)])
        t += ctx.vo.get(lid, 2.0) + GAP
    end0 = r(t + 0.3)

    hero = {
        'dur': r(end0 + END_DUR),
        'segments': [
            {'scene': 'hook', 'from': 0, 'to': HOOK_LEN, 'p': {'blocks': [{'lines': hook, 'from': 0.3, 'to': r(HOOK_LEN - 0.1), 'accent': 1}]}},
            {'scene': 'end', 'from': end0, 'to': r(end0 + END_DUR), 'p': {'lines': ['YOUR LINE', 'GOES HERE.'], 'sub': '', 'url': 'spiked.ai', 'cutBeat': 999}},
        ],
        'vo': vo,
        'foley': {'whoosh': [0.05, r(end0 - 0.1)], 'impact': [r(end0 + 0.87)]},
        'riserAt': end0,
    }
    print(f'hero {hero["dur"]:.2f} s, {len(vo)} voice lines')
    return {'bpm': 96, 'assets': {'hero': hero}}
