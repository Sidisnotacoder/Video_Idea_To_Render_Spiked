"""Measures a generated score against its film, since nobody can listen in a script.

    python -I pipeline/run.py qa.check_score --project-dir <dir> --public <engine/public/ns> [--asset hero]

Checks: (1) the speech band (250 Hz to 4 kHz) of the music is at least 10 dB below each voice line while it speaks,
(2) a clear onset (the downbeat) within 30 ms of each section start the arrangement promises (cues.json
assets.<asset>.music.sections),
(3) audible music through the end (no silent tail), (4) no clipping, (5) a level overview per section.
Applies to seconds-timed projects whose cues.json asset has a `music` block (written by the project's cues.py).
Exit code 1 if any check fails. These measure timing, level and balance, not taste: listen to the film too.
"""
from __future__ import annotations

import argparse
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
MARGIN_DB = 10
ONSET_TOLERANCE_S = 0.03
# Sections whose start is soft by design: 'problem' starts quiet with no hit; 'build' starts on a riser (a slow swell).
SOFT_STARTS = ('problem', 'build')


def load(p: Path) -> np.ndarray:
    with wave.open(str(p), 'rb') as w:
        n, ch = w.getnframes(), w.getnchannels()
        x = np.frombuffer(w.readframes(n), dtype='<i2').astype(float) / 32768
        return x.reshape(-1, ch).mean(1)


def band(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X = np.fft.rfft(x)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


rms_db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--project-dir', required=True, type=Path)
    ap.add_argument('--public', required=True, type=Path)
    ap.add_argument('--asset', default=None)
    a = ap.parse_args(argv)

    cues = json.loads((a.project_dir / 'cues.json').read_text(encoding='utf-8')).get('assets', {})
    with_music = [k for k, v in cues.items() if v.get('music')]
    if not with_music:
        print('no asset in cues.json has a music block; nothing to check')
        return 0
    key = a.asset or with_music[0]
    spec = cues[key]
    m = spec.get('music') or {}
    if 'score' not in m or not m.get('sections'):
        print(f'{key}: cues.json music block needs "score" (the wav path) and "sections" ([[name, startSeconds], ...]) for this check; see docs/04-data-formats.md', file=sys.stderr)
        return 2
    vo_len = json.loads((a.project_dir / 'vo-index.json').read_text(encoding='utf-8')) if (a.project_dir / 'vo-index.json').exists() else {}
    score = load(a.public / Path(spec['music']['score']).name)
    fails = []
    print(f'score {len(score) / SR:.2f} s (film {spec["dur"]:.2f} s), peak {np.abs(score).max():.2f}')

    secs = spec['music']['sections'] + [['_end', spec['dur']]]
    print('\nsection levels (dBFS RMS):')
    for (n, s0), (_, s1) in zip(secs, secs[1:]):
        print(f'  {n:8s} {s0:6.2f}-{s1:6.2f}  {rms_db(score[int(s0 * SR):int(s1 * SR)]):6.1f}')

    print('\nspeech-band margin (voice minus music, 250 Hz to 4 kHz):')
    for vid, at in spec['vo']:
        v = load(a.public / 'vo' / f'{vid}.wav')
        s0, s1 = int(at * SR), int(at * SR) + len(v)
        m = score[s0:s1]
        v = v[: len(m)]
        vb, mb = band(v, 250, 4000), band(m, 250, 4000)
        margin = rms_db(vb) - rms_db(mb)
        ok = margin >= MARGIN_DB
        print(f'  {vid:3s} voice {rms_db(vb):6.1f}  music {rms_db(mb):6.1f}  margin {margin:5.1f} dB  {"ok" if ok else "TOO LOUD"}')
        if not ok:
            fails.append(f'{vid} margin {margin:.1f} dB')

    print(f'\ndownbeat onsets (within {int(ONSET_TOLERANCE_S * 1000)} ms of the event):')
    hop = int(0.005 * SR)
    env = np.array([np.sqrt(np.mean(score[i:i + hop] ** 2)) for i in range(0, len(score) - hop, hop)])
    rise = np.diff(np.log(env + 1e-5))
    for name, t in [x for x in spec['music']['sections'][1:] if x[0] != 'problem']:
        lo, hi = int((t - 0.15) / 0.005), int((t + 0.15) / 0.005)
        i = lo + int(np.argmax(rise[lo:hi]))
        found = (i + 1) * 0.005
        ok = abs(found - t) <= ONSET_TOLERANCE_S or name == 'build'
        print(f'  {name:8s} event {t:6.2f}  strongest onset {found:6.2f}  off by {abs(found - t) * 1000:4.0f} ms  {"ok" if ok else "OFF"}')
        if not ok:
            fails.append(f'{name} downbeat off by {abs(found - t) * 1000:.0f} ms')

    d = spec['dur']
    tail = rms_db(score[int((d - 0.6) * SR):int((d - 0.3) * SR)])
    print(f'\ntail (last 0.6 to 0.3 s): {tail:.1f} dBFS  {"ok" if tail > -45 else "SILENT"}')
    if tail <= -45:
        fails.append('silent tail')
    if np.abs(score).max() >= 0.99:
        fails.append('clipping')
    print('\nPASS' if not fails else '\nFAIL: ' + '; '.join(fails))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
