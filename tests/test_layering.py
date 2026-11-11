"""The two import rules from docs/05-engine.md:
1. core/ imports nothing from projects/.
2. A project never imports another project's folder (the website-films and concierge-films groups are one unit each,
   because their sub-films deliberately share code)."""
import re
from pathlib import Path

from conftest import REPO

SRC = REPO / 'engine' / 'src'
IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}/[^'"]+)\1""")
GROUPS = {'website-films', 'concierge-films'}  # one code-sharing unit each


def js_files(root):
    return [p for p in root.rglob('*') if p.suffix in {'.js', '.jsx', '.mjs'}]


def targets(path):
    for m in IMPORT.finditer(path.read_text(encoding='utf-8')):
        yield (path.parent / m.group(2)).resolve()


def unit_of(p: Path):
    rel = p.relative_to(SRC)
    if rel.parts[0] != 'projects' or len(rel.parts) < 2:
        return rel.parts[0]
    return rel.parts[1]  # group or project folder name under projects/


def test_core_imports_nothing_from_projects():
    bad = [f'{f.relative_to(SRC)} -> {t.relative_to(SRC)}' for f in js_files(SRC / 'core') for t in targets(f) if 'projects' in t.relative_to(SRC).parts[:1]]
    assert not bad, 'core/ must not import from projects/: ' + '; '.join(bad)


def test_projects_never_import_each_other():
    bad = []
    for f in js_files(SRC / 'projects'):
        if f.name == 'registry.js':
            continue  # the registry is the one file that lists every project
        mine = unit_of(f)
        for t in targets(f):
            rel = t.relative_to(SRC)
            if rel.parts[0] == 'projects' and unit_of(t) != mine:
                bad.append(f'{f.relative_to(SRC)} -> {rel}')
    assert not bad, 'a project imported another project: ' + '; '.join(bad)


def test_no_import_escapes_the_engine_src():
    for f in js_files(SRC):
        for t in targets(f):
            assert SRC in t.parents or t == SRC, f'{f.relative_to(SRC)} imports outside engine/src: {t}'


def test_every_relative_import_resolves():
    """A moved file must not leave a dangling import (the build would only find out at bundle time)."""
    missing = []
    for f in js_files(SRC):
        for t in targets(f):
            if not (t.exists() or any((t.parent / (t.name + ext)).exists() for ext in ('.js', '.jsx', '.json'))):
                missing.append(f'{f.relative_to(SRC)} -> {t.relative_to(SRC)}')
    assert not missing, 'unresolved imports: ' + '; '.join(missing)
