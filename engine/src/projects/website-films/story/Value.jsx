import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { Chip, Dot, Eyebrow, Label, Panel, Reveal } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { Glow, GridFloor } from '../../../core/components/fx.jsx';
import { Whip } from '../demo/kit.jsx';
import { local, sectionLength } from './timing.js';

/**
 * What you get: pre-work done and always on before, joining the live
 * conversation during, bi-directional touchless CRM sync after. Every plan includes every capability.
 * One line draws across the frame and passes through Before, During and After;
 * as it reaches each point, the signal the product emits there pops up (no
 * prompts, no chat). Then the five capabilities from the plan cards
 * (pricingV2.js capabilityRows), all on every plan.
 */
const L = (b) => local('value', b);
const LINE = { y: 650, x0: 160, x1: 1760 };
const NODES = [
	{ x: 400, at: L(43.6), stage: 'Before', icon: 'clipboard', title: 'Pre-work done', body: 'Account research, stakeholders and open questions, assembled before you join.', status: 'Always on', color: C.green },
	{ x: 960, at: L(45.1), stage: 'During', icon: 'zap', title: 'Joins your live conversations', body: 'Your Digital Colleagues join the conversation and surface answers, with sources, in real time.', status: 'Live', color: C.red },
	{ x: 1520, at: L(46.6), stage: 'After', icon: 'refresh', title: 'Bi-directional, touchless CRM sync', body: 'Notes and next steps sync both ways with your CRM, automatically. The follow-up is drafted for your review.', status: 'Synced', color: C.green },
];
const CAPS = ['Live Digital Twin', 'Research Agent', 'Proposal Agent', 'Deal Simulator', 'Live Digital Colleagues'];
const CAPS_AT = L(48.2);
const CARD_W = 470;
const CARD_BOTTOM = 558; // cards grow upward, so two-line titles keep the stems the same length

export const Value = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('value');
	const drawStart = NODES[0].at - 40;
	const drawEnd = NODES[2].at;
	// Draw the line so it reaches each node exactly as that node's card pops.
	const head = frame < NODES[0].at
		? ease(frame, drawStart, NODES[0].at, LINE.x0, NODES[0].x, (t) => t)
		: frame < NODES[1].at
			? ease(frame, NODES[0].at, NODES[1].at, NODES[0].x, NODES[1].x, EXPO_IN_OUT)
			: frame < drawEnd
				? ease(frame, NODES[1].at, drawEnd, NODES[1].x, NODES[2].x, EXPO_IN_OUT)
				: ease(frame, drawEnd, drawEnd + 20, NODES[2].x, LINE.x1);
	// After it's drawn, a pulse keeps travelling the line: one continuous throughline.
	const pulse = frame > drawEnd ? LINE.x0 + (((frame - drawEnd) * 14) % (LINE.x1 - LINE.x0)) : null;

	return (
		<Whip length={len}>
			<GridFloor opacity={0.25} drift={frame * 0.5} />
			<Glow x="50%" y="62%" size={1600} opacity={0.12} />

			<div style={{ position: 'absolute', left: 120, top: 100 }}>
				<div style={{ opacity: ease(frame, 2, 14, 0, 1) }}>
					<Eyebrow style={{ fontSize: 15, padding: '9px 18px' }}>What you get</Eyebrow>
				</div>
				<div style={{ marginTop: 22, fontSize: 92, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.04 }}>
					<Reveal start={6}><span style={monochrome}>Before. During. After.</span></Reveal>
				</div>
			</div>

			{/* the line */}
			<svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
				<line x1={LINE.x0} y1={LINE.y} x2={LINE.x1} y2={LINE.y} stroke={C.line} strokeWidth={2} />
				<line x1={LINE.x0} y1={LINE.y} x2={Math.max(LINE.x0, head)} y2={LINE.y} stroke={C.red} strokeWidth={4} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.7))' }} />
				{pulse != null && <circle cx={pulse} cy={LINE.y} r={7} fill="#fff" style={{ filter: 'drop-shadow(0 0 12px rgba(255,255,255,0.9))' }} />}
			</svg>

			{NODES.map((n) => {
				const on = frame >= n.at;
				const t = sp(frame, n.at, SPRING.magnet);
				return (
					<React.Fragment key={n.stage}>
						{/* node */}
						<div style={{ position: 'absolute', left: n.x - 16, top: LINE.y - 16, width: 32, height: 32, borderRadius: '50%', background: on ? C.red : C.s3, border: `2px solid ${on ? '#fff' : C.line2}`, transform: `scale(${on ? 0.7 + 0.3 * t : 0.7})`, boxShadow: on ? '0 0 30px rgba(239,68,68,0.7)' : 'none' }} />
						<div style={{ position: 'absolute', left: n.x - 150, width: 300, top: LINE.y + 34, textAlign: 'center', opacity: ease(frame, n.at - 30, n.at, 0.35, 1) }}>
							<Label color={on ? C.text : C.text2} style={{ fontSize: 18, letterSpacing: '0.24em' }}>{n.stage}</Label>
						</div>
						{/* emitted signal */}
						{on && (
							<div style={{ position: 'absolute', left: n.x - CARD_W / 2, bottom: 1080 - CARD_BOTTOM, width: CARD_W, transform: `translateY(${(1 - t) * 40}px) scale(${0.92 + 0.08 * t})`, opacity: Math.min(1, t * 1.5), transformOrigin: '50% 100%' }}>
								<Panel pad={30} radius={20}>
									<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
										<div style={{ width: 50, height: 50, borderRadius: 14, background: n.logo ? '#fff' : 'rgba(255,255,255,0.06)', border: `1px solid ${C.line2}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
											{n.logo ? <Img src={staticFile(n.logo)} style={{ width: 30, height: 30, objectFit: 'contain' }} /> : <Icon name={n.icon} size={26} color={C.red} />}
										</div>
										<div style={{ flex: 1, fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15 }}>{n.title}</div>
									</div>
									<div style={{ marginTop: 16, fontSize: 20, lineHeight: 1.4, color: C.text2, minHeight: 56 }}>{n.body}</div>
									<div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT.mono, fontSize: 15, letterSpacing: '0.12em', textTransform: 'uppercase', color: n.color }}>
										<Dot color={n.color} size={9} pulse={((frame - n.at) % 40) / 40} /> {n.status}
									</div>
								</Panel>
								{/* stem down to the node */}
								<div style={{ position: 'absolute', left: CARD_W / 2 - 1, top: '100%', width: 2, height: LINE.y - 16 - CARD_BOTTOM, background: `linear-gradient(${C.line2}, rgba(239,68,68,0.8))` }} />
							</div>
						)}
					</React.Fragment>
				);
			})}

			{/* every capability, every plan */}
			<div style={{ position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
				<div style={{ opacity: ease(frame, CAPS_AT - 6, CAPS_AT + 8, 0, 1) }}>
					<Label color={C.text} style={{ fontSize: 17 }}>Every plan includes every capability</Label>
				</div>
				<div style={{ display: 'flex', gap: 14 }}>
					{CAPS.map((c, i) => {
						const at = CAPS_AT + 4 + i * 4;
						const t = frame < at ? 0 : sp(frame, at, SPRING.pop);
						return (
							<div key={c} style={{ transform: `scale(${t})`, opacity: t > 0.01 ? 1 : 0 }}>
								<Chip icon="check" color="#fff" size={21} bg="rgba(255,255,255,0.06)" border={C.line2}>
									{c}
								</Chip>
							</div>
						);
					})}
				</div>
			</div>
		</Whip>
	);
};
