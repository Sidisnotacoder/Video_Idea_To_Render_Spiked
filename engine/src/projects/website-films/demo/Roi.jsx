import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { Chip, Eyebrow, Label, Panel } from '../../../core/components/ui.jsx';
import { ClickSpark, Cursor, Glow, GridFloor } from '../../../core/components/fx.jsx';
import { Whip, cursorAt } from './kit.jsx';
import { useTiming } from './timing.js';

/**
 * The ROI calculator from /pricing (calculator.js, "Sales Team" persona): the
 * cursor drags hours-per-week up to 11 and the outputs follow live:
 * hours × 60% reclaimed × 4.33 weeks, × $65/hr. A directional model, labelled as such.
 */
const RECLAIM = 0.6;
const RATE = 65;

const CARD = { x: 220, y: 170, w: 1480, h: 720 };
const TRACK = { x: CARD.x + 70, y: CARD.y + 360, w: 760 };
const MAX_H = 20;

export const Roi = () => {
	const frame = useCurrentFrame();
	const { lf, sectionLength } = useTiming();
	const L = (b) => lf('roi', b);
	const GRAB = L(46);
	const RELEASE = L(47.8);
	const len = sectionLength('roi');
	const hours = ease(frame, GRAB, RELEASE, 4, 11, EXPO_IN_OUT);
	const knobX = TRACK.x + (hours / MAX_H) * TRACK.w;
	const back = hours * RECLAIM * 4.33;
	const value = back * RATE;
	const cur = cursorAt(
		frame,
		[
			{ f: 0, x: 2000, y: 1100 },
			{ f: L(44.8), x: 1900, y: 1000 },
			{ f: GRAB - 2, x: TRACK.x + (4 / MAX_H) * TRACK.w, y: TRACK.y },
			{ f: RELEASE, x: knobX, y: TRACK.y },
			{ f: L(49.2), x: knobX + 60, y: TRACK.y + 60 },
		],
		[GRAB],
	);
	const dragging = frame >= GRAB && frame <= RELEASE;
	const enter = sp(frame, 0, SPRING.heavy);

	return (
		<Whip length={len}>
			<GridFloor opacity={0.3} drift={frame * 0.6} />
			<Glow x="70%" y="50%" size={1300} opacity={0.15} />
			<div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transform: `scale(${0.96 + 0.04 * enter})` }}>
				<Panel pad={60} style={{ height: '100%', boxSizing: 'border-box' }}>
					<Eyebrow style={{ fontSize: 15, padding: '9px 18px' }}>ROI calculator</Eyebrow>
					<div style={{ marginTop: 26, display: 'flex', gap: 12 }}>
						{['Individual rep', 'Sales team', 'Enterprise'].map((p, i) => (
							<Chip key={p} color={i === 1 ? C.ink : C.text2} bg={i === 1 ? '#fff' : 'rgba(255,255,255,0.04)'} border={i === 1 ? '#fff' : C.line2} size={19}>
								{p}
							</Chip>
						))}
					</div>

					<Label style={{ marginTop: 70 }}>Hours a week on prep, notes and follow-up, per rep</Label>
				</Panel>
			</div>

			{/* slider (drawn in page space so the cursor lines up) */}
			<div style={{ position: 'absolute', left: TRACK.x, top: TRACK.y - 5, width: TRACK.w, height: 10, borderRadius: 10, background: C.s4 }}>
				<div style={{ width: knobX - TRACK.x, height: '100%', borderRadius: 10, background: C.red }} />
			</div>
			<div style={{ position: 'absolute', left: knobX - 20, top: TRACK.y - 20, width: 40, height: 40, borderRadius: '50%', background: '#fff', boxShadow: dragging ? '0 0 0 10px rgba(239,68,68,0.25)' : '0 4px 12px rgba(0,0,0,0.4)' }} />
			<div style={{ position: 'absolute', left: TRACK.x + TRACK.w + 40, top: TRACK.y - 34, fontSize: 56, fontWeight: 800, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>{Math.round(hours)} h</div>

			{/* outputs */}
			<div style={{ position: 'absolute', left: TRACK.x, top: TRACK.y + 110, display: 'flex', gap: 60 }}>
				<Output label="Hours back per rep, per month" value={`≈ ${Math.round(back)} hrs`} hot frame={frame} />
				<Output label="Value of that time, per rep" value={`≈ $${(Math.round(value / 10) * 10).toLocaleString('en-US')}`} frame={frame} />
				<Output label="Business Pro, per seat" value="$55 / mo" frame={frame} />
			</div>
			<div style={{ position: 'absolute', left: TRACK.x, top: CARD.y + CARD.h - 70, fontSize: 17, color: C.muted, maxWidth: 1300 }}>
				A directional model from the figures you enter (60% of that time reclaimed, $65/hr), not a measured customer result.
			</div>

			<Cursor x={cur.x - 6} y={cur.y - 6} press={cur.press} />
			<ClickSpark x={TRACK.x + (4 / MAX_H) * TRACK.w} y={TRACK.y} at={GRAB} radius={70} />
		</Whip>
	);
};

const Output = ({ label, value, hot, frame }) => (
	<div style={{ opacity: ease(frame, 20, 34, 0, 1) }}>
		<div style={{ fontSize: 20, color: C.text2, fontWeight: 600 }}>{label}</div>
		<div style={{ marginTop: 10, fontSize: 84, fontWeight: 800, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums', ...(hot ? monochrome : {}) }}>{value}</div>
	</div>
);
