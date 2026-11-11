import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { Ic, GREEN, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import cues from '../cues.json';
import { glass } from '../../../core/fx/glass.js';
import { out, ramp } from '../timing.js';

/**
 * The payoff card: the ten blocks converge (WeekScene flies them in) and one card lands,
 * "One summary across the week", with its columns filling in.
 */
const S = cues.summary;

export const SummaryScene = ({ t, p }) => {
	const k = out(t, p.open, 0.7);
	const ring = ramp(t, p.open, 0.9);
	return (
		<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, color: C.text }}>
			<AbsoluteFill style={{ background: 'radial-gradient(60% 50% at 50% 46%, rgba(3,3,6,0.7), rgba(3,3,6,0) 100%)', opacity: k }} />
			{/* the shockwave as the blocks land */}
			<div style={{ position: 'absolute', left: 960 - 330 * ring - 4, top: 450 - 330 * ring - 4, width: 660 * ring, height: 660 * ring, borderRadius: '50%', border: `3px solid ${rgba(RED, 0.8)}`, opacity: (1 - ring) * 0.8 }} />
			<div style={{ marginTop: -40, width: 1260, padding: '42px 50px 46px', ...glass({ borderRadius: 34, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), 0 60px 130px rgba(0,0,0,0.75), 0 0 ${90 * k}px rgba(239,68,68,0.22)` }), opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 40 - 20}px) scale(${0.9 + 0.1 * k})` }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
					<div style={{ width: 60, height: 60, borderRadius: 16, background: 'linear-gradient(140deg, #ef4444, #9f1239)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 10px 30px ${rgba(RED, 0.5)}` }}><Ic name="layers" size={30} color="#fff" /></div>
					<div style={{ fontSize: 58, fontWeight: 800, letterSpacing: '-0.035em', ...monochrome }}>{S.title}</div>
					<span style={{ marginLeft: 'auto', padding: '9px 20px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.55)}`, color: '#4ade80', fontSize: 23, fontWeight: 700 }}>10 meetings</span>
				</div>
				<div style={{ marginTop: 34, display: 'flex', gap: 30 }}>
					{S.columns.map(([head, items], i) => {
						const c = out(t, p.open + 0.3 + i * 0.16, 0.55);
						return (
							<div key={head} style={{ flex: 1, opacity: c, transform: `translateY(${(1 - c) * 22}px)` }}>
								<div style={{ fontSize: 19, fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: C.text2, paddingBottom: 14, borderBottom: `1px solid ${C.line2}` }}>{head}</div>
								{items.map((it, j) => (
									<div key={it} style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 14, fontSize: 29, fontWeight: 600, opacity: out(t, p.open + 0.5 + i * 0.16 + j * 0.12, 0.4), transform: `translateX(${(1 - out(t, p.open + 0.5 + i * 0.16 + j * 0.12, 0.4)) * 16}px)` }}>
										<span style={{ width: 11, height: 11, borderRadius: '50%', background: RED, boxShadow: `0 0 12px ${rgba(RED, 0.7)}`, flexShrink: 0 }} /> {it}
									</div>
								))}
							</div>
						);
					})}
				</div>
			</div>
		</AbsoluteFill>
	);
};
