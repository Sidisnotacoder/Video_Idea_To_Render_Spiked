// Renders the Watch Ruby Work ads to the campaign folder (outside the repo): rendered at the
// native 60 fps, then re-encoded to 30 fps with ffmpeg (never Remotion's --every-nth-frame: it is
// GIF-only and speeds the audio up 2x), loudness-normalised to -14 LUFS, an SRT per asset, report.md.
//
//   node scripts/render-ads.mjs [master cutA cutB cutC bumper] [--dir v1-draft]
//
// The folder name carries the status: -draft = no real Ruby take, placeholder voices.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAMPAIGN = process.env.AD_RENDERS || 'E:/Spiked-Campaigns/watch-ruby-work/renders';
const args = process.argv.slice(2);
const dirIdx = args.indexOf('--dir');
const DIR = dirIdx >= 0 ? args.splice(dirIdx, 2)[1] : 'v2-draft';
const cues = JSON.parse(readFileSync(path.join(ROOT, 'src/ads/cues.json'), 'utf8'));
const lines = JSON.parse(readFileSync(path.join(ROOT, 'src/ads/lines.json'), 'utf8')).lines;
const voLen = JSON.parse(readFileSync(path.join(ROOT, 'src/ads/vo-index.json'), 'utf8'));
const COMP = { cutA: 'AdCutA', cutB: 'AdCutB', cutC: 'AdCutC', bumper: 'AdBumper' };
const NAME = { cutA: 'hookA', cutB: 'hookB', cutC: 'hookC', bumper: 'bumper' };
const keys = args.length ? args : Object.keys(COMP);

const out = path.join(CAMPAIGN, DIR);
mkdirSync(path.join(out, 'srt'), { recursive: true });
const tmp = path.join(ROOT, 'out/ads-tmp');
mkdirSync(tmp, { recursive: true });

const run = (cmd, a, opts = {}) => {
	const r = spawnSync(cmd, a, { cwd: ROOT, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 1 << 28, ...opts });
	if (r.status !== 0) throw new Error(`${cmd} ${a.join(' ')}\n${r.stderr || r.stdout}`);
	return r;
};

const ts = (s) => {
	const ms = Math.round(s * 1000);
	const p = (n, w = 2) => String(n).padStart(w, '0');
	return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const srt = (key) => {
	const name = cues.brand.name;
	return cues.assets[key].vo
		.filter(([id]) => lines[id].cap !== false)
		.map(([id, at], i) => `${i + 1}\n${ts(at)} --> ${ts(at + (voLen[id] ?? 2) + 0.15)}\n${lines[id].text.replace(/\{name\}/g, name)}\n`)
		.join('\n');
};

const report = [`# Render report (${DIR})`, '', `Rendered ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC. **Draft: Ruby is a designed on-screen presence (no real take) and the voices are placeholder neural voices. Do not upload to YouTube.**`, '', '| Asset | File | Video (s) | Audio (s) | Size (MB) | Integrated LUFS | True peak (dBTP) |', '|---|---|---|---|---|---|---|'];

for (const key of keys) {
	const file = `ruby-${NAME[key]}-16x9_${DIR}.mp4`;
	const raw = path.join(tmp, `${key}.mp4`);
	console.log(`== ${key}: render`);
	run('npx', ['remotion', 'render', COMP[key], raw, '--log=error']);
	console.log(`== ${key}: loudness`);
	const pass1 = run('ffmpeg', ['-hide_banner', '-nostats', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.6:LRA=20:print_format=json', '-f', 'null', '-']).stderr;
	const m = JSON.parse(pass1.slice(pass1.lastIndexOf('{'), pass1.lastIndexOf('}') + 1));
	const af = `loudnorm=I=-14:TP=-1.6:LRA=20:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
	const dest = path.join(out, file);
	run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', raw, '-vf', 'fps=30', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', dest]);
	writeFileSync(path.join(out, 'srt', file.replace(/\.mp4$/, '.srt')), srt(key));
	const measure = (f) => {
		const ff = run('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
		return [Number([...ff.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1]), Number([...ff.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop()?.[1])];
	};
	let [I, TP] = measure(dest);
	if (Math.abs(I + 14) > 0.8) {
		// a linear pass can't reach -14 without breaking the peak ceiling: let loudnorm compress a little instead
		console.log(`   ${file}: ${I} LUFS off target, re-encoding with dynamic loudnorm`);
		run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', raw, '-vf', 'fps=30', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-af', 'loudnorm=I=-14:TP=-1.6:LRA=20', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', dest]);
		[I, TP] = measure(dest);
	}
	const sd = (t) => Number(run('ffprobe', ['-v', 'error', '-select_streams', t, '-show_entries', 'stream=duration', '-of', 'csv=p=0', dest]).stdout.trim());
	const dur = Number(run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', dest]).stdout.trim()) / 30, adur = sd('a:0');
	if (Math.abs(dur - adur) > 0.25) throw new Error(`${file}: audio ${adur}s vs video ${dur}s: out of sync`);
	report.push(`| ${key} | ${file} | ${dur.toFixed(2)} | ${adur.toFixed(2)} | ${(statSync(dest).size / 1048576).toFixed(1)} | ${I} | ${TP} |`);
	console.log(`   ${file}: ${dur.toFixed(2)} s video / ${adur.toFixed(2)} s audio, ${I} LUFS, ${TP} dBTP`);
}
writeFileSync(path.join(out, 'report.md'), report.join('\n') + '\n');
if (existsSync(tmp)) rmSync(tmp, { recursive: true, force: true });
console.log('done ->', out);
