import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { bf } from '../showreel/timing.js';
import { Logo } from '../../../core/components/Logo.jsx';
import { Dot, Reveal } from '../../../core/components/ui.jsx';
import { Glow } from '../../../core/components/fx.jsx';

export const EndCard = ({ url = 'spiked.ai', cutBeat = 3.5 }) => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const V = height > width;
	const CUT = bf(cutBeat); // hard cut to black on the final hit
	if (frame >= CUT) return <AbsoluteFill style={{ background: '#000' }} />;

	const H = V ? 150 : 130;
	const slam = sp(frame, 0, SPRING.magnet);
	const stem = ease(frame, 3, 14, 0, 1);
	const dot = sp(frame, 13, SPRING.pop);
	const letters = Array.from({ length: 6 }, (_, i) => sp(frame, 18 + i * 2.4, SPRING.snap));
	const word = ease(frame, 18, 40, 0, 1, EXPO_IN_OUT);
	const logoW = (H * 460.9) / 100;
	const finalH = V ? 110 : 96;
	const settle = ease(frame, 24, 44, 0, 1, EXPO_IN_OUT);
	const h = H + (finalH - H) * settle;
	const lw = (h * 460.9) / 100;
	const shift = (1 - word) * (lw / 2 - h / 2);
	const lift = settle * (V ? -330 : -250);
	const sweep = ease(frame, 18, 46, -1, 1.6, EXPO_IN_OUT);

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text, alignItems: 'center', justifyContent: 'center' }}>
			<Glow size={1500} opacity={0.18 * slam} />
			<div style={{ position: 'absolute', left: width / 2, top: height / 2 + lift, transform: `translate(-50%,-50%) translateX(${shift}px) scale(${1.25 - 0.25 * slam})` }}>
				<div style={{ position: 'relative' }}>
					<Logo height={h} stem={stem} dot={dot} letters={letters} />
					<div style={{ position: 'absolute', left: 0, top: 0, width: h, height: h, overflow: 'hidden' }}>
						<div style={{ position: 'absolute', top: -h, left: sweep * h, width: h * 0.35, height: h * 3, transform: 'rotate(25deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', mixBlendMode: 'screen' }} />
					</div>
				</div>
			</div>
			<div style={{ position: 'absolute', top: height / 2 + (V ? -200 : -150), width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
				<div style={{ fontWeight: 800, fontSize: V ? 78 : 96, lineHeight: 1.04, letterSpacing: '-0.045em' }}>
					<Reveal start={30}><span style={monochrome}>Digital Colleagues for</span></Reveal>
					<Reveal start={36}><span style={monochrome}>Knowledge Professionals.</span></Reveal>
				</div>
				<div style={{ marginTop: V ? 44 : 36, fontSize: V ? 34 : 32, color: C.text2, opacity: ease(frame, 50, 62, 0, 1), transform: `translateY(${ease(frame, 50, 64, 14, 0)}px)`, maxWidth: V ? 900 : 1400 }}>
					Before. During. After. Your team of Digital Colleagues.
				</div>
				<div style={{ marginTop: V ? 56 : 44, display: 'flex', alignItems: 'center', gap: 14, padding: '16px 30px', borderRadius: 999, border: `1px solid ${C.line2}`, background: 'rgba(255,255,255,0.04)', fontFamily: FONT.mono, fontSize: V ? 32 : 30, opacity: ease(frame, 60, 70, 0, 1), transform: `scale(${0.9 + 0.1 * sp(frame, 60, SPRING.pop)})` }}>
					<Dot color={C.red} size={12} pulse={((frame - 60) % 30) / 30} /> {url}
				</div>
			</div>
		</AbsoluteFill>
	);
};
