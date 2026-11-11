// svf stills: review frames without a full render. Bundles once, renders many stills at half scale.
//
//   svf stills <id> [--comp key] [--at 1.2,4,9 | --frames 100,900] [--sheet] [--cols 4]
//
// Stills go to <workspace>/<project>/renders/_stills/<composition>/ (never into a render set).
// --sheet also tiles them into one contact sheet (stills-sheet.jpg), numbered in the order given.
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { ENGINE, REPO, projectWorkspace, readProject, run } from './lib/paths.mjs';
import { syncBrand } from './sync-brand.mjs';

const take = (args, name, hasValue = true) => {
	const i = args.indexOf(name);
	if (i < 0) return undefined;
	return hasValue ? args.splice(i, 2)[1] : (args.splice(i, 1), true);
};

export async function stills(argv) {
	const args = [...argv];
	const id = args.shift();
	if (!id) throw new Error('usage: svf stills <id> [--comp key] [--at 1.2,4,9 | --frames 100,900] [--sheet] [--cols 4]');
	const project = readProject(id);
	const compKey = take(args, '--comp') ?? Object.keys(project.compositions)[0];
	const comp = project.compositions[compKey];
	if (!comp) throw new Error(`unknown composition "${compKey}". Known: ${Object.keys(project.compositions).join(', ')}`);
	const at = take(args, '--at');
	const framesArg = take(args, '--frames');
	const sheet = take(args, '--sheet', false);
	const cols = Number(take(args, '--cols') ?? 4);
	const fps = project.fps ?? 60;
	const frames = framesArg ? framesArg.split(',').map(Number) : (at ?? '0.5,3,6,9').split(',').map((s) => Math.round(Number(s) * fps));

	syncBrand();
	// resolve the bundler/renderer from the repo's node_modules regardless of the cwd
	const req = createRequire(path.join(REPO, 'package.json'));
	const { bundle } = req('@remotion/bundler');
	const { renderStill, selectComposition } = req('@remotion/renderer');
	const browserExecutable = process.env.REMOTION_BROWSER || null;
	const out = path.join(projectWorkspace(project), 'renders', '_stills', comp.id);
	mkdirSync(out, { recursive: true });
	const serveUrl = await bundle({ entryPoint: path.join(ENGINE, 'src', 'index.jsx') });
	const composition = await selectComposition({ serveUrl, id: comp.id, browserExecutable });
	const made = [];
	for (const [i, f] of frames.entries()) {
		if (f >= composition.durationInFrames) { console.warn(`skipping frame ${f}: the composition has ${composition.durationInFrames} frames`); continue; }
		const file = path.join(out, `${String(i + 1).padStart(2, '0')}-${comp.id}-f${String(f).padStart(4, '0')}.jpg`);
		await renderStill({ composition, serveUrl, frame: f, output: file, imageFormat: 'jpeg', jpegQuality: 80, browserExecutable, scale: 0.5 });
		made.push(file);
	}
	console.log(`${made.length} still(s) -> ${out}`);
	if (sheet && made.length) {
		// ffmpeg's glob pattern does not exist in Windows builds, so tile a sequentially-numbered temp copy
		const tmp = mkdtempSync(path.join(os.tmpdir(), 'svf-sheet-'));
		made.forEach((f, i) => copyFileSync(f, path.join(tmp, `s${String(i + 1).padStart(3, '0')}.jpg`)));
		const rows = Math.ceil(made.length / cols);
		const dest = path.join(out, 'stills-sheet.jpg');
		run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(tmp, 's%03d.jpg'), '-vf', `scale=640:-1,tile=${Math.min(cols, made.length)}x${rows}:padding=6:color=white`, '-frames:v', '1', dest]);
		rmSync(tmp, { recursive: true, force: true });
		console.log('contact sheet ->', dest);
	}
}
