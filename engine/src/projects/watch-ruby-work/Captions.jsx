import React from 'react';
import { C, FONT } from '../../core/theme.js';
import lines from './lines.json';
import voIndex from './vo-index.json';
import { ASSETS, ramp, sub } from './timing.js';

/**
 * Burned-in captions: one source for the video and the SRT. Every spoken line of an
 * asset (cues.json -> assets.<key>.vo) is captioned unless lines.json marks it
 * `cap: false` (its words are already on screen as the hook or the end card).
 */
export const captionsFor = (key) =>
	ASSETS[key].vo
		.filter(([id]) => lines.lines[id].cap !== false)
		.map(([id, at]) => ({ id, from: at, to: at + (voIndex[id] ?? 2) + 0.15, text: sub(lines.lines[id].text) }));

export const Captions = ({ asset, t }) => {
	const cap = captionsFor(asset).find((c) => t >= c.from - 0.05 && t < c.to);
	if (!cap) return null;
	const k = ramp(t, cap.from, 0.12) * (1 - ramp(t, cap.to - 0.12, 0.12));
	return (
		<div style={{ position: 'absolute', left: 0, right: 0, bottom: 62, display: 'flex', justifyContent: 'center', opacity: k, zIndex: 30 }}>
			<div style={{ maxWidth: 1360, textWrap: 'balance', padding: '16px 34px', borderRadius: 18, background: 'rgba(0,0,0,0.78)', border: `1px solid ${C.line}`, fontFamily: FONT.sans, fontSize: 44, fontWeight: 700, lineHeight: 1.22, textAlign: 'center', color: C.text }}>
				{cap.text}
			</div>
		</div>
	);
};
