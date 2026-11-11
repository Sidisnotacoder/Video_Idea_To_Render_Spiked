import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile } from 'remotion';
import '../../../core/fonts.js';
import { C } from '../../../core/theme.js';
import { Grain } from '../../../core/components/fx.jsx';
import { Plans } from '../demo/Plans.jsx';
import { Credits } from '../demo/Credits.jsx';
import { Bonus } from './Bonus.jsx';
import { RoiGraph } from './RoiGraph.jsx';
import { TimingContext } from '../demo/timing.js';
import { Opening } from './Opening.jsx';
import { Hook } from './Hook.jsx';
import { Target } from './Target.jsx';
import { Value } from './Value.jsx';
import { Compare } from './Compare.jsx';
import { Pay } from './Pay.jsx';
import { End } from '../../../core/kit/End.jsx';
import { SECTIONS, STORY_TIMING, VO, bf } from './timing.js';

/**
 * The pricing story, told by Ruby: why now (Q4, your work moves 24/7, the pre-work
 * is done), what you pay (led by the credit bonus, then plans,
 * credits, top-ups), what you get (before, during and after, every capability
 * on every plan), how it compares (published prices, and the ROI model as a
 * graph), and how to pay (Stripe or Link,
 * Google Cloud Marketplace, UPI in India, with Metronome metering underneath).
 * `named` picks the comparison's column heads: vendor names or categories.
 * Timeline: src/story/cues.json (96 BPM, 60 fps). See STORY.md.
 */
const SCENES = [
	['cold', () => <Opening />],
	['hook', () => <Hook />],
	['target', () => <Target />],
	['bonus', () => <Bonus />],
	['plans', () => <Plans />],
	['credits', () => <Credits meter="Metered in real time by Metronome" />],
	['value', () => <Value />],
	['compare', ({ named }) => <Compare named={named} />],
	['roi', () => <RoiGraph />],
	['pay', () => <Pay />],
	['end', () => <End url="spiked.ai/pricing" cutBeat={6.8} />],
];

const has = (name) => getStaticFiles().some((f) => f.name === name);

export const Story = ({ named = true }) => (
	<TimingContext.Provider value={STORY_TIMING}>
		<AbsoluteFill style={{ background: C.bg }}>
			{SCENES.map(([name, render]) => {
				const [a, b] = SECTIONS[name];
				return (
					<Sequence key={name} name={name} from={bf(a)} durationInFrames={bf(b) - bf(a)}>
						{render({ named })}
					</Sequence>
				);
			})}
			<Grain />
			{has('story/score.wav') && <Audio src={staticFile('story/score.wav')} />}
			{VO.map((line) =>
				has(`story/vo/${line.id}.wav`) ? (
					<Sequence key={line.id} name={`vo ${line.id}`} from={bf(line.beat)}>
						<Audio src={staticFile(`story/vo/${line.id}.wav`)} />
					</Sequence>
				) : null,
			)}
		</AbsoluteFill>
	</TimingContext.Provider>
);
