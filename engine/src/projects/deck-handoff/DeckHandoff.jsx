import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import '../../core/fonts.js';
import { C } from '../../core/theme.js';
import { ease } from '../../core/anim.js';
import { Grain } from '../../core/components/fx.jsx';
import { End } from '../../core/kit/End.jsx';
import cues from './cues.json';
import { FlashCard } from './FlashCard.jsx';
import { Stage } from './Stage.jsx';
import { sectionFrom, sectionLength } from './timing.js';

/**
 * Deck handoff (40 s, no voice). Hook card, then "01 Upload it." and one continuous dashboard take (Stage) that the
 * "02" and "03" cards cut into; the end card "Late deck? Handled." shrinks into the top third as the logo sting lands.
 */
const has = (name) => getStaticFiles().some((f) => f.name === name);
const CARDS = cues.cards;

const Card = ({ name, exit = true }) => (
	<Sequence name={name} from={sectionFrom(name)} durationInFrames={sectionLength(name)}>
		<FlashCard card={CARDS[name]} len={sectionLength(name)} exit={exit} />
	</Sequence>
);

const StageIn = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{ opacity: ease(frame, 0, 14, 0, 1) }}>
			<Stage />
		</AbsoluteFill>
	);
};

export const DeckHandoff = () => {
	const endFrom = sectionFrom('end');
	const endLen = sectionLength('end');
	const sting = Math.round(CARDS.end.sting * 60);
	return (
		<AbsoluteFill style={{ background: C.bg }}>
			<Sequence name="stage" from={sectionFrom('stage')} durationInFrames={sectionLength('stage')}>
				<StageIn />
			</Sequence>
			<Card name="hook" />
			<Card name="card1" />
			<Card name="card2" />
			<Card name="card3" />
			<Sequence name="end-sting" from={endFrom + sting} durationInFrames={endLen - sting}>
				<End url="spiked.ai" lines={['Digital Colleagues,', 'For You.']} sub={null} cutBeat={999} />
			</Sequence>
			<Sequence name="end" from={endFrom} durationInFrames={endLen}>
				<FlashCard card={CARDS.end} len={endLen} exit={false} />
			</Sequence>
			<Grain />
			{has('deck-handoff/score.wav') && <Audio src={staticFile('deck-handoff/score.wav')} />}
		</AbsoluteFill>
	);
};
