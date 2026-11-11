import React from 'react';
import { C } from '../theme.js';

/**
 * Gooey liquid blob (blur + alpha threshold), red by default.
 * `r` is the main radius; satellites wobble around the rim so the edge reads as liquid.
 * mode="fill" paints the blob; mode="hole" paints a red frame with the blob cut out.
 */
export const Goo = ({ x, y, r, width, height, t = 0, mode = 'fill', color = C.logoRed, id = 'goo' }) => {
	const sats = Array.from({ length: 9 }, (_, i) => {
		const a = (i / 9) * Math.PI * 2 + t * 0.06 + i;
		const d = r * (0.82 + 0.16 * Math.sin(t * 0.21 + i * 1.7));
		return { cx: x + Math.cos(a) * d, cy: y + Math.sin(a) * d, r: r * (0.28 + 0.08 * Math.sin(t * 0.17 + i)) + 6 };
	});
	const blobs = (
		<g filter={`url(#${id}-f)`}>
			<circle cx={x} cy={y} r={Math.max(0, r)} fill={mode === 'fill' ? color : 'black'} />
			{sats.map((s, i) => <circle key={i} cx={s.cx} cy={s.cy} r={Math.max(0, s.r)} fill={mode === 'fill' ? color : 'black'} />)}
		</g>
	);
	return (
		<svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0, zIndex: 60 }}>
			<defs>
				<filter id={`${id}-f`} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur in="SourceGraphic" stdDeviation="16" result="b" />
					<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11" />
				</filter>
				{mode === 'hole' && (
					<mask id={`${id}-m`}>
						<rect width={width} height={height} fill="white" />
						{blobs}
					</mask>
				)}
			</defs>
			{mode === 'fill' ? blobs : <rect width={width} height={height} fill={color} mask={`url(#${id}-m)`} />}
		</svg>
	);
};
