import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import '../../core/fonts.js';
import { C } from '../../core/theme.js';
import { ease } from '../../core/anim.js';
import { Grain } from '../../core/components/fx.jsx';
import { End } from '../../core/kit/End.jsx';
import cues from './cues.json';
import { FlashCard } from './FlashCard.jsx';
import { CountdownScene } from './CountdownScene.jsx';
import { ResearchScene } from './ResearchScene.jsx';
import { PrimeScene } from './PrimeScene.jsx';
import { RehearseScene } from './RehearseScene.jsx';
import { CallScene } from './CallScene.jsx';
import { sectionFrom, sectionLength } from './timing.js';

/**
 * Last-minute prep (43.75 s, no voice). The analogy (hook), the morning's meetings closing in, then four steps, each a
 * flash card and a screen: 01 Research it (Research Agent), 02 Prepare your Colleague (deck + Meeting Objectives), 03 Rehearse it
 * (Deal Simulator), 04 Bring it in (Summon Colleague; Ruby answers when asked). The turn card closes the analogy and
 * "Last-minute doesn't have to mean underprepared." shrinks into the logo sting. `variant` picks the hook/turn copy.
 */
const has = (name) => getStaticFiles().some((f) => f.name === name);

const FadeIn = ({ children }) => {
	const frame = useCurrentFrame();
	return <AbsoluteFill style={{ opacity: ease(frame, 0, 10, 0, 1) }}>{children}</AbsoluteFill>;
};

const SCENES = [
	['countdown', CountdownScene],
	['research', ResearchScene],
	['prime', PrimeScene],
	['rehearse', RehearseScene],
	['call', CallScene],
];

export const LastMinutePrep = ({ variant = 'b' }) => {
	const cards = { ...cues.cards.shared, ...cues.cards[variant] };
	const endFrom = sectionFrom('end');
	const endLen = sectionLength('end');
	const sting = Math.round(cards.end.sting * 60);
	return (
		<AbsoluteFill style={{ background: C.bg }}>
			{SCENES.map(([name, Scene]) => (
				<Sequence key={name} name={name} from={sectionFrom(name)} durationInFrames={sectionLength(name)}>
					<FadeIn><Scene /></FadeIn>
				</Sequence>
			))}
			{['hook', 'card1', 'card2', 'card3', 'card4', 'turn'].map((name) => (
				<Sequence key={name} name={name} from={sectionFrom(name)} durationInFrames={sectionLength(name)}>
					<FlashCard card={cards[name]} len={sectionLength(name)} />
				</Sequence>
			))}
			<Sequence name="end-sting" from={endFrom + sting} durationInFrames={endLen - sting}>
				<End url="spiked.ai" lines={[]} sub={null} cutBeat={999} />
			</Sequence>
			<Sequence name="end" from={endFrom} durationInFrames={endLen}>
				<FlashCard card={cards.end} len={endLen} exit={false} />
			</Sequence>
			<Grain />
			{has('last-minute-prep/score.wav') && <Audio src={staticFile('last-minute-prep/score.wav')} />}
		</AbsoluteFill>
	);
};
