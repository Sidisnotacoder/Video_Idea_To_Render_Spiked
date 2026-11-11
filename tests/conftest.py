"""Shared fixtures. The pipeline package lives in pipeline/ (not installed), so put it on the path."""
import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / 'pipeline'))

import pytest  # noqa: E402

PROJECTS_SRC = REPO / 'engine' / 'src' / 'projects'


def read_json(p: Path):
    return json.loads(p.read_text(encoding='utf-8'))


def all_project_dirs():
    return sorted(p.parent for p in PROJECTS_SRC.rglob('project.json'))


@pytest.fixture(scope='session')
def repo():
    return REPO


@pytest.fixture(scope='session')
def project_dirs():
    return all_project_dirs()
