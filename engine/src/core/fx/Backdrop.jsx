import React from 'react';
import { AbsoluteFill } from 'remotion';

/**
 * The ads' living backdrop: a near-black base with slow red / violet / blue aurora
 * blobs, a drifting dot grid and a few thin light streaks. One instance runs under
 * every scene so the whole ad feels like one space. `t` is the asset clock (s).
 */
export const Backdrop = ({ t }) => {
	const s = Math.sin, c = Math.cos;
	const blobs = [
		`radial-gradient(1000px 760px at ${28 + 9 * s(t * 0.23)}% ${34 + 7 * c(t * 0.19)}%, rgba(239,68,68,0.24), transparent 62%)`,
		`radial-gradient(1100px 860px at ${74 + 8 * c(t * 0.17)}% ${62 + 8 * s(t * 0.21)}%, rgba(124,58,237,0.20), transparent 64%)`,
		`radial-gradient(900px 640px at ${52 + 12 * s(t * 0.13)}% 104%, rgba(37,99,235,0.16), transparent 62%)`,
	].join(',');
	return (
		<AbsoluteFill style={{ background: '#06060a' }}>
			<AbsoluteFill style={{ background: blobs }} />
			<AbsoluteFill
				style={{
					backgroundImage: 'radial-gradient(rgba(247,245,241,0.14) 1px, transparent 1px)',
					backgroundSize: '34px 34px',
					backgroundPosition: `${(t * 6) % 34}px ${(t * 3) % 34}px`,
					maskImage: 'radial-gradient(62% 62% at 50% 50%, #000 0%, transparent 82%)',
					WebkitMaskImage: 'radial-gradient(62% 62% at 50% 50%, #000 0%, transparent 82%)',
					opacity: 0.7,
				}}
			/>
			{[0, 1, 2].map((i) => {
				const x = ((t * (46 + i * 14) + i * 700) % 2600) - 340;
				return (
					<div key={i} style={{ position: 'absolute', left: x, top: -200, width: 2, height: 1500, transform: `rotate(${24 + i * 3}deg)`, transformOrigin: '0 0', background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.10), transparent)', opacity: 0.55 }} />
				);
			})}
		</AbsoluteFill>
	);
};
