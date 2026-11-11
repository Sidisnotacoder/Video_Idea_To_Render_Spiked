import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { C } from '../theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../anim.js';
import { Logo } from '../components/Logo.jsx';

/** The live homepage hero's palette (HeroVideo.svelte): black card, warm ink, faint dot grid. */
export const BG = '#000';
const INK = '#f7f5f1';

/** The hero's faint dot grid, fading out toward the edges. */
export const DotGrid = () => (
	<AbsoluteFill
		style={{
			backgroundImage: 'radial-gradient(rgba(247,245,241,0.12) 1px, transparent 1px)',
			backgroundSize: '28px 28px',
			maskImage: 'radial-gradient(60% 60% at 50% 50%, #000 0%, transparent 80%)',
			WebkitMaskImage: 'radial-gradient(60% 60% at 50% 50%, #000 0%, transparent 80%)',
		}}
	/>
);

/**
 * Logo sting: an American football spirals in on an arc, knocks the dot out
 * of the exclamation mark (it tumbles away off frame), then wobbles and settles
 * into the dot's slot. 3.5 s at 60 fps. `transparent` drops the background for
 * the alpha (ProRes 4444) render.
 *
 * Everything below is in the logo's own units (static/spiked_logo.svg: the
 * mark is 100×100, the dot is the 18×12 rect at 41,76, centered on 50,82).
 */
export const FOOTBALL_FRAMES = 210;

const IMPACT = 62;
const FLIGHT = [14, IMPACT];
const SLOT = { x: 50, y: 82 };
const START = { x: -260, y: -10 };
const ARC = 110; // how far the throw rises above a straight line
const SPINS = 5; // full spirals in flight, so the laces face up on arrival

const ballAt = (t) => ({
	x: START.x + (SLOT.x - START.x) * t,
	y: START.y + (SLOT.y - START.y) * t - ARC * 4 * t * (1 - t),
});

export const LogoFootball = ({ transparent = false }) => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const h = Math.min(280, (width * 0.8) / 4.609);
	const w = (h * 460.9) / 100;

	// flight: slight ease-in, like a ball dropping onto its target
	const tf = ease(frame, FLIGHT[0], FLIGHT[1], 0, 1, (t) => t * (0.65 + 0.35 * t));
	const flying = frame < IMPACT;
	const pos = ballAt(tf);
	const ahead = ballAt(Math.min(1, tf + 0.02));
	const flightAngle = (Math.atan2(ahead.y - pos.y, ahead.x - pos.x) * 180) / Math.PI;
	const phase = Math.PI * 2 * SPINS * tf;

	// after impact: recoil past the slot, then settle; the angle springs flat with a wobble
	const k = frame - IMPACT;
	const settle = flying ? 0 : sp(frame, IMPACT, { damping: 9, stiffness: 180, mass: 0.6 });
	const recoil = flying ? 0 : 9 * Math.exp(-k / 7) * Math.sin(k / 2.6);
	const angle = flying ? flightAngle : flightAngle * (1 - settle);
	const squash = flying ? 0 : 0.3 * Math.exp(-k / 5) * Math.cos(k / 2.2);
	const ball = flying ? pos : { x: SLOT.x + recoil, y: SLOT.y };

	// the knocked-out dot: pops up and tumbles away under gravity
	const dot = k < 0 ? { x: SLOT.x, y: SLOT.y, r: 0 } : { x: SLOT.x + 2.4 * k, y: SLOT.y - 3.4 * k + 0.13 * k * k, r: 15 * k };

	// the mark takes the hit: a small scale punch
	const punch = k < 0 ? 0 : 0.05 * Math.exp(-k / 6) * Math.cos(k / 2);
	const sheen = ease(frame, 120, 160, -1, 1.6, EXPO_IN_OUT);
	const enter = sp(frame, 0, SPRING.heavy);

	return (
		<AbsoluteFill style={{ background: transparent ? 'transparent' : BG, overflow: 'hidden' }}>
			{!transparent && <DotGrid />}
			<div style={{ position: 'absolute', left: (width - w) / 2, top: (height - h) / 2, width: w, height: h, opacity: enter, transform: `scale(${0.97 + 0.03 * enter})` }}>
				<div style={{ transformOrigin: `${h / 2}px ${h / 2}px`, transform: `scale(${1 + punch})` }}>
					<Logo height={h} dot={0} wordColor={INK} />
				</div>
				<svg width={w} height={h} viewBox="0 0 460.9 100" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
					<defs>
						<clipPath id="fb-mark"><rect width="100" height="100" /></clipPath>
					</defs>

					{/* the dot */}
					<g transform={`translate(${dot.x} ${dot.y}) rotate(${dot.r})`}>
						<rect x={-9} y={-6} width={18} height={12} fill="white" />
					</g>

					{/* sheen across the mark once the ball has settled */}
					<g clipPath="url(#fb-mark)">
						<rect x={sheen * 100} y={-100} width={35} height={300} transform="rotate(25 50 50)" fill="url(#fb-sheen)" />
					</g>
					<defs>
						<linearGradient id="fb-sheen" x1="0" x2="1" y1="0" y2="0">
							<stop offset="0" stopColor="#fff" stopOpacity="0" />
							<stop offset="0.5" stopColor="#fff" stopOpacity="0.45" />
							<stop offset="1" stopColor="#fff" stopOpacity="0" />
						</linearGradient>
					</defs>

					{/* motion trail */}
					{flying &&
						[0.06, 0.04, 0.02].map((d, i) => {
							const p = ballAt(Math.max(0, tf - d));
							return <Football key={d} x={p.x} y={p.y} angle={flightAngle} phase={phase} opacity={0.12 + i * 0.08} />;
						})}

					{frame >= FLIGHT[0] && <Football x={ball.x} y={ball.y} angle={angle} phase={flying ? phase : 0} sx={1 + squash} sy={1 - squash * 0.8} />}

					{/* impact ring */}
					{k >= 0 && k < 26 && (
						<circle cx={SLOT.x} cy={SLOT.y} r={8 + 30 * ease(k, 0, 22, 0, 1)} fill="none" stroke={INK} strokeWidth={2.5 * (1 - k / 26)} opacity={1 - k / 26} />
					)}
				</svg>
			</div>
		</AbsoluteFill>
	);
};

/**
 * White football (about 25×14 logo units), laces and stripes cut in the logo red.
 * `phase` spins it about its long axis: the laces roll over the top and back.
 */
const Football = ({ x, y, angle, phase, sx = 1, sy = 1, opacity = 1 }) => {
	const roll = Math.sin(phase);
	const face = Math.cos(phase); // >0: laces toward the viewer
	return (
		<g transform={`translate(${x} ${y}) rotate(${angle}) scale(${1.12 * sx} ${1.12 * sy})`} opacity={opacity}>
			<path d="M-11 0 C-7.5 -7.2, 7.5 -7.2, 11 0 C7.5 7.2, -7.5 7.2, -11 0Z" fill={INK} />
			<g stroke={C.logoRed} strokeLinecap="round" opacity={Math.max(0, face)} transform={`translate(0 ${roll * 3.2})`}>
				<line x1={-4.2} y1={0} x2={4.2} y2={0} strokeWidth={1.1} />
				{[-3, -1, 1, 3].map((lx) => (
					<line key={lx} x1={lx} y1={-1.5} x2={lx} y2={1.5} strokeWidth={0.9} />
				))}
			</g>
			<g stroke={C.logoRed} strokeWidth={0.9} fill="none" opacity={0.85}>
				<path d="M-7.3 -3.9 Q-6.2 0 -7.3 3.9" />
				<path d="M7.3 -3.9 Q6.2 0 7.3 3.9" />
			</g>
		</g>
	);
};
