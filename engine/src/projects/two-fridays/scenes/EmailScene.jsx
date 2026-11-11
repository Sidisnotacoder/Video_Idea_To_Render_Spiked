import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, rgba } from '../../../core/kit/Dashboard.jsx';
import { glass } from '../../../core/fx/glass.js';
import { out, ramp, typed } from '../timing.js';
import { DealRow } from './ForecastScene.jsx';
import { DayTag, Person, ScenarioTag } from './common.jsx';

/**
 * You send the follow-up (your own email), the buyer replies, and the deal row underneath reacts.
 * Friday: it slips. Wednesday afternoon: it holds. The reply types in.
 */
export const EmailScene = ({ t, from = 0, p }) => {
	const sent = ramp(t, p.sent.at, 0.5);
	const rep = p.reply;
	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text }}>
			<DayTag t={t} at={from} text={p.dayTag} />
			<ScenarioTag />
			{/* your email */}
			<div style={{ position: 'absolute', left: 110, top: 170, width: 760, height: 410, ...glass({ borderRadius: 28 }), padding: '30px 34px', opacity: out(t, from + 0.1, 0.5), transform: `translateY(${(1 - out(t, from + 0.1, 0.6)) * 40}px)` }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: FONT.mono, fontSize: 18, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.text2 }}><Ic name="mail" size={22} color="#93c5fd" /> Your follow-up</div>
				<div style={{ marginTop: 20, fontSize: 28, color: C.text2 }}>To: <span style={{ color: C.text, fontWeight: 600 }}>Maya</span></div>
				<div style={{ marginTop: 10, fontSize: 28, color: C.text2 }}>Subject: <span style={{ color: C.text, fontWeight: 600 }}>Sign-in guide</span></div>
				<div style={{ marginTop: 26, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '14px 22px', borderRadius: 16, border: `1px solid ${C.line2}`, background: 'rgba(255,255,255,0.05)', fontSize: 26, fontWeight: 600 }}>
					<Ic name="file" size={26} color="#fca5a5" /> SpikedAI Sign-in Guide.pdf
				</div>
				<div style={{ marginTop: 34, display: 'flex', alignItems: 'center', gap: 12, fontSize: 30, fontWeight: 700, color: sent > 0.5 ? '#4ade80' : C.muted, opacity: 0.4 + 0.6 * sent, transform: `scale(${0.95 + 0.05 * sent})`, transformOrigin: '0 50%' }}>
					<Ic name="check" size={30} stroke={3.4} color={sent > 0.5 ? '#4ade80' : C.muted} /> {sent > 0.5 ? p.sent.label : 'Ready to send'}
				</div>
			</div>
			{/* the buyer's reply */}
			{rep && (
				<div style={{ position: 'absolute', left: 930, top: 170, width: 880, height: 410, borderRadius: 28, background: 'rgba(255,255,255,0.96)', color: '#111', padding: '30px 38px', boxShadow: '0 40px 100px rgba(0,0,0,0.6)', opacity: out(t, rep.at, 0.35), transform: `translateX(${(1 - out(t, rep.at, 0.6)) * 60}px)` }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
						<Person label="Maya" hue={205} size={60} />
						<div><div style={{ fontSize: 26, fontWeight: 800 }}>Maya</div><div style={{ fontSize: 18, color: '#666' }}>Buyer · replied</div></div>
					</div>
					<div style={{ marginTop: 26, fontSize: 38, fontWeight: 600, lineHeight: 1.28 }}>{typed(rep.text, t, rep.at + 0.2, rep.cps)}<span style={{ opacity: ((t * 2) % 1) < 0.5 ? 1 : 0, color: '#ef4444' }}>{t - rep.at < rep.text.length / rep.cps + 0.2 ? '▍' : ''}</span></div>
				</div>
			)}
			{/* the deal row reacts */}
			<DealRow t={t} states={p.rowStates} slipText={p.slipText} big={false} x={110} y={650} w={1700} appear={from + 0.3} />
		</AbsoluteFill>
	);
};
