"""Timeline runner: lays a project out from its measured voice lengths and writes cues.json.

    python -I pipeline/run.py timeline.cues --project-dir <dir> --public <engine/public/ns>

A project's `cues.py` is the choreography (which scene plays when, anchored to the real voice lengths);
this runner supplies the context and writes the result. Nothing is sped up: if the lines do not fit the
target length the film is longer, and the output says so. Replacing a placeholder voice with a real one
and re-running re-times the whole film.

cues.py contract:
    def build(ctx) -> dict        # the whole cues document

ctx: project (project.json), dir, public (engine/public/<namespace>), vo ({id: seconds} from vo-index.json),
     lines (lines.json -> lines, in script order), cues (the current cues.json, for projects that keep fixtures in it), and helpers:
     ctx.silence_break(line_id, first_chars, total_chars): seconds into a voice file where the 2nd sentence starts.

Beat-timed films (timeline: "beats") do not use this: their cues.json is authored by hand against the 96 BPM grid
(docs/04-data-formats.md), and `svf cues` only validates them.
"""
from __future__ import annotations

import argparse
import copy
import importlib.util
import json
import re
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path


def read_json(p: Path, default=None):
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else default


@dataclass
class CueContext:
    project: dict
    dir: Path
    public: Path
    vo: dict = field(default_factory=dict)
    cues: dict = field(default_factory=dict)
    lines: dict = field(default_factory=dict)

    def silence_break(self, vid: str, first_chars: int, total_chars: int) -> float:
        """Seconds into the voice file where the second sentence starts: the end of the first real pause
        (0.3 s or longer) in the audio, so it follows any recording; falls back to the character share."""
        wav = self.public / 'vo' / f'{vid}.wav'
        try:
            err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(wav), '-af', 'silencedetect=noise=-38dB:d=0.15', '-f', 'null', '-'],
                                 capture_output=True, text=True).stderr
            ends = [(float(a), float(b)) for a, b in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', err)]
            for end, dur in ends:
                if dur >= 0.3 and end > 0.5:
                    return end
        except OSError:
            pass
        return self.vo[vid] * first_chars / total_chars + 0.3


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--project-dir', required=True, type=Path)
    ap.add_argument('--public', required=True, type=Path)
    a = ap.parse_args(argv)
    d = a.project_dir.resolve()
    project = read_json(d / 'project.json')
    if project is None:
        raise SystemExit(f'{d} has no project.json')
    path = d / 'cues.py'
    if not path.exists():
        raise SystemExit(f'{project["id"]} has no cues.py (a seconds-timed project needs one; beat films author cues.json by hand)')
    spec = importlib.util.spec_from_file_location(f'svf_cues_{project["id"]}', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    ctx = CueContext(project=project, dir=d, public=a.public.resolve(), vo=read_json(d / 'vo-index.json', {}),
                     cues=copy.deepcopy(read_json(d / 'cues.json', {})), lines=(read_json(d / 'lines.json') or {}).get('lines', {}))
    doc = mod.build(ctx)
    (d / 'cues.json').write_text(json.dumps(doc, indent='\t', ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'wrote {d / "cues.json"}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
