import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, SPRING, ease, sp } from '../../../core/anim.js';
import { Reveal } from '../../../core/components/ui.jsx';
import { DotGrid } from '../../../core/kit/LogoFootball.jsx';
import cues from './cues.json';
import { sectionLength } from './timing.js';

/** A calendar chip counting down from five minutes, then the two lines; it pushes into the dashboard. */
export const Hook = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('hook');
	const gone = ease(frame, len - 26, len, 0, 1, EXPO_IN);
	const chip = sp(frame, 4, SPRING.pop);
	const left = 300 - Math.floor(frame / 60);
	const beat = (frame % 38) / 38;
	const type = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 96, lineHeight: 1.06, letterSpacing: '-0.045em' };
	return (
		<AbsoluteFill style={{ background: C.bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
			<DotGrid />
			<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 46, textAlign: 'center', opacity: 1 - gone, transform: `scale(${1 + 0.25 * gone})`, filter: `blur(${10 * gone}px)` }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 26px', borderRadius: 999, border: '1px solid rgba(239,68,68,0.5)', background: 'rgba(239,68,68,0.08)', fontFamily: FONT.sans, fontSize: 30, fontWeight: 700, color: C.text, transform: `scale(${chip * (1 + 0.03 * Math.sin(beat * Math.PI * 2))})`, boxShadow: `0 0 ${30 + 20 * beat}px rgba(239,68,68,${0.25 * (1 - beat)})` }}>
					<Img src={staticFile('logos/google-calendar.svg')} style={{ width: 34, height: 34 }} />
					{cues.hook.event}
					<span style={{ fontFamily: FONT.mono, fontSize: 26, color: '#fca5a5' }}>in {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span>
				</div>
				<div style={{ maxWidth: 1560 }}>
					<Reveal start={14}><span style={{ ...type, color: C.text }}>{cues.hook.lines[0]}</span></Reveal>
					<Reveal start={74}><span style={{ ...type, ...monochrome }}>{cues.hook.lines[1]}</span></Reveal>
				</div>
			</div>
		</AbsoluteFill>
	);
};
