import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C } from '../theme.js';
import { ease, rand } from '../anim.js';

/** Very subtle animated film grain + vignette over everything. */
export const Grain = ({ opacity = 0.07 }) => {
	const frame = useCurrentFrame();
	const i = Math.floor(frame / 2) % 6;
	const ox = Math.floor(rand(frame) * 256), oy = Math.floor(rand(frame + 99) * 256);
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<AbsoluteFill style={{ backgroundImage: `url(${staticFile(`grain/${i}.png`)})`, backgroundPosition: `${ox}px ${oy}px`, opacity, mixBlendMode: 'overlay' }} />
			<AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.28) 100%)' }} />
		</AbsoluteFill>
	);
};

/** macOS-style pointer. `press` 0..1 squashes it. */
export const Cursor = ({ x, y, press = 0, scale = 1, opacity = 1 }) => (
	<div style={{ position: 'absolute', left: x, top: y, transform: `scale(${scale * (1 - press * 0.14)})`, transformOrigin: '0 0', opacity, zIndex: 50, filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.5))' }}>
		<svg width="40" height="40" viewBox="0 0 24 24">
			<path d="M4 2.5 L4 20 L8.6 15.8 L11.6 22.2 L14.6 20.9 L11.7 14.6 L18 14.4 Z" fill="white" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
		</svg>
	</div>
);

/** Click spark: radial strokes + a ring, triggered at `at`. */
export const ClickSpark = ({ x, y, at, color = C.red, count = 10, radius = 90 }) => {
	const frame = useCurrentFrame();
	const t = frame - at;
	if (t < 0 || t > 40) return null;
	const p = ease(t, 0, 26, 0, 1);
	const fade = ease(t, 10, 34, 1, 0);
	return (
		<svg style={{ position: 'absolute', left: x - 200, top: y - 200, overflow: 'visible', zIndex: 49 }} width="400" height="400">
			<circle cx="200" cy="200" r={20 + radius * 1.1 * p} fill="none" stroke={color} strokeWidth={4 * (1 - p) + 0.5} opacity={fade} />
			{Array.from({ length: count }).map((_, i) => {
				const a = (i / count) * Math.PI * 2 + 0.3;
				const r0 = 22 + radius * 0.55 * p, r1 = 22 + radius * p;
				return <line key={i} x1={200 + Math.cos(a) * r0} y1={200 + Math.sin(a) * r0} x2={200 + Math.cos(a) * r1} y2={200 + Math.sin(a) * r1} stroke={i % 2 ? '#fff' : color} strokeWidth="4" strokeLinecap="round" opacity={fade} />;
			})}
		</svg>
	);
};

/** Faint perspective grid floor, the hero's ambience device. */
export const GridFloor = ({ opacity = 0.35, drift = 0 }) => (
	<AbsoluteFill style={{ perspective: 900, overflow: 'hidden', opacity }}>
		<div style={{ position: 'absolute', left: '-50%', right: '-50%', top: '45%', height: '120%', transform: 'rotateX(72deg)', transformOrigin: 'top center', backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`, backgroundSize: '80px 80px', backgroundPosition: `0 ${drift}px`, maskImage: 'linear-gradient(to bottom, transparent, black 30%, black 60%, transparent)' }} />
	</AbsoluteFill>
);

/** Soft red glow orb. */
export const Glow = ({ x = '50%', y = '50%', size = 900, opacity = 0.35, color = '239,68,68' }) => (
	<div style={{ position: 'absolute', left: x, top: y, width: size, height: size, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: `radial-gradient(circle, rgba(${color},${opacity}) 0%, rgba(${color},0) 65%)`, pointerEvents: 'none' }} />
);

export const Img2 = Img;
