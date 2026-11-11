// svf render: renders a project into a clean, checked output set in the workspace.
//
//   <workspace>/<project.workspace>/renders/<dir>/
//     videos/    one 1080p 30 fps mp4 per composition (alpha compositions: a .mov, copied as rendered)
//     captions/  one .srt per video (projects with a script)
//     posters/   a 1920x1080 poster and a 1280x720 thumbnail per video
//     report.md  lengths, loudness, true peak and every check
//     MANIFEST.md what each file is and its draft status
//
// Rendered at the native 60 fps, then converted to 30 fps with ffmpeg (NEVER Remotion's --every-nth-frame: it is
// GIF-only and speeds the audio up 2x), loudness-normalised to the target in brand/rules.json. Runs as a single
// process (a lock file enforces it: renders share one temp folder). Never overwrites an existing set: pick a new --dir.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ENGINE, PUBLIC, REPO, projectDir, projectWorkspace, publicNs, readProject, run, runPy } from './lib/paths.mjs';
import { syncBrand } from './sync-brand.mjs';

const REMOTION = path.join(REPO, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
const LOCK = path.join(REPO, '.svf-render.lock');
const rules = JSON.parse(readFileSync(path.join(REPO, 'brand', 'rules.json'), 'utf8'));
const readJson = (p, d = null) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : d);

const ts = (s) => {
	const ms = Math.round(s * 1000);
	const p = (n, w = 2) => String(n).padStart(w, '0');
	return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

function takeLock() {
	if (existsSync(LOCK)) {
		const pid = Number(readFileSync(LOCK, 'utf8'));
		let alive = false;
		try { process.kill(pid, 0); alive = true; } catch { /* stale lock */ }
		if (alive) throw new Error(`Another render is running (pid ${pid}). Renders must run one at a time: they share a temp folder.`);
	}
	writeFileSync(LOCK, String(process.pid));
	const release = () => { try { unlinkSync(LOCK); } catch { /* already gone */ } };
	process.on('exit', release);
	process.on('SIGINT', () => { release(); process.exit(130); });
}

/** ffmpeg 2-pass loudnorm to the target in brand/rules.json, then a true-peak guard (AAC can overshoot). */
function encode(raw, dest, fps) {
	const { targetLufs } = rules.loudness;
	const TP = -1.6;
	const pass1 = run('ffmpeg', ['-hide_banner', '-nostats', '-i', raw, '-af', `loudnorm=I=${targetLufs}:TP=${TP}:LRA=20:print_format=json`, '-f', 'null', '-']).stderr;
	const m = JSON.parse(pass1.slice(pass1.lastIndexOf('{'), pass1.lastIndexOf('}') + 1));
	const af = `loudnorm=I=${targetLufs}:TP=${TP}:LRA=20:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
	const enc = (filter) => run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', raw, '-vf', `fps=${fps}`, '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-af', filter, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', dest]);
	const measure = (f) => {
		const ff = run('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
		return [Number([...ff.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1]), Number([...ff.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop()?.[1])];
	};
	enc(af);
	let [I, tp] = measure(dest);
	if (Math.abs(I - targetLufs) > rules.loudness.toleranceLu) {
		console.log(`   ${path.basename(dest)}: ${I} LUFS off target, re-encoding with dynamic loudnorm`);
		enc(`loudnorm=I=${targetLufs}:TP=${TP}:LRA=20`);
		[I, tp] = measure(dest);
	}
	if (tp > rules.loudness.maxTruePeakDbtp - 0.1) {
		const trimmed = dest.replace(/\.mp4$/, '_trim.mp4');
		run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', dest, '-c:v', 'copy', '-af', `volume=${(-0.9 - tp).toFixed(2)}dB`, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', trimmed]);
		renameSync(trimmed, dest);
		[I, tp] = measure(dest);
		console.log(`   peak trimmed: ${I} LUFS, ${tp} dBTP`);
	}
	return [I, tp];
}

export function render(id, args) {
	const project = readProject(id);
	const pdir = projectDir(id);
	const pub = publicNs(project);
	const dirIdx = args.indexOf('--dir');
	if (dirIdx < 0) throw new Error('--dir is required, e.g. --dir v1-draft (renders are never overwritten: every set gets a new folder)');
	const DIR = args.splice(dirIdx, 2)[1];
	const skipChecks = args.includes('--skip-checks') ? (args.splice(args.indexOf('--skip-checks'), 1), true) : false;
	const skipTranscript = args.includes('--skip-transcript') ? (args.splice(args.indexOf('--skip-transcript'), 1), true) : false;

	const cues = readJson(path.join(pdir, 'cues.json'), {});
	const lines = readJson(path.join(pdir, 'lines.json'), null)?.lines ?? {};
	const voLen = readJson(path.join(pdir, 'vo-index.json'), {});
	const voSource = readJson(path.join(pub, 'vo-source.json'), {});
	const assets = cues.assets ?? null;
	const comps = project.compositions;
	const keys = args.length ? args : Object.keys(comps).filter((k) => !assets || assets[k]);
	for (const k of keys) if (!comps[k]) throw new Error(`Unknown composition "${k}" for ${id}. Known: ${Object.keys(comps).join(', ')}`);

	const out = path.join(projectWorkspace(project), 'renders', DIR);
	if (existsSync(path.join(out, 'videos'))) {
		console.error(`${out} already has a set. Pick a new --dir: renders are never overwritten.`);
		process.exit(2);
	}
	takeLock();
	syncBrand();
	for (const d of ['videos', 'captions', 'posters']) mkdirSync(path.join(out, d), { recursive: true });
	const tmp = path.join(ENGINE, 'out', 'svf-tmp');
	rmSync(tmp, { recursive: true, force: true });
	mkdirSync(tmp, { recursive: true });

	const usedLines = [...new Set(keys.flatMap((k) => (assets?.[k]?.vo ?? []).map(([i]) => i)))];
	const placeholders = project.voice?.final === 'elevenlabs' ? usedLines.filter((i) => voSource[i] !== 'elevenlabs') : [];
	const srt = (key) =>
		assets[key].vo.filter(([i]) => lines[i].cap !== false)
			.map(([i, at], n) => `${n + 1}\n${ts(at)} --> ${ts(at + (voLen[i] ?? 2) + 0.15)}\n${lines[i].text}\n`).join('\n');
	const posterAt = (key) => {
		const hook = assets?.[key]?.segments?.find((s) => s.scene === 'hook');
		return hook ? hook.p.blocks[0].from + 1.7 : 1.2;
	};

	const rows = [];
	const meta = {};
	const fps = project.deliverFps ?? 30;
	for (const key of keys) {
		const comp = comps[key];
		const stem = project.fileName.replace('{name}', comp.name).replace('{dir}', DIR);
		const alpha = comp.kind === 'alpha';
		const raw = path.join(tmp, `${key}.${alpha ? 'mov' : 'mp4'}`);
		console.log(`== ${key} (${comp.id}): render`);
		const rargs = [REMOTION, 'render', 'src/index.jsx', comp.id, raw, '--log=error'];
		if (alpha) rargs.push('--codec=prores', '--prores-profile=4444', '--image-format=png', '--pixel-format=yuva444p10le');
		run(process.execPath, rargs, { cwd: ENGINE, stdio: 'inherit' });
		const dest = path.join(out, 'videos', `${stem}.${alpha ? 'mov' : 'mp4'}`);
		const rawDur = Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).stdout);
		meta[key] = { dur: Math.round(rawDur * 100) / 100 };
		if (alpha) {
			writeFileSync(dest, readFileSync(raw));
			rows.push({ key, stem, ext: 'mov', size: statSync(dest).size / 1048576, I: null, TP: null });
			continue;
		}
		console.log(`== ${key}: loudness and encode`);
		const [I, TP] = encode(raw, dest, fps);
		if (assets?.[key]?.vo?.length && Object.keys(lines).length) writeFileSync(path.join(out, 'captions', `${stem}.srt`), srt(key));
		const pt = posterAt(key);
		run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-ss', String(pt), '-i', dest, '-frames:v', '1', path.join(out, 'posters', `${comp.name}_poster.png`)]);
		run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-ss', String(pt), '-i', dest, '-frames:v', '1', '-vf', 'scale=1280:720', '-q:v', '2', path.join(out, 'posters', `${comp.name}_thumb.jpg`)]);
		rows.push({ key, stem, ext: 'mp4', size: statSync(dest).size / 1048576, I, TP });
		console.log(`   ${stem}.mp4: ${I} LUFS, ${TP} dBTP`);
	}
	writeFileSync(path.join(out, 'render-meta.json'), JSON.stringify(meta, null, '\t') + '\n');

	// checks (alpha compositions are not checked: they have no audio)
	const checkKeys = rows.filter((r) => r.ext === 'mp4').map((r) => r.key);
	let checks = null;
	let scoreChecks = [];
	if (!skipChecks && checkKeys.length) {
		console.log('== checks');
		const a = ['--project-dir', pdir, '--public', pub, '--render-dir', out, '--only', checkKeys.join(',')];
		if (skipTranscript) a.push('--skip-transcript');
		const r = runPy('qa.check_renders', a, { allowFail: true });
		try { checks = JSON.parse(r.stdout); } catch { console.error(r.stderr || r.stdout); }
		for (const key of checkKeys.filter((k) => assets?.[k]?.music)) {
			const s = runPy('qa.check_score', ['--project-dir', pdir, '--public', pub, '--asset', key], { allowFail: true });
			scoreChecks.push({ key, ok: s.status === 0, text: s.stdout });
		}
	}

	writeFileSync(path.join(out, 'report.md'), reportMd({ project, DIR, rows, checks, scoreChecks, placeholders, usedLines }));
	writeFileSync(path.join(out, 'MANIFEST.md'), manifestMd({ project, DIR, rows, placeholders }));
	rmSync(tmp, { recursive: true, force: true });
	console.log('done ->', out);
	if (scoreChecks.some((s) => !s.ok)) { console.error('MUSIC CHECKS FAILED: see report.md'); process.exitCode = 1; }
	if (checks && !checks.ok) { console.error('CHECKS FAILED: see report.md'); process.exit(1); }
	return out;
}

function reportMd({ project, DIR, rows, checks, scoreChecks, placeholders, usedLines }) {
	const icon = { pass: 'pass', warn: 'WARN', fail: 'FAIL' };
	const rep = [`# Render report (${DIR})`, '', `Rendered ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC. Project: ${project.title} (${project.id}).`, ''];
	if (project.report?.draftNote) rep.push(`**Draft: ${project.report.draftNote}**`, '');
	if (placeholders.length) rep.push(`**Not production-ready: ${placeholders.length} of ${usedLines.length} voice lines are still placeholder (edge-tts) voices: ${placeholders.join(', ')}.** Replace them (svf vo final, or svf vo import), then regenerate the timeline and render a new set.`, '');
	else if (usedLines.length) rep.push('All voice lines are production recordings.', '');
	if (checks) rep.push(`**Checks: ${checks.ok ? 'all passed (warnings listed below)' : 'FAILED, this set is not clean'}**`, '');
	rep.push('| Asset | File | Length (s) | Size (MB) | LUFS | True peak (dBTP) |', '|---|---|---|---|---|---|');
	for (const r of rows) {
		const c = checks?.results?.[r.key];
		rep.push(`| ${r.key} | videos/${r.stem}.${r.ext} | ${c?.video_s ?? ''} | ${r.size.toFixed(1)} | ${r.I ?? ''} | ${r.TP ?? ''} |`);
	}
	if (checks) {
		rep.push('', '## Checks');
		for (const [k, v] of Object.entries(checks.results)) {
			rep.push('', `### ${k === '_source' ? 'Source and captions' : k}`);
			for (const c of v.checks) rep.push(`- **${icon[c.status]}** ${c.name}: ${c.detail}`);
		}
	}
	for (const s of scoreChecks) rep.push('', `## Music checks (${s.key}): ${s.ok ? 'passed' : 'FAILED'}`, '```', s.text.trim(), '```');
	rep.push('', '## What these checks cannot judge', '- How the voices and the music sound, or whether the pacing feels right at full speed: listen to each video. The music checks measure timing, level and balance, not taste.');
	for (const line of project.report?.cannotJudge ?? []) rep.push(`- ${line}`);
	return rep.join('\n') + '\n';
}

function manifestMd({ project, DIR, rows, placeholders }) {
	const man = [`# Manifest (${DIR})`, '', `**Status: draft unless signed off in 06-production/qa-checklist.md.** Placeholder voice lines: ${placeholders.length ? placeholders.join(', ') : 'none'}.`, '', '| File | What it is | Intended placement |', '|---|---|---|'];
	for (const r of rows) {
		const c = project.compositions[r.key];
		man.push(`| videos/${r.stem}.${r.ext} | ${c.what ?? ''} | ${c.placement ?? ''} |`);
	}
	man.push('', '| Folder | Contents |', '|---|---|', '| captions/ | An .srt per video, generated from the same voice-line data as the audio |', '| posters/ | A 1920x1080 poster (png) and a 1280x720 thumbnail (jpg) per video |', '| report.md | Lengths, audio and video sync, loudness, true peak, and every automated check |', '| render-meta.json | Measured raw render lengths (used by the checks for films) |');
	if (project.manifestNote) man.push('', project.manifestNote);
	return man.join('\n') + '\n';
}
