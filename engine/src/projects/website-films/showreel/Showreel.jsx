import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import '../../../core/fonts.js';
import { C } from '../../../core/theme.js';
import { SECTIONS, bf } from './timing.js';
import { Grain } from '../../../core/components/fx.jsx';
import { ColdOpen } from '../scenes/ColdOpen.jsx';
import { Hook } from '../scenes/Hook.jsx';
import { Before } from '../scenes/Before.jsx';
import { During } from '../scenes/During.jsx';
import { After } from '../scenes/After.jsx';
import { Blitz } from '../scenes/Blitz.jsx';
import { Loop } from '../scenes/Loop.jsx';
import { Proof } from '../scenes/Proof.jsx';
import { EndCard } from '../scenes/EndCard.jsx';

const SCENES = [
	['cold', ColdOpen],
	['hook', Hook],
	['before', Before],
	['during', During],
	['after', After],
	['blitz', Blitz],
	['loop', Loop],
	['proof', Proof],
	['end', EndCard],
];

export const Showreel = () => (
	<AbsoluteFill style={{ background: C.bg }}>
		{SCENES.map(([name, Scene]) => {
			const [a, b] = SECTIONS[name];
			return (
				<Sequence key={name} name={name} from={bf(a)} durationInFrames={bf(b) - bf(a)}>
					<Scene />
				</Sequence>
			);
		})}
		<Grain />
		<Audio src={staticFile('soundtrack.wav')} />
	</AbsoluteFill>
);
