"""Voice pipeline: one module, four ways to get a line of speech into a project.

    python -I pipeline/run.py audio.vo <mode> --project-dir <dir> --public <engine/public/ns> [options] [line ids]

    draft    edge-tts (Microsoft neural voices, no key, needs internet). Placeholder voices, never production.
    final    ElevenLabs API (ELEVENLABS_API_KEY). Real voices; lines whose role has no voice_id are skipped.
    import   Hand-made files from a drop folder (e.g. recorded in the ElevenLabs web UI): --drop DIR
    google   Ruby's voice (Google Cloud TTS, Chirp3-HD Kore) for beat-timed films, from cues.json "vo".

Every mode except google works from the project's lines.json:
    { "voices": { role: { "voice": "en-US-AndrewNeural", "rate": "-10%" } },
      "lines":  { ID: { "voice": role, "text": "...", "cap": false?, "rate": "-10%"? } } }
and writes the same four things, so the rest of the pipeline never needs to know which mode made a line:
    <public>/vo/<ID>.wav        48 kHz stereo, silence trimmed, levelled
    <public>/vo-draft/<ID>.wav  the previous file, kept once before it is first replaced
    <project>/vo-index.json     { ID: seconds }  (the timeline is built from these)
    <public>/vo-source.json     { ID: "tts" | "elevenlabs" }  ("tts" lines are placeholders: reports say so)
"""
from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

BRAND = Path(__file__).resolve().parents[3] / 'brand'
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
EXT = {'.mp3', '.wav', '.m4a', '.flac', '.ogg', '.aac'}


def read_json(p: Path, default=None):
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else default


def write_json(p: Path, data) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(data, indent='\t', ensure_ascii=False) + '\n', encoding='utf-8')


def sh(cmd: list[str], check=True) -> subprocess.CompletedProcess:
    r = subprocess.run(cmd, capture_output=True, text=True)
    if check and r.returncode != 0:
        raise SystemExit(f'{cmd[0]} failed:\n{r.stderr.strip()}')
    return r


def duration(p: Path) -> float:
    return float(sh(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).stdout)


def mean_db(p: Path, fallback: float) -> float:
    r = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-af', 'volumedetect', '-f', 'null', '-'], check=False)
    m = re.search(r'mean_volume:\s*(-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else fallback


class Project:
    def __init__(self, a: argparse.Namespace):
        self.dir: Path = a.project_dir.resolve()
        self.public: Path = a.public.resolve()
        self.vo = self.public / 'vo'
        self.draft = self.public / 'vo-draft'
        self.index_path = self.dir / 'vo-index.json'
        self.source_path = self.public / 'vo-source.json'
        self.index: dict = read_json(self.index_path, {})
        self.source: dict = read_json(self.source_path, {})
        self.cfg = read_json(self.dir / 'lines.json')
        self.cues = read_json(self.dir / 'cues.json', {})
        self.voices_cfg = read_json(BRAND / 'voices.json', {})
        self.imp = self.voices_cfg.get('import', {})

    def need_lines(self) -> dict:
        if not self.cfg:
            raise SystemExit(f'{self.dir.name} has no lines.json (this mode works from lines.json)')
        return self.cfg

    def used_ids(self) -> list[str]:
        ids = {vid for a in self.cues.get('assets', {}).values() for vid, _ in a.get('vo', [])}
        return sorted(ids) or sorted(self.cfg['lines'])

    def normalise(self, src: Path, lid: str, tmp: Path) -> tuple[Path, float]:
        """Trim silence at both ends, 48 kHz stereo, level to the target mean, soft-limit. Returns (wav, gain dB)."""
        sr = self.imp.get('sampleRate', 48000)
        target = self.imp.get('targetMeanDb', -23.0)
        a = tmp / f'{lid}-a.wav'
        sh(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-af', f'{TRIM},aresample={sr}', '-ac', '2', str(a)])
        cap = self.imp.get('maxGainDb', 12.0)
        gain = max(-cap, min(cap, target - mean_db(a, target)))
        b = tmp / f'{lid}.wav'
        sh(['ffmpeg', '-v', 'error', '-y', '-i', str(a), '-af', f'volume={gain:.2f}dB,alimiter=limit={self.imp.get("limit", 0.89)}:level=disabled', str(b)])
        return b, gain

    def commit(self, lid: str, wav: Path, label: str, dry=False) -> float:
        dur = round(duration(wav), 2)
        if dry:
            return dur
        self.vo.mkdir(parents=True, exist_ok=True)
        dest = self.vo / f'{lid}.wav'
        if dest.exists() and not (self.draft / f'{lid}.wav').exists():
            self.draft.mkdir(parents=True, exist_ok=True)
            shutil.copy2(dest, self.draft / f'{lid}.wav')
        shutil.copy2(wav, dest)
        self.index[lid] = dur
        self.source[lid] = label
        write_json(self.index_path, self.index)
        write_json(self.source_path, self.source)
        return dur


def pace(words: int, dur: float, imp: dict) -> str:
    wps = words / dur
    return '  <-- fast' if wps > imp.get('fastWordsPerSecond', 3.6) else '  <-- slow' if wps < imp.get('slowWordsPerSecond', 1.5) else ''


# ------------------------------------------------------------------ draft (edge-tts)
async def _speak(text: str, spec: dict, dest: Path) -> None:
    import edge_tts
    for attempt in range(7):
        try:
            await edge_tts.Communicate(text, spec['voice'], rate=spec['rate']).save(str(dest))
            return
        except edge_tts.exceptions.NoAudioReceived:
            print('  retry', repr(text))
            await asyncio.sleep(2 + 2 * attempt)
    raise SystemExit(f'no audio for {text!r}')


async def cmd_draft(p: Project, a) -> int:
    cfg = p.need_lines()
    only = set(a.ids)
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        for lid, line in cfg['lines'].items():
            if only and lid not in only:
                continue
            spec = {**cfg['voices'][line['voice']], **({'rate': line['rate']} if 'rate' in line else {})}
            raw = tmp / f'{lid}.mp3'
            await _speak(line['text'], spec, raw)
            trimmed = tmp / f'{lid}-draft.wav'
            sh(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', f'{TRIM},aresample=48000', '-ac', '2', str(trimmed)])
            dur = p.commit(lid, trimmed, 'tts')  # placeholder voice, never production
            await asyncio.sleep(0.8)
            print(f'{lid:5s} {dur:5.2f}s  {len(line["text"].split()) / dur:4.2f} words/s  {line["text"]}')
    return 0


# ------------------------------------------------------------------ final (ElevenLabs API)
def _eleven_request(voice_id: str, text: str, model: str, settings: dict, key: str, dest: Path) -> None:
    import requests
    url = f'https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128'
    headers = {'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'}
    body = {'text': text, 'model_id': model, 'voice_settings': settings}
    for attempt in range(6):
        r = requests.post(url, headers=headers, json=body, timeout=120)
        if r.status_code == 200:
            dest.write_bytes(r.content)
            return
        if r.status_code in (429, 500, 502, 503, 504):
            wait = float(r.headers.get('retry-after', 2 + 3 * attempt))
            print(f'  ElevenLabs {r.status_code}, retrying in {wait:.0f}s')
            time.sleep(wait)
            continue
        raise SystemExit(f'ElevenLabs refused ({r.status_code}): {r.text[:300]}')
    raise SystemExit('ElevenLabs kept failing; try again later')


def cmd_final(p: Project, a) -> int:
    key = os.environ.get('ELEVENLABS_API_KEY')
    if not key:
        raise SystemExit('ELEVENLABS_API_KEY is not set (.env). Without a key, record the lines by hand into the drop folder and use `svf vo import`.')
    cfg = p.need_lines()
    el = p.voices_cfg.get('elevenlabs', {})
    model = os.environ.get('ELEVENLABS_MODEL') or el.get('model', 'eleven_multilingual_v2')
    cache_path = p.public / 'vo-final-cache.json'
    cache = read_json(cache_path, {})
    only = set(a.ids)
    skipped, done = [], []
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        for lid, line in cfg['lines'].items():
            if only and lid not in only:
                continue
            role = el.get('roles', {}).get(line['voice'], {})
            if not role.get('voice_id'):
                skipped.append((lid, line['voice']))
                continue
            settings = {**el.get('defaults', {}), **{k: v for k, v in role.items() if k in ('stability', 'similarity_boost', 'style', 'speed', 'use_speaker_boost')}}
            sig = hashlib.sha1(json.dumps([line['text'], role['voice_id'], model, settings], sort_keys=True).encode()).hexdigest()
            if not a.force and cache.get(lid) == sig and p.source.get(lid) == 'elevenlabs' and (p.vo / f'{lid}.wav').exists():
                print(f'{lid:5s} unchanged (cached); --force to regenerate')
                continue
            raw = tmp / f'{lid}.mp3'
            if a.dry_run:
                print(f'{lid:5s} would generate with role "{line["voice"]}"')
                continue
            _eleven_request(role['voice_id'], line['text'], model, settings, key, raw)
            wav, gain = p.normalise(raw, lid, tmp)
            dur = p.commit(lid, wav, 'elevenlabs')
            cache[lid] = sig
            write_json(cache_path, cache)
            done.append(lid)
            print(f'{lid:5s} {dur:5.2f}s {len(line["text"].split()) / dur:4.2f} w/s {gain:+5.1f}dB  {line["text"]}{pace(len(line["text"].split()), dur, p.imp)}')
    if skipped:
        roles = sorted({r for _, r in skipped})
        print(f'\nskipped {len(skipped)} line(s): role(s) {", ".join(roles)} have no ElevenLabs voice_id in brand/voices.json.')
        print('Fill the voice_id in, or record those lines by hand into the drop folder and run `svf vo import`.')
    print(f'\ngenerated {len(done)} line(s). Next: svf cues <project>, svf score <project>, svf render <project>')
    return 0


# ------------------------------------------------------------------ import (drop folder)
def cmd_import(p: Project, a) -> int:
    cfg = p.need_lines()['lines']
    drop = a.drop
    if drop is None:
        raise SystemExit('--drop DIR is required (the CLI passes <workspace>/<campaign>/assets/voice-drop)')
    by_lower = {k.lower(): k for k in cfg}
    if not drop.exists():
        drop.mkdir(parents=True, exist_ok=True)
        print(f'created the drop folder: {drop}\nPut one file per line there, named by line id (for example N1.mp3), then run this again.')
        return 0
    files = sorted(f for f in drop.iterdir() if f.suffix.lower() in EXT)
    done, skipped = [], []
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        for f in files:
            stem = f.stem if f.stem.lower() in by_lower else re.sub(r'[\s_-]*(?:take|t|v)?[\s_-]*\d*$', '', f.stem, flags=re.I)
            lid = by_lower.get(f.stem.lower()) or by_lower.get(stem.lower())
            if not lid:
                skipped.append(f.name)
                continue
            wav, gain = p.normalise(f, lid, tmp)
            prev = p.index.get(lid)
            dur = p.commit(lid, wav, 'elevenlabs', dry=a.dry_run)
            done.append((lid, dur, len(cfg[lid]['text'].split()) / dur, prev, gain))
    print(f'{"id":5s} {"sec":>5s} {"w/s":>5s} {"was":>5s} {"gain":>6s}  text')
    for lid, dur, wps, prev, gain in done:
        print(f'{lid:5s} {dur:5.2f} {wps:5.2f} {prev if prev is not None else "-":>5} {gain:+5.1f}dB  {cfg[lid]["text"]}{pace(len(cfg[lid]["text"].split()), dur, p.imp)}')
    have = {d[0] for d in done}
    missing = [u for u in p.used_ids() if u not in have]
    print(f'\nimported {len(done)} file(s){" (dry run, nothing written)" if a.dry_run else ""}.')
    if skipped:
        print('ignored (name is not a line id):', ', '.join(skipped))
    print('still draft (no file yet): ' + ', '.join(missing) if missing else 'every line the project uses now has a file.')
    if done and not a.dry_run:
        print('\nnext: svf cues <project> && svf score <project> && svf render <project> --dir vN-draft')
    return 0


# ------------------------------------------------------------------ google (Ruby, beat-timed films)
def cmd_google(p: Project, a) -> int:
    from google.cloud import texttospeech
    cues = p.cues
    vo = cues.get('vo')
    if not vo:
        raise SystemExit(f'{p.dir.name} cues.json has no "vo" list ([{{id, beat, text}}])')
    g = p.voices_cfg['ruby']['google']
    sr = g['sampleRateHertz']
    beat_sec = 60 / cues['bpm']
    p.vo.mkdir(parents=True, exist_ok=True)
    client = texttospeech.TextToSpeechClient()
    print(f'Voice: {g["name"]} at {g["speakingRate"]}x')
    only = set(a.ids)
    for i, line in enumerate(vo):
        if only and line['id'] not in only:
            continue
        res = client.synthesize_speech(
            input=texttospeech.SynthesisInput(text=line['text']),
            voice=texttospeech.VoiceSelectionParams(language_code=g['languageCode'], name=g['name'], ssml_gender=getattr(texttospeech.SsmlVoiceGender, g['ssmlGender'])),
            audio_config=texttospeech.AudioConfig(audio_encoding=texttospeech.AudioEncoding.LINEAR16, sample_rate_hertz=sr, speaking_rate=g['speakingRate']),  # no pitch: Chirp rejects it
        )
        (p.vo / f'{line["id"]}.wav').write_bytes(res.audio_content)
        seconds = (len(res.audio_content) - 44) / (sr * 2)
        nxt = vo[i + 1]['beat'] if i + 1 < len(vo) else cues['beats']
        room = (nxt - line['beat']) * beat_sec
        flag = f'  WARNING {seconds - room:.2f}s past the next cue' if seconds > room else ''
        print(f'{line["id"]}  {seconds:.2f}s / {room:.2f}s  {line["text"]}{flag}')
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('mode', choices=['draft', 'final', 'import', 'google'])
    ap.add_argument('--project-dir', required=True, type=Path)
    ap.add_argument('--public', required=True, type=Path)
    ap.add_argument('--drop', type=Path)
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--force', action='store_true', help='final: regenerate even if the line is unchanged')
    ap.add_argument('ids', nargs='*', help='only these line ids')
    a = ap.parse_intermixed_args(argv)  # line ids may follow the options
    p = Project(a)
    if a.mode == 'draft':
        return asyncio.run(cmd_draft(p, a))
    return {'final': cmd_final, 'import': cmd_import, 'google': cmd_google}[a.mode](p, a)


if __name__ == '__main__':
    sys.exit(main())
