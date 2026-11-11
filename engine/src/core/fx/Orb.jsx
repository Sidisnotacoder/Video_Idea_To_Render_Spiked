import React from 'react';

/**
 * Ruby: a glowing orb whose rings and voice ribbon move to Ruby's real voice.
 * `spectrum` is visualizeAudio() output (0..1 per band) or null when silent; `level`
 * is its overall energy. Idle, it breathes.
 */
export const Orb = ({ t, size = 340, spectrum = null, level = 0 }) => {
	const idle = 0.5 + 0.5 * Math.sin(t * 1.7);
	const l = Math.min(1, level);
	const N = 64;
	const peak = spectrum ? Math.max(...spectrum, 1e-6) : 1;
	const band = (i) => {
		if (!spectrum) return 0;
		const k = Math.min(i, N - 1 - i) / (N / 2); // mirror, so the ribbon is symmetric
		const j = k * (spectrum.length - 1), a = Math.floor(j), b = Math.min(spectrum.length - 1, a + 1);
		const v = (spectrum[a] * (1 - (j - a)) + spectrum[b] * (j - a)) / peak; // shape: 0..1
		return (0.25 + 0.75 * v) * l; // scaled by how loud the voice is right now
	};
	const pts = Array.from({ length: N }, (_, i) => {
		const a = (i / N) * Math.PI * 2 - Math.PI / 2;
		const r = size * 0.41 + band(i) * size * 0.09 + 3 * idle + (2 + 6 * l) * Math.sin(a * 4 + t * 2.2);
		return `${(size * 0.75 + Math.cos(a) * r).toFixed(1)},${(size * 0.75 + Math.sin(a) * r).toFixed(1)}`;
	});
	const box = size * 1.5;
	return (
		<div style={{ position: 'relative', width: size, height: size }}>
			<div style={{ position: 'absolute', left: -size * 0.5, top: -size * 0.5, width: size * 2, height: size * 2, background: `radial-gradient(circle, rgba(239,68,68,${0.36 + 0.34 * l}) 0%, rgba(239,68,68,0.10) 38%, transparent 62%)` }} />
			{[0, 1, 2].map((i) => (
				<div key={i} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `${2 - i * 0.4}px solid rgba(252,165,165,${0.5 - i * 0.14})`, transform: `scale(${1.04 + i * 0.13 + l * (0.1 + i * 0.07) + 0.02 * idle})`, opacity: 0.55 + 0.45 * l }} />
			))}
			<div style={{ position: 'absolute', inset: size * 0.06, borderRadius: '50%', background: 'radial-gradient(circle at 34% 28%, #ffb4b4 0%, #ef4444 34%, #9f1239 72%, #4c0519 100%)', boxShadow: `0 0 ${60 + 50 * l}px rgba(239,68,68,0.55), inset -14px -22px 50px rgba(0,0,0,0.5), inset 10px 14px 36px rgba(255,255,255,0.22)`, transform: `scale(${1 + 0.018 * idle + 0.03 * l})` }} />
			<div style={{ position: 'absolute', left: size * 0.24, top: size * 0.15, width: size * 0.32, height: size * 0.17, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.7), rgba(255,255,255,0) 70%)', transform: 'rotate(-24deg)', opacity: 0.8 }} />
			<svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} style={{ position: 'absolute', left: size / 2 - box / 2, top: size / 2 - box / 2, overflow: 'visible' }}>
				<polygon points={pts.join(' ')} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.6" strokeLinejoin="round" opacity={0.35 + 0.65 * l} />
			</svg>
		</div>
	);
};
