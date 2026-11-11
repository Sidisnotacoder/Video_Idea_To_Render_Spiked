import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { rand } from '../../../core/anim.js';
import { out, ramp, win } from '../timing.js';

/**
 * The rewind: a tape-rewind move over the previous scene. Scanline bands tear sideways, the label
 * glitches in two colour fringes, and a playhead runs backward along a Fri / Thu / Wed track.
 */
const DAYS = ['WED', 'THU', 'FRI'];

export const RewindScene = ({ t, from = 0, p }) => {
	const local = t - from;
	const dur = 1.4;
	const k = ramp(t, from + 0.1, 1.0);
	const env = win(t, from, from + 99, 0.2) * 1;
	const x = 1520 - 1120 * (k * k * (3 - 2 * k)); // playhead FRI -> WED
	const bands = Array.from({ length: 16 }).map((_, i) => ({ y: rand(i + Math.floor(t * 14)) * 1080, h: 10 + rand(i * 3 + Math.floor(t * 14)) * 60, dx: (rand(i * 7 + Math.floor(t * 18)) - 0.5) * 120 }));
	const flick = 0.85 + 0.15 * Math.sin(t * 90);
	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text, opacity: env * flick }}>
			<AbsoluteFill style={{ background: 'rgba(4,4,8,0.62)' }} />
			{bands.map((b, i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: b.y, height: b.h, background: 'rgba(255,255,255,0.06)', transform: `translateX(${b.dx}px)`, mixBlendMode: 'screen' }} />)}
			<AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 4px)' }} />
			<div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center' }}>
				{[['#22d3ee', -5, 0.5], ['#ef4444', 5, 0.5], ['#ffffff', 0, 1]].map(([c, dx, o], i) => (
					<div key={i} style={{ position: i === 2 ? 'relative' : 'absolute', left: 0, right: 0, fontSize: 130, fontWeight: 800, letterSpacing: '-0.04em', color: c, transform: `translateX(${dx + (rand(Math.floor(t * 20) + i) - 0.5) * 8}px)`, opacity: o, mixBlendMode: i === 2 ? 'normal' : 'screen' }}>
						◀◀ {p.label}
					</div>
				))}
			</div>
			<div style={{ position: 'absolute', left: 400, right: 400, top: 640, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.18)' }} />
			{DAYS.map((d, i) => (
				<div key={d} style={{ position: 'absolute', left: 400 + i * 560 - 30, top: 668, width: 60, textAlign: 'center', fontFamily: FONT.mono, fontSize: 26, letterSpacing: '0.1em', color: C.text2 }}>{d}</div>
			))}
			<div style={{ position: 'absolute', left: x - 18, top: 618, width: 36, height: 50, borderRadius: 10, background: '#ef4444', boxShadow: '0 0 40px rgba(239,68,68,0.8)' }} />
			<div style={{ position: 'absolute', left: x - 120, top: 618, width: 100, height: 50, background: 'linear-gradient(90deg, transparent, rgba(239,68,68,0.5))', filter: 'blur(6px)', opacity: 1 - k }} />
		</AbsoluteFill>
	);
};
