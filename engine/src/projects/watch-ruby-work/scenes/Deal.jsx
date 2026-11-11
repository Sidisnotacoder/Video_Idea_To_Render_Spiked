import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import cues from '../cues.json';
import { glass } from '../../../core/fx/glass.js';
import { out, ramp } from '../timing.js';

/**
 * The opportunity card: a stage bar stuck on Proposal with a "Next step" line. Big and
 * tilted in 3D (the opener of ad A and the bumper), small beside the CRM panel
 * (ActionScene). `nextStepAt` fills the line; `shudder` shakes the card once.
 */
const D = cues.deal;
const SKY = '#38bdf8';

export const DealCard = ({ t, x, y, w, h, appear = 0, nextStepAt, shudder, scale = 1, tilt = [0, 0], glow = 0 }) => {
	const k = out(t, appear, 0.6);
	const sh = shudder !== undefined && t >= shudder ? Math.sin((t - shudder) * 70) * 11 * Math.max(0, 1 - (t - shudder) * 3.5) : 0;
	const ns = nextStepAt !== undefined ? out(t, nextStepAt, 0.5) : 0;
	const s = scale;
	return (
		<div style={{ position: 'absolute', left: x, top: y, width: w, height: h, perspective: 1800, opacity: k }}>
			<div style={{ width: '100%', height: '100%', ...glass({ borderRadius: 30, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), 0 50px 110px rgba(0,0,0,0.65), 0 0 ${60 * glow}px ${rgba(GREEN, 0.3)}` }), padding: 38 * s, fontFamily: FONT.sans, color: C.text, transform: `translate(${sh}px, ${(1 - k) * 50}px) rotateY(${tilt[0]}deg) rotateX(${tilt[1]}deg)`, transformOrigin: '50% 50%' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 18 * s, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.text2 }}>
					<Ic name="target" size={24 * s} color={SKY} /> Opportunity
				</div>
				<div style={{ marginTop: 14 * s, fontSize: 56 * s, fontWeight: 800, letterSpacing: '-0.035em' }}>{D.name}</div>
				<div style={{ marginTop: 40 * s, display: 'flex', gap: 9 * s }}>
					{D.stages.map((st, i) => {
						const on = i === D.active;
						const past = i < D.active;
						return (
							<div key={st} style={{ flex: 1 }}>
								<div style={{ height: 15 * s, borderRadius: 9, background: on ? RED : past ? rgba(SKY, 0.75) : '#27272f', boxShadow: on ? `0 0 ${26 + 12 * Math.sin(t * 5)}px ${rgba(RED, 0.6)}` : 'none' }} />
								<div style={{ marginTop: 12 * s, fontSize: 17 * s, fontWeight: on ? 800 : 500, color: on ? C.text : C.text2, textAlign: 'center' }}>{st}</div>
							</div>
						);
					})}
				</div>
				<div style={{ marginTop: 46 * s, display: 'flex', alignItems: 'center', gap: 14 * s, padding: `${17 * s}px ${22 * s}px`, borderRadius: 18, border: `1px solid ${ns > 0.2 ? rgba(GREEN, 0.75) : C.line}`, background: ns > 0.2 ? rgba(GREEN, 0.11) : 'rgba(255,255,255,0.03)', fontSize: 27 * s, fontWeight: 600, boxShadow: ns > 0.2 ? `0 0 ${34 * Math.sin(Math.PI * Math.min(1, ns))}px ${rgba(GREEN, 0.5)}` : 'none' }}>
					<span style={{ color: C.text2, fontWeight: 500 }}>Next step</span>
					<span style={{ color: ns > 0.05 ? '#86efac' : C.muted, transform: `translateX(${(1 - ns) * 24}px)`, opacity: ns > 0.05 ? ns : 1 }}>{ns > 0.05 ? D.nextStep : '—'}</span>
				</div>
			</div>
		</div>
	);
};

/** Ad A's opener (and the bumper): the card sits stuck, the client's message lands, the card shudders. */
export const DealScene = ({ t, p }) => {
	const msg = p.msg;
	const drift = Math.sin(t * 0.7);
	return (
		<AbsoluteFill>
			<DealCard t={t} x={400} y={250} w={1120} h={560} appear={0.05} shudder={p.shudder} scale={1.35} tilt={[-13 + 3 * drift, 6]} />
			{msg && (
				<div style={{ position: 'absolute', left: 530, top: 84, width: 860, display: 'flex', alignItems: 'center', gap: 18, padding: '20px 28px', borderRadius: 24, background: 'rgba(255,255,255,0.96)', color: '#111', fontFamily: FONT.sans, fontSize: 32, fontWeight: 600, opacity: out(t, msg.at, 0.4), transform: `translateY(${(1 - out(t, msg.at, 0.6)) * -70}px) scale(${0.94 + 0.06 * out(t, msg.at, 0.6)})`, boxShadow: '0 40px 100px rgba(0,0,0,0.6)', filter: `blur(${(1 - ramp(t, msg.at, 0.3)) * 8}px)` }}>
					<div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(140deg, hsl(205 50% 48%), hsl(235 45% 28%))', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 26 }}>{msg.who[0]}</div>
					<div><div style={{ fontSize: 17, color: '#666', fontWeight: 700, letterSpacing: '0.04em' }}>{msg.who} · Client</div>{msg.text}</div>
				</div>
			)}
		</AbsoluteFill>
	);
};
