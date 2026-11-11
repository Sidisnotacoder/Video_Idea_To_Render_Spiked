import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { EXPO_IN_OUT, EXPO_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { Mark } from '../../../core/components/Logo.jsx';
import { bf } from './timing.js';

/**
 * The running credit meter: a small HUD pill, top right, live from the
 * briefing to the CRM sync. It never shows numbers (per-action credit costs
 * are internal, see pricingV2.js); it shows that the product is working and
 * that the balance barely moves. Each time SpikedAI does something a light
 * traces the pill's outline (trim path) and the bar blinks.
 *
 * The bar inside is the mark's "!" stem; at the studio it flies out and
 * becomes the glass monolith (see Studio.jsx, which reads METER_BAR).
 */
export const METER = { x: 1464, y: 22, w: 400, h: 74 };
export const METER_BAR = { x: METER.x + 24, y: METER.y + 13, w: 16, h: 50 };

const IN = bf(4.6);
const OUT = bf(26);
/** Beats where the product does something (brief ready, answer surfaced, CRM synced). */
export const METER_TICKS = [9.1, 16.25, 21.7].map(bf);

/** Balance as a share of the month: it starts full and barely dents. */
export const meterLevel = (frame) => {
	let l = 1;
	for (const t of METER_TICKS) l -= 0.012 * ease(frame, t, t + 18, 0, 1);
	l -= 0.01 * ease(frame, bf(13), bf(20), 0, 1, (x) => x); // live minutes during the call
	return l;
};

export const CreditMeter = () => {
	const frame = useCurrentFrame();
	if (frame < IN || frame >= OUT) return null;

	// shape-layer build: a dot, then the pill stretches out of it
	const dot = sp(frame, IN, SPRING.pop);
	const stretch = ease(frame, IN + 8, IN + 30, 0, 1, EXPO_IN_OUT);
	const w = 30 + (METER.w - 30) * stretch;
	const textT = ease(frame, IN + 22, IN + 40, 0, 1, EXPO_OUT);
	const level = meterLevel(frame);

	// the latest tick drives the trim-path trace and the blink
	const last = [...METER_TICKS].reverse().find((t) => frame >= t);
	const k = last == null ? 1 : ease(frame, last, last + 34, 0, 1, EXPO_OUT);
	const blink = last == null ? 0 : ease(frame, last, last + 4, 0, 1) * ease(frame, last + 4, last + 26, 1, 0);

	return (
		<div style={{ position: 'absolute', left: METER.x + METER.w - w, top: METER.y, width: w, height: METER.h, transform: `scale(${dot})`, transformOrigin: '100% 50%', zIndex: 40 }}>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					borderRadius: METER.h / 2,
					background: 'rgba(14,14,16,0.78)',
					border: `1px solid ${C.line2}`,
					boxShadow: `0 18px 50px rgba(0,0,0,0.55), 0 0 ${40 * blink}px rgba(239,68,68,${0.45 * blink})`,
					backdropFilter: 'blur(14px)',
					overflow: 'hidden',
				}}
			>
				{/* the "!" bar gauge */}
				<div style={{ position: 'absolute', left: METER_BAR.x - METER.x, top: METER_BAR.y - METER.y, width: METER_BAR.w, height: METER_BAR.h, borderRadius: 4, background: 'rgba(255,255,255,0.1)', overflow: 'hidden', opacity: stretch }}>
					<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${level * 100}%`, background: `linear-gradient(180deg, ${blink > 0.1 ? '#fff' : '#ff6b7d'}, ${C.logoRed})` }} />
				</div>
				<div style={{ position: 'absolute', left: METER_BAR.x - METER.x + 2, top: METER_BAR.y - METER.y + METER_BAR.h + 3, width: 12, height: 6, borderRadius: 2, background: C.logoRed, opacity: stretch }} />

				<div style={{ position: 'absolute', left: 64, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: textT, filter: `blur(${(1 - textT) * 6}px)`, whiteSpace: 'nowrap' }}>
					<div style={{ fontFamily: FONT.mono, fontSize: 14, letterSpacing: `${0.18 + (1 - textT) * 0.3}em`, color: C.text2 }}>BUSINESS PRO · LIVE</div>
					<div style={{ fontFamily: FONT.sans, fontSize: 22, fontWeight: 700, color: C.text, marginTop: 3, letterSpacing: '-0.01em' }}>Credits this month</div>
				</div>
				<div style={{ position: 'absolute', right: 20, top: '50%', transform: `translateY(-50%) scale(${0.9 + 0.1 * textT})`, opacity: textT }}>
					<Mark size={30} />
				</div>
			</div>

			{/* trim path: a light runs once around the outline on each tick */}
			{last != null && k < 1 && (
				<svg width={METER.w} height={METER.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
					<rect
						x={0.5}
						y={0.5}
						width={METER.w - 1}
						height={METER.h - 1}
						rx={METER.h / 2}
						fill="none"
						stroke={C.red}
						strokeWidth={2.5}
						strokeLinecap="round"
						pathLength={1}
						strokeDasharray="0.22 0.78"
						strokeDashoffset={-k * 1.1}
						opacity={1 - ease(frame, last + 22, last + 34, 0, 1)}
						style={{ filter: 'drop-shadow(0 0 6px rgba(239,68,68,0.9))' }}
					/>
				</svg>
			)}
		</div>
	);
};
