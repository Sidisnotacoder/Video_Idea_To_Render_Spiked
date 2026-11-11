import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile } from 'remotion';
import '../../../core/fonts.js';
import { C } from '../../../core/theme.js';
import { Grain } from '../../../core/components/fx.jsx';
import { End } from '../../../core/kit/End.jsx';
import { Hook } from './Hook.jsx';
import { Stage } from './Stage.jsx';
import { Warped } from './Warped.jsx';
import { SECTIONS, SHORT_SECTIONS, bf } from './timing.js';

/**
 * Join Guide: how SpikedAI gets into a conversation. The Knowledge Agent and
 * Salesforce first, then three ways in: paste a link and Connect Twin, let
 * the calendar invite it, or In-Person Mode with the desktop app. Same rebuilt
 * dashboard as the Concierge Guide. Timeline: src/join/cues.json. See JOIN.md.
 */
const scenes = (short) => [
	['hook', () => <Hook />],
	['stage', () => (short ? <Warped><Stage spotlight /></Warped> : <Stage />)],
	['end', () => <End url="spiked.ai" lines={['Digital Colleagues,', 'For You.']} sub={null} cutBeat={6.8} />],
];

const has = (name) => getStaticFiles().some((f) => f.name === name);

/** `short`: the faster cut with the mild spotlight (JoinGuideShort). */
export const Join = ({ short = false }) => {
	const sections = short ? SHORT_SECTIONS : SECTIONS;
	const score = short ? 'join/score-short.wav' : 'join/score.wav';
	return (
		<AbsoluteFill style={{ background: C.bg }}>
			{scenes(short).map(([name, render]) => {
				const [a, b] = sections[name];
				return (
					<Sequence key={name} name={name} from={bf(a)} durationInFrames={bf(b) - bf(a)}>
						{render()}
					</Sequence>
				);
			})}
			<Grain />
			{has(score) && <Audio src={staticFile(score)} />}
		</AbsoluteFill>
	);
};
