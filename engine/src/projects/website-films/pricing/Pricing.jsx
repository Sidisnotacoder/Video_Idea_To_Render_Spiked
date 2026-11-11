import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile } from 'remotion';
import '../../../core/fonts.js';
import { C } from '../../../core/theme.js';
import { Grain } from '../../../core/components/fx.jsx';
import { ColdOpen } from '../scenes/ColdOpen.jsx';
import { Before } from '../scenes/Before.jsx';
import { During } from '../scenes/During.jsx';
import { After } from '../scenes/After.jsx';
import { EndCard } from '../scenes/EndCard.jsx';
import { CreditMeter } from './CreditMeter.jsx';
import { Studio } from './Studio.jsx';
import { SECTIONS, VO, bf } from './timing.js';

/**
 * SpikedAI pricing film. One deal, one day: the showreel's before / during /
 * after with a live credit meter riding along, then the meter becomes a glass
 * monolith and the price lands as the punchline. Ruby (Chirp3-HD Kore) carries
 * the story; on screen there are only numbers and a word or two.
 *
 * Timeline: src/pricing/cues.json (96 BPM, 60 fps).
 */
const SCENES = [
	['cold', () => <ColdOpen />],
	['before', () => <Before />],
	// the listening waveform follows this film's own score, not the showreel's
	['during', () => <During answer="land" audio="pricing/score.wav" audioOffset={bf(SECTIONS.during[0])} />],
	['after', () => <After wipe={false} />],
	['studio', () => <Studio />],
	['end', () => <EndCard url="spiked.ai/pricing" cutBeat={6.8} />],
];

const has = (name) => getStaticFiles().some((f) => f.name === name);

export const Pricing = () => (
	<AbsoluteFill style={{ background: C.bg }}>
		{SCENES.map(([name, render]) => {
			const [a, b] = SECTIONS[name];
			return (
				<Sequence key={name} name={name} from={bf(a)} durationInFrames={bf(b) - bf(a)}>
					{render()}
				</Sequence>
			);
		})}
		<CreditMeter />
		<Grain />
		{has('pricing/score.wav') && <Audio src={staticFile('pricing/score.wav')} />}
		{VO.map((line) =>
			has(`pricing/vo/${line.id}.wav`) ? (
				<Sequence key={line.id} name={`vo ${line.id}`} from={bf(line.beat)}>
					<Audio src={staticFile(`pricing/vo/${line.id}.wav`)} />
				</Sequence>
			) : null,
		)}
	</AbsoluteFill>
);
