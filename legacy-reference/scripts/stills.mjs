// Bundle once, render many stills: node scripts/stills.mjs <Composition> <outdir> <frame...>
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [comp, out, ...frames] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
// Container Chromium if it's there; otherwise null lets Remotion use its own download.
const CONTAINER_BROWSER = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const browserExecutable = process.env.REMOTION_BROWSER ?? (fs.existsSync(CONTAINER_BROWSER) ? CONTAINER_BROWSER : null);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.jsx') });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable });
for (const f of frames) {
	await renderStill({ composition, serveUrl, frame: Number(f), output: path.join(out, `${comp}-${String(f).padStart(4, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 80, browserExecutable, scale: 0.5 });
}
console.log('done', frames.length);
