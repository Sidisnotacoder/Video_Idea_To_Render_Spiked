import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochrome } from '../theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../anim.js';
import { Dot, Reveal } from '../components/ui.jsx';
import { BG, DotGrid, LogoFootball } from './LogoFootball.jsx';
import { bf } from '../grid.js';

/**
 * The end card with the football sting as its logo: the ball knocks the dot
 * out of the exclamation mark and takes its place, the logo lifts, and the
 * showreel end card's lines follow. Hard cut to black on the final hit.
 * `lines`, `sub` and `url` default to the pricing story's card; `url={null}` drops the pill.
 */
const LINES = ['Digital Colleagues for', 'Knowledge Professionals.'];
const SUB = 'Before. During. After. Your team of Digital Colleagues.';
const SKIP = 10; // trims the sting's empty pre-roll
const LIFT = [96, 130];

export const End = ({ url = 'spiked.ai', cutBeat = 6.8, lines = LINES, sub = SUB }) => {
	const frame = useCurrentFrame();
	const { height } = useVideoConfig();
	if (frame >= bf(cutBeat)) return <AbsoluteFill style={{ background: '#000' }} />;

	const lift = ease(frame, LIFT[0], LIFT[1], 0, 1, EXPO_IN_OUT);
	const logoH = Math.min(280, (1920 * 0.8) / 4.609);
	const finalH = 104;
	const T = LIFT[1] - 14; // text starts as the logo arrives

	return (
		<AbsoluteFill style={{ background: BG, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<DotGrid />
			<AbsoluteFill style={{ transform: `translateY(${-265 * lift}px) scale(${1 - (1 - finalH / logoH) * lift})` }}>
				<Sequence from={-SKIP}>
					<LogoFootball transparent />
				</Sequence>
			</AbsoluteFill>
			<div style={{ position: 'absolute', top: height / 2 - 150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
				<div style={{ fontWeight: 800, fontSize: 96, lineHeight: 1.04, letterSpacing: '-0.045em' }}>
					{lines.map((line, i) => (
						<Reveal key={line} start={T + 6 * i}><span style={monochrome}>{line}</span></Reveal>
					))}
				</div>
				{sub && (
					<div style={{ marginTop: 36, fontSize: 32, color: C.text2, opacity: ease(frame, T + 18, T + 30, 0, 1), transform: `translateY(${ease(frame, T + 18, T + 32, 14, 0)}px)` }}>
						{sub}
					</div>
				)}
				{url && (
					<div style={{ marginTop: 44, display: 'flex', alignItems: 'center', gap: 14, padding: '16px 30px', borderRadius: 999, border: `1px solid ${C.line2}`, background: 'rgba(255,255,255,0.04)', fontFamily: FONT.mono, fontSize: 30, opacity: ease(frame, T + 28, T + 38, 0, 1), transform: `scale(${0.9 + 0.1 * sp(frame, T + 28, SPRING.pop)})` }}>
						<Dot color={C.red} size={12} pulse={((frame - T - 28) % 30) / 30} /> {url}
					</div>
				)}
			</div>
		</AbsoluteFill>
	);
};
