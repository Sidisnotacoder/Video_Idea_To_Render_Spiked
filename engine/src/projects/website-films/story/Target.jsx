import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { Chip, Eyebrow, FlipText, Label, Panel } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { GridFloor } from '../../../core/components/fx.jsx';
import { Whip } from '../demo/kit.jsx';
import { local, sectionLength } from './timing.js';

/**
 * Why now: "It's Q4, and your work moves twenty-four seven. Your Digital
 * Colleagues are always on, with the pre-work done and ready to use today."
 * Left, the headline. Right, the quarter runs toward the target flag while the
 * pre-work for the next conversation checks itself off. No numbers: the
 * tracker is illustrative.
 */
const L = (b) => local('target', b);
const PREWORK = [
	{ icon: 'search', t: 'Account research', at: L(14.6) },
	{ icon: 'users', t: 'Stakeholder map', at: L(15.1) },
	{ icon: 'clipboard', t: 'Meeting briefing', at: L(15.6) },
	{ icon: 'pen', t: 'Proposal draft', at: L(16.1), status: 'Ready for review' },
];
const MONTHS = ['Oct', 'Nov', 'Dec'];

export const Target = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('target');
	const panel = sp(frame, 10, SPRING.magnet);
	const run = ease(frame, 20, len - 30, 0.08, 0.86, EXPO_IN_OUT);
	const ready = L(16.8);

	return (
		<Whip length={len}>
			<GridFloor opacity={0.22} drift={frame * 0.5} />

			<div style={{ position: 'absolute', left: 110, top: 250, width: 940 }}>
				<div style={{ opacity: ease(frame, 2, 14, 0, 1) }}>
					<Eyebrow style={{ fontSize: 15, padding: '9px 18px' }}>Q4</Eyebrow>
				</div>
				<div style={{ marginTop: 26, fontWeight: 800, fontSize: 86, lineHeight: 1.04, letterSpacing: '-0.045em' }}>
					<FlipText text="Q4." start={4} stagger={1} />
					<FlipText text="Your work moves 24/7." start={16} stagger={1} letterStyle={monochrome} />
				</div>
				<div style={{ marginTop: 34, fontSize: 30, lineHeight: 1.45, color: C.text2, maxWidth: 860, opacity: ease(frame, 62, 76, 0, 1), transform: `translateY(${ease(frame, 62, 80, 16, 0)}px)` }}>
					Your Digital Colleagues are always on, with the pre-work done before every conversation, so your team spends the quarter on the conversations that count.
				</div>
			</div>

			{/* the quarter, and the pre-work for the next conversation */}
			<div style={{ position: 'absolute', left: 1110, top: 230, width: 700, opacity: Math.min(1, panel * 1.4), transform: `translateY(${(1 - panel) * 50}px)` }}>
				<Panel pad={34} radius={22}>
					<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
						<Label color={C.text} style={{ fontSize: 16 }}>Q4 target</Label>
						<Icon name="target" size={34} color={C.red} />
					</div>
					{/* tracker */}
					<div style={{ position: 'relative', marginTop: 34, height: 14, borderRadius: 14, background: C.s4 }}>
						<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${run * 100}%`, borderRadius: 14, background: `linear-gradient(90deg, ${C.redHover}, ${C.red})`, boxShadow: '0 0 18px rgba(239,68,68,0.5)' }} />
						<div style={{ position: 'absolute', left: `${run * 100}%`, top: -9, width: 32, height: 32, marginLeft: -16, borderRadius: '50%', background: '#fff', border: `4px solid ${C.red}` }} />
					</div>
					<div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', fontFamily: FONT.mono, fontSize: 16, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.text2 }}>
						{MONTHS.map((m) => <span key={m}>{m}</span>)}
					</div>

					<div style={{ marginTop: 34, borderTop: `1px solid ${C.line}`, paddingTop: 26 }}>
						<Label style={{ fontSize: 15 }}>Pre-work for your next meeting</Label>
						<div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
							{PREWORK.map((p) => {
								const on = frame >= p.at;
								const t = on ? sp(frame, p.at, SPRING.pop) : 0;
								const scan = ease(frame, p.at - 22, p.at, 0, 1, (x) => x);
								return (
									<div key={p.t} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 16, padding: '15px 18px', borderRadius: 14, border: `1px solid ${on ? 'rgba(16,185,129,0.35)' : C.line}`, background: 'rgba(255,255,255,0.03)', overflow: 'hidden' }}>
										{!on && scan > 0 && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${scan * 100}%`, background: 'rgba(255,255,255,0.04)' }} />}
										<Icon name={p.icon} size={24} color={on ? C.text : C.muted} />
										<div style={{ flex: 1, fontSize: 24, fontWeight: 700, color: on ? C.text : C.text2 }}>{p.t}</div>
										<div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONT.mono, fontSize: 14, letterSpacing: '0.12em', textTransform: 'uppercase', color: on ? C.green : C.muted }}>
											{on ? (
												<>
													<div style={{ transform: `scale(${t})` }}><Icon name="check" size={20} color={C.green} /></div>
													{p.status ?? 'Ready'}
												</>
											) : scan > 0 ? 'Assembling' : 'Queued'}
										</div>
									</div>
								);
							})}
						</div>
					</div>
				</Panel>
				<div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end', transform: `scale(${frame >= ready ? sp(frame, ready, SPRING.pop) : 0})`, transformOrigin: '100% 50%' }}>
					<Chip icon="zap" color="#fff" size={22} bg="rgba(239,68,68,0.16)" border="rgba(239,68,68,0.5)">
						Always on. Ready to use today.
					</Chip>
				</div>
			</div>
		</Whip>
	);
};
