import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import '../../core/fonts.js';
import { C } from '../../core/theme.js';
import { ease } from '../../core/anim.js';
import { Grain } from '../../core/components/fx.jsx';
import { End } from '../../core/kit/End.jsx';
import cues from './cues.json';
import { FlashCard } from './FlashCard.jsx';
import { StageScene } from './StageScene.jsx';
import { CollageScene } from './CollageScene.jsx';
import { sectionFrom, sectionLength } from './timing.js';

/**
 * Ask for the whiteboard (30 s, no voice). "Can't visualize it? Why not whiteboard it?", then one take from the dashboard
 * into the call: you ask Ruby for the Q4 numbers on the whiteboard and the card lands; card 02 ("Not what you had in
 * mind? Just ask.") cuts to the same call, the share flipping through card after card on the beat. Then a bento wall of
 * every card the whiteboard draws, and "Visualize it. Whiteboard it." shrinking into the logo sting.
 */
const has = (name) => getStaticFiles().some((f) => f.name === name);
const CARDS = cues.cards;

const Card = ({ name, exit = true }) => (
	<Sequence name={name} from={sectionFrom(name)} durationInFrames={sectionLength(name)}>
		<FlashCard card={CARDS[name]} len={sectionLength(name)} exit={exit} size={name === 'card1' ? 110 : 124} />
	</Sequence>
);

const StageIn = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{ opacity: ease(frame, 0, 14, 0, 1) }}>
			<StageScene />
		</AbsoluteFill>
	);
};

export const Whiteboard = () => {
	const endFrom = sectionFrom('end');
	const endLen = sectionLength('end');
	const sting = Math.round(CARDS.end.sting * 60);
	return (
		<AbsoluteFill style={{ background: C.bg }}>
			<Sequence name="stage" from={sectionFrom('stage')} durationInFrames={sectionLength('stage')}>
				<StageIn />
			</Sequence>
			<Sequence name="collage" from={sectionFrom('collage')} durationInFrames={sectionLength('collage')}>
				<CollageScene />
			</Sequence>
			<Card name="card1" />
			<Card name="card2" />
			<Sequence name="end-sting" from={endFrom + sting} durationInFrames={endLen - sting}>
				<End url="spiked.ai" lines={[]} sub={null} cutBeat={999} />
			</Sequence>
			<Sequence name="end" from={endFrom} durationInFrames={endLen}>
				<FlashCard card={CARDS.end} len={endLen} exit={false} />
			</Sequence>
			<Grain />
			{has('whiteboard/score.wav') && <Audio src={staticFile('whiteboard/score.wav')} />}
		</AbsoluteFill>
	);
};
