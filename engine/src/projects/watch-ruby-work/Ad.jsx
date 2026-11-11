import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import '../../core/fonts.js';
import { C } from '../../core/theme.js';
import { Grain } from '../../core/components/fx.jsx';
import { Captions } from './Captions.jsx';
import { Backdrop } from '../../core/fx/Backdrop.jsx';
import { ASSETS, FPS, ramp, sf, sub } from './timing.js';
import { HookText } from '../../core/kit/HookText.jsx';
import { WeekScene } from './scenes/WeekScene.jsx';
import { MeetingScene } from './scenes/MeetingScene.jsx';
import { DealScene } from './scenes/Deal.jsx';
import { ActionScene } from './scenes/ActionScene.jsx';
import { SummaryScene } from './scenes/SummaryScene.jsx';
import { ProofScene } from './scenes/ProofScene.jsx';
import { EndBump, EndCard } from './scenes/EndCard.jsx';

/**
 * One ad, built from shared scenes over one living backdrop. cues.json -> assets.<key> (written by
 * scripts/gen-ad-cues.py) lists the segments (scene, from, to in seconds, props), the voice
 * lines and the foley. Scenes get `t`, the asset clock in seconds, so their props are in asset
 * time. Between scenes the camera whips: the outgoing scene pushes away blurred as the next
 * pushes in; every scene also drifts slowly forward while it plays.
 */
const AdHook = (props) => <HookText {...props} sub={sub} />;
const SCENES = { hook: AdHook, week: WeekScene, meeting: MeetingScene, deal: DealScene, action: ActionScene, summary: SummaryScene, proof: ProofScene, end: EndCard, bump: EndBump };
const MOTION = {
	hook: { tin: 0, tout: 0, push: 0 },
	summary: { tin: 0, tout: 0.15, push: 0 },
	end: { tin: 0, tout: 0, push: 0 },
	bump: { tin: 0.08, tout: 0, push: 0 },
	default: { tin: 0.42, tout: 0.42, push: 0.045 },
};

const has = (file) => getStaticFiles().some((f) => f.name === file);

const Segment = ({ seg }) => {
	const frame = useCurrentFrame();
	const Scene = SCENES[seg.scene];
	const m = { ...(MOTION[seg.scene] ?? MOTION.default), ...(seg.p.tin !== undefined ? { tin: seg.p.tin } : {}) };
	const local = frame / FPS, dur = seg.to - seg.from;
	const enter = m.tin > 0.02 ? ramp(local, 0, m.tin) : 1;
	const exit = m.tout > 0 ? ramp(local, dur - m.tout, m.tout) : 0;
	const ease = (k) => 1 - Math.pow(1 - k, 3);
	const e = ease(enter), x = (1 - e) * 110 - exit * exit * 110;
	const blur = (1 - e) * 14 + exit * 8;
	const scale = 1 + (1 - e) * 0.035 + exit * 0.05 + m.push * (local / dur);
	return (
		<AbsoluteFill style={{ opacity: e * (1 - exit * exit), transform: `translateX(${x}px) scale(${scale})`, transformOrigin: '50% 50%', filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
			<Scene t={seg.from + local} from={seg.from} p={seg.p} />
		</AbsoluteFill>
	);
};

const Layer = ({ asset }) => {
	const frame = useCurrentFrame();
	return (
		<>
			<Backdrop t={frame / FPS} />
		</>
	);
};

const Clock = ({ asset }) => {
	const frame = useCurrentFrame();
	return <Captions asset={asset} t={frame / FPS} />;
};

export const Ad = ({ asset }) => {
	const spec = ASSETS[asset];
	return (
		<AbsoluteFill style={{ background: C.bg }}>
			<Layer asset={asset} />
			{spec.segments.map((seg, i) => (
				<Sequence key={i} name={seg.scene} from={sf(seg.from)} durationInFrames={sf(seg.to) - sf(seg.from)}>
					<Segment seg={seg} />
				</Sequence>
			))}
			<Clock asset={asset} />
			<Grain />
			{has(`ads/score-${asset}.wav`) && <Audio src={staticFile(`ads/score-${asset}.wav`)} />}
			{spec.vo.map(([id, at]) => has(`ads/vo/${id}.wav`) && (
				<Sequence key={`${id}-${at}`} from={sf(at)}>
					<Audio src={staticFile(`ads/vo/${id}.wav`)} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
