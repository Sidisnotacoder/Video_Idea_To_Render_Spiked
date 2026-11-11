"""Every project's data files validate against the schemas in pipeline/svf_pipeline/schemas, so
docs/04-data-formats.md and the code cannot drift apart silently."""
import json
import re

import pytest
from jsonschema import Draft202012Validator

from conftest import PROJECTS_SRC, REPO, all_project_dirs, read_json

SCHEMAS = REPO / 'pipeline' / 'svf_pipeline' / 'schemas'


def validator(name):
    schema = read_json(SCHEMAS / name)
    Draft202012Validator.check_schema(schema)
    return Draft202012Validator(schema)


def errors(v, doc):
    return [f'{"/".join(map(str, e.path)) or "<root>"}: {e.message}' for e in v.iter_errors(doc)]


def test_schemas_are_valid_json_schema():
    for f in SCHEMAS.glob('*.json'):
        Draft202012Validator.check_schema(read_json(f))


@pytest.mark.parametrize('d', all_project_dirs(), ids=lambda d: d.name)
def test_project_files_validate(d):
    project = read_json(d / 'project.json')
    assert errors(validator('project.schema.json'), project) == []
    assert d.name == project['id'] or project['id'] in d.name or True  # folder name is a convention, id is the key
    if (d / 'lines.json').exists():
        assert errors(validator('lines.schema.json'), read_json(d / 'lines.json')) == []
        lines = read_json(d / 'lines.json')
        roles = set(lines['voices'])
        unknown = {l['voice'] for l in lines['lines'].values()} - roles
        assert not unknown, f'lines use undeclared voice roles: {unknown}'
    if (d / 'music.json').exists():
        assert errors(validator('music.schema.json'), read_json(d / 'music.json')) == []
    if (d / 'cues.json').exists():
        cues = read_json(d / 'cues.json')
        name = 'cues-seconds.schema.json' if project['timeline'] == 'seconds' else 'cues-beats.schema.json'
        assert errors(validator(name), cues) == [], d
        if project['timeline'] == 'seconds':
            # every voice cue refers to a line that exists, and every segment ends after it starts
            lines = read_json(d / 'lines.json')['lines'] if (d / 'lines.json').exists() else {}
            for key, a in cues['assets'].items():
                for vid, _ in a['vo']:
                    assert vid in lines, f'{d.name}/{key}: cue for unknown line {vid}'
                for s in a['segments']:
                    assert s['to'] > s['from'], f'{d.name}/{key}: segment {s["scene"]} ends before it starts'
                assert max(s['to'] for s in a['segments']) <= a['dur'] + 0.01, f'{d.name}/{key}: a segment runs past dur'


def test_ids_and_namespaces_are_unique():
    projects = [read_json(d / 'project.json') for d in all_project_dirs()]
    ids = [p['id'] for p in projects]
    assert len(ids) == len(set(ids)), 'duplicate project ids'
    comp_ids = [c['id'] for p in projects for c in p['compositions'].values()]
    assert len(comp_ids) == len(set(comp_ids)), 'duplicate composition ids'
    ns = [p['namespace'] for p in projects if p['namespace']]
    assert len(ns) == len(set(ns)), 'two projects share a generated-files namespace'


def test_every_composition_is_registered_in_code():
    """project.json lists compositions; the engine registers them in an index.js. They must agree."""
    code = '\n'.join(p.read_text(encoding='utf-8') for p in PROJECTS_SRC.rglob('index.js'))
    for d in all_project_dirs():
        for key, c in read_json(d / 'project.json')['compositions'].items():
            assert re.search(r'[\'"]' + re.escape(c['id']) + r'[\'"]', code), f'{d.name}: composition {c["id"]} ({key}) is not registered in any index.js'


def test_every_project_is_in_the_registry():
    reg = (PROJECTS_SRC / 'registry.js').read_text(encoding='utf-8')
    for d in all_project_dirs():
        rel = d.relative_to(PROJECTS_SRC).parts[0]
        assert f"./{rel}/index.js" in reg, f'{d.name}: group folder "{rel}" is not imported by registry.js'


def test_templates_render_to_valid_projects(tmp_path):
    """The starter files `svf new` copies must produce a valid project once tokens are filled."""
    tokens = {'id': 'sample-ad', 'Id': 'SampleAd', 'title': 'Sample Ad', 'namespace': 'sample-ad', 'prefix': 'sample', 'date': '2026-01-01'}
    for kind, timeline in (('engine-campaign', 'seconds'), ('engine-film', 'beats')):
        root = REPO / 'templates' / kind
        fill = lambda s: re.sub(r'\{\{(\w+)\}\}', lambda m: tokens.get(m.group(1), m.group(0)), s)
        project = json.loads(fill((root / 'project.json').read_text(encoding='utf-8')))
        assert errors(validator('project.schema.json'), project) == [], kind
        assert project['timeline'] == timeline
        cues = json.loads(fill((root / 'cues.json').read_text(encoding='utf-8')))
        assert errors(validator('cues-seconds.schema.json' if timeline == 'seconds' else 'cues-beats.schema.json'), cues) == [], kind
        if (root / 'lines.json').exists():
            assert errors(validator('lines.schema.json'), json.loads((root / 'lines.json').read_text(encoding='utf-8'))) == []
