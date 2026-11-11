import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { Eyebrow, Reveal } from '../../../core/components/ui.jsx';
import { Glow, GridFloor } from '../../../core/components/fx.jsx';
import { Roll, Whip } from '../demo/kit.jsx';
import { local, sectionLength } from './timing.js';

/**
 * The ROI model as a graph: "Our ROI model estimates about twenty-nine hours
 * back per person, every month."
 * Two lines over a year, per rep, on one dollar axis: the value of the time
 * back (calculator.js "Sales Team" persona: 11 h a week, 60% reclaimed, 4.33
 * weeks, $65/hr ≈ $1,860 a month) against the Business Pro seat ($55 a month,
 * billed monthly). Both draw left to right, then their year-end totals roll
 * up as direct labels. A directional model, labeled as such.
 */
const L = (b) => local('roi', b);
const DRAW = [L(66.8), L(70.4)];
const LABELS = L(70.2);

const HOURS = 11 * 0.6 * 4.33; // ≈ 28.6 hours back a month
const VALUE = HOURS * 65; // ≈ $1,858 a month
const SEAT = 55;
const MONTHS = 12;
const Y_MAX = 25000;
const PLOT = { x: 260, y: 330, w: 1180, h: 520 };
const X = (m) => PLOT.x + (m / MONTHS) * PLOT.w;
const Y = (v) => PLOT.y + PLOT.h - (v / Y_MAX) * PLOT.h;
const TICKS = [0, 5000, 10000, 15000, 20000, 25000];

export const RoiGraph = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('roi');
	const t = ease(frame, DRAW[0], DRAW[1], 0, 1, EXPO_IN_OUT);
	const m = t * MONTHS; // months drawn so far
	const axes = ease(frame, 6, 22, 0, 1);

	const valueLine = `M ${X(0)} ${Y(0)} L ${X(m)} ${Y(VALUE * m)}`;
	const area = `${valueLine} L ${X(m)} ${Y(0)} Z`;
	const seatLine = `M ${X(0)} ${Y(0)} L ${X(m)} ${Y(SEAT * m)}`;
	const lab = frame >= LABELS ? sp(frame, LABELS, SPRING.magnet) : 0;

	return (
		<Whip length={len}>
			<GridFloor opacity={0.2} drift={frame * 0.5} />
			<Glow x="60%" y="45%" size={1300} opacity={0.13} />

			<div style={{ position: 'absolute', left: 120, top: 90 }}>
				<div style={{ opacity: ease(frame, 2, 14, 0, 1) }}>
					<Eyebrow style={{ fontSize: 15, padding: '9px 18px' }}>ROI model · per rep</Eyebrow>
				</div>
				<div style={{ marginTop: 20, fontSize: 72, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.05 }}>
					<Reveal start={6}><span style={monochrome}>About 29 hours back, every month.</span></Reveal>
				</div>
			</div>

			<svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
				<defs>
					<linearGradient id="roiArea" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={C.red} stopOpacity="0.32" />
						<stop offset="1" stopColor={C.red} stopOpacity="0" />
					</linearGradient>
				</defs>
				{/* recessive grid and axis labels */}
				<g opacity={axes}>
					{TICKS.map((v) => (
						<g key={v}>
							<line x1={PLOT.x} x2={PLOT.x + PLOT.w} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? C.line2 : C.line} strokeWidth={v === 0 ? 2 : 1} />
							<text x={PLOT.x - 20} y={Y(v) + 6} textAnchor="end" fill={C.text2} fontFamily={FONT.mono} fontSize={17}>{v === 0 ? '$0' : `$${v / 1000}k`}</text>
						</g>
					))}
					{[1, 3, 6, 9, 12].map((mm) => (
						<text key={mm} x={X(mm)} y={PLOT.y + PLOT.h + 40} textAnchor="middle" fill={C.text2} fontFamily={FONT.mono} fontSize={17}>{`Month ${mm}`}</text>
					))}
				</g>
				{t > 0 && (
					<>
						<path d={area} fill="url(#roiArea)" />
						<path d={seatLine} stroke="#a1a1aa" strokeWidth={4} fill="none" strokeLinecap="round" />
						<path d={valueLine} stroke={C.red} strokeWidth={5} fill="none" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.6))' }} />
						<circle cx={X(m)} cy={Y(VALUE * m)} r={10} fill="#fff" stroke={C.red} strokeWidth={4} />
						<circle cx={X(m)} cy={Y(SEAT * m)} r={8} fill="#fff" stroke="#a1a1aa" strokeWidth={3} />
					</>
				)}
			</svg>

			{/* direct labels at the year end: text in text colors, the line beside it carries identity */}
			<div style={{ position: 'absolute', left: X(MONTHS) + 34, top: Y(VALUE * MONTHS) - 46, opacity: Math.min(1, lab * 1.4), transform: `translateX(${(1 - lab) * 20}px)` }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 19, fontWeight: 600, color: C.text2 }}>
					<div style={{ width: 22, height: 5, borderRadius: 3, background: C.red }} /> Value of the time back
				</div>
				<div style={{ marginTop: 6, fontSize: 60, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>
					≈ <Roll from={0} to={Math.round((VALUE * MONTHS) / 100) * 100} a={LABELS} b={LABELS + 40} prefix="$" />
				</div>
			</div>
			<div style={{ position: 'absolute', left: X(MONTHS) + 34, top: Y(SEAT * MONTHS) - 74, opacity: Math.min(1, lab * 1.4), transform: `translateX(${(1 - lab) * 20}px)` }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 19, fontWeight: 600, color: C.text2 }}>
					<div style={{ width: 22, height: 4, borderRadius: 3, background: '#a1a1aa' }} /> Business Pro seat
				</div>
				<div style={{ marginTop: 6, fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, color: C.text2 }}>
					<Roll from={0} to={SEAT * MONTHS} a={LABELS} b={LABELS + 40} prefix="$" />
				</div>
			</div>

			<div style={{ position: 'absolute', left: PLOT.x, top: PLOT.y + PLOT.h + 84, fontSize: 17, color: C.muted, maxWidth: 1400 }}>
				A directional model, not a measured customer result: 11 hours a week on prep, notes and follow-up, 60% reclaimed, $65/hr, over 12 months. Seat billed monthly.
			</div>
		</Whip>
	);
};
