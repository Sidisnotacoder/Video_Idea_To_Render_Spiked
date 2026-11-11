import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { Orb } from '../../../core/fx/Orb.jsx';
import { out } from '../timing.js';

/**
 * The title card where the name appears: "Ruby, your Digital Colleague from SpikedAI". The name is kept
 * for title cards (this one and the end card); elsewhere the ads say "Digital Colleague".
 */
export const TitleCard = ({ t, p }) => {
	const k = out(t, p.at, 0.7);
	const compact = !!p.compact;
	return (
		<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, color: C.text }}>
			<AbsoluteFill style={{ background: 'radial-gradient(60% 55% at 50% 50%, rgba(3,3,6,0.88), rgba(3,3,6,0.4) 70%, rgba(3,3,6,0) 100%)' }} />
			<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: compact ? 16 : 26, opacity: k, transform: `scale(${0.92 + 0.08 * k})` }}>
				{!compact && <div style={{ marginBottom: 20 }}><Orb t={t} size={260} /></div>}
				<div style={{ fontSize: compact ? 150 : 190, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1, ...monochrome }}>Ruby</div>
				<div style={{ fontSize: compact ? 46 : 54, fontWeight: 600, color: C.text, opacity: out(t, p.at + 0.25, 0.5), transform: `translateY(${(1 - out(t, p.at + 0.25, 0.6)) * 20}px)` }}>your Digital Colleague from SpikedAI</div>
			</div>
		</AbsoluteFill>
	);
};
