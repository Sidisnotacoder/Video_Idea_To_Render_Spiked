import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { Ic, GREEN, rgba } from '../../../core/kit/Dashboard.jsx';
import { DotGrid } from '../../../core/kit/LogoFootball.jsx';
import cues from '../cues.json';
import { name, out, ramp } from '../timing.js';

/**
 * The 3-second proof slot. With a permissioned customer (`cues.proof`, not set yet)
 * it shows the proof card; otherwise the fallback: Paste. Connect. {Ruby} joins.
 */
const STEPS = [
	{ icon: 'link', label: 'Paste.' },
	{ icon: 'plug', label: 'Connect.' },
	{ icon: 'users', label: `${name} joins.` },
];

export const ProofScene = ({ t, p }) => {
	const proof = cues.proof;
	if (proof) {
		const k = out(t, p.steps[0], 0.5);
		return (
			<AbsoluteFill style={{ background: C.bg, alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, color: C.text }}>
				<DotGrid />
				<div style={{ width: 1100, padding: '44px 52px', borderRadius: 30, background: '#0b0b10', border: `1px solid ${C.line2}`, opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
					<div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.2 }}>“{proof.quote}”</div>
					<div style={{ marginTop: 26, fontSize: 24, color: C.text2 }}>{proof.person} · {proof.role}, {proof.company}</div>
					<div style={{ marginTop: 22, fontSize: 30, fontWeight: 800, ...monochrome }}>{proof.result}</div>
					<div style={{ marginTop: 10, fontSize: 16, color: C.muted }}>{proof.source}</div>
				</div>
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{ background: C.bg, alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, color: C.text }}>
			<DotGrid />
			<div style={{ display: 'flex', alignItems: 'center', gap: 56 }}>
				{STEPS.map((s, i) => {
					const k = out(t, p.steps[i], 0.45);
					const last = i === STEPS.length - 1;
					return (
						<React.Fragment key={s.label}>
							{i > 0 && <div style={{ width: 90 * ramp(t, p.steps[i], 0.4), height: 4, borderRadius: 2, background: rgba(GREEN, 0.7) }} />}
							<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.9 + 0.1 * k})` }}>
								<div style={{ width: 150, height: 150, borderRadius: 34, background: last ? 'linear-gradient(140deg, #ef4444, #7f1d1d)' : '#14141a', border: `1.5px solid ${last ? 'transparent' : C.line2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: last ? '0 0 60px rgba(239,68,68,0.5)' : 'none' }}>
									{last ? <span style={{ fontSize: 80, fontWeight: 800 }}>{name[0]}</span> : <Ic name={s.icon} size={64} color="#fca5a5" stroke={1.8} />}
								</div>
								<div style={{ fontSize: 54, fontWeight: 800, letterSpacing: '-0.03em', ...(last ? monochrome : {}) }}>{s.label}</div>
							</div>
						</React.Fragment>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};
