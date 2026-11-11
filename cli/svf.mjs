#!/usr/bin/env node
// svf: the single interface to the Spiked video framework, for humans and agents.
// Run `node cli/svf.mjs help` (or `svf help` after `npm link`). Every command is documented in docs/ and CLAUDE.md.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ENGINE, PUBLIC, REPO, listProjects, projectDir, projectWorkspace, publicNs, python, readProject, run, runPy, workspace } from './lib/paths.mjs';
import { syncBrand } from './sync-brand.mjs';

const REMOTION = path.join(REPO, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');

const HELP = `svf: Spiked video framework

  Setup
    svf doctor                         check the machine, keys and workspace; render a 1 s test frame
    svf setup-python                   create .venv and install requirements.txt
    svf list                           every project (campaigns and films)
    svf test [--quick]                 pytest + smoke test (--quick skips the engine render)
    svf new <campaign|film> <id>       scaffold a new project (workspace folders + engine source)

  Build a video (in this order; svf build runs the middle of it for you)
    svf vo draft <id> [ids]            placeholder voices (edge-tts, no key)
    svf vo final <id> [ids] [--force]  production voices via the ElevenLabs API
    svf vo import <id> [--drop DIR]    hand-recorded files from the drop folder
    svf vo google <id>                 Ruby's voice for beat-timed films (Google Cloud TTS)
    svf voice-sheet <id>               a recording sheet from lines.json (for a human voice actor)
    svf footage <id>                   trim/crop recorded footage, derive voice files
    svf cues <id>                      lay out the timeline from the measured voice lengths
    svf score <id> [assets]            synthesise the original score + foley
    svf score check <id> [asset]       measure the score against the film
    svf stills <id> [--at 1,4,9]       review frames (+ --sheet for a contact sheet)
    svf studio                         Remotion Studio (live preview)
    svf render <id> --dir vN-draft     render, encode, check, report (never overwrites a set)
    svf qa <id> --dir vN-draft         re-run the checks on an existing set
    svf build <id> --dir vN-draft      cues -> score -> render in the documented order

  Ship
    svf publish <id> --dir vN-draft    upload a set to Cloudflare R2 (never overwrites)

  Flags: --skip-checks  --skip-transcript  --dry-run  --force
  Docs: CLAUDE.md, docs/03-workflow.md`;

const [, , cmd, ...rest] = process.argv;

function need(id, what) {
	if (!id) throw new Error(`usage: svf ${what}`);
	return id;
}
const flag = (args, name) => (args.includes(name) ? (args.splice(args.indexOf(name), 1), true) : false);
const opt = (args, name) => {
	const i = args.indexOf(name);
	return i >= 0 ? args.splice(i, 2)[1] : undefined;
};

async function main() {
	switch (cmd) {
		case undefined:
		case 'help':
		case '--help':
		case '-h':
			console.log(HELP);
			return;

		case 'list': {
			const rows = listProjects().map((id) => {
				const p = readProject(id);
				return `${id.padEnd(18)} ${p.type.padEnd(9)} ${p.timeline.padEnd(8)} ${p.title}`;
			});
			console.log(['id'.padEnd(18) + ' ' + 'type'.padEnd(9) + ' ' + 'timeline'.padEnd(8) + ' title', ...rows].join('\n'));
			return;
		}

		case 'sync-brand':
			console.log(`brand synced (${syncBrand()} asset groups) -> engine/public`);
			return;

		case 'setup-python': {
			const venv = path.join(REPO, '.venv');
			const base = process.env.SVF_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
			if (!existsSync(venv)) run(base, ['-m', 'venv', venv], { stdio: 'inherit' });
			const py = process.platform === 'win32' ? path.join(venv, 'Scripts', 'python.exe') : path.join(venv, 'bin', 'python');
			run(py, ['-m', 'pip', 'install', '--upgrade', 'pip'], { stdio: 'inherit' });
			run(py, ['-m', 'pip', 'install', '-r', path.join(REPO, 'requirements.txt')], { stdio: 'inherit' });
			console.log('python environment ready:', py);
			return;
		}

		case 'doctor':
			return (await import('./doctor.mjs')).doctor(rest);

		case 'test': {
			// pytest (schemas, synth, pipeline, brand, layering, portability, docs) then the smoke test. `--quick` skips the render.
			const quick = rest.includes('--quick');
			const py = spawn(python(), ['-X', 'utf8', '-m', 'pytest', 'tests', '-q', ...rest.filter((a) => a !== '--quick')], { cwd: REPO, stdio: 'inherit' });
			const code = await new Promise((r) => py.on('exit', r));
			if (code !== 0) { process.exitCode = code; return; }
			const smoke = spawn(process.execPath, [path.join(REPO, 'tests', 'smoke.mjs'), ...(quick ? ['--quick'] : [])], { cwd: REPO, stdio: 'inherit' });
			process.exitCode = await new Promise((r) => smoke.on('exit', r));
			return;
		}

		case 'new':
			return (await import('./new.mjs')).scaffold(rest);

		case 'vo': {
			const [mode, id, ...a] = rest;
			if (!['draft', 'final', 'import', 'google'].includes(mode)) throw new Error('usage: svf vo <draft|final|import|google> <id> [line ids] [--drop DIR] [--dry-run] [--force]');
			const project = readProject(need(id, 'vo <mode> <id>'));
			const args = [mode, '--project-dir', projectDir(id), '--public', publicNs(project)];
			if (mode === 'import') {
				const drop = opt(a, '--drop') ?? path.join(projectWorkspace(project), project.voice?.drop ?? 'assets/voice-drop');
				args.push('--drop', drop);
			}
			if (flag(a, '--dry-run')) args.push('--dry-run');
			if (flag(a, '--force')) args.push('--force');
			const r = runPy('audio.vo', [...args, ...a], { allowFail: true });
			process.stdout.write(r.stdout);
			process.stderr.write(r.stderr);
			process.exitCode = r.status ?? 1;
			return;
		}

		case 'voice-sheet': {
			// A recording sheet generated from lines.json, grouped by speaker. Written beside (never over) a hand-made voice-sheet.md.
			const id = need(rest[0], 'voice-sheet <id>');
			const project = readProject(id);
			const file = path.join(projectDir(id), 'lines.json');
			if (!existsSync(file)) throw new Error(`${id} has no lines.json`);
			const { voices, lines } = JSON.parse(readFileSync(file, 'utf8'));
			const roles = {};
			for (const [lid, l] of Object.entries(lines)) (roles[l.voice] ??= []).push([lid, l]);
			const md = [`# Voice sheet (generated from lines.json for ${id})`, '', 'One file per line, named by the line ID (for example `W4.mp3`); drop them in `assets/voice-drop/`, then `svf vo import ' + id + '`.', 'With an ElevenLabs API key, `svf vo final ' + id + '` generates these directly (set voice ids in `brand/voices.json`).', ''];
			for (const [role, rows] of Object.entries(roles)) {
				md.push(`## ${role} (${rows.length} line${rows.length > 1 ? 's' : ''}: ${rows.map(([i]) => i).join(', ')})`, `Draft voice: ${voices?.[role]?.voice ?? '?'} ${voices?.[role]?.rate ?? ''}. Add the delivery note you want (register, pace).`, '', '| ID | Say | Delivery | About |', '|---|---|---|---|');
				for (const [lid, l] of rows) md.push(`| ${lid} | ${l.text} | | ${l.cap === false ? 'also on screen as large text' : ''} |`);
				md.push('');
			}
			const dir = path.join(projectWorkspace(project), '03-creative');
			mkdirSync(dir, { recursive: true });
			const out = path.join(dir, 'voice-sheet.generated.md');
			writeFileSync(out, md.join('\n'));
			console.log('wrote', out);
			return;
		}

		case 'footage': {
			const id = need(rest[0], 'footage <id>');
			const project = readProject(id);
			const r = runPy('footage.prep', ['--project-dir', projectDir(id), '--workspace-dir', projectWorkspace(project), '--public-root', PUBLIC], { allowFail: true });
			process.stdout.write(r.stdout);
			process.stderr.write(r.stderr);
			process.exitCode = r.status ?? 1;
			return;
		}

		case 'cues': {
			const id = need(rest[0], 'cues <id>');
			const project = readProject(id);
			if (project.timeline === 'beats') {
				console.log(`${id} is beat-timed: its cues.json is authored by hand (docs/04-data-formats.md). Nothing to generate.`);
				return;
			}
			const r = runPy('timeline.cues', ['--project-dir', projectDir(id), '--public', publicNs(project)], { allowFail: true });
			process.stdout.write(r.stdout);
			process.stderr.write(r.stderr);
			process.exitCode = r.status ?? 1;
			return;
		}

		case 'score': {
			let [first, ...a] = rest;
			const check = first === 'check';
			const id = need(check ? a.shift() : first, 'score [check] <id> [assets]');
			const project = readProject(id);
			const base = ['--project-dir', projectDir(id), '--public', publicNs(project)];
			const r = check
				? runPy('qa.check_score', [...base, ...(a[0] ? ['--asset', a[0]] : [])], { allowFail: true })
				: runPy('audio.score', [...base, ...a], { allowFail: true });
			process.stdout.write(r.stdout);
			process.stderr.write(r.stderr);
			process.exitCode = r.status ?? 1;
			return;
		}

		case 'studio': {
			syncBrand();
			const child = spawn(process.execPath, [REMOTION, 'studio', 'src/index.jsx'], { cwd: ENGINE, stdio: 'inherit' });
			child.on('exit', (c) => process.exit(c ?? 0));
			return;
		}

		case 'stills':
			return (await import('./stills.mjs')).stills(rest);

		case 'render': {
			const id = need(rest[0], 'render <id> --dir vN-draft [compositions]');
			(await import('./render.mjs')).render(id, rest.slice(1));
			return;
		}

		case 'qa': {
			const id = need(rest[0], 'qa <id> --dir vN-draft');
			const a = rest.slice(1);
			const project = readProject(id);
			const dir = opt(a, '--dir');
			if (!dir) throw new Error('--dir is required');
			const skip = flag(a, '--skip-transcript');
			const out = path.join(projectWorkspace(project), 'renders', dir);
			const r = runPy('qa.check_renders', ['--project-dir', projectDir(id), '--public', publicNs(project), '--render-dir', out, ...(skip ? ['--skip-transcript'] : [])], { allowFail: true });
			process.stdout.write(r.stdout);
			process.stderr.write(r.stderr);
			process.exitCode = r.status ?? 1;
			return;
		}

		case 'build': {
			const id = need(rest[0], 'build <id> --dir vN-draft');
			const args = rest.slice(1);
			const project = readProject(id);
			const step = (label, c, a) => {
				console.log(`\n### ${label}`);
				const r = runPy(c, a, { allowFail: true });
				process.stdout.write(r.stdout);
				if (r.status !== 0) { process.stderr.write(r.stderr); throw new Error(`${label} failed`); }
			};
			if (project.timeline === 'seconds') step('cues', 'timeline.cues', ['--project-dir', projectDir(id), '--public', publicNs(project)]);
			if (project.score) step('score', 'audio.score', ['--project-dir', projectDir(id), '--public', publicNs(project)]);
			console.log('\n### render');
			(await import('./render.mjs')).render(id, args);
			return;
		}

		case 'publish':
			return (await import('./publish.mjs')).publish(rest);

		default:
			console.error(`unknown command "${cmd}"\n`);
			console.error(HELP);
			process.exitCode = 1;
	}
}

main().catch((e) => {
	console.error(`svf: ${e.message}`);
	process.exit(1);
});
