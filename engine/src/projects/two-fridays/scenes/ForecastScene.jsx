import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, rgba } from '../../../core/kit/Dashboard.jsx';
import { glass } from '../../../core/fx/glass.js';
import { out, ramp, typed } from '../timing.js';
import { DayTag, Person, ScenarioTag } from './common.jsx';

/**
 * The deal row: "Pilot rollout · Q4 forecast". States over time: pending (signature pending),
 * slip (the review lands after the holidays, so the date is at risk) and green (contract released).
 * `DealRow` is shared with the email scene (small).
 */
const STAGES = ['Discovery', 'Demo', 'Proposal', 'Negotiation', 'Closed'];
const SKY = '#38bdf8';
const AMBER = '#f59e0b';
const COLORS = { pending: SKY, slip: AMBER, green: GREEN };
const SUB = { pending: 'Waiting on: security review', slip: 'Signing date at risk', green: 'Procurement has the green light' };

const stateAt = (t, states) => {
	let i = 0;
	states.forEach(([ts], j) => { if (t >= ts) i = j; });
	const [ts, cur] = states[i];
	const prev = i > 0 ? states[i - 1][1] : cur;
	return { cur, prev, k: ramp(t, ts, 0.6) };
};
const mixHex = (a, b, k) => {
	const pa = [1, 3, 5].map((o) => parseInt(a.slice(o, o + 2), 16)), pb = [1, 3, 5].map((o) => parseInt(b.slice(o, o + 2), 16));
	return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
};

export const DealRow = ({ t, states, slipText, big = true, chipAt = 99, x, y, w, appear = 0 }) => {
	const { cur, prev, k } = stateAt(t, states);
	const col = mixHex(COLORS[prev], COLORS[cur], k);
	const green = cur === 'green' ? k : prev === 'green' ? 1 - k : 0;
	const pill = cur === 'pending' ? 'Signature pending' : cur === 'slip' ? slipText : 'Contract released';
	const a = out(t, appear, 0.6);
	const s = big ? 1 : 0.62;
	const pulse = 0.5 + 0.5 * Math.sin(t * 4);
	return (
		<div style={{ position: 'absolute', left: x, top: y + (1 - a) * 40, width: w, height: big ? 420 : 150, ...glass({ borderRadius: big ? 30 : 22, border: `1.5px solid ${rgba('#ffffff', 0.13)}`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), 0 50px 110px rgba(0,0,0,0.65), 0 0 ${big ? 70 : 40}px ${col.replace('rgb', 'rgba').replace(')', `,${0.12 + 0.2 * (cur === 'pending' ? 0 : 1)})`)}` }), padding: big ? '38px 44px' : '22px 30px', color: C.text, fontFamily: FONT.sans, opacity: a }}>
			{big && (
				<div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT.mono, fontSize: 20, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.text2 }}>
					Q4 forecast
					{chipAt < 99 && (
						<span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 999, border: `1px solid ${rgba(AMBER, 0.6)}`, background: rgba(AMBER, 0.12), color: '#fcd34d', fontFamily: FONT.sans, fontSize: 24, fontWeight: 700, letterSpacing: 0, textTransform: 'none', opacity: out(t, chipAt, 0.4), transform: `scale(${0.9 + 0.1 * out(t, chipAt, 0.5)})` }}>
							<Ic name="calendar" size={22} color="#fcd34d" /> Security review · Thu
						</span>
					)}
				</div>
			)}
			<div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: big ? 12 : 0 }}>
				<div style={{ fontSize: 72 * s, fontWeight: 800, letterSpacing: '-0.035em' }}>Pilot rollout</div>
				{!big && <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, padding: '8px 20px', borderRadius: 999, border: `1px solid ${col}`, background: 'rgba(0,0,0,0.3)', fontSize: 28, fontWeight: 700, color: col }}>{pill}</div>}
			</div>
			<div style={{ marginTop: big ? 36 : 14, display: 'flex', gap: 10 * s }}>
				{STAGES.map((st, i) => {
					const filled = i < 3 || green > 0.05 + i * 0.04;
					const current = i === 3 && green < 0.5;
					const c = i < 3 ? mixHex(SKY, GREEN, green) : current ? col : GREEN;
					return (
						<div key={st} style={{ flex: 1 }}>
							<div style={{ height: 16 * s, borderRadius: 9, background: filled || current ? c : '#27272f', opacity: current ? 0.6 + 0.4 * pulse : 1, boxShadow: current ? `0 0 ${26 * pulse}px ${col}` : 'none' }} />
							{big && <div style={{ marginTop: 12, fontSize: 18, fontWeight: current ? 800 : 500, color: current ? C.text : C.text2, textAlign: 'center' }}>{st}</div>}
						</div>
					);
				})}
			</div>
			{big && (
				<div style={{ marginTop: 34, display: 'flex', alignItems: 'center', gap: 26 }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 30px', borderRadius: 999, border: `1.5px solid ${col}`, background: 'rgba(0,0,0,0.35)', fontSize: 34, fontWeight: 800, color: col, boxShadow: `0 0 ${34 * (cur === 'pending' ? 0 : k)}px ${col.replace('rgb', 'rgba').replace(')', ',0.35)')}` }}>
						{cur === 'green' && <Ic name="check" size={32} stroke={3.4} color={GREEN} />} {pill}
					</div>
					<div style={{ fontSize: 28, color: C.text2 }}>{SUB[cur]}</div>
				</div>
			)}
		</div>
	);
};

export const ForecastScene = ({ t, p }) => {
	const reply = p.reply;
	return (
		<AbsoluteFill>
			{p.dayTag && <DayTag t={t} text={p.dayTag} />}
			<ScenarioTag />
			<DealRow t={t} states={p.states} slipText={p.slipText} chipAt={p.chipAt} x={400} y={190} w={1120} appear={0.05} />
			{reply && (
				<div style={{ position: 'absolute', left: 400, top: 700, width: 1120, display: 'flex', alignItems: 'center', gap: 22, padding: '22px 30px', borderRadius: 26, background: 'rgba(255,255,255,0.96)', color: '#111', fontFamily: FONT.sans, fontSize: 34, fontWeight: 600, lineHeight: 1.25, opacity: out(t, reply.at, 0.3), transform: `translateY(${(1 - out(t, reply.at, 0.5)) * 30}px)`, boxShadow: '0 30px 80px rgba(0,0,0,0.55)' }}>
					<Person label="Maya" hue={205} size={64} />
					<div><div style={{ fontSize: 18, color: '#666', fontWeight: 700 }}>Maya · Buyer</div>{typed(reply.text, t, reply.at + 0.15, reply.cps)}</div>
				</div>
			)}
		</AbsoluteFill>
	);
};
