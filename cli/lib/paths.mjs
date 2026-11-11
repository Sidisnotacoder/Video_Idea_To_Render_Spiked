// Single place that knows where things are. No other file may hardcode a path.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ENGINE = path.join(REPO, 'engine');
export const PUBLIC = path.join(ENGINE, 'public');
export const BRAND = path.join(REPO, 'brand');
export const PIPELINE = path.join(REPO, 'pipeline');
export const PROJECTS_SRC = path.join(ENGINE, 'src', 'projects');

/** Minimal .env loader (KEY=VALUE, # comments). Real environment variables win over the file. */
export function loadEnv() {
	const file = path.join(REPO, '.env');
	if (!existsSync(file)) return;
	for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
		const line = raw.trim();
		if (!line || line.startsWith('#')) continue;
		const i = line.indexOf('=');
		if (i < 1) continue;
		const key = line.slice(0, i).trim();
		const val = line.slice(i + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
		if (val !== '' && process.env[key] === undefined) process.env[key] = val;
	}
}
loadEnv();

/** The workspace root: campaigns, films and every render. Lives outside the repo. */
export function workspace() {
	const ws = process.env.SVF_WORKSPACE;
	if (!ws) throw new Error('SVF_WORKSPACE is not set. Copy .env.example to .env and set it (a folder outside this repo).');
	return path.resolve(ws);
}

/** Python: SVF_PYTHON, then the repo venv, then py / python / python3 on PATH. */
export function python() {
	if (process.env.SVF_PYTHON) return process.env.SVF_PYTHON;
	const venv = process.platform === 'win32' ? path.join(REPO, '.venv', 'Scripts', 'python.exe') : path.join(REPO, '.venv', 'bin', 'python');
	if (existsSync(venv)) return venv;
	for (const cmd of process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python']) {
		const r = spawnSync(cmd, ['--version'], { encoding: 'utf8' });
		if (r.status === 0 && /Python 3\.(1[0-9]|[2-9]\d)/.test(r.stdout + r.stderr)) return cmd;
	}
	throw new Error('No Python 3.10+ found. Install Python 3.12 and run `npm run setup`, or set SVF_PYTHON.');
}

export const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

/** Run a command to completion. Throws with stderr on failure unless allowFail. Never uses a shell. */
export function run(cmd, args, opts = {}) {
	const r = spawnSync(cmd, args, { encoding: 'utf8', shell: false, maxBuffer: 1 << 28, ...opts });
	if (r.error) throw r.error;
	if (r.status !== 0 && !opts.allowFail) throw new Error(`${cmd} ${args.join(' ')}\n${r.stderr || r.stdout}`);
	return r;
}

/**
 * Run a pipeline module under `python -I` (isolated: ignores PYTHONPATH and the cwd, so nothing can shadow
 * the stdlib). pipeline/run.py adds its own trusted folder to sys.path. UTF-8 mode is forced for Windows.
 */
export function runPy(module, args = [], opts = {}) {
	return run(python(), ['-I', '-X', 'utf8', path.join(PIPELINE, 'run.py'), module, ...args], opts);
}

/** Every runnable project: a folder under engine/src/projects containing project.json. id -> absolute dir. */
export function projectIndex() {
	const found = new Map();
	const walk = (dir) => {
		for (const e of readdirSync(dir, { withFileTypes: true })) {
			if (!e.isDirectory()) continue;
			const sub = path.join(dir, e.name);
			if (existsSync(path.join(sub, 'project.json'))) {
				const id = JSON.parse(readFileSync(path.join(sub, 'project.json'), 'utf8')).id;
				if (found.has(id)) throw new Error(`duplicate project id "${id}": ${found.get(id)} and ${sub}`);
				found.set(id, sub);
			}
			walk(sub);
		}
	};
	if (existsSync(PROJECTS_SRC)) walk(PROJECTS_SRC);
	return found;
}

export const listProjects = () => [...projectIndex().keys()].sort();

export function projectDir(id) {
	const d = projectIndex().get(id);
	if (!d) throw new Error(`Unknown project "${id}". Known: ${listProjects().join(', ') || '(none)'}`);
	return d;
}

export function readProject(id) {
	return JSON.parse(readFileSync(path.join(projectDir(id), 'project.json'), 'utf8'));
}

/** Where a project's renders, brief and assets live: <workspace>/<project.workspace>. */
export function projectWorkspace(project) {
	return path.join(workspace(), project.workspace);
}

/** engine/public/<namespace>: where generated voice, score and trimmed footage go for a project. */
export function publicNs(project) {
	return path.join(PUBLIC, project.namespace);
}
