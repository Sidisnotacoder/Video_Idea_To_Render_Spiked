import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, rand, sp } from '../../../core/anim.js';
import { Chip, Eyebrow, FlipText, Panel, Reveal } from '../../../core/components/ui.jsx';
import { Logo } from '../../../core/components/Logo.jsx';
import { Glow } from '../../../core/components/fx.jsx';
import { Pop, Roll, Whip } from '../demo/kit.jsx';
import { FOOTNOTE, SQUARES } from './compare.js';
import { local, sectionLength } from './timing.js';

/**
 * "Most AI plans stack seats, add-ons, licenses and credits. SpikedAI is one
 * plan, built for the conversation itself."
 * Other AI pricing builds up as a wall of squares, one published fact each,
 * popping in one at a time and slightly askew (the pattern of the Concierge
 * demo's wall, concierge/Collage.jsx). Then the wall steps back and SpikedAI's
 * card rises above it, kept simple: one price, 18% more credits, 20% off
 * annually. The headline turns from price to execution and impact, into the
 * ROI graph. `named` shows vendor names and logos, or plain categories.
 */
const COLS = 4;
const SW = 380;
const SH = 180;
const GAP = 20;
const GW = COLS * SW + (COLS - 1) * GAP;
const WALL = { x: 960 - GW / 2, y: 340 };
const FIRST = 30;
const EVERY = 14;
const CARD_AT = 230; // ≈ beat 58.1
const CHIPS = [CARD_AT + 34, CARD_AT + 46];
const FLIP = CARD_AT + 10;

const popAt = (i) => FIRST + i * EVERY;

export const Compare = ({ named = true }) => {
	const frame = useCurrentFrame();
	const len = sectionLength('compare');
	const back = ease(frame, CARD_AT - 6, CARD_AT + 24, 0, 1, EXPO_IN_OUT);
	const card = frame < CARD_AT ? 0 : sp(frame, CARD_AT, SPRING.magnet);
	const wallScale = 1 - 0.06 * back;
	const out = ease(frame, FLIP - 4, FLIP + 10, 0, 1);

	return (
		<Whip length={len} drift={0.02}>
			<Glow x="50%" y="62%" size={1300} opacity={0.18 * card} />

			<div style={{ position: 'absolute', left: WALL.x, top: 90, width: 1700 }}>
				<div style={{ opacity: ease(frame, 2, 14, 0, 1) }}>
					<Eyebrow style={{ fontSize: 15, padding: '9px 18px' }}>How it compares</Eyebrow>
				</div>
				<div style={{ position: 'relative', marginTop: 20, height: 84, fontSize: 72, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.05, whiteSpace: 'nowrap' }}>
					{frame < FLIP + 12 && (
						<div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - out, transform: `translateY(${-out * 30}px)` }}>
							<Reveal start={6}><span style={monochrome}>Compare the price.</span></Reveal>
						</div>
					)}
					{frame >= FLIP && (
						<div style={{ position: 'absolute', left: 0, top: 0, width: 1700 }}>
							<FlipText text="Compare the execution. Compare the impact." start={FLIP + 4} stagger={0.8} letterStyle={monochrome} />
						</div>
					)}
				</div>
				<div style={{ marginTop: 14, fontSize: 28, color: C.text2, opacity: ease(frame, 16, 28, 0, 1) * (1 - out) }}>
					Most AI plans stack seats, add-ons, licenses and credits.
				</div>
			</div>

			{/* the wall: one square at a time, slightly askew */}
			<div style={{ position: 'absolute', left: WALL.x, top: WALL.y, width: GW, height: 3 * SH + 2 * GAP, transform: `scale(${wallScale})`, transformOrigin: '50% 50%', opacity: 1 - 0.72 * back, filter: back > 0.01 ? `blur(${3 * back}px)` : undefined }}>
				{SQUARES.map((s, i) => {
					const at = popAt(i);
					if (frame < at) return null;
					const k = sp(frame, at, SPRING.magnet);
					const tilt = (rand(i * 7.31) - 0.5) * 4;
					const dx = Math.sin((frame + i * 40) / 50) * 3;
					const dy = Math.cos((frame + i * 30) / 60) * 3;
					return (
						<div key={i} style={{ position: 'absolute', left: (i % COLS) * (SW + GAP), top: Math.floor(i / COLS) * (SH + GAP), width: SW, height: SH, opacity: Math.min(1, k * 1.5), transform: `translate(${dx}px, ${dy}px) rotate(${tilt}deg) scale(${0.7 + 0.3 * k})` }}>
							<Square s={s} named={named} />
						</div>
					);
				})}
			</div>

			{/* SpikedAI, above the wall */}
			{card > 0 && (
				<div style={{ position: 'absolute', left: 960 - 400, top: 380, width: 800, opacity: Math.min(1, card * 1.4), transform: `translateY(${(1 - card) * 80}px) scale(${0.92 + 0.08 * card})` }}>
					<Panel pad={48} radius={28} glow style={{ borderColor: 'rgba(239,68,68,0.6)', background: `linear-gradient(165deg, rgba(239,68,68,0.18), rgba(239,68,68,0.03) 60%), ${C.s1}`, boxShadow: '0 0 80px rgba(239,68,68,0.3), 0 50px 120px rgba(0,0,0,0.75)' }}>
						<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
							<Logo height={44} />
							<div style={{ fontSize: 24, fontWeight: 700, color: '#fecaca' }}>Business Pro</div>
						</div>
						<div style={{ marginTop: 28, display: 'flex', alignItems: 'baseline', gap: 12 }}>
							<span style={{ fontSize: 120, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 1 }}>
								<Roll from={0} to={55} a={CARD_AT + 4} b={CARD_AT + 34} prefix="$" />
							</span>
							<span style={{ fontSize: 28, fontWeight: 600, color: C.text2 }}>/ seat / mo</span>
						</div>
						<div style={{ marginTop: 28, display: 'flex', gap: 16, flexWrap: 'wrap', minHeight: 58 }}>
							<Pop at={CHIPS[0]}>
								<Chip icon="sparkles" color="#fff" bg={C.red} border={C.red} size={26}>18% more credits</Chip>
							</Pop>
							<Pop at={CHIPS[1]}>
								<Chip icon="check" color="#fff" bg={C.green} border={C.green} size={26}>Save 20% with an annual plan</Chip>
							</Pop>
						</div>
						<div style={{ marginTop: 26, fontSize: 24, color: C.text2, opacity: ease(frame, CHIPS[1] + 10, CHIPS[1] + 24, 0, 1) }}>
							One plan. Every capability. No other license to buy.
						</div>
					</Panel>
				</div>
			)}

			<div style={{ position: 'absolute', left: WALL.x, right: 100, top: 1000, fontSize: 16, color: C.muted, opacity: ease(frame, popAt(SQUARES.length - 1), popAt(SQUARES.length - 1) + 20, 0, 1) }}>
				{named ? FOOTNOTE.named : FOOTNOTE.unnamed}
			</div>
		</Whip>
	);
};

const Square = ({ s, named }) => (
	<div style={{ position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', padding: '26px 26px 22px', borderRadius: 18, background: C.s2, border: `1px solid ${C.line2}`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}>
		<div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 4, background: named ? s.color : C.line2 }} />
		<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
			{named && (
				<div style={{ width: 34, height: 34, borderRadius: 9, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
					<Img src={staticFile(s.logo)} style={{ width: 22, height: 22, objectFit: 'contain' }} />
				</div>
			)}
			<div style={{ fontFamily: named ? FONT.sans : FONT.mono, fontSize: named ? 19 : 14, fontWeight: named ? 700 : 500, letterSpacing: named ? '-0.01em' : '0.14em', textTransform: named ? 'none' : 'uppercase', color: C.text2, whiteSpace: 'nowrap' }}>
				{named ? s.vendor : s.category}
			</div>
		</div>
		<div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.15 }}>{named ? s.fact : s.unnamed}</div>
	</div>
);
