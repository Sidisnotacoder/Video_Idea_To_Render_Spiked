// svf new: scaffolds a project in both places it lives.
//
//   svf new campaign <id> [--title "Q1 Something"] [--prefix name] [--namespace folder]
//   svf new film <id>     [--title "..."]            [--namespace folder]
//
//   1. the workspace pack     <workspace>/<id>/ (campaign) or <workspace>/films/<id>/ (film), from templates/campaign|film
//   2. the engine source      engine/src/projects/<id>/, from templates/engine-campaign|engine-film
//   3. the registration       a line in engine/src/projects/registry.js, so the compositions appear in Studio
//   4. the ignore rule        engine/public/<namespace>/ in .gitignore (generated audio/footage never gets committed)
// A new project renders as soon as it is created (placeholder hook + end card), so the loop is testable from minute one.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PROJECTS_SRC, REPO, listProjects, readProject, workspace } from './lib/paths.mjs';

const pascal = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const camel = (id) => id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

function copyTree(from, to, tokens) {
	mkdirSync(to, { recursive: true });
	for (const name of readdirSync(from)) {
		const src = path.join(from, name);
		const dest = path.join(to, name.replace(/\{\{(\w+)\}\}/g, (_, k) => tokens[k] ?? `{{${k}}}`));
		if (statSync(src).isDirectory()) { copyTree(src, dest, tokens); continue; }
		if (/\.(md|json|jsx?|py|mjs)$/.test(name)) {
			// leave tokens we do not own (e.g. {{Speaker 1}}, {dir}, {name}) for the author to fill in
			writeFileSync(dest, readFileSync(src, 'utf8').replace(/\{\{(\w+)\}\}/g, (all, k) => tokens[k] ?? all));
		} else cpSync(src, dest);
	}
}

export function scaffold(argv) {
	const args = [...argv];
	const take = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
	const kind = args.shift();
	const id = args.shift();
	if (!['campaign', 'film'].includes(kind) || !id) throw new Error('usage: svf new <campaign|film> <id> [--title "..."] [--prefix name] [--namespace folder]');
	if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error(`"${id}" is not a valid id: lowercase letters, digits and hyphens, starting with a letter`);
	if (listProjects().includes(id)) throw new Error(`a project "${id}" already exists`);

	const title = take('--title') ?? id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
	const namespace = take('--namespace') ?? id;
	const prefix = take('--prefix') ?? id;
	const taken = listProjects().map((p) => readProject(p).namespace).filter(Boolean);
	if (taken.includes(namespace)) throw new Error(`namespace "${namespace}" is already used by another project: pass --namespace`);

	const wsDir = path.join(workspace(), kind === 'film' ? path.join('films', id) : id);
	const engDir = path.join(PROJECTS_SRC, id);
	for (const d of [wsDir, engDir]) if (existsSync(d)) throw new Error(`${d} already exists`);

	const tokens = { id, Id: pascal(id), title, namespace, prefix, date: new Date().toISOString().slice(0, 10) };
	copyTree(path.join(REPO, 'templates', kind), wsDir, tokens);
	copyTree(path.join(REPO, 'templates', `engine-${kind}`), engDir, tokens);

	const reg = path.join(PROJECTS_SRC, 'registry.js');
	let text = readFileSync(reg, 'utf8');
	if (!text.includes('// svf:imports') || !text.includes('// svf:projects')) throw new Error('registry.js lost its svf: markers; add the project by hand (see its header comment)');
	text = text.replace('// svf:imports', `import { compositions as ${camel(id)} } from './${id}/index.js';\n// svf:imports`).replace('\t// svf:projects', `\t{ id: '${id}', compositions: ${camel(id)} },\n\t// svf:projects`);
	writeFileSync(reg, text);

	// the pipeline writes voice/score/footage into engine/public/<namespace>/: keep it out of git
	const ignore = path.join(REPO, '.gitignore');
	const entry = `engine/public/${namespace}/`;
	let ign = readFileSync(ignore, 'utf8');
	if (!ign.split('\n').includes(entry)) {
		ign = ign.includes('# svf:public') ? ign.replace('# svf:public', `${entry}\n# svf:public`) : `${ign.replace(/\n*$/, '\n')}${entry}\n`;
		writeFileSync(ignore, ign);
	}

	console.log(`created ${kind} "${id}"\n  workspace pack : ${wsDir}\n  engine source  : ${engDir}\n  registered     : engine/src/projects/registry.js\n  gitignored     : ${entry}\n`);
	if (kind === 'campaign') {
		console.log(`next:
  1. fill in ${path.join(wsDir, '00-brief', 'brief.md')} (paste the brief verbatim) and ${path.join(wsDir, '01-strategy', 'claims-truth-table.md')}
  2. write the script in ${path.join(wsDir, '03-creative', 'scripts')} and put its lines in engine/src/projects/${id}/lines.json
  3. node cli/svf.mjs vo draft ${id} && node cli/svf.mjs cues ${id} && node cli/svf.mjs score ${id}
  4. node cli/svf.mjs stills ${id} --at 1,5,9 --sheet      (look before you render)
  5. node cli/svf.mjs render ${id} --dir v1-draft`);
	} else {
		console.log(`next:
  1. write the beat table in ${path.join(wsDir, 'FILM.md')}; author engine/src/projects/${id}/cues.json against it
  2. build scenes in engine/src/projects/${id}/ from core/ ; preview with node cli/svf.mjs studio
  3. node cli/svf.mjs score ${id} && node cli/svf.mjs render ${id} --dir v1-draft`);
	}
}
