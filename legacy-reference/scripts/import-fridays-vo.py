"""Imports hand-made voice files (for example from ElevenLabs) for the Two Fridays ads.

Put one file per line in the drop folder, named by the line id (N1.mp3, B1.wav, s1c.m4a ...; mp3, wav, m4a,
flac and ogg all work, any case). The script, for each file:
  1. trims silence at both ends,
  2. converts to 48 kHz stereo wav,
  3. evens the level (voices from different services or voices come out at different loudness),
  4. saves it as public/fridays/vo/<ID>.wav (the previous draft is kept once in public/fridays/vo-draft/),
  5. updates src/twofridays/vo-index.json with the real duration.
It then lists any line the ads still need, and flags lines that read unusually fast or slow.

    python scripts/import-fridays-vo.py [--drop DIR] [--dry-run]

Next: python scripts/gen-fridays-cues.py && python scripts/make-fridays-score.py && node scripts/render-fridays.mjs
"""
import argparse, json, pathlib, re, shutil, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_DROP = pathlib.Path('E:/Spiked-Campaigns/q4-two-fridays/assets/voice-drop')
EXT = {'.mp3', '.wav', '.m4a', '.flac', '.ogg', '.aac'}
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
TARGET_MEAN = -23.0  # dBFS mean volume of each line

ap = argparse.ArgumentParser()
ap.add_argument('--drop', default=str(DEFAULT_DROP))
ap.add_argument('--dry-run', action='store_true')
args = ap.parse_args()
drop = pathlib.Path(args.drop)

cfg = json.loads((ROOT / 'src/twofridays/lines.json').read_text(encoding='utf-8'))['lines']
cues = json.loads((ROOT / 'src/twofridays/cues.json').read_text(encoding='utf-8'))
used = sorted({vid for a in cues['assets'].values() for vid, _ in a['vo']})
by_lower = {k.lower(): k for k in cfg}
out = ROOT / 'public/fridays/vo'
draft = ROOT / 'public/fridays/vo-draft'
index_path = ROOT / 'src/twofridays/vo-index.json'
index = json.loads(index_path.read_text(encoding='utf-8')) if index_path.exists() else {}
source_path = ROOT / 'public/fridays/vo-source.json'  # which lines are placeholder (tts) or real (elevenlabs)
source = json.loads(source_path.read_text(encoding='utf-8')) if source_path.exists() else {}


def run(cmd):
	return subprocess.run(cmd, capture_output=True, text=True, check=True)


def duration(p):
	return float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).stdout)


def mean_db(p):
	r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
	m = re.search(r'mean_volume:\s*(-?[\d.]+) dB', r.stderr)
	return float(m.group(1)) if m else TARGET_MEAN


if not drop.exists():
	drop.mkdir(parents=True, exist_ok=True)
	print(f'created the drop folder: {drop}\nPut one file per line there, named by line id (for example N1.mp3), then run this again.')
	sys.exit(0)

files = sorted(f for f in drop.iterdir() if f.suffix.lower() in EXT)
done, skipped = [], []
with tempfile.TemporaryDirectory() as tmp:
	for f in files:
		stem = re.sub(r'[\s_-]*(?:take|t|v)?[\s_-]*\d*$', '', f.stem, flags=re.I) if f.stem.lower() not in by_lower else f.stem
		lid = by_lower.get(f.stem.lower()) or by_lower.get(stem.lower())
		if not lid:
			skipped.append(f.name)
			continue
		t1 = pathlib.Path(tmp) / f'{lid}-a.wav'
		run(['ffmpeg', '-v', 'error', '-y', '-i', str(f), '-af', f'{TRIM},aresample=48000', '-ac', '2', str(t1)])
		gain = max(-12.0, min(12.0, TARGET_MEAN - mean_db(t1)))
		t2 = pathlib.Path(tmp) / f'{lid}.wav'
		run(['ffmpeg', '-v', 'error', '-y', '-i', str(t1), '-af', f'volume={gain:.2f}dB,alimiter=limit=0.89:level=disabled', str(t2)])
		dur = round(duration(t2), 2)
		words = len(cfg[lid]['text'].split())
		wps = words / dur
		flag = '  <-- fast' if wps > 3.6 else '  <-- slow' if wps < 1.5 else ''
		prev = index.get(lid)
		done.append((lid, dur, wps, prev, gain, flag))
		if not args.dry_run:
			draft.mkdir(parents=True, exist_ok=True)
			if (out / f'{lid}.wav').exists() and not (draft / f'{lid}.wav').exists():
				shutil.copy2(out / f'{lid}.wav', draft / f'{lid}.wav')
			shutil.copy2(t2, out / f'{lid}.wav')
			index[lid] = dur
			source[lid] = 'elevenlabs'

if not args.dry_run and done:
	index_path.write_text(json.dumps(index, indent='\t') + '\n')
	source_path.write_text(json.dumps(source, indent='\t') + '\n')

print(f'{"id":5s} {"sec":>5s} {"w/s":>5s} {"was":>5s} {"gain":>6s}  text')
for lid, dur, wps, prev, gain, flag in done:
	print(f'{lid:5s} {dur:5.2f} {wps:5.2f} {prev if prev is not None else "-":>5} {gain:+5.1f}dB  {cfg[lid]["text"]}{flag}')
have = {d[0] for d in done}
missing = [u for u in used if u not in have]
print(f'\nimported {len(done)} file(s){" (dry run, nothing written)" if args.dry_run else ""}.')
if skipped:
	print('ignored (name is not a line id):', ', '.join(skipped))
if missing:
	print('still draft (no file yet):', ', '.join(missing))
else:
	print('every line the ads use now has a file.')
if done and not args.dry_run:
	print('\nnext: python scripts/gen-split-cues.py && python scripts/make-fridays-score.py && node scripts/render-fridays.mjs')
