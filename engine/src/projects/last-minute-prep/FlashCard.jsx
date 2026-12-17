import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../core/theme.js';
import { EXPO_IN, EXPO_IN_OUT, EXPO_OUT, ease } from '../../core/anim.js';
import { Reveal } from '../../core/components/ui.jsx';
import { DotGrid } from '../../core/kit/LogoFootball.jsx';
import { sf } from '../../core/seconds.js';

/**
 * One layout for every card in the film: an optional mono eyebrow ("01"), then the lines, centered, each sliding up
 * from a mask at its `at` (card seconds). The last line wears the brand gradient and a red underline sweep. The card
 * leaves with a blur + push (`exit`), or, for the end card, shrinks into the top third (`shrink`, card seconds) and
 * drops its background so the logo sting shows through underneath.
 */
export const FlashCard = ({ card, len, exit = true, size = card.size ?? 124 }) => {
	const frame = useCurrentFrame();
	const t = frame / 60;
	const gone = exit ? ease(frame, len - 18, len, 0, 1, EXPO_IN) : 0;
	const sh = card.shrink != null ? ease(t, card.shrink, card.shrink + 0.75, 0, 1, EXPO_IN_OUT) : 0;
	const last = card.lines.length - 1;
	const sweep = ease(t, card.at[last] + 0.25, card.at[last] + 0.8, 0, 1, EXPO_OUT);
	const type = { fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: '-0.045em' };
	return (
		<AbsoluteFill style={{ overflow: 'hidden' }}>
			<AbsoluteFill style={{ background: C.bg, opacity: 1 - sh }}>
				<DotGrid />
			</AbsoluteFill>
			<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
				<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', maxWidth: 1640, opacity: 1 - gone, filter: `blur(${12 * gone}px)`, transform: `translateY(${-400 * sh}px) scale(${(1 + 0.18 * gone) * (1 - 0.6 * sh)})` }}>
					{card.eyebrow && (
						<div style={{ marginBottom: 26, fontFamily: FONT.mono, fontSize: 40, letterSpacing: '0.3em', color: C.red, opacity: ease(t, card.at[0] - 0.05, card.at[0] + 0.25, 0, 1) }}>
							{card.eyebrow}
						</div>
					)}
					{card.lines.map((line, i) => (
						<Reveal key={line} start={sf(card.at[i])}>
							<span style={{ ...type, ...(i === last ? monochrome : { color: C.text }) }}>{line}</span>
						</Reveal>
					))}
					<div style={{ marginTop: 30, height: 10, width: 420 * sweep, borderRadius: 5, background: C.red, opacity: 1 - sh }} />
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
