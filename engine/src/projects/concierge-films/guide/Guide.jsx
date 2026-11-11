import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile } from 'remotion';
import '../../../core/fonts.js';
import { C } from '../../../core/theme.js';
import { Grain } from '../../../core/components/fx.jsx';
import { End } from '../../../core/kit/End.jsx';
import { Hook } from './Hook.jsx';
import { Stage } from './Stage.jsx';
import { SECTIONS, bf } from './timing.js';

/**
 * Concierge Guide: how to find any feature by asking the Digital Concierge.
 * A rebuilt, live dashboard (a dummy meeting runs throughout); the Concierge
 * answers "meeting objectives" and "Autopilot" in its own voice while the UI
 * acts out each step, then two more features in text; "Any feature. Just
 * ask."; the football end card. Timeline: src/guide/cues.json. See GUIDE.md.
 */
const SCENES = [
	['hook', () => <Hook />],
	['stage', () => <Stage />],
	['end', () => <End url="spiked.ai" lines={['Digital Colleagues,', 'For You.']} sub={null} cutBeat={6.8} />],
];

const has = (name) => getStaticFiles().some((f) => f.name === name);

export const Guide = () => (
	<AbsoluteFill style={{ background: C.bg }}>
		{SCENES.map(([name, render]) => {
			const [a, b] = SECTIONS[name];
			return (
				<Sequence key={name} name={name} from={bf(a)} durationInFrames={bf(b) - bf(a)}>
					{render()}
				</Sequence>
			);
		})}
		<Grain />
		{has('guide/score.wav') && <Audio src={staticFile('guide/score.wav')} />}
	</AbsoluteFill>
);
