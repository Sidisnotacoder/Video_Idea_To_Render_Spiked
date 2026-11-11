import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { EXPO_OUT, ease } from '../../../core/anim.js';
import { Icon } from '../../../core/components/Icon.jsx';
import { Mark } from '../../../core/components/Logo.jsx';
import { FPB } from './timing.js';

/**
 * Staccato montage: hard cuts on 8th and 16th notes, each shot whipping in
 * with directional blur and an overshoot pop. The words are the voiceover's
 * keywords, one per shot; the voice carries the sentence.
 */
const D = C.bg;
const CR = C.cream;
const R = C.logoRed;

/** "Every capability comes with every plan." 6 beats: 10 eighth-note shots, then 16ths. */
export const INCLUDED_SHOTS = [
	{ len: 0.5, bg: CR, img: 'logos/googlemeet.svg' },
	{ len: 0.5, bg: D, img: 'logos/teams.png' },
	{ len: 0.5, bg: CR, img: 'logos/zoom.png' },
	{ len: 0.5, bg: R, icon: 'users', t: 'In person', ink: '#fff' },
	{ len: 0.5, bg: D, icon: 'clipboard', t: 'Briefing ready', ink: '#fff', iconColor: C.green },
	{ len: 0.5, bg: CR, icon: 'pen', t: 'Live notes', ink: C.ink, iconColor: C.red },
	{ len: 0.5, bg: D, icon: 'play', t: 'Deal simulation', ink: '#fff', iconColor: C.red },
	{ len: 0.5, bg: R, icon: 'file', t: 'Proposal drafted', ink: '#fff' },
	{ len: 0.5, bg: CR, img: 'logos/hubspot.png', t: 'Synced', ink: C.ink },
	{ len: 0.5, bg: D, icon: 'shieldCheck', t: 'Sources shown', ink: '#fff', iconColor: C.green },
	{ len: 0.25, bg: R, mark: true, markColor: C.bg },
	{ len: 0.25, bg: D, mark: true },
	{ len: 0.25, bg: CR, mark: true },
	{ len: 0.25, bg: D, mark: true },
];

export const Montage = ({ shots, start }) => {
	const frame = useCurrentFrame();
	let at = start;
	let shot = shots[0];
	let local = 0;
	let idx = 0;
	for (let k = 0; k < shots.length; k++) {
		const len = shots[k].len * FPB;
		if (frame >= at && frame < at + len) {
			shot = shots[k];
			local = frame - at;
			idx = k;
			break;
		}
		at += len;
	}
	const dir = idx % 2 ? -1 : 1;
	const whip = ease(local, 0, 6, 1, 0, EXPO_OUT);
	const pop = ease(local, 0, 10, 1.14, 1, EXPO_OUT);
	const size = shot.big ? 220 : 120;
	return (
		<AbsoluteFill style={{ background: shot.bg, alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, overflow: 'hidden' }}>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 40,
					color: shot.ink,
					transform: `translateX(${whip * 180 * dir}px) scale(${pop}) skewX(${whip * -8 * dir}deg)`,
					filter: whip > 0.05 ? `blur(${whip * 14}px)` : undefined,
				}}
			>
				{shot.mark && <Mark size={300} color={shot.markColor} />}
				{shot.img && <Img src={staticFile(shot.img)} style={{ height: shot.t ? 150 : 260, width: 'auto', objectFit: 'contain' }} />}
				{shot.icon && <Icon name={shot.icon} size={150} color={shot.iconColor ?? shot.ink} stroke={2.2} />}
				{shot.t && <div style={{ fontSize: size, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1, whiteSpace: 'nowrap' }}>{shot.t}</div>}
			</div>
		</AbsoluteFill>
	);
};
