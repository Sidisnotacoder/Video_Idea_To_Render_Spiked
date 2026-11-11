import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, SPRING, ease, sp } from '../../../core/anim.js';
import { bf } from '../showreel/timing.js';
import { Chip, Eyebrow, Label, Panel, Reveal } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { ClickSpark, Cursor, Glow } from '../../../core/components/fx.jsx';
import { Goo } from '../../../core/components/Goo.jsx';

const ROWS = [
	{ k: 'Deal stage', from: 'Discovery', to: 'Proposal' },
	{ k: 'Next step', to: 'Security review · Thu' },
	{ k: 'MEDPIC', to: '5 of 6 confirmed' },
	{ k: 'Call summary', to: 'Attached, with sources' },
];
const TOASTS = [
	{ at: bf(2), icon: 'refresh', title: 'Deal updated in HubSpot', sub: 'Stage → Proposal · next step set' },
	{ at: bf(2.5), icon: 'mail', title: 'Summary email drafted', sub: 'To Dana and Sam · ready to review' },
	{ at: bf(3), icon: 'clipboard', title: 'Task created', sub: 'Security review with Priya · Thu' },
];

/** `wipe={false}` holds on the synced state instead of the liquid wipe into the blitz. */
export const After = ({ wipe: wipeOut = true }) => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const V = height > width;
	const card = V ? { left: 60, top: 560, w: 960, h: 600 } : { left: 900, top: 150, w: 880, h: 590 };
	const btn = { w: 290, h: 72 };
	const bx = card.left + card.w - 34 - btn.w / 2, by = card.top + card.h - 34 - btn.h / 2;
	const CLICK = bf(1.5); // 56: click + spark on the beat
	const synced = frame >= CLICK + 6;

	const enter = sp(frame, 0, SPRING.heavy);
	const hover = ease(frame, CLICK - 14, CLICK - 4, 0, 1);
	const press = frame >= CLICK && frame < CLICK + 8 ? Math.sin(((frame - CLICK) / 8) * Math.PI) : 0;
	const morph = sp(frame, CLICK + 6, SPRING.magnet);

	// cursor: glides in, magnetically snaps onto the button
	const travel = sp(frame, 8, { damping: 16, stiffness: 120, mass: 0.9 });
	const sx = width + 60, sy = V ? height * 0.8 : height * 0.95;
	const ctrlX = (sx + bx) / 2 + 120, ctrlY = sy + 40;
	const q = Math.min(1, travel);
	const curX = (1 - q) * (1 - q) * sx + 2 * (1 - q) * q * ctrlX + q * q * bx + (travel - q) * 30;
	const curY = (1 - q) * (1 - q) * sy + 2 * (1 - q) * q * ctrlY + q * q * by;
	const curOut = ease(frame, CLICK + 30, CLICK + 44, 1, 0);

	const WIPE = bf(3.4);
	const wipe = ease(frame, WIPE, bf(4), 0, 1, EXPO_IN);
	const toastBase = V ? { left: 60, top: 1220, w: 960 } : { left: 120, top: 640, w: 640 };

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<Glow x={`${((card.left + card.w / 2) / width) * 100}%`} y={`${((card.top + card.h / 2) / height) * 100}%`} size={1300} opacity={0.14 + (synced ? 0.04 : 0)} />
			<div style={{ position: 'absolute', left: V ? 80 : 120, top: V ? 130 : 200, width: V ? 920 : 720 }}>
				<div style={{ opacity: ease(frame, 4, 14, 0, 1) }}><Eyebrow>After the call</Eyebrow></div>
				<div style={{ marginTop: 30, fontWeight: 800, fontSize: V ? 104 : 92, lineHeight: 1.02, letterSpacing: '-0.04em' }}>
					<Reveal start={6}>Every decision</Reveal>
					<Reveal start={12}><span style={monochrome}>becomes execution.</span></Reveal>
				</div>
				<div style={{ marginTop: 28, display: 'flex', gap: 12, opacity: ease(frame, 20, 32, 0, 1) }}>
					<Chip icon="refresh" color={C.text} size={20}>Touchless CRM sync</Chip>
				</div>
			</div>

			{/* suggested CRM update, waiting on a person */}
			<div style={{ position: 'absolute', left: card.left, top: card.top, width: card.w, height: card.h, transform: `scale(${1.06 - 0.06 * enter})` }}>
				<Panel pad={34} glow={!synced} style={{ height: '100%', boxSizing: 'border-box', borderColor: synced ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
						<div style={{ width: 52, height: 52, borderRadius: 12, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
							<Img src={staticFile('logos/hubspot.png')} style={{ width: 34, height: 34, objectFit: 'contain' }} />
						</div>
						<div>
							<div style={{ fontSize: 28, fontWeight: 700 }}>Suggested CRM update</div>
							<div style={{ fontSize: 18, color: C.text2, marginTop: 2 }}>Northwind Health · Renewal</div>
						</div>
						<div style={{ flex: 1 }} />
						<Label color={synced ? C.green : C.amber}>{synced ? 'Synced' : 'Awaiting approval'}</Label>
					</div>
					<div style={{ marginTop: 26, display: 'flex', flexDirection: 'column' }}>
						{ROWS.map((r, i) => {
							const t = sp(frame, 6 + i * 4, SPRING.snap);
							const ok = sp(frame, CLICK + 10 + i * 5, SPRING.pop);
							return (
								<div key={r.k} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '17px 4px', borderTop: `1px solid ${C.line}`, opacity: t, transform: `translateY(${(1 - t) * 14}px)` }}>
									<div style={{ width: 170, fontSize: 19, color: C.text2 }}>{r.k}</div>
									{r.from && <span style={{ fontSize: 21, color: C.muted, textDecoration: 'line-through' }}>{r.from}</span>}
									{r.from && <Icon name="arrowRight" size={20} color={C.muted} />}
									<span style={{ fontSize: 22, fontWeight: 700 }}>{r.to}</span>
									<div style={{ flex: 1 }} />
									<div style={{ width: 30, height: 30, borderRadius: 99, background: synced ? `rgba(16,185,129,${0.18 * ok})` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${synced ? ok : 0})` }}>
										<Icon name="check" size={18} color={C.green} stroke={3} />
									</div>
								</div>
							);
						})}
					</div>
					<div style={{ position: 'absolute', left: 34, bottom: 52, display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, color: C.text2 }}>
						<Icon name="lock" size={18} color={C.text2} /> Nothing syncs until you approve.
					</div>
					{/* the button: arrow circle expands on hover, real press depth on click */}
					<div style={{ position: 'absolute', right: 34, bottom: 34, width: btn.w, height: btn.h, borderRadius: 999, background: synced ? C.green : C.red, boxShadow: synced ? '0 10px 30px rgba(16,185,129,0.35)' : `0 ${10 - press * 8}px ${30 - press * 20}px rgba(239,68,68,${0.35 + hover * 0.25}), inset 0 -${4 - press * 3}px 0 rgba(0,0,0,0.25)`, transform: `translateY(${press * 4}px) scale(${1 + hover * 0.03 - press * 0.03})`, overflow: 'hidden', display: 'flex', alignItems: 'center', fontWeight: 700, fontSize: 23 }}>
						{!synced ? (
							<>
								<div style={{ position: 'absolute', right: 8, top: 8, bottom: 8, width: 56 + hover * 20, borderRadius: 999, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
									<Icon name="arrowRight" size={26} color={C.red} stroke={2.6} style={{ transform: `translateX(${hover * 4}px)` }} />
								</div>
								<span style={{ paddingLeft: 30 }}>Approve & sync</span>
							</>
						) : (
							<div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, transform: `scale(${morph})` }}>
								<Icon name="check" size={28} color="#fff" stroke={3} /> Synced
							</div>
						)}
					</div>
				</Panel>
			</div>

			{/* sonner-style toasts */}
			{TOASTS.map((t, i) => {
				const s = sp(frame, t.at, SPRING.magnet);
				if (frame < t.at) return null;
				const newer = TOASTS.filter((o) => frame >= o.at).length - 1 - i;
				const y = toastBase.top + i * 96 - (V ? 0 : 0);
				return (
					<div key={i} style={{ position: 'absolute', left: toastBase.left, top: y, width: toastBase.w, transform: `translateX(${(1 - s) * -80}px) scale(${0.9 + 0.1 * s})`, opacity: Math.min(1, s * 1.5) * (1 - newer * 0.12) }}>
						<Panel pad={0} radius={16} style={{ padding: '16px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
							<div style={{ width: 40, height: 40, borderRadius: 99, background: 'rgba(16,185,129,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={t.icon} size={20} color={C.green} /></div>
							<div>
								<div style={{ fontSize: 21, fontWeight: 700 }}>{t.title}</div>
								<div style={{ fontSize: 17, color: C.text2, marginTop: 2 }}>{t.sub}</div>
							</div>
						</Panel>
					</div>
				);
			})}

			<Cursor x={curX} y={curY} press={press} opacity={curOut} />
			<ClickSpark x={bx} y={by} at={CLICK} radius={110} />
			{wipeOut && wipe > 0 && <Goo x={bx} y={by} r={wipe * Math.hypot(width, height) * 1.05} t={frame} width={width} height={height} id="goo-after" />}
		</AbsoluteFill>
	);
};
