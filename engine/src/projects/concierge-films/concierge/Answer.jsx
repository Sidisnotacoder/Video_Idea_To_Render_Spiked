import React from 'react';
import { AbsoluteFill, Audio, Freeze, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SMOOTH, SPRING, ease, sp } from '../../../core/anim.js';
import { Dot, Reveal, Typed } from '../../../core/components/ui.jsx';
import { DotGrid } from '../../../core/kit/LogoFootball.jsx';
import cues from './cues.json';
import { CROPS, FPS, SRC, sectionLength } from './timing.js';
import { Clip } from './Clip.jsx';

/**
 * "Just ask the Concierge.": the Concierge's red icon opens out into the
 * recording's frame. Then the answer: the question the wheel landed on, asked, then the objectives recording (the
 * Concierge walking through it, in its own voice) in a frame. The camera
 * pushes in on the Concierge while it speaks and pulls back for the walkthrough;
 * captions follow the voice.
 */
const A = cues.answer;
const W = 1280;
const H = Math.round((W * CROPS.window.h) / CROPS.window.w);
const TOP = 168;
const WIN = CROPS.window;
const LEFT = (1920 - W) / 2;
const ICON = { cx: 960, cy: 400, size: 132 };
const OPEN = [A.intro - 46, A.intro - 6]; // the icon opens into the frame
const Q = A.intro; // the question bubble

/** Camera keyframes (source seconds) → the source rectangle to show, kept inside the app window. */
const viewAt = (t) => {
	const k = A.camera;
	const at = (key) => interpolate(t, k.map((c) => c.t), k.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
	const z = at('z');
	const w = WIN.w / z;
	const h = WIN.h / z;
	const x = Math.min(WIN.x + WIN.w - w, Math.max(WIN.x, at('x') - w / 2));
	const y = Math.min(WIN.y + WIN.h - h, Math.max(WIN.y, at('y') - h / 2));
	return { x, y, w, h };
};

export const Answer = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('answer');
	const v = frame - A.videoAt;
	const t = Math.max(0, v) / FPS;
	const open = ease(frame, OPEN[0], OPEN[1], 0, 1, EXPO_IN_OUT);
	const reveal = ease(frame, OPEN[0] + 18, OPEN[1] + 4, 0, 1);
	const box = {
		w: ICON.size + (W - ICON.size) * open,
		h: ICON.size + (H - ICON.size) * open,
		cx: ICON.cx + (LEFT + W / 2 - ICON.cx) * open,
		cy: ICON.cy + (TOP + H / 2 - ICON.cy) * open,
	};
	const pop = sp(frame, 4, SPRING.pop);
	const titleOut = ease(frame, OPEN[0] - 4, OPEN[0] + 14, 0, 1);
	const out = ease(frame, len - 18, len, 0, 1);
	const caption = A.captions.find((c) => t >= c.from && t < c.to);
	const talking = v >= 0 && v < SRC.ref2Len;
	const view = viewAt(t);

	return (
		<AbsoluteFill style={{ background: C.bg, fontFamily: FONT.sans, color: C.text, overflow: 'hidden', opacity: 1 - out }}>
			<DotGrid />
			{/* the card */}
			{titleOut < 1 && (
				<div style={{ position: 'absolute', top: ICON.cy + ICON.size / 2 + 56, width: '100%', textAlign: 'center', opacity: 1 - titleOut, transform: `translateY(${40 * titleOut}px)`, fontWeight: 800, fontSize: 120, lineHeight: 1.06, letterSpacing: '-0.045em' }}>
					<Reveal start={10}><span style={monochrome}>Just ask the Concierge.</span></Reveal>
				</div>
			)}

			{/* the question, asked */}
			<div style={{ position: 'absolute', top: 52, width: '100%', display: 'flex', justifyContent: 'center', opacity: ease(frame, Q, Q + 12, 0, 1), transform: `translateY(${ease(frame, Q, Q + 18, -20, 0)}px)` }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 30px', borderRadius: 999, border: `1px solid ${C.line2}`, background: 'rgba(255,255,255,0.05)', fontSize: 34, fontWeight: 600 }}>
					<span style={{ color: C.text2, fontSize: 22, fontFamily: FONT.mono, letterSpacing: '0.12em', textTransform: 'uppercase' }}>You</span>
					<Typed text={A.question} start={Q + 4} cps={48} />
				</div>
			</div>

			{/* the recording, opening out of the Concierge's icon */}
			<div
				style={{
					position: 'absolute', left: box.cx - box.w / 2, top: box.cy - box.h / 2, width: box.w, height: box.h, borderRadius: 30 - 8 * open, overflow: 'hidden', background: C.s1,
					border: `1px solid ${C.line2}`, boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 ${70 + 40 * (1 - open)}px rgba(239,68,68,${0.16 + 0.2 * (1 - open)})`,
					transform: `scale(${pop})`,
				}}
			>
				<div style={{ position: 'absolute', left: (box.w - W) / 2, top: (box.h - H) / 2, width: W, height: H, opacity: reveal }}>
					{v < 0 && (
						<Freeze frame={0}>
							<Clip src={A.src} w={W} h={H} view={view} length={SRC.ref2Len} duration={1} />
						</Freeze>
					)}
					<Sequence from={A.videoAt} layout="none">
						<Clip src={A.src} w={W} h={H} view={view} length={SRC.ref2Len} duration={SRC.ref2Len} />
					</Sequence>
				</div>
				{reveal < 1 && (
					<AbsoluteFill style={{ background: C.logoRed, opacity: 1 - reveal, alignItems: 'center', justifyContent: 'center' }}>
						<svg width={ICON.size * 0.5} height={ICON.size * 0.5} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 1 - ease(frame, OPEN[0], OPEN[0] + 12, 0, 1) }}>
							<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z" />
						</svg>
					</AbsoluteFill>
				)}
				{caption && (
					<div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, display: 'flex', justifyContent: 'center' }}>
						<div style={{ maxWidth: W - 160, padding: '14px 26px', borderRadius: 14, background: 'rgba(0,0,0,0.72)', fontSize: 34, fontWeight: 600, lineHeight: 1.25, textAlign: 'center', opacity: ease(v, caption.from * FPS, caption.from * FPS + 8, 0, 1) }}>
							{caption.text}
						</div>
					</div>
				)}
			</div>

			{/* the voice: a mellowed copy of the recording's audio (scripts/make-concierge-score.py) */}
			<Sequence from={A.videoAt} durationInFrames={SRC.ref2Len} layout="none">
				<Audio src={staticFile(A.voice)} volume={A.voiceVolume} />
			</Sequence>

			{/* who's talking */}
			<div style={{ position: 'absolute', top: TOP + H + 22, width: '100%', display: 'flex', justifyContent: 'center', opacity: ease(frame, A.videoAt, A.videoAt + 14, 0, 1) }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: FONT.mono, fontSize: 20, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.text2 }}>
					<Dot color={C.red} size={10} pulse={talking ? (frame % 40) / 40 : 0} /> Digital Concierge
				</div>
			</div>
		</AbsoluteFill>
	);
};
