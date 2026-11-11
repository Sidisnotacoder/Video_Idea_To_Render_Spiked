"""The pipeline stages end to end on the shipped projects: a timeline regenerates exactly, a score is
deterministic and matches the generated file, and the shared arrangements run for a fresh project."""
import json
import shutil
import wave

import numpy as np
import pytest

from conftest import PROJECTS_SRC, REPO

PUBLIC = REPO / 'engine' / 'public'
has_ffmpeg = shutil.which('ffmpeg') is not None


def copy_project(src, dst, files=('project.json', 'cues.json', 'cues.py', 'vo-index.json', 'lines.json', 'music.json', 'score.py')):
    dst.mkdir(parents=True, exist_ok=True)
    for f in files:
        if (src / f).exists():
            shutil.copy2(src / f, dst / f)
    return dst


def wav_bytes(path):
    with wave.open(str(path), 'rb') as w:
        return w.readframes(w.getnframes())


@pytest.mark.skipif(not has_ffmpeg, reason='ffmpeg not installed')
@pytest.mark.skipif(not (PUBLIC / 'fridays' / 'vo' / 'W0.wav').exists(), reason='generated voice files not present (svf vo import two-fridays)')
def test_two_fridays_cues_regenerate_exactly(tmp_path):
    from svf_pipeline.timeline import cues
    d = copy_project(PROJECTS_SRC / 'two-fridays', tmp_path / 'two-fridays')
    assert cues.main(['--project-dir', str(d), '--public', str(PUBLIC / 'fridays')]) == 0
    assert (d / 'cues.json').read_bytes() == (PROJECTS_SRC / 'two-fridays' / 'cues.json').read_bytes()


def test_watch_ruby_work_cues_regenerate_exactly(tmp_path):
    from svf_pipeline.timeline import cues
    d = copy_project(PROJECTS_SRC / 'watch-ruby-work', tmp_path / 'watch-ruby-work')
    assert cues.main(['--project-dir', str(d), '--public', str(tmp_path)]) == 0
    assert (d / 'cues.json').read_bytes() == (PROJECTS_SRC / 'watch-ruby-work' / 'cues.json').read_bytes()


def test_campaign_score_is_deterministic(tmp_path):
    from svf_pipeline.audio import score
    d = PROJECTS_SRC / 'watch-ruby-work'
    for run in ('a', 'b'):
        assert score.main(['--project-dir', str(d), '--public', str(tmp_path / run), 'bumper']) == 0
    assert wav_bytes(tmp_path / 'a' / 'score-bumper.wav') == wav_bytes(tmp_path / 'b' / 'score-bumper.wav')


def pinned_numpy():
    for line in (REPO / 'requirements.txt').read_text(encoding='utf-8').splitlines():
        if line.startswith('numpy=='):
            return line.split('==')[1].strip()
    raise AssertionError('requirements.txt must pin numpy exactly (numpy==X.Y.Z)')


def test_numpy_is_the_pinned_version():
    """Scores draw from numpy's random streams and use its FFT; neither is stable across numpy versions, so a different
    numpy silently produces different music. If this fails: `node cli/svf.mjs setup-python` (or pip install numpy==<pin>)."""
    assert np.__version__ == pinned_numpy(), f'numpy {np.__version__} is installed but requirements.txt pins {pinned_numpy()}: scores will not reproduce'


@pytest.mark.skipif(not (PUBLIC / 'ads' / 'score-bumper.wav').exists(), reason='generated score not present')
def test_campaign_score_matches_generated_file_bit_for_bit(tmp_path):
    """Regenerating a score reproduces the file already used in a render, exactly (on the pinned numpy)."""
    if np.__version__ != pinned_numpy():
        pytest.skip(f'numpy {np.__version__} != pinned {pinned_numpy()}: see test_numpy_is_the_pinned_version')
    from svf_pipeline.audio import score
    # All four assets, in order: the ad scores share ONE random stream across a run (RESEED_PER_ASSET is False), so the bumper
    # only matches the shipped file when it is generated after cutA, cutB and cutC. `svf score watch-ruby-work bumper` alone
    # is a different (equally valid) file.
    assert score.main(['--project-dir', str(PROJECTS_SRC / 'watch-ruby-work'), '--public', str(tmp_path)]) == 0
    for asset in ('cutA', 'cutB', 'cutC', 'bumper'):
        assert wav_bytes(tmp_path / f'score-{asset}.wav') == wav_bytes(PUBLIC / 'ads' / f'score-{asset}.wav'), asset


def test_story_score_is_deterministic_and_reseeds_per_asset(tmp_path):
    from svf_pipeline.audio import score
    d = PROJECTS_SRC / 'concierge-films' / 'join'
    assert score.main(['--project-dir', str(d), '--public', str(tmp_path)]) == 0  # main + short, each from a fresh seed
    first = wav_bytes(tmp_path / 'score-short.wav')
    assert score.main(['--project-dir', str(d), '--public', str(tmp_path / 'again'), 'short']) == 0
    assert wav_bytes(tmp_path / 'again' / 'score-short.wav') == first  # same bytes whether or not `main` ran before it


def test_score_runner_rejects_unknown_asset(tmp_path, capsys):
    from svf_pipeline.audio import score
    assert score.main(['--project-dir', str(PROJECTS_SRC / 'watch-ruby-work'), '--public', str(tmp_path), 'nope']) == 2
    assert 'unknown asset' in capsys.readouterr().err


def test_footage_prep_reports_missing_source(tmp_path):
    from svf_pipeline.footage import prep
    d = PROJECTS_SRC / 'concierge-films' / 'concierge'
    with pytest.raises(SystemExit) as e:
        prep.main(['--project-dir', str(d), '--workspace-dir', str(tmp_path), '--public-root', str(tmp_path / 'public')])
    assert 'missing source recording' in str(e.value)


def test_vo_final_without_key_explains_the_fallback(monkeypatch, tmp_path):
    from svf_pipeline.audio import vo
    monkeypatch.delenv('ELEVENLABS_API_KEY', raising=False)
    with pytest.raises(SystemExit) as e:
        vo.main(['final', '--project-dir', str(PROJECTS_SRC / 'two-fridays'), '--public', str(tmp_path)])
    assert 'svf vo import' in str(e.value)


def test_vo_final_skips_roles_without_a_voice_id(monkeypatch, tmp_path, capsys):
    from svf_pipeline.audio import vo
    monkeypatch.setenv('ELEVENLABS_API_KEY', 'test-key')
    d = copy_project(PROJECTS_SRC / 'two-fridays', tmp_path / 'proj')
    assert vo.main(['final', '--project-dir', str(d), '--public', str(tmp_path / 'pub'), '--dry-run']) == 0
    out = capsys.readouterr().out
    assert 'no ElevenLabs voice_id' in out and 'svf vo import' in out  # nothing was sent anywhere


def test_qa_source_checks_catch_banned_terms(tmp_path):
    from svf_pipeline.qa import check_renders
    d = tmp_path / 'proj'
    (d / 'scenes').mkdir(parents=True)
    (d / 'scenes' / 'A.jsx').write_text('export const A = () => <div>SOC 2 certified</div>;', encoding='utf-8')
    (d / 'scenes' / 'B.jsx').write_text('export const B = () => <div style={{ fontSize: 18 }}>hi</div>;', encoding='utf-8')
    rules = json.loads((REPO / 'brand' / 'rules.json').read_text(encoding='utf-8'))
    project = {'qa': {'source': {'bannedExclude': [], 'fontScan': ['scenes/B.jsx']}}}
    res = check_renders.source_checks(d, project, {}, [], rules)
    status = {c['name']: c['status'] for c in res['checks']}
    assert status['no banned terms in the source'] == 'fail'
    assert any(k.startswith('no text under 30 px') and v == 'fail' for k, v in status.items())


def test_vo_accepts_line_ids_after_the_options(monkeypatch, tmp_path, capsys):
    """Regression (found by the cold-agent test): `svf vo <mode> <id> N1` passed N1 after the options and argparse rejected it."""
    from svf_pipeline.audio import vo
    monkeypatch.setenv('ELEVENLABS_API_KEY', 'test-key')
    d = copy_project(PROJECTS_SRC / 'two-fridays', tmp_path / 'proj')
    assert vo.main(['final', '--project-dir', str(d), '--public', str(tmp_path / 'pub'), '--dry-run', 'W0', 'W4']) == 0
    assert 'unrecognized' not in capsys.readouterr().err


def test_score_check_explains_a_missing_music_block(tmp_path, capsys):
    from svf_pipeline.qa import check_score
    d = tmp_path / 'p'
    d.mkdir()
    (d / 'cues.json').write_text('{"assets": {"hero": {"dur": 5, "segments": [], "vo": [], "music": {"sections": [["open", 0]]}}}}', encoding='utf-8')
    assert check_score.main(['--project-dir', str(d), '--public', str(tmp_path)]) == 2
    assert 'needs "score"' in capsys.readouterr().err
