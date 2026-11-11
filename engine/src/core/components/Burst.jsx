import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme.js';
import { ease } from '../anim.js';
import { SIXTEENTH } from '../grid.js';
import { Icon } from './Icon.jsx';
import { Avatar, Dot } from './ui.jsx';

/** Staccato montage: one full-frame shot per 16th note, like the reference's cut bursts. */
export const Burst = ({ shots, start, V }) => {
	const frame = useCurrentFrame();
	const i = Math.min(shots.length - 1, Math.floor((frame - start) / SIXTEENTH));
	const s = shots[i];
	const local = frame - (start + i * SIXTEENTH);
	const pop = ease(local, 0, 8, 1.1, 1);
	const size = V ? 92 : 120;
	return (
		<AbsoluteFill style={{ background: s.bg, alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans }}>
			<div style={{ transform: `scale(${pop})`, display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', gap: 36, color: s.ink, textAlign: 'center', maxWidth: V ? 940 : 1700 }}>
				{s.k === 'avatar' && (
					<>
						<Avatar initials="DR" size={V ? 240 : 260} />
						<div style={{ textAlign: V ? 'center' : 'left' }}>
							<div style={{ fontSize: size, fontWeight: 800, letterSpacing: '-0.04em', color: '#fff', lineHeight: 1 }}>Dana Ruiz</div>
							<div style={{ fontSize: size * 0.4, color: C.red, fontWeight: 600, marginTop: 12 }}>Economic buyer</div>
						</div>
					</>
				)}
				{s.k === 'join' && (
					<>
						<Img src={staticFile('logos/googlemeet.svg')} style={{ width: size * 1.3, height: size * 1.3 }} />
						<div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: size, fontWeight: 800, letterSpacing: '-0.04em' }}><Dot color={C.green} size={size * 0.3} /> {s.t}</div>
					</>
				)}
				{!s.k && (
					<>
						{s.icon && <Icon name={s.icon} size={size * 1.2} color={s.iconColor ?? s.ink} stroke={2.2} />}
						<div style={{ fontSize: s.mono ? size * 0.8 : size, fontWeight: 800, letterSpacing: s.mono ? '-0.02em' : '-0.045em', lineHeight: 1.02, fontFamily: s.mono ? FONT.mono : FONT.sans }}>{s.t}</div>
					</>
				)}
			</div>
		</AbsoluteFill>
	);
};
