import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT, monochromeLight } from '../../../core/theme.js';
import { EXPO_IN, SPRING, ease, sp } from '../../../core/anim.js';
import { Eyebrow, FlipText } from '../../../core/components/ui.jsx';
import { bf, sectionLength } from './timing.js';

/**
 * "SpikedAI pricing is simple: one product, every capability."
 * Red field: "Simple pricing." Hard cut to cream on the half bar: "One product." /
 * "Every capability." (the showreel's hook rhythm). The square period swallows
 * the frame into the plans.
 */
export const Hook = () => {
	const frame = useCurrentFrame();
	const CUT = bf(2.2);
	if (frame < CUT) {
		const push = 1 + ease(frame, 0, CUT, 0, 0.05);
		return (
			<AbsoluteFill style={{ background: C.logoRed, alignItems: 'center', justifyContent: 'center' }}>
				<div style={{ transform: `scale(${push})` }}>
					<FlipText text="Simple pricing." start={2} stagger={2.2} style={{ justifyContent: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: 220, letterSpacing: '-0.045em', color: '#fff' }} />
				</div>
			</AbsoluteFill>
		);
	}
	const f = frame - CUT;
	const second = f >= bf(1.7);
	const OUT = sectionLength('hook') - CUT - 22;
	const zoom = ease(f, OUT, OUT + 22, 0, 1, EXPO_IN);
	const dotIn = sp(f, second ? bf(1.7) + 18 : 18, SPRING.pop);
	return (
		<AbsoluteFill style={{ background: C.cream, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
			<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40, opacity: 1 - zoom }}>
				<div style={{ opacity: ease(f, 2, 12, 0, 1) }}>
					<Eyebrow light>One subscription</Eyebrow>
				</div>
				<div style={{ display: 'flex', alignItems: 'flex-end' }}>
					<FlipText key={second ? 'b' : 'a'} text={second ? 'Every capability' : 'One product'} start={second ? bf(1.7) : 0} stagger={1.8} style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 190, lineHeight: 1.04, letterSpacing: '-0.045em', paddingBottom: 8 }} letterStyle={monochromeLight} />
					<div style={{ width: 38, height: 38, background: C.logoRed, marginLeft: 12, marginBottom: 40, transform: `scale(${dotIn * (1 + zoom * 70)})` }} />
				</div>
			</div>
			{zoom > 0.6 && <AbsoluteFill style={{ background: C.bg, opacity: (zoom - 0.6) / 0.4 }} />}
		</AbsoluteFill>
	);
};
