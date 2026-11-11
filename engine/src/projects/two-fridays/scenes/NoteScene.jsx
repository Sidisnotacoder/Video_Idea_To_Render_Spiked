import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, rgba } from '../../../core/kit/Dashboard.jsx';
import { glass } from '../../../core/fx/glass.js';
import { out, ramp } from '../timing.js';
import { DayTag, ScenarioTag } from './common.jsx';

/**
 * After the call: the meeting summary (saved automatically) lists what was decided and the action
 * item, with the review date. A DRAFT mock-up of the product's summary: the final version comes from
 * the capture (03-creative/capture-plan.md) and shows the deadline only if the real summary lists it.
 */
export const NoteScene = ({ t, from = 0, p }) => {
	const k = out(t, p.at, 0.7);
	const hl = ramp(t, p.at + 1.1, 0.8);
	return (
		<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, color: C.text }}>
			<DayTag t={t} at={from} text={p.dayTag} />
			<ScenarioTag />
			<div style={{ width: 1180, padding: '40px 52px 46px', ...glass({ borderRadius: 34, boxShadow: '0 60px 130px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.16), 0 0 90px rgba(59,130,246,0.14)' }), opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 50}px) scale(${0.94 + 0.06 * k})` }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
					<div style={{ width: 58, height: 58, borderRadius: 16, background: 'linear-gradient(140deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="file" size={30} color="#fff" /></div>
					<div><div style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-0.03em' }}>Meeting summary</div><div style={{ fontSize: 22, color: C.text2, marginTop: 2 }}>Pilot rollout · Wednesday call</div></div>
					<span style={{ marginLeft: 'auto', padding: '8px 18px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.55)}`, color: '#4ade80', fontSize: 21, fontWeight: 700 }}>Saved to Content Hub</span>
				</div>
				<div style={{ marginTop: 34, fontSize: 19, fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: C.text2, paddingBottom: 12, borderBottom: `1px solid ${C.line2}`, opacity: out(t, p.at + 0.4, 0.4) }}>Decisions made</div>
				<div style={{ marginTop: 14, fontSize: 30, fontWeight: 600, opacity: out(t, p.at + 0.6, 0.4) }}>Reps sign in with their Google account.</div>
				<div style={{ marginTop: 30, fontSize: 19, fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: C.text2, paddingBottom: 12, borderBottom: `1px solid ${C.line2}`, opacity: out(t, p.at + 0.8, 0.4) }}>Action items</div>
				<div style={{ marginTop: 14, fontSize: 32, fontWeight: 600, opacity: out(t, p.at + 1.0, 0.4), lineHeight: 1.4 }}>
					<span style={{ color: C.text2 }}>You · </span>
					<span style={{ backgroundImage: 'linear-gradient(rgba(250,204,21,0.34), rgba(250,204,21,0.34))', backgroundRepeat: 'no-repeat', backgroundSize: `${hl * 100}% 100%`, padding: '2px 4px' }}>Send the sign-in guide before Thursday's security review</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};
