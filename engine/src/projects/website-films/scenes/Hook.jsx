import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochromeLight } from '../../../core/theme.js';
import { EXPO_IN, EXPO_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { bf } from '../showreel/timing.js';
import { Eyebrow, FlipText } from '../../../core/components/ui.jsx';

export const Hook = () => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const V = height > width;
	const CUT = bf(2);
	const size = V ? 168 : 230;

	if (frame < CUT) {
		// "Every signal," on the full-bleed red the mark just became
		const push = 1 + ease(frame, 0, CUT, 0, 0.05);
		const squeeze = ease(frame, CUT - 14, CUT, 0, 1, EXPO_IN);
		return (
			<AbsoluteFill style={{ background: C.logoRed, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
				<div style={{ transform: `scale(${push}) scaleX(${1 - squeeze * 0.55})`, opacity: 1 - squeeze * 0.6, filter: `blur(${squeeze * 6}px)`, textAlign: 'center' }}>
					<FlipText text={V ? 'Every signal,' : 'Every signal,'} start={2} stagger={2.4} style={{ justifyContent: 'center', maxWidth: V ? 900 : 1800, fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: '-0.045em', color: 'white' }} />
				</div>
			</AbsoluteFill>
		);
	}

	// hard cut to the cream hero card: "One decision" + the red-square period
	const f = frame - CUT;
	const OUT = bf(3.5) - CUT;
	const dotIn = sp(f, 24, SPRING.pop);
	const zoom = ease(f, OUT, bf(4) - CUT, 0, 1, EXPO_IN);
	const dotSize = size * 0.2;
	const cover = (Math.hypot(width, height) / dotSize) * 1.3;
	return (
		<AbsoluteFill style={{ background: C.cream, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
			<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: V ? 40 : 48 }}>
				<div style={{ opacity: ease(f, 2, 12, 0, 1) * (1 - zoom), transform: `translateY(${ease(f, 2, 18, 20, 0)}px)` }}>
					<Eyebrow light>Amplified cognition ability</Eyebrow>
				</div>
				{(V ? ['One', 'decision'] : ['One decision']).map((line, li, arr) => (
					<div key={line} style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', marginTop: li ? -size * 0.08 : 0 }}>
						<div style={{ opacity: 1 - zoom, filter: `blur(${zoom * 10}px)` }}>
							<FlipText text={line} start={li * 6} stagger={2} style={{ justifyContent: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: '-0.045em', paddingBottom: 8 }} letterStyle={monochromeLight} />
						</div>
						{li === arr.length - 1 && <div style={{ width: dotSize, height: dotSize, background: C.logoRed, marginLeft: size * 0.06, marginBottom: size * 0.2, transform: `scale(${dotIn * (1 + zoom * cover)})`, position: 'relative', zIndex: 5 }} />}
					</div>
				))}
						</div>
		</AbsoluteFill>
	);
};
