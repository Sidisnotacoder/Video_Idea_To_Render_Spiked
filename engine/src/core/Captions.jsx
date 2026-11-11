import React from 'react';
import { C, FONT } from './theme.js';
import { ramp } from './seconds.js';

/**
 * Burned-in captions, one source for the video and the SRT. `makeCaptions` binds the project's data:
 *
 *   const { Captions, captionsFor } = makeCaptions({ assets: ASSETS, lines: lines.lines, voIndex });
 *
 * Every spoken line of an asset (cues.json -> assets.<key>.vo) is captioned unless lines.json marks it
 * `cap: false` (its words are already on screen as the hook, a tag, the title card or the end card).
 * A caption shows from its cue until the line has finished (vo-index.json) plus 0.15 s.
 */
export const makeCaptions = ({ assets, lines, voIndex }) => {
	const captionsFor = (key) =>
		assets[key].vo
			.filter(([id]) => lines[id].cap !== false)
			.map(([id, at]) => ({ id, from: at, to: at + (voIndex[id] ?? 2) + 0.15, text: lines[id].text }));

	const Captions = ({ asset, t }) => {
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

	return { Captions, captionsFor };
};
