"""Draft voices for the Two Fridays ads (src/twofridays/lines.json) via Microsoft neural voices (edge-tts).

Drafts only: narrator, Maya, the seller and the Digital Colleague are placeholder voices. Only the ad's
own script lines are sent to the online service.

Writes public/fridays/vo/<id>.wav (48 kHz stereo, silence trimmed) and src/twofridays/vo-index.json ({id: seconds}).
Needs: pip install edge-tts (and internet). Run: python scripts/make-fridays-vo.py [id ...]
"""
import asyncio, json, pathlib, subprocess, sys, tempfile
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
cfg = json.loads((ROOT / 'src/twofridays/lines.json').read_text(encoding='utf-8'))
out = ROOT / 'public/fridays/vo'
out.mkdir(parents=True, exist_ok=True)
index_path = ROOT / 'src/twofridays/vo-index.json'
index = json.loads(index_path.read_text(encoding='utf-8')) if index_path.exists() else {}
source_path = ROOT / 'public/fridays/vo-source.json'
source = json.loads(source_path.read_text(encoding='utf-8')) if source_path.exists() else {}
only = set(sys.argv[1:])
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'


async def speak(text, spec, dest):
	for attempt in range(7):
		try:
			await edge_tts.Communicate(text, spec['voice'], rate=spec['rate']).save(str(dest))
			return
		except edge_tts.exceptions.NoAudioReceived:
			print('  retry', repr(text))
			await asyncio.sleep(2 + 2 * attempt)
	raise SystemExit(f'no audio for {text!r}')


async def main():
	with tempfile.TemporaryDirectory() as tmp:
		for lid, line in cfg['lines'].items():
			if only and lid not in only:
				continue
			spec = {**cfg['voices'][line['voice']], **({'rate': line['rate']} if 'rate' in line else {})}
			raw = pathlib.Path(tmp) / f'{lid}.mp3'
			await speak(line['text'], spec, raw)
			dst = out / f'{lid}.wav'
			subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', f'{TRIM},aresample=48000', '-ac', '2', str(dst)], check=True)
			dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(dst)], capture_output=True, text=True, check=True).stdout)
			index[lid] = round(dur, 2)
			source[lid] = 'tts'  # placeholder voice, never production
			source_path.write_text(json.dumps(source, indent='\t') + '\n')
			index_path.write_text(json.dumps(index, indent='\t') + '\n')
			await asyncio.sleep(0.8)
			print(f'{lid:5s} {dur:5.2f}s  {len(line["text"].split()) / dur:4.2f} words/s  {line["text"]}')
	index_path.write_text(json.dumps(index, indent='\t') + '\n')

asyncio.run(main())
