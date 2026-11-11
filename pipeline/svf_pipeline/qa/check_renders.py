"""Checks a rendered set (renders/<dir>/videos + captions) and prints JSON.

    python -I pipeline/run.py qa.check_renders --project-dir <dir> --public <engine/public/ns> --render-dir <ws>/<project>/renders/<dir> [--skip-transcript]

Per video: audio vs video length, resolution and frame rate, loudness and true peak, black frames, and (when the
project has a script) line pace plus a speech-recognition pass compared with the script at each cue time.
Plus, once, a scan of the project source for the rules in brand/rules.json and project.json qa.source.
Statuses: pass, warn (worth a look), fail (the set is not clean). Exit code 1 if anything fails.

Where a number comes from: brand-wide thresholds are in brand/rules.json; the expected length comes from the
project's cues.json (campaigns) or from render-meta.json written by `svf render` (films, which have no cue sheet
of seconds); size and frame rate come from project.json.
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

BRAND = Path(__file__).resolve().parents[3] / 'brand'


def read_json(p: Path, default=None):
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else default


def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path, entries, stream=None, extra=()):
    cmd = ['ffprobe', '-v', 'error', *(['-select_streams', stream] if stream else []), *extra, '-show_entries', entries, '-of', 'csv=p=0', str(path)]
    return sh(cmd).stdout.strip()


norm = lambda s: re.sub(r"[^a-z0-9' ]", '', s.lower().replace('-', ' ').replace('spikedai', 'spiked ai')).split()
_model = None


def whisper_model(name):
    global _model
    if _model is None:
        from faster_whisper import WhisperModel
        _model = WhisperModel(name, device='cpu', compute_type='int8')
    return _model


def _words(model, path, start=None, dur=None):
    import numpy as np
    pre = ['-ss', f'{max(0, start):.2f}', '-t', f'{dur:.2f}'] if start is not None else []
    raw = subprocess.run(['ffmpeg', '-v', 'error', *pre, '-i', str(path), '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    segs, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), language='en', word_timestamps=True)
    off = max(0, start) if start is not None else 0
    return [(w.start + off, w.end + off, w.word) for s in segs for w in s.words]


def match_ratio(exp, got):
    return sum(b.size for b in difflib.SequenceMatcher(None, exp, got).get_matching_blocks()) / max(1, len(exp))


def check_video(video: Path, caption: Path | None, key: str, spec: dict, ctx: dict) -> dict:
    R, project, lines, vo_len = ctx['rules'], ctx['project'], ctx['lines'], ctx['vo_len']
    r = {'file': video.name, 'checks': []}
    add = lambda name, status, detail: r['checks'].append({'name': name, 'status': status, 'detail': detail})
    if not video.exists():
        add('file exists', 'fail', 'missing')
        return r
    fps_out = project.get('deliverFps', 30)
    want_w, want_h = (spec.get('size') or project['size'])
    w, h, fps = probe(video, 'stream=width,height,r_frame_rate', 'v:0').split(',')[:3]
    frames = int(probe(video, 'stream=nb_read_frames', 'v:0', ['-count_frames']).split(',')[0])
    vdur, adur = frames / fps_out, float(probe(video, 'stream=duration', 'a:0').split(',')[0])
    add('size and rate', 'pass' if (w, h, fps) == (str(want_w), str(want_h), f'{fps_out}/1') else 'fail', f'{w}x{h} at {fps}')
    expected = spec.get('dur') or ctx['meta'].get(key, {}).get('dur')
    if expected:
        add('length', 'pass' if abs(vdur - expected) < R['delivery']['lengthToleranceSeconds'] else 'fail', f'video {vdur:.2f} s (expected {expected:.2f} s)')
    add('audio and video lengths match', 'pass' if abs(vdur - adur) <= R['delivery']['avLengthToleranceSeconds'] else 'fail', f'video {vdur:.2f} s, audio {adur:.2f} s')
    ff = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', str(video), '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', ff)[-1])
    TP = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', ff)[-1])
    L = R['loudness']
    add('loudness', 'pass' if abs(I - L['targetLufs']) <= L['toleranceLu'] else 'fail', f'{I} LUFS')
    add('true peak', 'pass' if TP <= L['maxTruePeakDbtp'] else 'fail', f'{TP} dBTP')
    r['lufs'], r['tp'], r['video_s'], r['audio_s'] = I, TP, round(vdur, 2), round(adur, 2)

    vo = spec.get('vo') or []
    if vo and lines:
        P = R['linePace']
        paces = []
        for vid, at in vo:
            wps = len(lines[vid]['text'].split()) / vo_len[vid]
            if wps > P['maxWps'] or wps < P['minWps']:
                paces.append(f'{vid} {wps:.2f} w/s')
        add('line pace', 'warn' if paces else 'pass', ', '.join(paces) if paces else f'all lines between {P["minWps"]} and {P["maxWps"]} words per second')

    # black frames: only the end card (and deliberately dark title cards) may go black. Films have no scene sheet: warn only.
    segs = spec.get('segments', [])
    end0 = max((s['from'] for s in segs if s['scene'] in ('end', 'bump')), default=spec.get('dur') or vdur)
    B = R['blackFrames']
    bd = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', str(video), '-vf', f'blackdetect=d={B["minSeconds"]}:pic_th={B["pictureThreshold"]}', '-an', '-f', 'null', '-']).stderr
    black = [(float(a), float(b)) for a, b in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', bd)]
    titles = [(x['from'], x['to']) for x in segs if x['scene'] == 'title']
    stray = [f'{a:.2f}-{b:.2f}' for a, b in black if b < end0 - 0.05 and not any(a >= t0 - 0.15 and b <= t1 + 0.15 for t0, t1 in titles)]
    bad_status = 'fail' if segs else 'warn'
    add('black frames', bad_status if stray else 'pass', ('unexpected black at ' + ', '.join(stray)) if stray else 'none outside the end card and title cards')

    if ctx['transcript'] and vo and lines:
        S = R['speech']
        model = whisper_model(S['model'])
        words = _words(model, video)
        bad = []
        for vid, at in vo:
            exp = norm(lines[vid]['text'])
            win = [x for x in words if at - 0.5 <= x[0] <= at + vo_len[vid] + 0.3]
            ratio = match_ratio(exp, norm(' '.join(x[2] for x in win)))
            start = win[0][0] if win else None
            if ratio < S['minMatch'] or start is None:  # retry this line alone before calling it a failure
                clip = _words(model, video, at - 0.5, vo_len[vid] + 1.1)
                ratio2 = match_ratio(exp, norm(' '.join(x[2] for x in clip)))
                if clip and ratio2 > ratio:
                    ratio, start = ratio2, clip[0][0]
            if ratio < S['minMatch'] or start is None or abs(start - at) > S['maxStartDriftSeconds']:
                bad.append(f'{vid} match {ratio:.2f}, starts {start if start is None else round(start, 2)} (cue {at})')
        add('speech matches the script at the cue times', 'fail' if bad else 'pass', '; '.join(bad) if bad else f'all {len(vo)} lines')

    if lines:
        if caption and caption.exists():
            txt = caption.read_text(encoding='utf-8')
            add('captions', 'pass' if txt.strip() else 'fail', f'{len(re.findall(chr(10) + chr(10), txt)) + 1} caption(s)')
        else:
            add('captions', 'fail', 'missing .srt')
    return r


def source_checks(project_dir: Path, project: dict, lines: dict, placeholder: list[str], R: dict) -> dict | None:
    cfg = (project.get('qa') or {}).get('source')
    if cfg is None:
        return None
    checks = []
    jsx = sorted(project_dir.rglob('*.jsx'))
    if lines:
        checks.append({'name': 'voices are production recordings', 'status': 'warn' if placeholder else 'pass',
                       'detail': ('placeholder voices still in use: ' + ', '.join(placeholder)) if placeholder else 'all lines are production recordings'})
    rt = cfg.get('restrictedTerm')
    if rt:
        hits = []
        for f in jsx:
            for i, line in enumerate(f.read_text(encoding='utf-8').splitlines(), 1):
                if rt['term'] in line and f.name not in rt['allowedIn'] and not line.strip().startswith(('*', '//', '/*')):
                    hits.append(f'{f.name}:{i}')
        in_script = [vid for vid, d in lines.items() if rt['term'] in d['text']]
        checks.append({'name': f'"{rt["term"]}" only in {", ".join(rt["allowedIn"])}', 'status': 'fail' if hits else 'pass',
                       'detail': ', '.join(hits) or f'named only where allowed (in the script: {in_script})'})
    fs = cfg.get('fontScan')
    if fs:
        mn = R['onScreen']['minFontPx']
        small = sorted({int(n) for f in fs for n in re.findall(r'fontSize: (\d+)', (project_dir / f).read_text(encoding='utf-8')) if int(n) < mn})
        checks.append({'name': f'no text under {mn} px in {", ".join(fs)}', 'status': 'fail' if small else 'pass',
                       'detail': ('sizes: ' + ', '.join(map(str, small))) if small else f'smallest text is {mn} px or more'})
    pattern = re.compile(r'\b(' + '|'.join(R['bannedTerms']['patterns']) + r')\b', re.I)
    excl = set(cfg.get('bannedExclude', []))
    scan = [x for x in jsx if x.name not in excl] + ([project_dir / 'lines.json'] if (project_dir / 'lines.json').exists() else [])
    banned = [f.name for f in scan if pattern.search(f.read_text(encoding='utf-8'))]
    checks.append({'name': 'no banned terms in the source', 'status': 'fail' if banned else 'pass', 'detail': ', '.join(banned) or 'none'})
    st = cfg.get('scenarioTag')
    if st:
        missing = [f.name for f in project_dir.glob(st['glob']) if f.name not in st.get('except', []) and st['marker'] not in f.read_text(encoding='utf-8')]
        checks.append({'name': '"Illustrative scenario" on every scenario scene', 'status': 'fail' if missing else 'pass', 'detail': ', '.join(missing) or 'present'})
    return {'checks': checks}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--project-dir', required=True, type=Path)
    ap.add_argument('--public', required=True, type=Path)
    ap.add_argument('--render-dir', required=True, type=Path)
    ap.add_argument('--skip-transcript', action='store_true')
    ap.add_argument('--only', default='', help='comma-separated composition keys to check (default: all rendered)')
    a = ap.parse_args(argv)

    d = a.project_dir.resolve()
    base = a.render_dir.resolve()
    project = read_json(d / 'project.json')
    R = read_json(BRAND / 'rules.json')
    cues = read_json(d / 'cues.json', {}).get('assets', {})
    lines = (read_json(d / 'lines.json') or {}).get('lines', {})
    vo_len = read_json(d / 'vo-index.json', {})
    meta = read_json(base / 'render-meta.json', {})
    ctx = {'rules': R, 'project': project, 'lines': lines, 'vo_len': vo_len, 'meta': meta,
           'transcript': (not a.skip_transcript) and (project.get('qa') or {}).get('whisper', False)}

    wanted = [k for k in project['compositions'] if k in cues] if cues else [k for k in project['compositions'] if k in meta] or list(project['compositions'])
    if a.only:
        wanted = [k for k in wanted if k in a.only.split(',')]
    results = {}
    for key in wanted:
        comp = project['compositions'][key]
        stem = project['fileName'].format(name=comp['name'], dir=base.name)
        results[key] = check_video(base / 'videos' / f'{stem}.mp4', base / 'captions' / f'{stem}.srt', key, {**comp, **cues.get(key, {})}, ctx)

    src = read_json(a.public / 'vo-source.json', {})
    used = sorted({vid for k in wanted for vid, _ in cues.get(k, {}).get('vo', [])})
    placeholder = [vid for vid in used if src.get(vid) != 'elevenlabs']
    s = source_checks(d, project, lines, placeholder, R)
    if s:
        results['_source'] = s

    ok = all(c['status'] != 'fail' for r in results.values() for c in r['checks'])
    print(json.dumps({'ok': ok, 'results': results}, indent=1))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
