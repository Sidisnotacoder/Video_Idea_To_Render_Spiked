import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { Chip, Eyebrow, FlipText, Panel } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { ClickSpark, Cursor, Glow, GridFloor } from '../../../core/components/fx.jsx';
import { Pop, Roll, Segmented, Whip, cursorAt } from './kit.jsx';
import { useTiming } from './timing.js';

/**
 * The pricing panel, worked by a cursor in time with Ruby:
 *   "Start at twenty dollars a month."           panels rise, prices roll up
 *   "For teams, Business Pro is fifty-five a seat." click Team: names flip, per seat, 5-seat minimum
 *   "Pay annually and save twenty percent."      click Annual: prices roll down, Save 20% pops
 *   "every credit goes eighteen percent further." the camera pushes into the 18% chip
 * Numbers: src/lib/content/components/pricing/pricingV2.js.
 */

const PLANS = [
	{ solo: 'Starter', team: 'Starter Pro', monthly: 20, annual: 16, credits: '2,000 credits / month' },
	{ solo: 'Plus', team: 'Business Pro', monthly: 55, annual: 44, credits: '5,500 credits / month', hero: true },
	{ solo: 'Enterprise', team: 'Enterprise', custom: true, credits: 'Custom usage, sized to you' },
];
const INCLUDED = ['Live in Meet, Teams, Zoom and in person', 'Research, simulations and proposals', 'Syncs to HubSpot automatically'];
const ENTERPRISE = ['Volume credits for every user', 'Admin controls and analytics', 'Enterprise support'];

const PANEL = { y: 250, w: 500, h: 700, gap: 40 };
const px = (k) => 960 + (k - 1) * (PANEL.w + PANEL.gap) - PANEL.w / 2;

export const Plans = () => {
	const frame = useCurrentFrame();
	const { lf, sectionLength } = useTiming();
	const L = (b) => lf('plans', b);
	const TEAM = L(14.5);
	const ANNUAL = L(19.5);
	const ZOOM = L(24.8);
	const len = sectionLength('plans');
	const team = ease(frame, TEAM, TEAM + 14, 0, 1, EXPO_IN_OUT);
	const annual = ease(frame, ANNUAL, ANNUAL + 12, 0, 1, EXPO_IN_OUT);

	// camera: push into the hero panel's 18% chip
	const zoom = ease(frame, ZOOM, ZOOM + 40, 0, 1, EXPO_IN_OUT);
	const focus = { x: 960, y: 615 };
	const cam = `translate(${(960 - focus.x) * zoom}px, ${(540 - focus.y) * zoom}px) scale(${1 + 0.85 * zoom})`;

	const cur = cursorAt(
		frame,
		[
			{ f: 0, x: 2000, y: 1150 },
			{ f: L(13.1), x: 2000, y: 1150 },
			{ f: TEAM - 4, x: 1080, y: 175 },
			{ f: L(17.8), x: 1100, y: 190 },
			{ f: ANNUAL - 4, x: 1630, y: 172 },
			{ f: L(22.4), x: 1650, y: 190 },
			{ f: ZOOM, x: 2050, y: 900 },
		],
		[TEAM, ANNUAL],
	);

	return (
		<Whip length={len} drift={0}>
			<GridFloor opacity={0.35} drift={frame * 0.6} />
			<Glow x="50%" y="58%" size={1500} opacity={0.12 + 0.1 * zoom} />
			<AbsoluteFill style={{ transform: cam, transformOrigin: '960px 540px' }}>
				{/* header: eyebrow, plan type, billing */}
				<div style={{ position: 'absolute', left: 120, top: 140, opacity: ease(frame, 4, 16, 0, 1) }}>
					<Eyebrow>Pricing</Eyebrow>
				</div>
				<div style={{ position: 'absolute', left: 960 - 220, top: 140, opacity: ease(frame, 8, 20, 0, 1) }}>
					<Segmented a="Individual" b="Team" k={team} />
				</div>
				<div style={{ position: 'absolute', right: 120, top: 144, display: 'flex', alignItems: 'center', gap: 16, fontSize: 24, fontWeight: 700, opacity: ease(frame, 12, 24, 0, 1) }}>
					<span style={{ color: annual < 0.5 ? C.text : C.text2 }}>Monthly</span>
					<div style={{ position: 'relative', width: 84, height: 46, borderRadius: 46, background: annual > 0.5 ? C.red : C.s4, boxShadow: annual > 0.5 ? '0 0 26px rgba(239,68,68,0.5)' : 'none' }}>
						<div style={{ position: 'absolute', top: 5, left: 5 + 38 * annual, width: 36, height: 36, borderRadius: '50%', background: '#fff' }} />
					</div>
					<span style={{ color: annual > 0.5 ? C.text : C.text2 }}>Annual</span>
					<Pop at={ANNUAL + 6}>
						<Chip color="#fff" bg={C.green} border={C.green} size={18}>Save 20%</Chip>
					</Pop>
				</div>

				{PLANS.map((p, k) => (
					<PlanPanel key={p.solo} p={p} k={k} frame={frame} team={team} annual={annual} zoom={zoom} TEAM={TEAM} ANNUAL={ANNUAL} />
				))}
			</AbsoluteFill>

			<Cursor x={cur.x} y={cur.y} press={cur.press} />
			<ClickSpark x={1080 + 12} y={175 + 12} at={TEAM} radius={80} />
			<ClickSpark x={1630 + 12} y={172 + 12} at={ANNUAL} radius={80} />
		</Whip>
	);
};

const PlanPanel = ({ p, k, frame, team, annual, zoom, TEAM, ANNUAL }) => {
	const rise = sp(frame, 20 + k * 9, SPRING.magnet);
	const dim = p.hero ? 1 : 1 - 0.55 * zoom;
	const name = team > 0.5 ? p.team : p.solo;
	const nameKey = team > 0.5 ? 'team' : 'solo';
	const nameAt = team > 0.5 ? TEAM + 6 : 20 + k * 9;
	const price = annual > 0.5 ? p.annual : p.monthly;
	return (
		<div style={{ position: 'absolute', left: px(k), top: PANEL.y, width: PANEL.w, height: PANEL.h, transform: `translateY(${(1 - rise) * 120}px)`, opacity: Math.min(1, rise * 1.4) * dim }}>
			<Panel pad={40} glow={p.hero} style={{ height: '100%', boxSizing: 'border-box', borderColor: p.hero ? 'rgba(239,68,68,0.55)' : undefined, background: p.hero ? `linear-gradient(160deg, rgba(239,68,68,0.14), rgba(239,68,68,0.02) 55%), ${C.s1}` : undefined }}>
				{p.hero && (
					<div style={{ position: 'absolute', top: -20, left: 40 }}>
						<Pop at={40}>
							<Chip color="#fff" bg={C.red} border={C.red} size={16}>MOST POPULAR</Chip>
						</Pop>
					</div>
				)}
				<div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', height: 50 }}>
					<FlipText key={nameKey} text={name} start={nameAt} stagger={1.6} />
				</div>

				{/* price */}
				<div style={{ marginTop: 26, display: 'flex', alignItems: 'baseline', gap: 10, height: 130 }}>
					{p.custom ? (
						<span style={{ fontSize: 96, fontWeight: 800, letterSpacing: '-0.05em', ...monochrome }}>Custom</span>
					) : (
						<>
							<span style={{ fontSize: 130, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 1 }}>
								<Roll from={annual > 0.5 ? p.monthly : 0} to={price} a={annual > 0.5 ? ANNUAL + 4 : 26 + k * 9} b={annual > 0.5 ? ANNUAL + 50 : 70 + k * 9} prefix="$" />
							</span>
							<span style={{ fontSize: 24, fontWeight: 600, color: C.text2 }}>{team > 0.5 ? '/ seat / mo' : '/ mo'}</span>
						</>
					)}
				</div>
				<div style={{ height: 30, fontSize: 19, color: C.text2, opacity: p.custom ? 0 : annual }}>billed annually</div>

				<div style={{ marginTop: 18, height: 1, background: C.line2 }} />
				<div style={{ marginTop: 22, fontSize: 24, fontWeight: 700 }}>{p.credits}</div>
				<div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', minHeight: 44 }}>
					{p.hero && (
						<div style={{ transform: `scale(${1 + 0.18 * zoom})`, transformOrigin: '0 50%' }}>
							<Chip icon="sparkles" color="#fff" bg={`rgba(239,68,68,${0.2 + 0.6 * zoom})`} border="rgba(239,68,68,0.6)" size={19}>
								18% more credits
							</Chip>
						</div>
					)}
					{!p.custom && (
						<Pop at={TEAM + 14 + k * 4}>
							<Chip icon="users" size={17} style={{ opacity: team }}>5-seat minimum</Chip>
						</Pop>
					)}
				</div>

				<div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
					{(p.custom ? ENTERPRISE : INCLUDED).map((line, i) => (
						<div key={line} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 20, color: C.text2, opacity: ease(frame, 50 + k * 9 + i * 6, 64 + k * 9 + i * 6, 0, 1) }}>
							<Icon name="check" size={20} color={C.green} stroke={3} />
							{line}
						</div>
					))}
				</div>

				<div style={{ position: 'absolute', left: 40, right: 40, bottom: 40, height: 64, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, background: p.hero ? C.red : 'rgba(255,255,255,0.06)', border: p.hero ? 'none' : `1px solid ${C.line2}`, boxShadow: p.hero ? '0 12px 30px rgba(239,68,68,0.35)' : 'none' }}>
					{p.custom ? 'Contact sales' : `Get ${name}`}
				</div>
			</Panel>
		</div>
	);
};
