import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { Chip, Eyebrow, Label, Panel, Reveal } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { ClickSpark, Cursor, Glow } from '../../../core/components/fx.jsx';
import { Pop, Roll, Whip, cursorAt } from '../demo/kit.jsx';
import { local, sectionLength } from './timing.js';

/**
 * How to pay: "Paying is easy. Sign up in one click with Link or Klarna, or on
 * your Google Cloud bill. You pay as you go, metered in real time."
 * Klarna isn't in checkout yet; it has to be enabled in Stripe before this
 * ships publicly.
 * Three ways in (Stripe card, Link or Klarna, Google Cloud Marketplace, UPI AutoPay in
 * India: src/lib/checkout.svelte.js, inr-plans.js, partners.js), and under all
 * three the Metronome rail that meters credits and turns usage into the
 * invoice (the billing backend's metronome_pricing).
 */
const L = (b) => local('pay', b);
const CARDS_AT = [L(75.4), L(75.8), L(76.2)];
const CLICK = L(76.6);
const GCM = L(78.4);
const UPI = L(79.4);
const RAIL = L(80.8);
const COUNT = [L(81.2), L(83.2)];
const CHIPS = L(85.2);

const CARD = { y: 330, w: 500, h: 330, x: (i) => 170 + i * 540 };
const LINK_BTN = { x: CARD.x(0) + 36, y: CARD.y + 150, w: 428, h: 78 };
const RAILBOX = { x: 170, y: 770, w: 1580, h: 104 };

export const Pay = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('pay');
	const paid = frame >= CLICK + 10;
	const spin = frame >= CLICK && frame < CLICK + 10;
	const gcm = ease(frame, GCM, GCM + 16, 0, 1);
	const rail = ease(frame, RAIL, RAIL + 30, 0, 1, EXPO_IN_OUT);
	const cur = cursorAt(
		frame,
		[
			{ f: 0, x: 2000, y: 1100 },
			{ f: CARDS_AT[0] + 10, x: 1500, y: 1000 },
			{ f: CLICK - 4, x: LINK_BTN.x + LINK_BTN.w / 2, y: LINK_BTN.y + LINK_BTN.h / 2 },
			{ f: L(77.8), x: LINK_BTN.x + LINK_BTN.w / 2 + 60, y: LINK_BTN.y + 170 },
			{ f: L(79.6), x: 2050, y: 1150 },
		],
		[CLICK],
	);

	return (
		<Whip length={len}>
			<Glow x="50%" y="55%" size={1500} opacity={0.12} />

			<div style={{ position: 'absolute', left: 170, top: 90 }}>
				<div style={{ opacity: ease(frame, 2, 14, 0, 1) }}>
					<Eyebrow style={{ fontSize: 15, padding: '9px 18px' }}>How to pay</Eyebrow>
				</div>
				<div style={{ marginTop: 20, fontSize: 80, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.05 }}>
					<Reveal start={6}><span style={monochrome}>Pay your way. Easy signup, pay as you go.</span></Reveal>
				</div>
			</div>

			{/* 1 · Stripe: card or Link */}
			<Card i={0} frame={frame} label="Card, Link or Klarna" title="Stripe" caption="Sign up in one click. Pay monthly or annually, or in installments with Klarna.">
				<div style={{ position: 'absolute', left: 36, top: 150, width: LINK_BTN.w, height: LINK_BTN.h, borderRadius: 16, background: paid ? C.green : '#00d66f', color: '#0b1d12', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 28, fontWeight: 800, transform: `scale(${1 - cur.press * 0.04})`, boxShadow: '0 14px 34px rgba(0,214,111,0.3)' }}>
					{spin && <div style={{ width: 32, height: 32, borderRadius: '50%', border: '4px solid rgba(11,29,18,0.25)', borderTopColor: '#0b1d12', transform: `rotate(${(frame - CLICK) * 40}deg)` }} />}
					{!spin && !paid && <>Pay with Link</>}
					{paid && (
						<div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#fff', transform: `scale(${sp(frame, CLICK + 10, SPRING.magnet)})` }}>
							<Icon name="check" size={32} color="#fff" stroke={3} /> Paid
						</div>
					)}
				</div>
				{/* Klarna, beside Link */}
				<div style={{ position: 'absolute', right: 36, top: 26, padding: '8px 16px', borderRadius: 10, background: '#FFB3C7', color: '#0b0b0b', fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', opacity: ease(frame, CARDS_AT[0] + 10, CARDS_AT[0] + 22, 0, 1) }}>
					Klarna.
				</div>
			</Card>

			{/* 2 · Google Cloud Marketplace */}
			<Card i={1} frame={frame} label="Through your cloud account" title="Google Cloud Marketplace" caption="On your existing Google Cloud bill, through the agreements you already have." lit={gcm}>
				<div style={{ position: 'absolute', left: 36, right: 36, top: 150, height: 78, borderRadius: 16, background: '#fff', color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 23, fontWeight: 700, boxShadow: gcm > 0.05 ? `0 0 0 ${4 * gcm}px rgba(66,133,244,0.6), 0 0 ${50 * gcm}px rgba(66,133,244,0.45)` : '0 10px 26px rgba(0,0,0,0.35)' }}>
					<Img src={staticFile('logos/googlecloud-mark.svg')} style={{ width: 36, height: 36 }} />
					Buy on Marketplace
				</div>
			</Card>

			{/* 3 · UPI AutoPay (India) */}
			<Card i={2} frame={frame} label="In India" title="UPI AutoPay" caption="Pay monthly in rupees, with GST included." lit={ease(frame, UPI, UPI + 16, 0, 1)}>
				<div style={{ position: 'absolute', left: 36, right: 36, top: 150, height: 78, borderRadius: 16, background: 'rgba(255,255,255,0.06)', border: `1px solid ${C.line2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 26, fontWeight: 800 }}>
					<span style={{ fontSize: 34, color: C.amber }}>₹</span> Pay with UPI
				</div>
			</Card>

			{/* connectors: each way to pay runs on the same metering */}
			<svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
				{[0, 1, 2].map((i) => {
					const x = CARD.x(i) + CARD.w / 2;
					const y0 = CARD.y + CARD.h;
					const y1 = y0 + (RAILBOX.y - y0) * ease(frame, RAIL + 8, RAIL + 26, 0, 1);
					const flow = frame > RAIL + 26 ? y0 + (((frame - RAIL) * 3 + i * 30) % (RAILBOX.y - y0)) : null;
					return (
						<g key={i}>
							{y1 > y0 && <line x1={x} y1={y0} x2={x} y2={y1} stroke="rgba(239,68,68,0.7)" strokeWidth={2} strokeDasharray="6 8" />}
							{flow != null && <circle cx={x} cy={flow} r={5} fill="#fff" style={{ filter: 'drop-shadow(0 0 8px rgba(239,68,68,0.9))' }} />}
						</g>
					);
				})}
			</svg>

			{/* Metronome rail */}
			{rail > 0 && (
				<div style={{ position: 'absolute', left: RAILBOX.x, top: RAILBOX.y, width: RAILBOX.w * rail, height: RAILBOX.h, overflow: 'hidden', borderRadius: 22, border: '1px solid rgba(239,68,68,0.5)', background: `linear-gradient(90deg, rgba(239,68,68,0.14), rgba(239,68,68,0.04)), ${C.s1}`, boxShadow: '0 0 50px rgba(239,68,68,0.2)' }}>
					<div style={{ position: 'absolute', left: 0, top: 0, width: RAILBOX.w, height: '100%', display: 'flex', alignItems: 'center', padding: '0 36px', boxSizing: 'border-box', gap: 36, opacity: ease(frame, RAIL + 14, RAIL + 30, 0, 1) }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
							<Icon name="activity" size={30} color={C.red} stroke={2.5} />
							<div>
								<div style={{ fontFamily: FONT.mono, fontSize: 22, fontWeight: 700, letterSpacing: '0.16em' }}>METRONOME</div>
								<div style={{ fontSize: 15, color: C.text2, marginTop: 2 }}>Usage-based billing</div>
							</div>
						</div>
						<div style={{ width: 1, height: 52, background: C.line2 }} />
						<div style={{ flex: 1, fontSize: 25, fontWeight: 700, letterSpacing: '-0.01em' }}>
							Every credit metered in real time. Every invoice matches your usage.
						</div>
						<div style={{ textAlign: 'right' }}>
							<div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>
								<Roll from={0} to={4910} a={COUNT[0]} b={COUNT[1]} />
							</div>
							<Label style={{ marginTop: 4, fontSize: 12 }}>credits metered today</Label>
						</div>
					</div>
				</div>
			)}

			<div style={{ position: 'absolute', left: 0, right: 0, top: 940, display: 'flex', justifyContent: 'center', gap: 14 }}>
				<Pop at={CHIPS - 4}>
					<Chip icon="zap" color="#fff" bg="rgba(239,68,68,0.16)" border="rgba(239,68,68,0.5)" size={20}>Pay as you go</Chip>
				</Pop>
				<Pop at={CHIPS}>
					<Chip icon="sparkles" color="#fff" bg={C.green} border={C.green} size={20}>Save 20% annually</Chip>
				</Pop>
				<Pop at={CHIPS + 4}>
					<Chip icon="shieldCheck" color={C.text} size={20}>No overages</Chip>
				</Pop>
				<Pop at={CHIPS + 8}>
					<Chip icon="coins" color={C.text} size={20}>Top up from $5</Chip>
				</Pop>
			</div>

			<Cursor x={cur.x} y={cur.y} press={cur.press} />
			<ClickSpark x={LINK_BTN.x + LINK_BTN.w / 2} y={LINK_BTN.y + LINK_BTN.h / 2} at={CLICK} radius={110} color={C.green} />
		</Whip>
	);
};

const Card = ({ i, frame, label, title, caption, lit = 0, children }) => {
	const at = CARDS_AT[i];
	if (frame < at) return null;
	const t = sp(frame, at, SPRING.magnet);
	return (
		<div style={{ position: 'absolute', left: CARD.x(i), top: CARD.y, width: CARD.w, height: CARD.h, transform: `translateY(${(1 - t) * 70}px)`, opacity: Math.min(1, t * 1.4) }}>
			<Panel pad={36} style={{ height: '100%', boxSizing: 'border-box', borderColor: lit > 0.5 ? 'rgba(255,255,255,0.3)' : undefined }}>
				<Label>{label}</Label>
				<div style={{ marginTop: 12, fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>{title}</div>
				{children}
				<div style={{ position: 'absolute', left: 36, right: 36, top: 252, fontSize: 19, lineHeight: 1.4, color: C.text2 }}>{caption}</div>
			</Panel>
		</div>
	);
};
