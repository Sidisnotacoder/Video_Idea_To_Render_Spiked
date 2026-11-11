import React from 'react';
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import './fonts.js';
import { C } from './theme.js';
import { Grain } from './components/fx.jsx';
import { Backdrop } from './fx/Backdrop.jsx';
import { FPS, ramp, sf } from './seconds.js';

/**
 * The shared composition for second-timed campaign ads. `makeCampaign` returns a Remotion component
 * `({ asset }) => ...` that plays one asset of a project's cues.json:
 *
 *   cues.assets.<asset> = { dur, segments: [{ scene, from, to, p }], vo: [[lineId, startSeconds]], score?, ... }
 *
 * Each segment is a scene (looked up in `scenes`) shown over a living backdrop for [from, to) seconds; the scene
 * gets `t` (the asset clock in seconds), `from` and its props `p`. Between scenes the camera whips: the outgoing
 * scene pushes away blurred as the next pushes in, and every scene drifts slowly forward while it plays
 * (tuned per scene in `motion`: tin/tout are the whip durations in seconds, push the drift).
 * Captions, film grain, the score and one <Audio> per voice line are added automatically; audio is only
 * played if the file exists, so an asset renders (silently) before its voice and score are generated.
 *
 *   export const MyAd = makeCampaign({ assets: ASSETS, scenes: SCENES, motion: MOTION, namespace: 'my-ad', Captions });
 *
 * `namespace` is the folder under engine/public that holds the project's generated audio:
 *   <namespace>/vo/<lineId>.wav   and   <namespace>/score-<asset>.wav (or the cue sheet's `score` path).
 */
const DEFAULT_MOTION = {
	hook: { tin: 0, tout: 0, push: 0 },
	end: { tin: 0, tout: 0, push: 0 },
	bump: { tin: 0.08, tout: 0, push: 0 },
	default: { tin: 0.42, tout: 0.42, push: 0.04 },
};
const has = (file) => getStaticFiles().some((f) => f.name === file);

export const makeCampaign = ({ assets, scenes, motion = {}, namespace, Captions }) => {
	const MOTION = { ...DEFAULT_MOTION, ...motion };

	const Segment = ({ seg }) => {
		const frame = useCurrentFrame();
		const Scene = scenes[seg.scene];
		if (!Scene) throw new Error(`cues.json uses scene "${seg.scene}" but this project registers: ${Object.keys(scenes).join(', ')}`);
		const m = { ...(MOTION[seg.scene] ?? MOTION.default), ...(seg.p.tin !== undefined ? { tin: seg.p.tin } : {}) };
		const local = frame / FPS;
		const dur = seg.to - seg.from;
		const enter = m.tin > 0.02 ? ramp(local, 0, m.tin) : 1;
		const exit = m.tout > 0 ? ramp(local, dur - m.tout, m.tout) : 0;
		const e = 1 - Math.pow(1 - enter, 3);
		const x = (1 - e) * 110 - exit * exit * 110;
		const blur = (1 - e) * 14 + exit * 8;
		const scale = 1 + (1 - e) * 0.035 + exit * 0.05 + m.push * (local / dur);
		return (
			<AbsoluteFill style={{ opacity: e * (1 - exit * exit), transform: `translateX(${x}px) scale(${scale})`, transformOrigin: '50% 50%', filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
				<Scene t={seg.from + local} from={seg.from} p={seg.p} />
			</AbsoluteFill>
		);
	};

	const Bed = () => <Backdrop t={useCurrentFrame() / FPS} />;
	const Subs = ({ asset }) => (Captions ? <Captions asset={asset} t={useCurrentFrame() / FPS} /> : null);

	return function Campaign({ asset }) {
		const spec = assets[asset];
		const score = spec.score ?? `${namespace}/score-${asset}.wav`;
		return (
			<AbsoluteFill style={{ background: C.bg }}>
				<Bed />
				{spec.segments.map((seg, i) => (
					<Sequence key={i} name={seg.scene} from={sf(seg.from)} durationInFrames={sf(seg.to) - sf(seg.from)}>
						<Segment seg={seg} />
					</Sequence>
				))}
				<Subs asset={asset} />
				<Grain />
				{has(score) && <Audio src={staticFile(score)} />}
				{spec.vo.map(([id, at]) => has(`${namespace}/vo/${id}.wav`) && (
					<Sequence key={`${id}-${at}`} from={sf(at)}>
						<Audio src={staticFile(`${namespace}/vo/${id}.wav`)} />
					</Sequence>
				))}
			</AbsoluteFill>
		);
	};
};
