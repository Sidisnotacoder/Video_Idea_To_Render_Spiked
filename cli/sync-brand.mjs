// Copies the static brand assets (fonts, logo, vendor logos, icons, grain) from /brand into
// engine/public so Remotion's staticFile('fonts/...') etc. resolve. Run automatically before studio/render.
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { BRAND, PUBLIC } from './lib/paths.mjs';

export function syncBrand() {
	mkdirSync(PUBLIC, { recursive: true });
	const dirs = [
		['fonts', 'fonts'],
		['assets/grain', 'grain'],
		['assets/icons', 'icons'],
		['assets/logos', 'logos'],
	];
	for (const [from, to] of dirs) {
		const src = path.join(BRAND, from);
		if (!existsSync(src)) throw new Error(`brand asset folder missing: ${src}`);
		cpSync(src, path.join(PUBLIC, to), { recursive: true });
	}
	cpSync(path.join(BRAND, 'logo', 'spiked_logo.svg'), path.join(PUBLIC, 'spiked_logo.svg'));
	return dirs.length + 1;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('sync-brand.mjs')) {
	console.log(`brand synced (${syncBrand()} asset groups) -> engine/public`);
}
