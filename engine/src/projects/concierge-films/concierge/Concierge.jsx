import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile } from 'remotion';
import '../../../core/fonts.js';
import { C } from '../../../core/theme.js';
import { Grain } from '../../../core/components/fx.jsx';
import { End } from '../../../core/kit/End.jsx';
import { Question } from './Question.jsx';
import { Answer } from './Answer.jsx';
import { Simple } from './Simple.jsx';
import { Collage } from './Collage.jsx';
import { SECTIONS, bf } from './timing.js';

/**
 * Digital Concierge demo: "Have a question? How do I ___?" spins and lands on
 * "see my meeting objectives", "Just ask the Concierge." opens into its answer
 * (Reference 1, its own voice), "it's as simple as that", a wall of it
 * answering everything else (both recordings, under a murmur of chatter),
 * then the football end card.
 * Timeline: src/concierge/cues.json. See CONCIERGE.md.
 */
const SCENES = [
	['hook', () => <Question />],
	['answer', () => <Answer />],
	['simple', () => <Simple />],
	['collage', () => <Collage />],
	['end', () => <End url="spiked.ai" lines={['Digital Colleagues,', 'For You.']} sub={null} cutBeat={6.8} />],
];

const has = (name) => getStaticFiles().some((f) => f.name === name);

export const Concierge = () => (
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
		{has('concierge/score.wav') && <Audio src={staticFile('concierge/score.wav')} />}
	</AbsoluteFill>
);
