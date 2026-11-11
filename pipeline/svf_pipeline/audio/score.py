"""Generic score runner.

    python -I -m svf_pipeline.audio.score --project-dir <engine/src/projects/.../id> --public <engine/public/ns> [asset ...]

Loads <project-dir>/score.py and calls `build(ctx, asset)` for each asset. A project's score.py is the
arrangement (the creative part); everything else (reading cues, VO lengths, reseeding, output folder)
is handled here so an arrangement stays small.

score.py contract:
    def assets(ctx) -> list[str]           # which assets exist (default for `svf score <id>`)
    def build(ctx, asset: str) -> None     # synthesise and write ctx.out(...)
    RESEED_PER_ASSET = False               # optional. False: one random stream runs through all assets of a run
                                           # (what the ad scores were made with); True: each asset starts from the seed.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import sys
from dataclasses import dataclass, field
from pathlib import Path

from svf_pipeline.audio import synth


def read_json(path: Path, default=None):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding='utf-8'))


@dataclass
class ScoreContext:
    project: dict
    dir: Path
    public: Path
    cues: dict
    vo_len: dict = field(default_factory=dict)
    music: dict = field(default_factory=dict)
    synth = synth

    def out(self, name: str) -> Path:
        """Where a generated audio file goes: engine/public/<namespace>/<name>."""
        self.public.mkdir(parents=True, exist_ok=True)
        return self.public / name

    def write(self, name: str, mix) -> Path:
        path = synth.write_wav(self.out(name), mix)
        print('wrote', path)
        return path


def load_context(project_dir: Path, public: Path) -> ScoreContext:
    project = read_json(project_dir / 'project.json')
    if project is None:
        raise SystemExit(f'{project_dir} has no project.json')
    return ScoreContext(
        project=project,
        dir=project_dir,
        public=public,
        cues=read_json(project_dir / 'cues.json', {}),
        vo_len=read_json(project_dir / 'vo-index.json', {}),
        music=read_json(project_dir / 'music.json', {}),
    )


def load_arrangement(project_dir: Path):
    path = project_dir / 'score.py'
    if not path.exists():
        raise SystemExit(f'{project_dir.name} has no score.py (project.json "score" is unset or the file is missing)')
    spec = importlib.util.spec_from_file_location(f'svf_score_{project_dir.name}', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--project-dir', required=True, type=Path)
    ap.add_argument('--public', required=True, type=Path)
    ap.add_argument('assets', nargs='*')
    a = ap.parse_args(argv)

    ctx = load_context(a.project_dir.resolve(), a.public.resolve())
    arr = load_arrangement(ctx.dir)
    synth.seed(int(ctx.music.get('seed', 7)))
    todo = a.assets or arr.assets(ctx)
    unknown = [k for k in todo if k not in arr.assets(ctx)]
    if unknown:
        print(f'unknown asset(s): {unknown}. Available: {arr.assets(ctx)}', file=sys.stderr)
        return 2
    for key in todo:
        if getattr(arr, 'RESEED_PER_ASSET', False):
            synth.seed(int(ctx.music.get('seed', 7)))
        arr.build(ctx, key)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
