import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, lerp, sp } from '../../../core/anim.js';
import { SIXTEENTH, bf } from '../showreel/timing.js';
import { Avatar, Chip, Dot, Eyebrow, Label, Panel, Reveal } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { Glow, GridFloor } from '../../../core/components/fx.jsx';
import { Burst } from '../../../core/components/Burst.jsx';

const PEOPLE = [
	{ i: 'DR', name: 'Dana Ruiz', role: 'VP Operations', tag: 'Economic buyer', color: C.red, note: 'Decides on data. Steer clear of discounting.' },
	{ i: 'SO', name: 'Sam Okafor', role: 'RevOps Lead', tag: 'Champion', color: C.green, note: 'Pushed the pilot internally. Wants a rollout plan.' },
	{ i: 'PN', name: 'Priya Nair', role: 'Security', tag: 'New stakeholder', color: C.amber, note: 'First meeting. Will ask about data handling.' },
];
const SIGNALS = ['Hiring 4 RevOps roles', 'Expanding to 2 new regions', 'Renewal in 41 days'];
const SOURCES = [
	{ icon: 'file', t: 'Q3_QBR_notes.docx' },
	{ icon: 'file', t: 'Security_Whitepaper.pdf' },
	{ icon: 'database', t: 'HubSpot · Deal history' },
];

const SHOTS = [
	{ bg: C.bg, k: 'avatar' },
	{ bg: C.cream, t: 'Decides on data.', ink: C.ink },
	{ bg: C.logoRed, t: 'Renewal in 41 days', ink: '#fff' },
	{ bg: C.bg, t: 'Security review not started', ink: '#fff', icon: 'alert', iconColor: C.amber },
	{ bg: C.cream, t: 'Q3_QBR_notes.docx', ink: C.ink, icon: 'file', mono: true },
	{ bg: C.bg, t: 'SpikedAI · Joining', ink: '#fff', k: 'join' },
	{ bg: C.logoRed, t: 'New stakeholder: Security', ink: '#fff' },
	{ bg: C.bg, t: 'Briefing ready.', ink: '#fff', icon: 'check', iconColor: C.green },
];

export const Before = () => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const V = height > width;
	const L = V
		? { text: { left: 80, top: 150, width: 920 }, h: 104, cal: { left: 60, top: 700, width: 960 }, kyc: { left: 60, top: 852, width: 960 }, renew: { left: 600, top: 1720 }, risk: { left: 60, top: 1745 } }
		: { text: { left: 120, top: 210, width: 740 }, h: 92, cal: { left: 940, top: 110, width: 860 }, kyc: { left: 940, top: 262, width: 860 }, renew: { left: 520, top: 790 }, risk: { left: 120, top: 760 } };
	const BURST = bf(6);

	// red takeover from the hook collapses into the calendar card's accent bar
	const k = ease(frame, 0, 20, 0, 1, EXPO_IN_OUT);
	const bar = { x: lerp(0, L.cal.left, k), y: lerp(0, L.cal.top, k), w: lerp(width, 8, k), h: lerp(height, 118, k) };
	const calOpen = ease(frame, 16, 38, 0, 1);
	const joining = sp(frame, 40, SPRING.pop);
		const pulse = ((frame - 40) % 30) / 30;

	const kycT = sp(frame, bf(1.5), SPRING.heavy);
	const drift = ease(frame, 0, BURST, 0, 1, (x) => x);
	const ready = sp(frame, 190, SPRING.pop);
	const renewT = sp(frame, 112, SPRING.magnet);
	const riskT = sp(frame, 124, SPRING.magnet);

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<GridFloor opacity={0.5} drift={frame * 0.8} />
			<Glow x={V ? '70%' : '72%'} y={V ? '55%' : '45%'} size={1300} opacity={0.16} />

			{/* left: section copy (Know pillar headline) */}
			<div style={{ position: 'absolute', ...L.text }}>
				<div style={{ opacity: ease(frame, 18, 28, 0, 1), transform: `translateY(${ease(frame, 18, 32, 16, 0)}px)` }}>
					<Eyebrow>Before the call</Eyebrow>
				</div>
				<div style={{ marginTop: 34, fontWeight: 800, fontSize: L.h, lineHeight: 1.02, letterSpacing: '-0.04em' }}>
					<Reveal start={24}>Full context</Reveal>
					<Reveal start={30}><span style={monochrome}>before every</span></Reveal>
					<Reveal start={36}><span style={monochrome}>critical moment.</span></Reveal>
				</div>
				<div style={{ marginTop: 30, fontSize: V ? 30 : 26, lineHeight: 1.45, color: C.text2, maxWidth: 640, opacity: ease(frame, 48, 64, 0, 1) }}>
					Participant profiles, account research and your own content, assembled before the meeting starts.
				</div>
			</div>

			{/* right: product stage */}
			<div style={{ position: 'absolute', inset: 0, perspective: 1800, transform: `translateX(${-drift * 24}px)` }}>
				{/* calendar event with auto-join */}
				<div style={{ position: 'absolute', ...L.cal, height: 118, clipPath: `inset(0 ${(1 - calOpen) * 100}% 0 0 round 18px)` }}>
					<Panel pad={0} radius={18} style={{ height: '100%', display: 'flex', alignItems: 'center', gap: 22, paddingLeft: 34, paddingRight: 26 }}>
						<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 8, background: C.logoRed, borderRadius: '18px 0 0 18px' }} />
						<div style={{ width: 58, height: 58, borderRadius: 14, background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="calendar" size={30} color={C.red} /></div>
						<div style={{ flex: 1, minWidth: 0 }}>
							<div style={{ fontSize: 25, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Northwind Health · Renewal review</div>
							<div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, color: C.text2, fontSize: 20 }}>
								Thu 2:00 PM · <Img src={staticFile('logos/googlemeet.svg')} style={{ width: 22, height: 22 }} /> Google Meet
							</div>
						</div>
						<div style={{ transform: `scale(${joining})`, opacity: joining > 0.02 ? 1 : 0 }}>
							<Chip color={C.green} bg="rgba(16,185,129,0.1)" border="rgba(16,185,129,0.35)" size={18}><Dot color={C.green} pulse={frame > 40 ? pulse : 0} /> SpikedAI · Joining</Chip>
						</div>
											</Panel>
				</div>

				{/* KYC briefing, swinging in on depth */}
				<div style={{ position: 'absolute', ...L.kyc, transformOrigin: '0% 50%', transform: `rotateY(${(1 - kycT) * -38}deg) translateZ(${(1 - kycT) * -300}px) rotateX(${Math.sin(frame / 50) * 1.2}deg)`, opacity: kycT > 0.01 ? Math.min(1, kycT * 2) : 0 }}>
					<Panel pad={V ? 34 : 30}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
							<div style={{ width: 46, height: 46, borderRadius: 12, background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="users" size={24} color={C.red} /></div>
							<div style={{ fontSize: 26, fontWeight: 700 }}>Know Your Customer briefing</div>
							<div style={{ flex: 1 }} />
							<div style={{ transform: `scale(${ready})`, opacity: ready > 0.02 ? 1 : 0 }}>
								<Chip icon="check" color={C.green} bg="rgba(16,185,129,0.1)" border="rgba(16,185,129,0.35)" size={17}>Briefing ready</Chip>
							</div>
						</div>
						<div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
							{PEOPLE.map((p, i) => {
								const t = sp(frame, 70 + i * SIXTEENTH * 1.5, SPRING.snap);
								return (
									<div key={p.i} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 16px', borderRadius: 14, background: 'rgba(255,255,255,0.025)', border: `1px solid ${C.line}`, transform: `translateX(${(1 - t) * 60}px)`, opacity: t }}>
										<Avatar initials={p.i} size={54} />
										<div style={{ flex: 1, minWidth: 0 }}>
											<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
												<span style={{ fontSize: 22, fontWeight: 700 }}>{p.name}</span>
												<span style={{ fontSize: 18, color: C.text2 }}>{p.role}</span>
											</div>
											<div style={{ fontSize: 19, color: C.text2, marginTop: 4 }}>{p.note}</div>
										</div>
										<div style={{ padding: '7px 14px', borderRadius: 99, fontSize: 15, fontWeight: 600, color: p.color, background: `${p.color}1a`, border: `1px solid ${p.color}55`, whiteSpace: 'nowrap' }}>{p.tag}</div>
									</div>
								);
							})}
						</div>
						<Label style={{ marginTop: 24, opacity: ease(frame, 120, 130, 0, 1) }}>Account signals</Label>
						<div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
							{SIGNALS.map((s, i) => {
								const t = sp(frame, 124 + i * SIXTEENTH, SPRING.pop);
								return <div key={s} style={{ transform: `scale(${t})`, opacity: t > 0.02 ? 1 : 0 }}><Chip icon="zap" size={17} color={C.text}>{s}</Chip></div>;
							})}
						</div>
						<Label style={{ marginTop: 22, opacity: ease(frame, 150, 160, 0, 1) }}>Sources</Label>
						<div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
							{SOURCES.map((s, i) => {
								const t = sp(frame, 154 + i * SIXTEENTH, SPRING.pop);
								const ok = ease(frame, 170 + i * 8, 178 + i * 8, 0, 1);
								return (
									<div key={s.t} style={{ transform: `scale(${t})`, opacity: t > 0.02 ? 1 : 0 }}>
										<Chip icon={s.icon} size={17} color={C.text2} style={{ fontFamily: FONT.mono, fontWeight: 400 }}>
											{s.t}
											<span style={{ opacity: ok, color: C.green, display: 'flex' }}><Icon name="check" size={16} color={C.green} /></span>
										</Chip>
									</div>
								);
							})}
						</div>
					</Panel>
				</div>

				{/* floating signal cards on a nearer depth layer */}
				<div style={{ position: 'absolute', ...L.renew, transform: `translate3d(${-drift * 30}px, ${(1 - renewT) * 40}px, 0) rotate(${(1 - renewT) * 8 + 2}deg) scale(${renewT})`, opacity: renewT > 0.02 ? 1 : 0 }}>
					<div style={{ padding: '18px 24px', borderRadius: 16, background: C.logoRed, color: '#fff', boxShadow: '0 24px 60px rgba(239,68,68,0.35)', fontWeight: 700, fontSize: 22, display: 'flex', gap: 12, alignItems: 'center' }}>
						<Icon name="calendar" size={24} color="#fff" /> Renewal in 41 days
					</div>
				</div>
				<div style={{ position: 'absolute', ...L.risk, transform: `translate3d(${-drift * 44}px, ${(1 - riskT) * 50}px, 0) rotate(${(1 - riskT) * -6 - 1.5}deg) scale(${riskT})`, opacity: riskT > 0.02 ? 1 : 0 }}>
					<Panel pad={0} radius={16} style={{ padding: '18px 24px', display: 'flex', gap: 14, alignItems: 'center', borderColor: 'rgba(245,158,11,0.4)' }}>
						<Icon name="alert" size={28} color={C.amber} />
						<div>
							<div style={{ fontSize: 15, color: C.amber, fontFamily: FONT.mono, letterSpacing: '0.12em' }}>RISK FLAGGED</div>
							<div style={{ fontSize: 22, fontWeight: 700, marginTop: 2 }}>Security review not started</div>
						</div>
					</Panel>
				</div>
			</div>

			{/* red bar transition from the hook */}
			{k < 1 && <div style={{ position: 'absolute', left: bar.x, top: bar.y, width: bar.w, height: bar.h, background: C.logoRed }} />}

			{frame >= BURST && <Burst shots={SHOTS} start={BURST} V={V} />}
		</AbsoluteFill>
	);
};
