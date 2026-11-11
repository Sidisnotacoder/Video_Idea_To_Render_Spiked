"""Portability: the original pipeline only ran on one machine because paths like E:/Spiked-Campaigns and
C:/Users/<name>/... were hardcoded. Code and data must never contain one. (Docs may name the *conventional*
default, and .env.example holds the example values.)"""
import re

from conftest import REPO

SCAN = ['cli', 'pipeline', 'engine/src', 'brand', 'templates', 'package.json', 'engine/package.json', 'engine/remotion.config.js']
EXTS = {'.js', '.jsx', '.mjs', '.py', '.json', '.md', '.sh'}
ABS = re.compile(r"""(?<![\w])(?:[A-Za-z]:[\\/][A-Za-z0-9][\w.-]{2,}|/Users/|/home/\w|/opt/pw-browsers)""")  # a drive letter plus a real path segment: regex literals like /I:\s+/ are not paths
ALLOWED_LINES = (
    'https://', 'http://', 'file://',          # URLs
    'MIME', 'image/', 'video/', 'audio/',      # media types
)


def files():
    for entry in SCAN:
        p = REPO / entry
        if p.is_file():
            yield p
        elif p.exists():
            for f in p.rglob('*'):
                if f.is_file() and f.suffix in EXTS and '__pycache__' not in f.parts and 'node_modules' not in f.parts and 'public' not in f.parts:
                    yield f


def test_no_hardcoded_machine_paths():
    bad = []
    for f in files():
        for i, line in enumerate(f.read_text(encoding='utf-8', errors='replace').splitlines(), 1):
            if ABS.search(line) and not any(a in line for a in ALLOWED_LINES):
                bad.append(f'{f.relative_to(REPO)}:{i}: {line.strip()[:100]}')
    assert not bad, 'hardcoded absolute paths:\n' + '\n'.join(bad)


def test_python_reads_text_with_explicit_encoding():
    """read_text()/write_text() without encoding= decode with the Windows ANSI codepage and break on non-ASCII."""
    bad = []
    for f in (REPO / 'pipeline').rglob('*.py'):
        for i, line in enumerate(f.read_text(encoding='utf-8').splitlines(), 1):
            if re.search(r'\.(read_text|write_text)\((?!.*encoding)', line):
                bad.append(f'{f.relative_to(REPO)}:{i}')
    assert not bad, 'missing encoding=: ' + ', '.join(bad)


def test_no_shell_glob_or_bash_only_helpers():
    """ffmpeg -pattern_type glob does not exist in Windows builds; helpers must be Node or Python, not bash."""
    for f in list((REPO / 'cli').rglob('*.mjs')) + list((REPO / 'pipeline').rglob('*.py')):
        assert 'pattern_type' not in f.read_text(encoding='utf-8') or 'glob' not in f.read_text(encoding='utf-8'), f
    assert not list((REPO / 'cli').glob('*.sh')) and not list((REPO / 'pipeline').rglob('*.sh'))


def test_no_secrets_committed():
    secret = re.compile(r'(sk_[a-z0-9]{20,}|xi-api-key[\'"]?\s*[:=]\s*[\'"][A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)')
    for entry in ('cli', 'pipeline', 'brand', 'docs', 'prompts', 'templates', '.env.example', 'CLAUDE.md'):
        p = REPO / entry
        for f in ([p] if p.is_file() else [x for x in p.rglob('*') if x.is_file() and x.suffix in EXTS | {'.example'}]):
            assert not secret.search(f.read_text(encoding='utf-8', errors='replace')), f'possible secret in {f}'
    assert not (REPO / '.env').exists() or '.env' in (REPO / '.gitignore').read_text(encoding='utf-8')
