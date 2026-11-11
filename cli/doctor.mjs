// svf doctor: is this machine ready to make a video? Prints a table: ok / warn (optional, with the fallback) / FAIL.
import { accessSync, constants, existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BRAND, ENGINE, REPO, python, run, runPy } from './lib/paths.mjs';
import { syncBrand } from './sync-brand.mjs';

const REMOTION = path.join(REPO, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');

export function doctor(argv) {
	const quick = argv.includes('--quick');
	const rows = [];
	const add = (status, name, detail) => rows.push({ status, name, detail });
	const tryRun = (fn) => { try { return fn(); } catch (e) { return { error: e }; } };

	// --- required toolchain
	const major = Number(process.versions.node.split('.')[0]);
	add(major >= 22 ? 'ok' : 'FAIL', 'Node', `v${process.versions.node}${major >= 22 ? '' : ' (need 22 or newer; the repo pins 24.11.1 in .nvmrc / package.json volta)'}`);

	const py = tryRun(() => python());
	if (py.error) add('FAIL', 'Python', py.error.message);
	else {
		const v = tryRun(() => run(py, ['--version']).stdout.trim() || run(py, ['--version']).stderr.trim());
		add('ok', 'Python', `${py} (${v.error ? '?' : v})`);
		for (const [mod, why, required] of [['numpy', 'score synthesis', true], ['edge_tts', 'draft voices', false], ['faster_whisper', 'speech check in QA', false], ['requests', 'ElevenLabs API', false], ['google.cloud.texttospeech', 'Ruby voice for films', false]]) {
			const r = tryRun(() => run(py, ['-I', '-c', `import ${mod}`], { allowFail: true }));
			const ok = !r.error && r.status === 0;
			add(ok ? 'ok' : required ? 'FAIL' : 'warn', `py: ${mod}`, ok ? why : `missing (${why}). Run: node cli/svf.mjs setup-python`);
		}
	}

	// scores only reproduce bit-for-bit on the numpy they were made with (random streams and FFT change between versions)
	if (!py.error) {
		const pin = readFileSync(path.join(REPO, 'requirements.txt'), 'utf8').match(/^numpy==(\S+)/m)?.[1];
		const have = tryRun(() => run(py, ['-I', '-c', 'import numpy; print(numpy.__version__)'], { allowFail: true }));
		const v = have.error || have.status !== 0 ? null : have.stdout.trim();
		if (v && pin) add(v === pin ? 'ok' : 'warn', 'numpy pin', v === pin ? `${v} (matches requirements.txt)` : `${v} installed but ${pin} is pinned: regenerated scores will differ from the shipped music. Run: node cli/svf.mjs setup-python`);
	}

	for (const bin of ['ffmpeg', 'ffprobe']) {
		const r = tryRun(() => run(bin, ['-version']));
		add(r.error ? 'FAIL' : 'ok', bin, r.error ? 'not on PATH. Install a full build (Windows: gyan.dev "full", macOS: brew install ffmpeg)' : r.stdout.split('\n')[0]);
	}
	const filt = tryRun(() => run('ffmpeg', ['-hide_banner', '-filters']).stdout);
	const enc = tryRun(() => run('ffmpeg', ['-hide_banner', '-encoders']).stdout);
	if (!filt.error) for (const f of ['loudnorm', 'ebur128', 'blackdetect', 'silencedetect']) add(filt.includes(f) ? 'ok' : 'FAIL', `ffmpeg filter ${f}`, filt.includes(f) ? '' : 'missing: use a full ffmpeg build');
	if (!enc.error) for (const e of ['libx264', 'aac', 'prores_ks']) add(enc.includes(e) ? 'ok' : e === 'prores_ks' ? 'warn' : 'FAIL', `ffmpeg encoder ${e}`, enc.includes(e) ? '' : e === 'prores_ks' ? 'only needed for the alpha logo sting' : 'missing: use a full ffmpeg build');

	add(existsSync(REMOTION) ? 'ok' : 'FAIL', 'npm dependencies', existsSync(REMOTION) ? 'installed' : 'run `npm install` in the repo root');
	add(existsSync(path.join(BRAND, 'fonts')) && existsSync(path.join(BRAND, 'logo', 'spiked_logo.svg')) ? 'ok' : 'FAIL', 'brand assets', 'brand/fonts, brand/logo');
	add(process.env.REMOTION_BROWSER ? (existsSync(process.env.REMOTION_BROWSER) ? 'ok' : 'FAIL') : 'ok', 'Chrome for Remotion', process.env.REMOTION_BROWSER ? process.env.REMOTION_BROWSER : 'Remotion downloads its own headless shell on first render (about 120 MB)');

	// --- workspace
	const ws = process.env.SVF_WORKSPACE;
	if (!ws) add('FAIL', 'SVF_WORKSPACE', 'not set. Copy .env.example to .env and set it to a folder OUTSIDE this repo');
	else if (!existsSync(ws)) add('FAIL', 'SVF_WORKSPACE', `${ws} does not exist. Create it (campaigns and renders live there)`);
	else {
		const w = tryRun(() => accessSync(ws, constants.W_OK));
		add(w?.error ? 'FAIL' : 'ok', 'SVF_WORKSPACE', w?.error ? `${ws} is not writable` : ws);
	}
	const free = tryRun(() => statSync(REPO));
	if (!free.error) add('ok', 'Memory', `${Math.round(os.totalmem() / 2 ** 30)} GB RAM (Remotion concurrency is 4: use 8 GB or more)`);

	// --- optional integrations, each with the fallback
	add(process.env.ELEVENLABS_API_KEY ? 'ok' : 'warn', 'ElevenLabs API', process.env.ELEVENLABS_API_KEY ? 'key set' : 'no ELEVENLABS_API_KEY: record lines by hand into the drop folder and use `svf vo import`');
	const gac = process.env.GOOGLE_APPLICATION_CREDENTIALS;
	add(gac ? (existsSync(gac) ? 'ok' : 'FAIL') : 'warn', 'Google Cloud TTS (Ruby)', gac ? gac : 'no GOOGLE_APPLICATION_CREDENTIALS: `gcloud auth application-default login` works too. Only the pricing/demo/story films need it');
	for (const [key, why] of [['SPIKED_FRONTEND_PATH', 'product UI truth (read origin/production with git show)'], ['SPIKED_WEBSITE_PATH', 'publishing and the copy source']]) {
		const p = process.env[key];
		add(p ? (existsSync(p) ? 'ok' : 'warn') : 'warn', key, p ? (existsSync(p) ? p : `${p} not found`) : `not set (${why})`);
	}
	const r2 = ['CLOUDFLARE_R2_ACCOUNT_ID', 'CLOUDFLARE_R2_ACCESS_KEY_ID', 'CLOUDFLARE_R2_SECRET_ACCESS_KEY', 'CLOUDFLARE_R2_BUCKET'].filter((k) => !process.env[k]);
	add(r2.length ? 'warn' : 'ok', 'Cloudflare R2', r2.length ? `not configured (${r2.length} var(s) missing): only needed for \`svf publish\`` : 'configured');

	// --- the real test: one still through the whole engine
	if (!quick && rows.every((r) => r.status !== 'FAIL')) {
		const tmp = mkdtempSync(path.join(os.tmpdir(), 'svf-doctor-'));
		syncBrand();
		const t0 = Date.now();
		const r = tryRun(() => run(process.execPath, [REMOTION, 'still', 'src/index.jsx', 'LogoFootball', path.join(tmp, 'doctor.png'), '--frame=100', '--log=error'], { cwd: ENGINE, allowFail: true }));
		const ok = !r.error && r.status === 0 && existsSync(path.join(tmp, 'doctor.png'));
		add(ok ? 'ok' : 'FAIL', 'test render', ok ? `LogoFootball frame 100 rendered in ${((Date.now() - t0) / 1000).toFixed(0)} s` : `failed:\n${r.error?.message ?? r.stderr ?? r.stdout}`);
		rmSync(tmp, { recursive: true, force: true });
	}

	const w = Math.max(...rows.map((r) => r.name.length));
	console.log('');
	for (const r of rows) console.log(`  ${{ ok: ' ok ', warn: 'warn', FAIL: 'FAIL' }[r.status]}  ${r.name.padEnd(w)}  ${r.detail}`);
	const fails = rows.filter((r) => r.status === 'FAIL').length;
	const warns = rows.filter((r) => r.status === 'warn').length;
	console.log(`\n${fails ? `${fails} problem(s) to fix before rendering.` : 'Ready to render.'}${warns ? ` ${warns} optional item(s) not set up (see above).` : ''}\n`);
	process.exitCode = fails ? 1 : 0;
}
