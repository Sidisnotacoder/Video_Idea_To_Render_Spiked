import { continueRender, delayRender, staticFile } from 'remotion';

const handle = delayRender('Loading fonts');
const faces = [
	new FontFace('Inter', `url(${staticFile('fonts/Inter-400-800.woff2')}) format('woff2')`, { weight: '400 800' }),
	new FontFace('JetBrains Mono', `url(${staticFile('fonts/JetBrainsMono.woff2')}) format('woff2')`, { weight: '400 700' }),
];
Promise.all(faces.map((f) => f.load()))
	.then((loaded) => {
		loaded.forEach((f) => document.fonts.add(f));
		continueRender(handle);
	})
	.catch((err) => {
		console.error(err);
		continueRender(handle);
	});
