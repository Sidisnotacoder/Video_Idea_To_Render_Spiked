// svf publish: uploads a finished render set to the media bucket (Cloudflare R2, served at media.spiked.ai).
//
//   svf publish <id> --dir vN-draft [--prefix site/videos/<id>/] [--include posters] [--yes] [--force]
//
// Outward-facing, so it is a DRY RUN unless you pass --yes: it lists exactly what would be uploaded and where.
// Like the website's own uploader it refuses to overwrite an existing key unless --force. Only videos (and, with
// --include posters, thumbnails) are uploaded: never reports, scripts or workspace files.
// After uploading it prints the mediaUrl() snippet for the website (src/lib/utils/cdn.js; CDN_URL ends in /site).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { REPO, projectWorkspace, readProject } from './lib/paths.mjs';

const TYPES = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', srt: 'text/plain' };

export async function publish(argv) {
	const args = [...argv];
	const take = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
	const has = (n) => (args.includes(n) ? (args.splice(args.indexOf(n), 1), true) : false);
	const id = args.shift();
	if (!id) throw new Error('usage: svf publish <id> --dir vN-draft [--prefix site/videos/<id>/] [--include posters] [--yes] [--force]');
	const dir = take('--dir');
	if (!dir) throw new Error('--dir is required');
	const project = readProject(id);
	const prefix = (take('--prefix') ?? `site/videos/${id}/`).replace(/^\/+/, '').replace(/\/?$/, '/');
	const withPosters = take('--include') === 'posters';
	const yes = has('--yes');
	const force = has('--force');

	const set = path.join(projectWorkspace(project), 'renders', dir);
	if (!existsSync(path.join(set, 'videos'))) throw new Error(`no render set at ${set}`);
	const files = [
		...readdirSync(path.join(set, 'videos')).map((f) => ({ file: path.join(set, 'videos', f), key: prefix + f })),
		...(withPosters ? readdirSync(path.join(set, 'posters')).filter((f) => f.endsWith('.jpg')).map((f) => ({ file: path.join(set, 'posters', f), key: prefix + f })) : []),
	];
	if (!files.length) throw new Error('nothing to upload');

	const e = process.env;
	const missing = ['CLOUDFLARE_R2_ACCOUNT_ID', 'CLOUDFLARE_R2_ACCESS_KEY_ID', 'CLOUDFLARE_R2_SECRET_ACCESS_KEY', 'CLOUDFLARE_R2_BUCKET', 'CLOUDFLARE_R2_PUBLIC_URL'].filter((k) => !e[k]);
	const publicBase = (e.CLOUDFLARE_R2_PUBLIC_URL ?? '<CLOUDFLARE_R2_PUBLIC_URL>').replace(/\/$/, '');
	console.log(`${yes ? 'Uploading' : 'DRY RUN. Would upload'} ${files.length} file(s) from ${set}:`);
	for (const f of files) console.log(`  ${path.basename(f.file)}  ->  ${publicBase}/${f.key}`);
	if (!yes) { console.log('\nNothing was uploaded. Re-run with --yes to publish.'); return; }
	if (missing.length) throw new Error(`R2 is not configured; missing: ${missing.join(', ')} (see .env.example)`);

	const { AwsClient } = createRequire(path.join(REPO, 'package.json'))('aws4fetch');
	const base = (e.CLOUDFLARE_R2_JURISDICTION_URL || `https://${e.CLOUDFLARE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`).replace(/\/$/, '');
	const client = new AwsClient({ accessKeyId: e.CLOUDFLARE_R2_ACCESS_KEY_ID, secretAccessKey: e.CLOUDFLARE_R2_SECRET_ACCESS_KEY, service: 's3', region: 'auto' });
	const urlFor = (key) => `${base}/${e.CLOUDFLARE_R2_BUCKET}/${key.split('/').map(encodeURIComponent).join('/')}`;

	// check every key first so a refusal leaves nothing half-published
	if (!force) {
		const taken = [];
		for (const f of files) if ((await client.fetch(urlFor(f.key), { method: 'HEAD' })).ok) taken.push(f.key);
		if (taken.length) throw new Error(`these keys already exist (nothing was uploaded): ${taken.join(', ')}. Use a new --prefix or --force to replace them.`);
	}
	for (const f of files) {
		const type = TYPES[f.file.split('.').pop()] ?? 'application/octet-stream';
		const res = await client.fetch(urlFor(f.key), { method: 'PUT', body: readFileSync(f.file), headers: { 'Content-Type': type } });
		if (!res.ok) throw new Error(`PUT ${f.key} failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
		console.log(`uploaded ${f.key}`);
	}
	console.log('\nIn the website, reference them with mediaUrl() (CDN_URL ends in /site):');
	for (const f of files.filter((x) => x.key.endsWith('.mp4'))) console.log(`  mediaUrl('/${f.key.replace(/^site\//, '')}')`);
}
