import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT, monochromeLight } from '../../../core/theme.js';
import { EXPO_IN, SPRING, ease, sp } from '../../../core/anim.js';
import { Eyebrow, FlipText } from '../../../core/components/ui.jsx';
import { bf, sectionLength } from './timing.js';

/**
 * "Here's how SpikedAI pricing works."
 * Cream card, three lines stacking on the beat: What you pay. / What you get. /
 * Why it makes sense. Earlier lines step back as the next lands; the square
 * period on the last line swallows the frame into the plans.
 */
const LINES = [
	{ text: 'What you pay', at: 0 },
	{ text: 'What you get', at: bf(1.2) },
	{ text: 'Why it makes sense', at: bf(2.4) },
];

export const Hook = () => {
	const frame = useCurrentFrame();
	const OUT = sectionLength('hook') - 22;
	const zoom = ease(frame, OUT, OUT + 22, 0, 1, EXPO_IN);
	const last = LINES[LINES.length - 1];
	const dotIn = sp(frame, last.at + 22, SPRING.pop);
	return (
		<AbsoluteFill style={{ background: C.cream, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
			<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6, opacity: 1 - zoom }}>
				<div style={{ marginBottom: 30, opacity: ease(frame, 2, 12, 0, 1) }}>
					<Eyebrow light>SpikedAI pricing</Eyebrow>
				</div>
				{LINES.map((l, i) => {
					if (frame < l.at) return <div key={l.text} style={{ height: 150 }} />;
					const next = LINES[i + 1];
					const back = next ? ease(frame, next.at, next.at + 10, 0, 1) : 0;
					const isLast = i === LINES.length - 1;
					return (
						<div key={l.text} style={{ display: 'flex', alignItems: 'flex-end', height: 150, opacity: 1 - 0.62 * back }}>
							<FlipText text={l.text} start={l.at} stagger={1.1} style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 140, lineHeight: 1.04, letterSpacing: '-0.045em', paddingBottom: 6 }} letterStyle={monochromeLight} />
							{isLast ? (
								<div style={{ width: 30, height: 30, background: C.logoRed, marginLeft: 10, marginBottom: 30, transform: `scale(${dotIn * (1 + zoom * 80)})` }} />
							) : (
								<div style={{ width: 30, height: 30, background: C.ink, marginLeft: 10, marginBottom: 30, transform: `scale(${sp(frame, l.at + 18, SPRING.pop)})` }} />
							)}
						</div>
					);
				})}
			</div>
			{zoom > 0.6 && <AbsoluteFill style={{ background: C.bg, opacity: (zoom - 0.6) / 0.4 }} />}
		</AbsoluteFill>
	);
};
