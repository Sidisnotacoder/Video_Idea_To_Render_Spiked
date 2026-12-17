import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../core/theme.js';
import { SPRING, clamp01, ease, sp } from '../../core/anim.js';
import { DotGrid } from '../../core/kit/LogoFootball.jsx';
import { Ic, rgba } from '../../core/kit/Dashboard.jsx';
import { ScenarioTag } from './ScenarioTag.jsx';
import cues from './cues.json';

/**
 * The problem, as a picture (not product UI): a clock running toward the morning's first meeting, and the day's three
 * conversations stacking up beside it. The first one is minutes away and pulses red.
 */
const S = cues.scenes.countdown;
const mins = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

export const CountdownScene = () => {
	const frame = useCurrentFrame();
	const t = frame / 60;
	const m = Math.round(mins(S.from) + (mins(S.to) - mins(S.from)) * clamp01((t - S.clock[0]) / (S.clock[1] - S.clock[0])));
	const clock = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
	const left = mins('9:00') - m;
	const sweep = (t * 360) % 360;
	const pulse = 0.5 + 0.5 * Math.sin(t * 9);
	const inK = sp(frame, 0, SPRING.heavy);
	return (
		<AbsoluteFill style={{ background: C.bg, fontFamily: FONT.sans, color: C.text }}>
			<DotGrid />
			<div style={{ position: 'absolute', left: 170, top: 250, width: 580, height: 580, opacity: inK, transform: `scale(${0.9 + 0.1 * inK})` }}>
				<svg width="580" height="580" viewBox="0 0 580 580" style={{ position: 'absolute', inset: 0 }}>
					<circle cx="290" cy="290" r="270" fill={C.s1} stroke={C.line2} strokeWidth="2" />
					<circle cx="290" cy="290" r="246" fill="none" stroke={rgba(C.red, 0.85)} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(1 - left / 25) * 1546} 1546`} transform="rotate(-90 290 290)" />
					<line x1="290" y1="290" x2={290 + 210 * Math.sin((sweep * Math.PI) / 180)} y2={290 - 210 * Math.cos((sweep * Math.PI) / 180)} stroke={C.red} strokeWidth="4" strokeLinecap="round" />
					<circle cx="290" cy="290" r="10" fill={C.red} />
				</svg>
				<div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: FONT.mono, fontSize: 96, fontWeight: 700, letterSpacing: '-0.02em' }}>{clock}</div>
				<div style={{ position: 'absolute', left: 0, right: 0, top: 450, textAlign: 'center', fontSize: 32, fontWeight: 600, color: C.text2 }}>AM</div>
			</div>
			<div style={{ position: 'absolute', left: 860, top: 236, fontFamily: FONT.mono, fontSize: 32, letterSpacing: '0.24em', color: C.red, opacity: ease(t, 0.1, 0.4, 0, 1) }}>TODAY</div>
			{S.meetings.map((x, i) => {
				const k = sp(frame, Math.round(x.at * 60), SPRING.magnet);
				return (
					<div key={x.title} style={{ position: 'absolute', left: 860, top: 300 + i * 176, width: 900, height: 148, borderRadius: 24, background: C.s2, border: `1.5px solid ${x.soon ? rgba(C.red, 0.4 + 0.4 * pulse) : C.line2}`, boxShadow: x.soon ? `0 0 ${20 + 20 * pulse}px ${rgba(C.red, 0.3)}` : 'none', display: 'flex', alignItems: 'center', gap: 28, padding: '0 36px', opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 80}px)` }}>
						<div style={{ width: 76, height: 76, borderRadius: 18, background: rgba(x.soon ? C.red : C.text2, 0.14), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
							<Ic name="calendar" size={40} color={x.soon ? C.red : C.text2} />
						</div>
						<div>
							<div style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em' }}>{x.title}</div>
							<div style={{ fontSize: 32, color: C.text2, fontFamily: FONT.mono }}>{x.time}</div>
						</div>
						{x.soon && (
							<div style={{ marginLeft: 'auto', padding: '10px 22px', borderRadius: 999, background: C.red, fontSize: 32, fontWeight: 800, whiteSpace: 'nowrap' }}>in {left} min</div>
						)}
					</div>
				);
			})}
			<ScenarioTag />
		</AbsoluteFill>
	);
};
