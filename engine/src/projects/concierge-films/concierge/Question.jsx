import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, monochromeLight } from '../../../core/theme.js';
import { SPRING, ease, sp } from '../../../core/anim.js';
import { Eyebrow, FlipText, Reveal } from '../../../core/components/ui.jsx';
import cues from './cues.json';
import { sectionLength } from './timing.js';

/**
 * "Have a question? / How do I ___?" on the cream card. The blank is an iOS-style
 * picker wheel: the phrases sit on a drum (projected flat), spin through `laps` times, slow down
 * and settle with a small overshoot on the last one (the question the next
 * scene answers). One tick per row crossing the center.
 */
const PHRASES = cues.question.phrases;
const TARGET = cues.question.laps * PHRASES.length + PHRASES.length - 1;
const SPIN = [60, 360];
const OVERSHOOT = 0.32;
const LANDED = SPIN[1] + 28;

const SIZE = 80;
const ROW_DEG = 22;
const RADIUS = (SIZE * 1.22) / Math.sin((ROW_DEG * Math.PI) / 180);
const SPIN_EASE = Easing.bezier(0.15, 0.55, 0.2, 1);

/** Wheel position in rows: fast off the mark, long deceleration, then a spring back from the overshoot. */
export const wheelAt = (frame) => {
	const run = interpolate(frame, SPIN, [0, TARGET + OVERSHOOT], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SPIN_EASE });
	return run - OVERSHOOT * sp(frame, SPIN[1], SPRING.magnet);
};

/** Frames where a new row reaches the center (for the ticks). */
const TICKS = (() => {
	const out = [];
	let last = 0;
	for (let f = SPIN[0]; f < LANDED; f++) {
		const n = Math.round(wheelAt(f));
		if (n !== last) {
			out.push(f);
			last = n;
		}
	}
	return out;
})();

const Wheel = ({ frame, settle }) => {
	const p = wheelAt(frame);
	const rows = [];
	for (let n = Math.floor(p) - 4; n <= Math.ceil(p) + 4; n++) {
		if (n < 0) continue;
		const a = (n - p) * ROW_DEG;
		if (Math.abs(a) > 62) continue;
		const centered = 1 - Math.min(1, Math.abs(n - p));
		const side = Math.cos((a * Math.PI) / 180) * (1 - settle);
		const isFinal = n === TARGET;
		rows.push(
			<div
				key={n}
				style={{
					position: 'absolute', left: 0, top: -SIZE * 0.62, height: SIZE * 1.24, whiteSpace: 'nowrap', transformOrigin: '0 50%',
					// the drum, projected flat: rows ride the cylinder's arc and foreshorten toward its edges
					transform: `translateY(${RADIUS * Math.sin((a * Math.PI) / 180)}px) scaleY(${Math.cos((a * Math.PI) / 180)}) scaleX(${0.94 + 0.06 * Math.cos((a * Math.PI) / 180)})`,
					opacity: isFinal && settle > 0 ? 1 : Math.max(0, side * (0.35 + 0.65 * centered)),
				}}
			>
				<span style={centered > 0.5 ? monochromeLight : { color: C.ink }}>{PHRASES[n % PHRASES.length]}</span>
				{isFinal && <span style={{ color: C.logoRed, opacity: ease(frame, LANDED - 10, LANDED + 4, 0, 1) }}>?</span>}
			</div>,
		);
	}
	return (
		<div style={{ position: 'relative', width: 1100, height: SIZE * 1.24 }}>
			{/* the selection band behind the center row */}
			<div style={{ position: 'absolute', left: -22, right: 0, top: 0, bottom: 0, borderRadius: 20, background: 'rgba(17,17,17,0.055)', border: `1px solid ${C.creamLine}`, opacity: ease(frame, 50, 64, 0, 1) * (1 - settle) }} />
			<div style={{ position: 'absolute', left: 0, top: '50%' }}>{rows}</div>
		</div>
	);
};

export const Question = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('hook');
	const settle = ease(frame, LANDED + 6, LANDED + 30, 0, 1);
	const out = ease(frame, len - 26, len, 0, 1);
	const type = { fontFamily: FONT.sans, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.04 };
	return (
		<AbsoluteFill style={{ background: C.cream, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
			<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: 1560, opacity: 1 - out, transform: `scale(${1 - 0.05 * out})` }}>
				<div style={{ marginBottom: 34, opacity: ease(frame, 2, 12, 0, 1) }}>
					<Eyebrow light>Digital Concierge</Eyebrow>
				</div>
				<FlipText text="Have a question?" start={6} stagger={1.1} style={{ ...type, fontSize: 150, paddingBottom: 8 }} letterStyle={monochromeLight} />
				<div style={{ display: 'flex', alignItems: 'center', marginTop: 80, height: SIZE * 4.2, ...type, fontSize: SIZE }}>
					<Reveal start={44} style={{ flexShrink: 0 }}>
						<span style={{ color: C.ink, whiteSpace: 'pre' }}>How do I </span>
					</Reveal>
					<div style={{ opacity: ease(frame, 50, 62, 0, 1) }}>
						<Wheel frame={frame} settle={settle} />
					</div>
				</div>
			</div>
			{TICKS.map((f, i) => (
				<Sequence key={f} from={f} durationInFrames={12} name={`tick ${i}`}>
					<Audio src={staticFile('concierge/tick.wav')} volume={0.55} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
