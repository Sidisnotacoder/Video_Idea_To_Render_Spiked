import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { SPRING, ease, sp } from '../../../core/anim.js';
import { Chip, Dot, Eyebrow, Label, Panel } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { ClickSpark, Cursor, Glow } from '../../../core/components/fx.jsx';
import { Pop, Roll, Toggle, Whip, cursorAt } from './kit.jsx';
import { useTiming } from './timing.js';

/**
 * Credits: a month of work, with no account or company named. Ruby, one of the Digital Colleagues on the
 * calls, is pinned on top; the other capabilities' usage lands underneath.
 * Each row shows how much work was done and a bar for its share of the
 * month's credits. No per-item credit figures: billing rates are internal and
 * stay off the videos. The shares are illustrative, sized so a month of
 * steady work (not one small task) is what draws the balance down.
 * The balance runs low, the cursor tops up $5 (590 credits at the public
 * Business Pro rate of 118 per dollar), and auto top-up sits on.
 * `meter` adds a small label naming what meters the balance (the story cut).
 */
const RUBY = { calls: 12, share: 1 };
const ACTIVITY = [
	{ beat: 33.8, icon: 'search', t: 'Research Agent', d: 'Briefings', n: 18, share: 0.38 },
	{ beat: 34.6, icon: 'database', t: 'Knowledge Agent', d: 'Answers with sources', n: 40, share: 0.3 },
	{ beat: 35.4, icon: 'play', t: 'Deal Simulator', d: 'Rehearsals', n: 9, share: 0.34 },
	{ beat: 36.2, icon: 'file', t: 'Proposal Agent', d: 'Proposals drafted', n: 6, share: 0.18 },
];

/** A share-of-credits bar, filling in as the row arrives. */
const Share = ({ k, t, color = C.red }) => (
	<div style={{ width: 150, height: 8, borderRadius: 8, background: C.s4, overflow: 'hidden', flexShrink: 0 }}>
		<div style={{ width: `${k * t * 100}%`, height: '100%', borderRadius: 8, background: color }} />
	</div>
);

const CARD = { x: 470, y: 150, w: 980, h: 780 };

export const Credits = ({ meter }) => {
	const frame = useCurrentFrame();
	const { lf, sectionLength } = useTiming();
	const L = (b) => lf('credits', b);
	const LOW = L(37.6);
	const TOPUP = L(38.7);
	const len = sectionLength('credits');
	const low = frame >= LOW && frame < TOPUP + 4;
	const toppedUp = frame >= TOPUP + 4;
	const btn = { x: CARD.x + 48 + 53, y: CARD.y + 600 + 32 }; // centre of the +$5 button
	const cur = cursorAt(
		frame,
		[
			{ f: 0, x: 2000, y: 1100 },
			{ f: L(37.0), x: 1900, y: 1060 },
			{ f: TOPUP - 4, x: btn.x, y: btn.y },
			{ f: L(40.6), x: btn.x + 40, y: btn.y + 30 },
			{ f: len, x: 2100, y: 1150 },
		],
		[TOPUP],
	);
	const auto = ease(frame, L(40.8), L(40.8) + 10, 0, 1);

	return (
		<Whip length={len}>
			<Glow x="50%" y="50%" size={1400} opacity={0.14} />
			<div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transform: `scale(${0.96 + 0.04 * sp(frame, 0, SPRING.heavy)})` }}>
				<Panel pad={48} glow={low} style={{ height: '100%', boxSizing: 'border-box', borderColor: low ? 'rgba(245,158,11,0.5)' : undefined }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
						<Eyebrow style={{ fontSize: 15, padding: '9px 18px' }}>Credits · Business Pro</Eyebrow>
						<div style={{ flex: 1 }} />
						{low && (
							<Pop at={LOW}>
								<Chip icon="alert" color={C.amber} bg="rgba(245,158,11,0.12)" border="rgba(245,158,11,0.45)" size={18}>Running low</Chip>
							</Pop>
						)}
					</div>

					<div style={{ marginTop: 22, display: 'flex', alignItems: 'baseline', gap: 16 }}>
						<span style={{ fontSize: 120, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 1, color: low ? C.amber : C.text }}>
							{toppedUp ? <Roll from={640} to={1230} a={TOPUP + 4} b={TOPUP + 40} /> : <Roll from={5500} to={640} a={L(33.6)} b={LOW} />}
						</span>
						<span style={{ fontSize: 26, fontWeight: 600, color: C.text2 }}>credits left this month</span>
					</div>

					<div style={{ marginTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
						<Label>Usage this month</Label>
						<Label>Share of credits</Label>
					</div>
					{/* Ruby, pinned on top */}
					<div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', borderRadius: 16, background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.45)', opacity: ease(frame, 4, 14, 0, 1) }}>
						<div style={{ width: 46, height: 46, borderRadius: 12, background: C.logoRed, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800 }}>R</div>
						<div style={{ flex: 1 }}>
							<div style={{ fontSize: 23, fontWeight: 800 }}>Ruby · Digital Colleagues</div>
							<div style={{ marginTop: 2, fontSize: 17, color: C.text2, display: 'flex', alignItems: 'center', gap: 8 }}>
								<Dot color={C.red} size={8} pulse={(frame % 40) / 40} />
								<span>Joined <Roll from={0} to={RUBY.calls} a={L(33.6)} b={LOW} /> calls</span>
							</div>
						</div>
						<Share k={RUBY.share} t={ease(frame, L(33.6), LOW, 0, 1)} />
					</div>
					<div style={{ marginTop: 10, height: 186, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 8 }}>
						{ACTIVITY.filter((a) => frame >= L(a.beat))
							.slice(-3)
							.reverse()
							.map((a) => {
								const t = sp(frame, L(a.beat), SPRING.snap);
								return (
									<div key={a.t} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '10px 18px', borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: `1px solid ${C.line}`, transform: `translateY(${(1 - t) * -30}px)`, opacity: t }}>
										<Icon name={a.icon} size={22} color={C.red} />
										<span style={{ fontSize: 20, fontWeight: 700 }}>{a.t}</span>
										<span style={{ flex: 1, fontSize: 17, color: C.text2, whiteSpace: 'nowrap' }}>{a.n} {a.d.toLowerCase()}</span>
										<Share k={a.share} t={Math.min(1, t)} color="rgba(239,68,68,0.7)" />
									</div>
								);
							})}
					</div>

					{/* top-up row */}
					<div style={{ position: 'absolute', left: 48, right: 48, top: 600, display: 'flex', alignItems: 'center', gap: 14 }}>
						{[5, 10, 20, 50, 100].map((d, i) => (
							<div key={d} style={{ width: 106, height: 64, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800, background: i === 0 && frame >= TOPUP ? C.red : 'rgba(255,255,255,0.06)', border: `1px solid ${i === 0 && frame >= TOPUP ? C.red : C.line2}`, transform: `scale(${i === 0 ? 1 - cur.press * 0.06 : 1})` }}>
								+${d}
							</div>
						))}
						<div style={{ flex: 1 }} />
						<div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 20, fontWeight: 600, color: C.text2, whiteSpace: 'nowrap' }}>
							Auto top-up <Toggle on={auto} />
						</div>
					</div>
					<div style={{ position: 'absolute', left: 48, bottom: 40, display: 'flex', gap: 12 }}>
						<Pop at={L(40)}>
							<Chip icon="shieldCheck" size={18} color={C.text}>No overages</Chip>
						</Pop>
						<Pop at={L(40.3)}>
							<Chip icon="zap" size={18} color={C.text}>No caps</Chip>
						</Pop>
					</div>
					{meter && (
						<div style={{ position: 'absolute', right: 48, bottom: 52, display: 'flex', alignItems: 'center', gap: 10, opacity: ease(frame, L(40.4), L(40.4) + 12, 0, 1) }}>
							<Icon name="activity" size={18} color={C.text2} />
							<Label>{meter}</Label>
						</div>
					)}
				</Panel>
			</div>

			{/* toast */}
			{frame >= TOPUP + 6 && (
				<div style={{ position: 'absolute', right: 120, top: 120, transform: `translateX(${(1 - sp(frame, TOPUP + 6, SPRING.magnet)) * 120}px)`, opacity: Math.min(1, sp(frame, TOPUP + 6, SPRING.magnet) * 1.5) }}>
					<Panel pad={0} radius={16} style={{ padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 16, borderColor: 'rgba(16,185,129,0.4)' }}>
						<div style={{ width: 42, height: 42, borderRadius: 99, background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
							<Icon name="check" size={22} color={C.green} stroke={3} />
						</div>
						<div>
							<div style={{ fontSize: 22, fontWeight: 700 }}>+590 credits added</div>
							<div style={{ fontSize: 17, color: C.text2, marginTop: 2, fontFamily: FONT.sans }}>$5 top-up · 18% more on Business Pro</div>
						</div>
					</Panel>
				</div>
			)}

			<Cursor x={cur.x} y={cur.y} press={cur.press} />
			<ClickSpark x={btn.x} y={btn.y} at={TOPUP} radius={90} />
		</Whip>
	);
};
