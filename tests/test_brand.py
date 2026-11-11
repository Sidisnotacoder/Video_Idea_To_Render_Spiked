"""The brand pack: tokens in code match the documented tokens, and every machine-checked rule is well-formed."""
import json
import re

from conftest import REPO, read_json

BRAND = REPO / 'brand'


def test_theme_json_matches_theme_js():
    js = (REPO / 'engine' / 'src' / 'core' / 'theme.js').read_text(encoding='utf-8')
    block = re.search(r'export const C = \{(.*?)\};', js, re.S).group(1)
    code_colors = dict(re.findall(r"(\w+):\s*'([^']+)'", block))
    doc_colors = read_json(BRAND / 'theme.json')['colors']
    assert code_colors == doc_colors, 'brand/theme.json and engine/src/core/theme.js disagree: change both together'
    fonts = read_json(BRAND / 'theme.json')['fonts']
    font_block = re.search(r'export const FONT = \{(.*?)\};', js, re.S).group(1)
    assert fonts['sans'] in font_block.replace("'", '"') or 'Inter' in font_block
    assert 'JetBrains Mono' in fonts['mono'] and 'JetBrains Mono' in font_block


def test_brand_assets_exist():
    for rel in ('fonts/Inter-400-800.woff2', 'fonts/JetBrainsMono.woff2', 'logo/spiked_logo.svg', 'assets/grain', 'assets/icons', 'assets/logos'):
        assert (BRAND / rel).exists(), rel


def test_rules_are_well_formed():
    r = read_json(BRAND / 'rules.json')
    for pattern in r['bannedTerms']['patterns']:
        re.compile(pattern, re.I)
    assert r['loudness']['targetLufs'] == -14 and r['loudness']['maxTruePeakDbtp'] < 0
    assert 0 < r['speech']['minMatch'] <= 1 and r['linePace']['minWps'] < r['linePace']['maxWps']
    assert r['onScreen']['minFontPx'] >= 30
    for must in ('SSO', 'SAML', 'SCIM', 'SOC 2', 'HIPAA', 'autonomous', 'Digital Twin'):
        assert must in r['bannedTerms']['patterns'], f'{must} must stay banned (copy rules)'


def test_banned_patterns_actually_match():
    r = read_json(BRAND / 'rules.json')
    rx = re.compile(r'\b(' + '|'.join(r['bannedTerms']['patterns']) + r')\b', re.I)
    for bad in ('SOC 2', 'We support SSO', 'hallucinations', 'an autonomous agent', 'Digital Twin', 'HIPAA ready', 'touchless'):
        assert rx.search(bad), bad
    for fine in ('Digital Colleagues', 'a single sign-on guide', 'Ruby surfaces the right information'):
        assert not rx.search(fine), fine


def test_voices_json_is_complete():
    v = read_json(BRAND / 'voices.json')
    g = v['ruby']['google']
    assert g['name'].startswith('en-US-Chirp3-HD') and g['speakingRate'] == 0.95 and 'pitch' not in g  # Chirp rejects pitch outright
    assert set(v['elevenlabs']['roles']) >= {'narrator', 'maya', 'seller', 'colleague'}
    assert v['import']['targetMeanDb'] == -23.0


def test_copy_voice_carries_the_video_rules():
    t = (BRAND / 'copy-voice.md').read_text(encoding='utf-8')
    for phrase in ('Illustrative scenario', 'internal billing', 'Digital Colleagues', 'autonomous'):
        assert phrase in t
    skill = REPO / '.claude' / 'skills' / 'spiked-copy' / 'SKILL.md'
    assert skill.exists() and 'name: spiked-copy' in skill.read_text(encoding='utf-8')
