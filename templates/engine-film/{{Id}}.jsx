import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import '../../core/fonts.js';
import { C, FONT, monochrome } from '../../core/theme.js';
import { Grain } from '../../core/components/fx.jsx';
import { Backdrop } from '../../core/fx/Backdrop.jsx';
import { End } from '../../core/kit/End.jsx';
import { FPS, sectionFrom, sectionLength } from './timing.js';

/**
 * {{title}}. Each section in cues.json -> sections becomes a <Sequence> placed on the beat grid (sectionFrom /
 * sectionLength). Replace the placeholder 'hook' section with real scenes; build them from core/ (theme, anim, fx,
 * kit) and keep every scene a function of the frame, so any frame can be rendered alone (`svf stills`).
 */
const has = (name) => getStaticFiles().some((f) => f.name === name);

const Hook = () => (
	<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, color: C.text }}>
		<div style={{ fontSize: 120, fontWeight: 800, letterSpacing: '-0.045em', textAlign: 'center', ...monochrome }}>Your idea<br />goes here.</div>
	</AbsoluteFill>
);

export const {{Id}} = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{ background: C.bg }}>
			<Backdrop t={frame / FPS} />
			<Sequence name="hook" from={sectionFrom('hook')} durationInFrames={sectionLength('hook')}>
				<Hook />
			</Sequence>
			<Sequence name="end" from={sectionFrom('end')} durationInFrames={sectionLength('end')}>
				<End url="spiked.ai" lines={['YOUR LINE', 'GOES HERE.']} sub="" cutBeat={999} />
			</Sequence>
			<Grain />
			{has('{{namespace}}/score.wav') && <Audio src={staticFile('{{namespace}}/score.wav')} />}
		</AbsoluteFill>
	);
};
