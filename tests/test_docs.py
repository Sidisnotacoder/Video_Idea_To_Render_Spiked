"""The docs make promises (commands, files, skills). Check that they are true, so the manual cannot rot."""
import re
import subprocess

import pytest

from conftest import REPO

DOCS = sorted((REPO / 'docs').glob('*.md')) + [REPO / 'CLAUDE.md', REPO / 'README.md', REPO / 'AGENTS.md']


def cli_commands():
    out = subprocess.run(['node', str(REPO / 'cli' / 'svf.mjs'), 'help'], capture_output=True, text=True, cwd=REPO).stdout
    return set(re.findall(r'^\s+svf ([a-z][a-z-]*)', out, re.M))


@pytest.fixture(scope='module')
def commands():
    c = cli_commands()
    assert {'doctor', 'new', 'vo', 'cues', 'score', 'stills', 'render', 'qa', 'build', 'publish', 'footage', 'voice-sheet'} <= c
    return c


def test_every_svf_command_in_the_docs_exists(commands):
    bad = []
    for f in DOCS:
        text = f.read_text(encoding='utf-8')
        # only code: inline `...` spans and fenced blocks
        spans = re.findall(r'`([^`\n]+)`', text) + re.findall(r'```.*?\n(.*?)```', text, re.S)
        for code in spans:  # each span on its own: joining them made `svf` + `lines.json` look like a command
            for m in re.finditer(r'(?:node cli/svf\.mjs|(?<![\w./-])svf)[ \t]+([a-z][a-z-]*)', code):
                if m.group(1) not in commands and m.group(1) not in {'js', 'help'}:
                    bad.append(f'{f.name}: svf {m.group(1)}')
    assert not bad, 'docs mention svf commands that do not exist: ' + ', '.join(sorted(set(bad)))


def test_files_named_in_claude_md_exist():
    text = (REPO / 'CLAUDE.md').read_text(encoding='utf-8')
    for rel in sorted(set(re.findall(r'`((?:docs|prompts|templates|brand|cli|pipeline)/[\w./-]+\.(?:md|json|mjs|py))`', text))):
        assert (REPO / rel).exists(), f'CLAUDE.md names {rel} which does not exist'
    for n in range(13):
        assert list((REPO / 'docs').glob(f'{n:02d}-*.md')), f'docs/{n:02d}-*.md is missing'


def test_skills_and_agents_have_frontmatter():
    for f in list((REPO / '.claude' / 'skills').glob('*/SKILL.md')) + list((REPO / '.claude' / 'agents').glob('*.md')):
        head = f.read_text(encoding='utf-8').split('---')[1]
        assert re.search(r'^name: [\w-]+$', head, re.M) and re.search(r'^description: .{40,}', head, re.M), f
    skills = {p.parent.name for p in (REPO / '.claude' / 'skills').glob('*/SKILL.md')}
    assert {'video-from-idea', 'video-brief', 'video-script', 'video-scenes', 'video-audio', 'video-render-qa', 'spiked-copy'} <= skills
    agents = {p.stem for p in (REPO / '.claude' / 'agents').glob('*.md')}
    assert {'claims-checker', 'qa-reviewer', 'scene-builder'} <= agents


def test_prompts_have_the_standard_sections():
    for f in (REPO / 'prompts').glob('*.md'):
        if f.name == 'README.md':
            continue
        t = f.read_text(encoding='utf-8')
        for h in ('**Purpose.**', '## Prompt', '## Output', '## Example'):
            assert h in t, f'{f.name} lacks {h}'


def test_templates_cover_the_numbered_pack():
    camp = REPO / 'templates' / 'campaign'
    for d in ('00-brief', '01-strategy', '02-proof', '03-creative', '04-landing-page', '05-distribution', '06-production', '07-risks', '08-product-asks'):
        assert any((camp / d).glob('*.md')), d
    assert (camp / '01-strategy' / 'claims-truth-table.md').exists() and (camp / '06-production' / 'qa-checklist.md').exists()
