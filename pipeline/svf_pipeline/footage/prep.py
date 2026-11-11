"""Footage prep: trims, crops and blurs recorded product footage, and derives voice files from it.

    python -I pipeline/run.py footage.prep --project-dir <dir> --workspace-dir <ws>/<project> --public-root engine/public

Driven by project.json:
    "footage": {
        "trim": "sources",            # key in cues.json holding { name: {file, ss, t, crop:[x,y,w,h], blur:[[x,y,w,h,from,to]...]} }
        "derive": [ { "from": "concierge/ref2.mp4", "filter": "voice", "to": "concierge/ref2-voice.wav" } ]
    }
`file` is relative to the project's workspace folder (assets/footage/...), never to the repo: raw recordings are
large, private and live in the workspace. Trimmed output goes to <public-root>/<namespace>/<name>.mp4; derive
paths are relative to <public-root>.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

# mellowed copies of a recording's voice: VOICE tames the harsh 3 kHz range and compresses lightly; SOFT is darker
# still (a voice in the room) for layering in the collage.
FILTERS = {
    'voice': 'highpass=f=90,lowpass=f=7000,treble=g=-5:f=4500,equalizer=f=3000:t=q:w=1.2:g=-4,acompressor=threshold=-22dB:ratio=2.5:attack=12:release=160,volume=1dB',
    'soft': 'highpass=f=140,lowpass=f=3800,treble=g=-8:f=3000,equalizer=f=2500:t=q:w=1.4:g=-5,acompressor=threshold=-24dB:ratio=3:attack=15:release=200,aecho=0.8:0.5:40:0.25',
}
SR = 48000


def ffmpeg(args: list[str]) -> None:
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f'ffmpeg failed:\n{r.stderr}')


def trim(name: str, s: dict, workspace_dir: Path, out_dir: Path) -> Path:
    """Trim to [ss, ss+t], crop to the app viewport, 60 fps, and blur marked regions while they are on screen."""
    src = workspace_dir / s['file']
    if not src.exists():
        raise SystemExit(f'missing source recording: {src}\nPut the raw screen capture there (see docs/03-workflow.md, footage).')
    cx, cy, cw, ch = s['crop']
    chain, last = [f'[0:v]crop={cw}:{ch}:{cx}:{cy},fps=60[v0]'], 'v0'
    for i, (x, y, w, h, a, b) in enumerate(s['blur']):
        chain.append(
            f"[{last}]split[a{i}][b{i}];[b{i}]crop={w}:{h}:{x}:{y},boxblur=12:3:4:2[c{i}];"
            f"[a{i}][c{i}]overlay={x}:{y}:enable='between(t,{a},{b})'[v{i + 1}]"
        )
        last = f'v{i + 1}'
    dest = out_dir / f'{name}.mp4'
    out_dir.mkdir(parents=True, exist_ok=True)
    ffmpeg(['-ss', str(s['ss']), '-t', str(s['t']), '-i', str(src), '-filter_complex', ';'.join(chain), '-map', f'[{last}]', '-map', '0:a',
            '-c:v', 'libx264', '-crf', '15', '-g', '60', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR), str(dest)])
    return dest


def derive(spec: dict, public_root: Path) -> Path:
    src, dst = public_root / spec['from'], public_root / spec['to']
    if not src.exists():
        raise SystemExit(f'cannot derive {spec["to"]}: {src} is missing. Trim the source footage first (svf footage <film>).')
    dst.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg(['-i', str(src), '-vn', '-af', FILTERS[spec['filter']], '-ar', str(SR), str(dst)])
    return dst


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--project-dir', required=True, type=Path)
    ap.add_argument('--workspace-dir', required=True, type=Path)
    ap.add_argument('--public-root', required=True, type=Path)
    a = ap.parse_args(argv)

    project = json.loads((a.project_dir / 'project.json').read_text(encoding='utf-8'))
    cfg = project.get('footage') or {}
    if not cfg:
        print(f'{project["id"]} declares no footage; nothing to do')
        return 0
    cues = json.loads((a.project_dir / 'cues.json').read_text(encoding='utf-8')) if (a.project_dir / 'cues.json').exists() else {}
    out_dir = a.public_root / project['namespace']
    for name, s in (cues.get(cfg['trim'], {}) if cfg.get('trim') else {}).items():
        print('trimmed', trim(name, s, a.workspace_dir, out_dir))
    for d in cfg.get('derive', []):
        print('derived', derive(d, a.public_root))
    return 0


if __name__ == '__main__':
    sys.exit(main())
