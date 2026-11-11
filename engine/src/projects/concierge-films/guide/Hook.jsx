import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, ease } from '../../../core/anim.js';
import { Reveal } from '../../../core/components/ui.jsx';
import { DotGrid } from '../../../core/kit/LogoFootball.jsx';
import cues from './cues.json';
import { sectionLength } from './timing.js';

/** "You're mid-meeting. / And you can't find the setting." on black, then it pushes into the dashboard. */
export const Hook = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('hook');
	const gone = ease(frame, len - 26, len, 0, 1, EXPO_IN);
	const type = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 120, lineHeight: 1.06, letterSpacing: '-0.045em' };
	return (
		<AbsoluteFill style={{ background: C.bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
			<DotGrid />
			<div style={{ textAlign: 'center', opacity: 1 - gone, transform: `scale(${1 + 0.25 * gone})`, filter: `blur(${10 * gone}px)` }}>
				<Reveal start={10}><span style={{ ...type, color: C.text }}>{cues.hook[0]}</span></Reveal>
				<Reveal start={70}><span style={{ ...type, ...monochrome }}>{cues.hook[1]}</span></Reveal>
			</div>
		</AbsoluteFill>
	);
};
