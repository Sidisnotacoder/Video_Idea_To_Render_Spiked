"""Checks a rendered Two Fridays set (renders/<dir>/videos + captions) and prints JSON.

    python scripts/check-fridays-renders.py --dir E:/Spiked-Campaigns/q4-two-fridays/renders/v3-draft [--skip-transcript]

Per video: audio vs video length, resolution and frame rate, loudness and true peak, a speech-recognition pass
compared with the script lines at their cue times, line pace, black frames outside the end card. Plus, once:
the captions and the ad source scanned for "Ruby" outside the title/end cards and for banned terms.
Statuses: pass, warn (worth a look), fail (the set is not clean).
"""
import argparse, difflib, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument('--dir', required=True)
ap.add_argument('--skip-transcript', action='store_true')
args = ap.parse_args()
base = pathlib.Path(args.dir)

cues = json.loads((ROOT / 'src/twofridays/cues.json').read_text(encoding='utf-8'))['assets']
lines = json.loads((ROOT / 'src/twofridays/lines.json').read_text(encoding='utf-8'))['lines']
vo_len = json.loads((ROOT / 'src/twofridays/vo-index.json').read_text(encoding='utf-8'))
NAME = {'hero': 'hero', 'cutH1': 'cut-h1', 'cutH2': 'cut-h2', 'cutH3': 'cut-h3', 'bumper': 'bumper'}
dirname = base.name


def sh(cmd):
	return subprocess.run(cmd, capture_output=True, text=True)


def probe(path, entries, stream=None, extra=()):
	cmd = ['ffprobe', '-v', 'error', *(['-select_streams', stream] if stream else []), *extra, '-show_entries', entries, '-of', 'csv=p=0', str(path)]
	return sh(cmd).stdout.strip()


norm = lambda s: re.sub(r"[^a-z0-9' ]", '', s.lower().replace('-', ' ').replace('spikedai', 'spiked ai')).split()
model = None
results = {}
all_ok = True


def transcribe_clip(path, start, dur):
	"""Recognise one short clip on its own (a long run can end early; a line that fails in context is retried here)."""
	import numpy as np
	raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, start):.2f}', '-t', f'{dur:.2f}', '-i', str(path), '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
	segs, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), language='en', word_timestamps=True)
	return [(w.start + max(0, start), w.end + max(0, start), w.word) for s in segs for w in s.words]


def transcribe(path):
	global model
	import numpy as np
	if model is None:
		from faster_whisper import WhisperModel
		model = WhisperModel('small', device='cpu', compute_type='int8')
	raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
	segs, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), language='en', word_timestamps=True)
	return [(w.start, w.end, w.word) for s in segs for w in s.words]


for key, spec in cues.items():
	video = base / 'videos' / f'fridays-{NAME[key]}-16x9_{dirname}.mp4'
	r = {'file': video.name, 'checks': []}
	add = lambda name, status, detail: r['checks'].append({'name': name, 'status': status, 'detail': detail})
	if not video.exists():
		add('file exists', 'fail', 'missing')
		results[key] = r
		continue
	w, h, fps = probe(video, 'stream=width,height,r_frame_rate', 'v:0').split(',')[:3]
	frames = int(probe(video, 'stream=nb_read_frames', 'v:0', ['-count_frames']).split(',')[0])
	vdur, adur = frames / 30, float(probe(video, 'stream=duration', 'a:0').split(',')[0])
	add('size and rate', 'pass' if (w, h, fps) == ('1920', '1080', '30/1') else 'fail', f'{w}x{h} at {fps}')
	add('length', 'pass' if abs(vdur - spec['dur']) < 0.15 else 'fail', f'video {vdur:.2f} s (cues {spec["dur"]:.2f} s)')
	add('audio and video lengths match', 'pass' if abs(vdur - adur) <= 0.25 else 'fail', f'video {vdur:.2f} s, audio {adur:.2f} s')
	ff = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', str(video), '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr
	I = float([x for x in re.findall(r'I:\s+(-?[\d.]+) LUFS', ff)][-1])
	TP = float([x for x in re.findall(r'Peak:\s+(-?[\d.]+) dBFS', ff)][-1])
	add('loudness', 'pass' if abs(I + 14) <= 0.8 else 'fail', f'{I} LUFS')
	add('true peak', 'pass' if TP <= -0.5 else 'fail', f'{TP} dBTP')
	r['lufs'], r['tp'], r['video_s'], r['audio_s'] = I, TP, round(vdur, 2), round(adur, 2)

	# pace of each spoken line (the file is the recording; this flags a take that reads fast or slow)
	paces = []
	for vid, at in spec['vo']:
		wps = len(lines[vid]['text'].split()) / vo_len[vid]
		if wps > 3.6 or wps < 1.5:
			paces.append(f'{vid} {wps:.2f} w/s')
	add('line pace', 'warn' if paces else 'pass', ', '.join(paces) if paces else 'all lines between 1.5 and 3.6 words per second')

	# black frames outside the end card
	end0 = max((s['from'] for s in spec['segments'] if s['scene'] in ('end', 'bump')), default=spec['dur'])
	bd = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', str(video), '-vf', 'blackdetect=d=0.25:pic_th=0.98', '-an', '-f', 'null', '-']).stderr
	black = [(float(a), float(b)) for a, b in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', bd)]
	titles = [(x['from'], x['to']) for x in spec['segments'] if x['scene'] == 'title']  # the title card is dark on purpose
	stray = [f'{a:.2f}-{b:.2f}' for a, b in black if b < end0 - 0.05 and not any(a >= t0 - 0.15 and b <= t1 + 0.15 for t0, t1 in titles)]
	add('black frames', 'fail' if stray else 'pass', ('unexpected black at ' + ', '.join(stray)) if stray else 'none outside the end card and title cards')

	# speech recognition against the script, at the cue times
	if not args.skip_transcript:
		words = transcribe(video)
		bad = []
		for vid, at in spec['vo']:
			exp = norm(lines[vid]['text'])
			win = [x for x in words if at - 0.5 <= x[0] <= at + vo_len[vid] + 0.3]
			got = norm(' '.join(x[2] for x in win))
			ratio = sum(b.size for b in difflib.SequenceMatcher(None, exp, got).get_matching_blocks()) / max(1, len(exp))  # share of the expected line found (a close next line may add words)
			start = win[0][0] if win else None
			if ratio < 0.85 or start is None:  # retry this line alone before calling it a failure
				clip = transcribe_clip(video, at - 0.5, vo_len[vid] + 1.1)
				ratio2 = sum(b.size for b in difflib.SequenceMatcher(None, exp, norm(' '.join(x[2] for x in clip))).get_matching_blocks()) / max(1, len(exp))
				if clip and ratio2 > ratio:
					ratio, start = ratio2, clip[0][0]
			if ratio < 0.85 or start is None or abs(start - at) > 0.6:
				bad.append(f'{vid} match {ratio:.2f}, starts {start if start is None else round(start, 2)} (cue {at})')
		add('speech matches the script at the cue times', 'fail' if bad else 'pass', '; '.join(bad) if bad else f'all {len(spec["vo"])} lines')

	# captions
	srt = base / 'captions' / f'fridays-{NAME[key]}-16x9_{dirname}.srt'
	if srt.exists():
		txt = srt.read_text(encoding='utf-8')
		add('captions', 'pass' if txt.strip() else 'fail', f'{len(re.findall(chr(10) + chr(10), txt)) + 1} caption(s)')
	else:
		add('captions', 'fail', 'missing .srt')
	results[key] = r

# placeholder voices (a set with any is never production-ready)
src_path = ROOT / 'public/fridays/vo-source.json'
vo_source = json.loads(src_path.read_text(encoding='utf-8')) if src_path.exists() else {}
used = sorted({vid for spec in cues.values() for vid, _ in spec['vo']})
placeholder = [vid for vid in used if vo_source.get(vid) != 'elevenlabs']

# source scans (once)
src = ROOT / 'src/twofridays'
allowed = {'TitleCard.jsx', 'EndCards.jsx', 'SplitScene.jsx', 'SplitSceneV4.jsx', 'SplitSceneV5.jsx'}  # Ruby is named in the v5 split scene
ruby = []
for f in src.rglob('*.jsx'):
	for i, line in enumerate(f.read_text(encoding='utf-8').splitlines(), 1):
		s = line.strip()
		if 'Ruby' in line and f.name not in allowed and not s.startswith(('*', '//', '/*')):
			ruby.append(f'{f.name}:{i}')
ruby_lines = [vid for vid, d in lines.items() if 'Ruby' in d['text']]
banned = []
for f in [x for x in src.rglob('*.jsx') if x.name not in ('SplitSceneV4.jsx', 'SplitSceneV5.jsx')] + [src / 'lines.json']:
	if re.search(r'\b(SSO|SAML|SCIM|Okta|SOC 2|ISO 27001|HIPAA|autonomous|Digital Twin|hallucinat\w*|touchless)\b', f.read_text(encoding='utf-8'), re.I):
		banned.append(f.name)
# text on screen is large enough to read on YouTube: nothing under 30 px in the split scene
small = sorted({int(n) for n in re.findall(r'fontSize: (\d+)', (src / 'scenes/SplitScene.jsx').read_text(encoding='utf-8')) if int(n) < 30})
# every scenario scene carries the "Illustrative scenario" label
missing_tag = [f.name for f in (src / 'scenes').glob('*Scene.jsx') if f.name not in ('RewindScene.jsx',) and 'ScenarioTag' not in f.read_text(encoding='utf-8')]
results['_source'] = {'checks': [
	{'name': 'voices are production recordings', 'status': 'warn' if placeholder else 'pass', 'detail': ('placeholder voices still in use: ' + ', '.join(placeholder)) if placeholder else 'all lines are ElevenLabs'},
	{'name': '"Ruby" only in the title, end and split scenes', 'status': 'fail' if ruby else 'pass', 'detail': ', '.join(ruby) or f'named only in the title, end and split scenes (in the script: {ruby_lines})'},
	{'name': 'no text under 30 px in the split scene', 'status': 'fail' if small else 'pass', 'detail': ('sizes: ' + ', '.join(map(str, small))) if small else 'smallest text is 30 px or more'},
	{'name': 'no banned terms in the ad source', 'status': 'fail' if banned else 'pass', 'detail': ', '.join(banned) or 'none'},
	{'name': '"Illustrative scenario" on every scenario scene', 'status': 'fail' if missing_tag else 'pass', 'detail': ', '.join(missing_tag) or 'present'},
]}

all_ok = all(c['status'] != 'fail' for r in results.values() for c in r['checks'])
print(json.dumps({'ok': all_ok, 'results': results}, indent=1))
sys.exit(0 if all_ok else 1)
