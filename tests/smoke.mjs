// Smoke test of the real thing: the CLI loads every project, a freshly scaffolded project registers and renders a still,
// and the scaffold is removed again. Slower than pytest (it bundles the engine and renders one frame): `svf test --quick` skips the render.
//   node tests/smoke.mjs [--quick]
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const quick = process.argv.includes('--quick');
const ws = mkdtempSync(path.join(os.tmpdir(), 'svf-smoke-ws-'));
const registry = path.join(REPO, 'engine', 'src', 'projects', 'registry.js');
const backup = readFileSync(registry, 'utf8');
const gitignore = path.join(REPO, '.gitignore');
const ignoreBackup = readFileSync(gitignore, 'utf8');
const id = `smoke-${Date.now().toString(36)}`;
const env = { ...process.env, SVF_WORKSPACE: ws };

const svf = (...args) => {
	const r = spawnSync(process.execPath, [path.join(REPO, 'cli', 'svf.mjs'), ...args], { cwd: REPO, env, encoding: 'utf8' });
	return { ...r, out: (r.stdout ?? '') + (r.stderr ?? '') };
};
const step = (name, fn) => { process.stdout.write(`  ${name} ... `); fn(); console.log('ok'); };

try {
	step('help lists the commands', () => {
		const r = svf('help');
		for (const c of ['doctor', 'new', 'vo', 'cues', 'score', 'stills', 'render', 'qa', 'build', 'publish']) assert.match(r.out, new RegExp(`svf ${c}`), c);
	});
	step('list shows every shipped project', () => {
		const r = svf('list');
		for (const p of ['two-fridays', 'watch-ruby-work', 'showreel', 'pricing', 'demo', 'story', 'concierge', 'guide', 'join', 'logo', 'deck-handoff', 'whiteboard', 'last-minute-prep', 'time-machine-dashboard']) assert.match(r.out, new RegExp(`^${p}\\s`, 'm'), p);
	});
	step('unknown command fails clearly', () => { const r = svf('frobnicate'); assert.notEqual(r.status, 0); assert.match(r.out, /unknown command/); });
	step('render refuses without --dir', () => { const r = svf('render', 'two-fridays'); assert.notEqual(r.status, 0); assert.match(r.out, /--dir is required/); });
	step('publish is a dry run by default', () => {
		// a stub set in the temp workspace: one fake video. With no R2 credentials at all, a dry run must still work and upload nothing.
		const videos = path.join(ws, 'q4-two-fridays', 'renders', 'v0-draft', 'videos');
		mkdirSync(videos, { recursive: true });
		writeFileSync(path.join(videos, 'a.mp4'), 'not a real video');
		const r = spawnSync(process.execPath, [path.join(REPO, 'cli', 'svf.mjs'), 'publish', 'two-fridays', '--dir', 'v0-draft'], {
			cwd: REPO, encoding: 'utf8', env: { ...env, CLOUDFLARE_R2_ACCOUNT_ID: '', CLOUDFLARE_R2_BUCKET: '', CLOUDFLARE_R2_ACCESS_KEY_ID: '', CLOUDFLARE_R2_SECRET_ACCESS_KEY: '' },
		});
		const out = (r.stdout ?? '') + (r.stderr ?? '');
		assert.equal(r.status, 0, out);
		assert.match(out, /DRY RUN/);
		assert.match(out, /Nothing was uploaded/);
		assert.match(out, /site\/videos\/two-fridays\/a\.mp4/);
	});
	step('new campaign scaffolds both halves and registers it', () => {
		const r = svf('new', 'campaign', id, '--title', 'Smoke Test');
		assert.equal(r.status, 0, r.out);
		assert.ok(existsSync(path.join(ws, id, '01-strategy', 'claims-truth-table.md')), 'workspace pack');
		assert.ok(existsSync(path.join(REPO, 'engine', 'src', 'projects', id, 'project.json')), 'engine source');
		assert.match(readFileSync(registry, 'utf8'), new RegExp(`'${id}'`), 'registry');
		assert.ok(readFileSync(gitignore, 'utf8').split('\n').includes(`engine/public/${id}/`), 'gitignore');
		assert.match(svf('list').out, new RegExp(`^${id}\\s`, 'm'));
	});
	step('new refuses a duplicate id', () => { const r = svf('new', 'campaign', id); assert.notEqual(r.status, 0); assert.match(r.out, /already exists/); });
	step('voice-sheet is generated from lines.json', () => {
		const r = svf('voice-sheet', id);
		assert.equal(r.status, 0, r.out);
		assert.match(readFileSync(path.join(ws, id, '03-creative', 'voice-sheet.generated.md'), 'utf8'), /narrator/);
	});
	if (!quick) {
		step('a scaffolded project renders a still through the real engine', () => {
			const r = svf('stills', id, '--at', '0.8,9.2', '--sheet', '--cols', '2');
			assert.equal(r.status, 0, r.out);
			const comp = id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('') + 'Hero'; // the scaffold's composition id
			const sheet = path.join(ws, id, 'renders', '_stills', comp, 'stills-sheet.jpg');
			assert.ok(existsSync(sheet), `contact sheet missing: ${sheet}`);
			assert.ok(statSync(sheet).size > 5000, 'contact sheet is empty');
		});
	}
	console.log('\nsmoke test passed');
} catch (e) {
	console.error('\nsmoke test FAILED:', e.message);
	process.exitCode = 1;
} finally {
	writeFileSync(registry, backup);                                                            // restore the registry exactly
	writeFileSync(gitignore, ignoreBackup);                                                      // and the ignore rules
	rmSync(path.join(REPO, 'engine', 'src', 'projects', id), { recursive: true, force: true }); // remove the scaffold
	rmSync(path.join(REPO, 'engine', 'public', id), { recursive: true, force: true });
	rmSync(ws, { recursive: true, force: true });
}
