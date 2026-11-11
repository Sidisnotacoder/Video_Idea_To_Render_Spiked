// Ruby's voiceover for a film, one WAV per line, in the exact voice the site
// uses (src/lib/server/tts/voice-config.js: Chirp3-HD "Kore" at 0.95×).
//
// Needs Google Cloud credentials (the same ones `npm run avatar:greeting` uses)
// and the site's dependencies installed at the repo root. From the repo root:
//
//   node video/showreel/scripts/vo.mjs pricing   # the 3D pricing film
//   node video/showreel/scripts/vo.mjs demo      # the 2D pricing demo
//
// Writes video/showreel/public/<film>/vo/<id>.wav. The composition picks each
// file up automatically at its cue (src/<film>/cues.json → vo).
// Re-run after editing a line, then re-render. It warns if a line runs past
// the next cue so the cut can be adjusted.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TextToSpeechClient } from '@google-cloud/text-to-speech';
import { SPIKED_SPEAKING_RATE, SPIKED_VOICE, supportsPitch } from '../../../src/lib/server/tts/voice-config.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const film = process.argv[2] ?? 'pricing';
const cues = JSON.parse(readFileSync(path.join(here, `../src/${film}/cues.json`), 'utf8'));
const outDir = path.join(here, `../public/${film}/vo`);
mkdirSync(outDir, { recursive: true });

const SAMPLE_RATE = 48000;
const beatSec = 60 / cues.bpm;
const client = new TextToSpeechClient();

console.log(`Voice: ${SPIKED_VOICE.name} at ${SPIKED_SPEAKING_RATE}×`);
for (const [i, line] of cues.vo.entries()) {
	const [res] = await client.synthesizeSpeech({
		input: { text: line.text },
		voice: SPIKED_VOICE,
		audioConfig: {
			audioEncoding: 'LINEAR16',
			sampleRateHertz: SAMPLE_RATE,
			speakingRate: SPIKED_SPEAKING_RATE,
			...(supportsPitch(SPIKED_VOICE.name) ? { pitch: 0 } : {}),
		},
	});
	const wav = Buffer.from(res.audioContent);
	writeFileSync(path.join(outDir, `${line.id}.wav`), wav);

	const seconds = (wav.length - 44) / (SAMPLE_RATE * 2);
	const next = cues.vo[i + 1]?.beat ?? cues.beats;
	const room = (next - line.beat) * beatSec;
	const flag = seconds > room ? `  ⚠ ${(seconds - room).toFixed(2)}s past the next cue` : '';
	console.log(`${line.id}  ${seconds.toFixed(2)}s / ${room.toFixed(2)}s  ${line.text}${flag}`);
}
