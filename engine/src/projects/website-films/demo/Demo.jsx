import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile } from 'remotion';
import '../../../core/fonts.js';
import { C } from '../../../core/theme.js';
import { Grain } from '../../../core/components/fx.jsx';
import { ColdOpen } from '../scenes/ColdOpen.jsx';
import { EndCard } from '../scenes/EndCard.jsx';
import { Hook } from './Hook.jsx';
import { Plans } from './Plans.jsx';
import { Credits } from './Credits.jsx';
import { Roi } from './Roi.jsx';
import { Montage, INCLUDED_SHOTS } from './Bursts.jsx';
import { Checkout } from './Checkout.jsx';
import { SECTIONS, VO, bf } from './timing.js';

/**
 * SpikedAI pricing, as a straight 2D product demo: the pricing page worked by
 * a cursor (plans, team seats, annual billing, the 18%), credits and top-ups,
 * the ROI calculator, what's included, and checkout. Ruby carries the words.
 * Timeline: src/demo/cues.json (96 BPM, 60 fps).
 */
const SCENES = [
	['cold', () => <ColdOpen />],
	['hook', () => <Hook />],
	['plans', () => <Plans />],
	['credits', () => <Credits />],
	['roi', () => <Roi />],
	['included', () => <Montage shots={INCLUDED_SHOTS} start={0} />],
	['checkout', () => <Checkout />],
	['end', () => <EndCard url="spiked.ai/pricing" cutBeat={6.8} />],
];

const has = (name) => getStaticFiles().some((f) => f.name === name);

export const Demo = () => (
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
		{has('demo/score.wav') && <Audio src={staticFile('demo/score.wav')} />}
		{VO.map((line) =>
			has(`demo/vo/${line.id}.wav`) ? (
				<Sequence key={line.id} name={`vo ${line.id}`} from={bf(line.beat)}>
					<Audio src={staticFile(`demo/vo/${line.id}.wav`)} />
				</Sequence>
			) : null,
		)}
	</AbsoluteFill>
);
