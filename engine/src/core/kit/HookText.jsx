import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, monochrome } from '../theme.js';
import { out, ramp, win } from '../seconds.js';

/**
 * The hook as big two-beat type: each letter flips up in 3D, the accent line takes the
 * brand gradient and an underline sweeps beneath it, over a soft scrim on the live scene.
 * `blocks` are [{ lines, from, to, accent }] in asset seconds.
 */
const TYPE = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 128, lineHeight: 1.05, letterSpacing: '-0.045em', textAlign: 'center' };

const Letters = ({ text, t, at, accent }) => {
	let n = 0;
	return (
		<span style={{ display: 'inline-flex', flexWrap: 'wrap', justifyContent: 'center', perspective: 1300 }}>
			{text.split(' ').map((word, wi, arr) => (
				<span key={wi} style={{ display: 'inline-flex', whiteSpace: 'pre' }}>
					{(word + (wi < arr.length - 1 ? ' ' : '')).split('').map((ch, i) => {
						const k = out(t, at + n++ * 0.026, 0.55);
						return (
							<span key={i} style={{ display: 'inline-block', ...(accent ? monochrome : {}), transformOrigin: '50% 100%', transform: `translateY(${(1 - k) * 46}%) rotateX(${(1 - k) * -95}deg)`, opacity: k > 0.02 ? Math.min(1, k * 1.7) : 0 }}>
								{ch}
							</span>
						);
					})}
				</span>
			))}
		</span>
	);
};

/** `sub` rewrites a line before it is drawn (the ads use it to fill in the {name} placeholder). */
export const HookText = ({ t, p, sub = (s) => s }) => {
	const block = [...p.blocks].reverse().find((b) => t >= b.from - 0.02 && t < b.to + 0.4);
	if (!block) return null;
	const k = win(t, block.from, block.to, 0.3);
	const gone = ramp(t, block.to, 0.34);
	return (
		<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', color: C.text }}>
			<AbsoluteFill style={{ background: 'radial-gradient(64% 50% at 50% 50%, rgba(3,3,6,0.9) 0%, rgba(3,3,6,0.66) 58%, rgba(3,3,6,0) 100%)', opacity: k }} />
			<div style={{ opacity: 1 - gone, filter: `blur(${gone * 10}px)`, transform: `scale(${1 + 0.06 * gone})` }}>
				{block.lines.map((line, i) => {
					const accent = i === block.accent;
					const at = block.from + i * 0.2;
					return (
						<div key={line} style={{ ...TYPE, display: 'flex', justifyContent: 'center' }}>
							<span style={{ position: 'relative', display: 'inline-block' }}>
								<Letters text={sub(line)} t={t} at={at} accent={accent} />
								{accent && (
									<span style={{ position: 'absolute', left: 0, right: 0, bottom: -4, height: 9, borderRadius: 5, background: 'linear-gradient(90deg, #ef4444, #fb7185)', transformOrigin: '0 50%', transform: `scaleX(${out(t, at + 0.5, 0.7)})`, boxShadow: '0 0 26px rgba(239,68,68,0.7)' }} />
								)}
							</span>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};
