import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, ease } from '../../../core/anim.js';
import { Reveal } from '../../../core/components/ui.jsx';
import { DotGrid } from '../../../core/kit/LogoFootball.jsx';
import { sectionLength } from './timing.js';

/** "And it's as simple as that." ("Have a doubt?" follows over the collage.) */
export const Simple = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('simple');
	const gone = ease(frame, len - 24, len, 0, 1, EXPO_IN);
	const type = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 120, lineHeight: 1.06, letterSpacing: '-0.045em' };
	return (
		<AbsoluteFill style={{ background: C.bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
			<DotGrid />
			<div style={{ textAlign: 'center', opacity: 1 - gone, transform: `translateY(${-60 * gone}px)` }}>
				<Reveal start={6}><span style={{ ...type, ...monochrome }}>And it's as simple</span></Reveal>
				<Reveal start={13}><span style={{ ...type, ...monochrome }}>as that.</span></Reveal>
			</div>
		</AbsoluteFill>
	);
};
