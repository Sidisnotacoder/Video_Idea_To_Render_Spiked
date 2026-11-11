"""Draft voices for the Watch Ruby Work ads (src/ads/lines.json) via Microsoft neural voices (edge-tts).

Draft only: the narrator, Maya, Priya and Ruby are placeholder voices. The real Ruby take
comes from the staged shoot; the final narrator is a separate decision. Only the ad's own
script lines are sent to the online service.

Writes public/ads/vo/<id>.wav (48 kHz stereo, silence trimmed at both ends) and
src/ads/vo-index.json ({id: seconds}).

Needs: pip install edge-tts (and internet). Run: python scripts/make-ad-vo.py [id ...]
"""
import asyncio, json, pathlib, subprocess, sys, tempfile
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
cfg = json.loads((ROOT / 'src/ads/lines.json').read_text(encoding='utf-8'))
brand = json.loads((ROOT / 'src/ads/cues.json').read_text(encoding='utf-8'))['brand']['name']
out = ROOT / 'public/ads/vo'
out.mkdir(parents=True, exist_ok=True)
index_path = ROOT / 'src/ads/vo-index.json'
index = json.loads(index_path.read_text(encoding='utf-8')) if index_path.exists() else {}
only = set(sys.argv[1:])
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'


async def speak(text, spec, dest):
	for attempt in range(3):
		try:
			await edge_tts.Communicate(text, spec['voice'], rate=spec['rate']).save(str(dest))
			return
		except edge_tts.exceptions.NoAudioReceived:
			print('  retry', repr(text))
			await asyncio.sleep(1.5)
	raise SystemExit(f'no audio for {text!r}')


async def main():
	with tempfile.TemporaryDirectory() as tmp:
		for lid, line in cfg['lines'].items():
			if only and lid not in only:
				continue
			spec = cfg['voices'][line['voice']]
			raw = pathlib.Path(tmp) / f'{lid}.mp3'
			await speak(line['text'].replace('{name}', brand), spec, raw)
			dst = out / f'{lid}.wav'
			subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', f'{TRIM},aresample=48000', '-ac', '2', str(dst)], check=True)
			dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(dst)], capture_output=True, text=True, check=True).stdout)
			index[lid] = round(dur, 2)
			words = len(line['text'].split())
			print(f'{lid:7s} {dur:5.2f}s  {words / dur:4.2f} words/s  {line["text"]}')
	index_path.write_text(json.dumps(index, indent='\t') + '\n')

asyncio.run(main())
