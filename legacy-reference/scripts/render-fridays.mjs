// Renders the Two Fridays ads into a clean, checked output set outside the repo:
//
//   <campaign>/renders/<dir>/
//     videos/    one 1080p 30 fps mp4 per ad
//     captions/  one .srt per ad
//     posters/   a 1920x1080 poster and a 1280x720 thumbnail per ad
//     report.md  lengths, loudness, true peak and every check (scripts/check-fridays-renders.py)
//     MANIFEST.md what each file is and its draft status
//
//   node scripts/render-fridays.mjs [hero cutH1 cutH2 cutH3 bumper] [--dir v9-draft] [--skip-checks]
//
// Rendered at the native 60 fps, then converted to 30 fps with ffmpeg (never Remotion's
// --every-nth-frame: it is GIF-only and speeds the audio up 2x), loudness-normalised to -14 LUFS.
// Run it as a single process (it shares one temp folder). Never overwrites an existing set: pick a new --dir.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAMPAIGN = process.env.AD_RENDERS || 'E:/Spiked-Campaigns/q4-two-fridays/renders';
const PY = process.env.FRIDAYS_PY || 'C:/Users/Siddh/AppData/Local/Programs/Python/Python312/python';
const args = process.argv.slice(2);
const dirIdx = args.indexOf('--dir');
const DIR = dirIdx >= 0 ? args.splice(dirIdx, 2)[1] : 'v9-draft';
const skipChecks = args.includes('--skip-checks') ? (args.splice(args.indexOf('--skip-checks'), 1), true) : false;
const cues = JSON.parse(readFileSync(path.join(ROOT, 'src/twofridays/cues.json'), 'utf8'));
const lines = JSON.parse(readFileSync(path.join(ROOT, 'src/twofridays/lines.json'), 'utf8')).lines;
const voLen = JSON.parse(readFileSync(path.join(ROOT, 'src/twofridays/vo-index.json'), 'utf8'));
const COMP = { hero: 'FridaysHero', cutH1: 'FridaysCutH1', cutH2: 'FridaysCutH2', cutH3: 'FridaysCutH3', bumper: 'FridaysBumper' };
const NAME = { hero: 'hero', cutH1: 'cut-h1', cutH2: 'cut-h2', cutH3: 'cut-h3', bumper: 'bumper' };
const WHAT = {
	hero: ['The 30 s story (runs longer at natural voice pace): the same call side by side, without and with SpikedAI, Ruby surfacing the answer, Friday outcome, demo CTA', 'YouTube in-stream, landing page, remarketing'],
};
const keys = args.length ? args : Object.keys(COMP).filter((k) => cues.assets[k]);
const voSource = existsSync(path.join(ROOT, 'public/fridays/vo-source.json')) ? JSON.parse(readFileSync(path.join(ROOT, 'public/fridays/vo-source.json'), 'utf8')) : {};
const usedLines = [...new Set(keys.flatMap((k) => cues.assets[k].vo.map(([id]) => id)))];
const placeholders = usedLines.filter((id) => voSource[id] !== 'elevenlabs');

const out = path.join(CAMPAIGN, DIR);
if (existsSync(path.join(out, 'videos'))) {
	console.error(`${out} already has a set. Pick a new --dir: renders are never overwritten.`);
	process.exit(2);
}
for (const d of ['videos', 'captions', 'posters']) mkdirSync(path.join(out, d), { recursive: true });
const tmp = path.join(ROOT, 'out/fridays-tmp');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

const run = (cmd, a, opts = {}) => {
	const r = spawnSync(cmd, a, { cwd: ROOT, encoding: 'utf8', shell: false, maxBuffer: 1 << 28, ...opts });
	if (r.status !== 0 && !opts.allowFail) throw new Error(`${cmd} ${a.join(' ')}\n${r.stderr || r.stdout}`);
	return r;
};
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const ts = (s) => {
	const ms = Math.round(s * 1000);
	const p = (n, w = 2) => String(n).padStart(w, '0');
	return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const srt = (key) =>
	cues.assets[key].vo
		.filter(([id]) => lines[id].cap !== false)
		.map(([id, at], i) => `${i + 1}\n${ts(at)} --> ${ts(at + (voLen[id] ?? 2) + 0.15)}\n${lines[id].text}\n`)
		.join('\n');
const posterAt = (key) => {
	const hook = cues.assets[key].segments.find((s) => s.scene === 'hook');
	return hook ? hook.p.blocks[0].from + 1.7 : 1.2;
};

const rows = [];
for (const key of keys) {
	const base = `fridays-${NAME[key]}-16x9_${DIR}`;
	const raw = path.join(tmp, `${key}.mp4`);
	const dest = path.join(out, 'videos', `${base}.mp4`);
	console.log(`== ${key}: render`);
	run(npx, ['remotion', 'render', COMP[key], raw, '--log=error'], { shell: process.platform === 'win32' });
	console.log(`== ${key}: loudness and encode`);
	const pass1 = run('ffmpeg', ['-hide_banner', '-nostats', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.6:LRA=20:print_format=json', '-f', 'null', '-']).stderr;
	const m = JSON.parse(pass1.slice(pass1.lastIndexOf('{'), pass1.lastIndexOf('}') + 1));
	const af = `loudnorm=I=-14:TP=-1.6:LRA=20:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
	const enc = (filter) => run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', raw, '-vf', 'fps=30', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-af', filter, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', dest]);
	enc(af);
	const measure = (f) => {
		const ff = run('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
		return [Number([...ff.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1]), Number([...ff.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop()?.[1])];
	};
	let [I, TP] = measure(dest);
	if (Math.abs(I + 14) > 0.8) {
		console.log(`   ${base}: ${I} LUFS off target, re-encoding with dynamic loudnorm`);
		enc('loudnorm=I=-14:TP=-1.6:LRA=20');
		[I, TP] = measure(dest);
	}
	if (TP > -0.6) {  // the AAC encode can overshoot the true-peak target: trim the audio only (video copied) and re-measure
		const trimmed = dest.replace(/\.mp4$/, '_trim.mp4');
		run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', dest, '-c:v', 'copy', '-af', `volume=${(-0.9 - TP).toFixed(2)}dB`, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', trimmed]);
		renameSync(trimmed, dest);
		[I, TP] = measure(dest);
		console.log(`   peak trimmed: ${I} LUFS, ${TP} dBTP`);
	}
	writeFileSync(path.join(out, 'captions', `${base}.srt`), srt(key));
	const pt = posterAt(key);
	run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-ss', String(pt), '-i', dest, '-frames:v', '1', path.join(out, 'posters', `${NAME[key]}_poster.png`)]);
	run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-ss', String(pt), '-i', dest, '-frames:v', '1', '-vf', 'scale=1280:720', '-q:v', '2', path.join(out, 'posters', `${NAME[key]}_thumb.jpg`)]);
	rows.push({ key, base, size: statSync(dest).size / 1048576, I, TP });
	console.log(`   ${base}.mp4: ${I} LUFS, ${TP} dBTP`);
}

// checks
let checks = null;
if (!skipChecks) {
	console.log('== checks');
	const r = run(PY, ['-I', 'scripts/check-fridays-renders.py', '--dir', out], { allowFail: true });
	try { checks = JSON.parse(r.stdout); } catch { console.error(r.stderr || r.stdout); }
}

// music checks (the score is measured against the film: speech-band margin, downbeats, tail)
let scoreCheck = null;
if (!skipChecks && cues.assets.hero?.music) {
	const r = run(PY, ['-I', 'scripts/check-fridays-score.py'], { allowFail: true });
	scoreCheck = { ok: r.status === 0, text: r.stdout };
}
const icon = { pass: 'pass', warn: 'WARN', fail: 'FAIL' };
const rep = [`# Render report (${DIR})`, '', `Rendered ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC. **Draft: the product moments are rebuilt mock-ups (no real capture yet)${placeholders.length ? ' and the voices are placeholders for the final narrator and cast' : '; the voices are the recorded ElevenLabs takes'}. Do not upload to YouTube until the real product capture replaces the mock-ups.**`, '', placeholders.length ? `**Not production-ready: ${placeholders.length} of ${usedLines.length} voice lines are still placeholder (edge-tts) voices: ${placeholders.join(', ')}.** Replace them with ElevenLabs files (\`scripts/import-fridays-vo.py\`), then regenerate the timeline and render a new set.` : 'All voice lines are ElevenLabs recordings.', ''];
if (checks) rep.push(`**Checks: ${checks.ok ? 'all passed (warnings listed below)' : 'FAILED, this set is not clean'}**`, '');
rep.push('| Asset | File | Length (s) | Size (MB) | LUFS | True peak (dBTP) |', '|---|---|---|---|---|---|');
for (const r of rows) {
	const c = checks?.results?.[r.key];
	rep.push(`| ${r.key} | videos/${r.base}.mp4 | ${c?.video_s ?? ''} | ${r.size.toFixed(1)} | ${r.I} | ${r.TP} |`);
}
if (checks) {
	rep.push('', '## Checks');
	for (const [k, v] of Object.entries(checks.results)) {
		rep.push('', `### ${k === '_source' ? 'Source and captions' : k}`);
		for (const c of v.checks) rep.push(`- **${icon[c.status]}** ${c.name}: ${c.detail}`);
	}
}
if (scoreCheck) rep.push('', `## Music checks: ${scoreCheck.ok ? 'passed' : 'FAILED'}`, '```', scoreCheck.text.trim(), '```');
rep.push('', '## What these checks cannot judge', '- How the voices and the music sound, or whether the pacing feels right at full speed (listen to each ad). The music checks measure timing, level and balance, not taste.', '- Whether the product moments match the real product: the spoken answer, the shared slide, the sourced "VERIFIED" answer, the "Meeting Questions" panel and the meeting summary are rebuilt mock-ups until the capture (`03-creative/capture-plan.md`).', '- Gate 0: that the Digital Colleague shown is configured and licensed as Ruby.');
writeFileSync(path.join(out, 'report.md'), rep.join('\n') + '\n');

const man = [`# Manifest (${DIR})`, '', `**All files are drafts, not for upload.** Placeholder voice lines: ${placeholders.length ? placeholders.join(', ') : 'none'}.`, '', '| File | What it is | Intended placement |', '|---|---|---|'];
for (const r of rows) man.push(`| videos/${r.base}.mp4 | ${WHAT[r.key][0]} | ${WHAT[r.key][1]} |`);
man.push('', '| Folder | Contents |', '|---|---|', '| captions/ | An .srt per video, generated from the same voice-line data as the audio |', '| posters/ | A 1920x1080 poster (png) and a 1280x720 thumbnail (jpg) per video, taken from the hook |', '| (music) | The score is original, synthesised in-house by `scripts/make-fridays-score-v2.py`: no samples, no third-party rights, nothing to license or attribute |', '| report.md | Lengths, audio and video sync, loudness, true peak, and every automated check |', '', 'Earlier folders (`v1-draft` to `v8-draft`) are older passes and are left untouched. This set is the visual overhaul of the revised split-screen script (one hero per beat, camera moves, the opening line as on-screen text). Product moments are illustrative mock-ups; voices for the lines listed above are placeholder edge-tts until the ElevenLabs files are dropped in.');
writeFileSync(path.join(out, 'MANIFEST.md'), man.join('\n') + '\n');

rmSync(tmp, { recursive: true, force: true });
console.log('done ->', out);
if (scoreCheck && !scoreCheck.ok) { console.error('MUSIC CHECKS FAILED: see report.md'); process.exitCode = 1; }
if (checks && !checks.ok) { console.error('CHECKS FAILED: see report.md'); process.exit(1); }
