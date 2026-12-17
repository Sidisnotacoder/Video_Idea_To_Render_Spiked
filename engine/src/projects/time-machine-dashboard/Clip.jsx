import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import '../../core/fonts.js';
import { C, FONT } from '../../core/theme.js';
import { SMOOTH } from '../../core/anim.js';
import { DotGrid } from '../../core/kit/LogoFootball.jsx';
import { AutopilotCard, Dashboard, WIN } from '../../core/kit/Dashboard.jsx';
import { FPS } from './timing.js';

/**
 * One silent dashboard clip for the Time Machine campaign: a live call already in progress, the transcript
 * typing in, a question detected, and Ruby's Autopilot answer bringing earlier context into the call.
 * `clip` is one entry of clips.json (meeting data, answer card, camera keyframes). Pure function of the frame.
 */
const camAt = (cam, t) => {
	const at = (k) => interpolate(t, cam.map((c) => c.t), cam.map((c) => c[k]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
	return { x: at('x'), y: at('y'), z: at('z') };
};

export const Clip = ({ clip }) => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const cam = camAt(clip.camera, t);
	const st = {
		noEarlier: true,
		connect: 'live',
		liveK: 1,
		colleagueLabel: 'Ruby',
		autopilot: 1,
		userLabel: clip.user,
		presentationLabel: clip.presentation,
	};
	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<DotGrid />
			<div style={{ position: 'absolute', left: 960 - cam.x * cam.z, top: 540 - cam.y * cam.z, width: WIN.w, height: WIN.h, transformOrigin: '0 0', transform: `scale(${cam.z})` }}>
				<Dashboard t={t} st={st} meeting={clip.meeting} />
				{t >= clip.card.at && <AutopilotCard t={t} at={clip.card.at} card={clip.card} />}
			</div>
		</AbsoluteFill>
	);
};
