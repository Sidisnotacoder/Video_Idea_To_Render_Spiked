import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { Chip, Eyebrow, Label, Panel } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { ClickSpark, Cursor, Glow } from '../../../core/components/fx.jsx';
import { Whip, cursorAt } from './kit.jsx';
import { lf, sectionLength } from './timing.js';

/**
 * Checkout: an order summary (Business Pro, 5 seats, annual) and the two ways
 * to pay. The cursor pays with Link in one click; then the camera eases over to
 * Google Cloud Marketplace as Ruby names it.
 */
const L = (b) => lf('checkout', b);
const PAY = L(62.6);
const GCM = L(65.5);

const ROWS = [
	['Plan', 'Business Pro · Team'],
	['Seats', '5 × $44 / seat / month'],
	['Billing', 'Annual · save 20%'],
	['Credits', '5,500 per seat, every month'],
];

const LEFT = { x: 160, y: 190, w: 760, h: 700 };
const RIGHT = { x: 1000, y: 190, w: 760, h: 700 };
const LINK_BTN = { x: RIGHT.x + 60, y: RIGHT.y + 190, w: 640, h: 92 };
const GCM_BTN = { x: RIGHT.x + 60, y: RIGHT.y + 420, w: 640, h: 92 };

/** Where a point on the panels lands once the camera has eased to the Marketplace button. */
const toScreen = (x, y) => ({ x: 1380 + (x - 1380) * 1.18 - 240, y: 650 + (y - 650) * 1.18 - 120 });

export const Checkout = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('checkout');
	const paid = frame >= PAY + 10;
	const spin = frame >= PAY && frame < PAY + 10;
	const done = sp(frame, PAY + 10, SPRING.magnet);
	const gcm = ease(frame, GCM, GCM + 30, 0, 1, EXPO_IN_OUT);
	const cam = `translate(${-gcm * 240}px, ${-gcm * 120}px) scale(${1 + 0.18 * gcm})`;
	const cur = cursorAt(
		frame,
		[
			{ f: 0, x: 2000, y: 1100 },
			{ f: L(60.6), x: 1900, y: 1000 },
			{ f: PAY - 4, x: LINK_BTN.x + LINK_BTN.w / 2, y: LINK_BTN.y + LINK_BTN.h / 2 },
			{ f: L(64.2), x: LINK_BTN.x + LINK_BTN.w / 2 + 40, y: LINK_BTN.y + 140 },
			{ f: GCM + 20, ...toScreen(GCM_BTN.x + GCM_BTN.w - 80, GCM_BTN.y + GCM_BTN.h / 2) },
		],
		[PAY],
	);

	return (
		<Whip length={len}>
			<Glow x="70%" y="45%" size={1400} opacity={0.14} />
			<div style={{ position: 'absolute', inset: 0, transform: cam, transformOrigin: '1380px 650px' }}>
				{/* order summary */}
				<div style={{ position: 'absolute', left: LEFT.x, top: LEFT.y, width: LEFT.w, height: LEFT.h, opacity: ease(frame, 4, 18, 0, 1) }}>
					<Panel pad={50} style={{ height: '100%', boxSizing: 'border-box' }}>
						<Eyebrow style={{ fontSize: 15, padding: '9px 18px' }}>Checkout</Eyebrow>
						<div style={{ marginTop: 30, display: 'flex', flexDirection: 'column' }}>
							{ROWS.map(([k, v], i) => {
								const t = sp(frame, 10 + i * 5, SPRING.snap);
								return (
									<div key={k} style={{ display: 'flex', alignItems: 'center', padding: '20px 0', borderTop: `1px solid ${C.line}`, fontSize: 23, opacity: t, transform: `translateY(${(1 - t) * 14}px)` }}>
										<span style={{ width: 160, color: C.text2 }}>{k}</span>
										<span style={{ fontWeight: 700 }}>{v}</span>
									</div>
								);
							})}
						</div>
						<div style={{ position: 'absolute', left: 50, right: 50, bottom: 50, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', borderTop: `1px solid ${C.line2}`, paddingTop: 26 }}>
							<span style={{ fontSize: 24, color: C.text2 }}>Total, billed annually</span>
							<span style={{ fontSize: 64, fontWeight: 800, letterSpacing: '-0.04em' }}>$2,640</span>
						</div>
					</Panel>
				</div>

				{/* payment */}
				<div style={{ position: 'absolute', left: RIGHT.x, top: RIGHT.y, width: RIGHT.w, height: RIGHT.h, opacity: ease(frame, 10, 24, 0, 1) }}>
					<Panel pad={60} style={{ height: '100%', boxSizing: 'border-box' }}>
						<Label>Pay in one click</Label>
						<div style={{ position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center', fontSize: 18, color: C.muted, fontFamily: FONT.mono, letterSpacing: '0.1em' }}>CARD OR LINK · SECURED BY STRIPE</div>
						<div style={{ position: 'absolute', left: 60, right: 60, top: 350, display: 'flex', alignItems: 'center', gap: 18, color: C.text2, fontSize: 18 }}>
							<div style={{ flex: 1, height: 1, background: C.line2 }} />
							or
							<div style={{ flex: 1, height: 1, background: C.line2 }} />
						</div>
						<div style={{ position: 'absolute', left: 60, right: 60, top: 540, fontSize: 18, color: C.text2, textAlign: 'center' }}>Billed through your existing Google Cloud account</div>
					</Panel>
				</div>

				{/* Link button: press → spinner → paid */}
				<div style={{ position: 'absolute', left: LINK_BTN.x, top: LINK_BTN.y, width: LINK_BTN.w, height: LINK_BTN.h, borderRadius: 16, background: paid ? C.green : '#00d66f', color: '#0b1d12', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 30, fontWeight: 800, transform: `scale(${1 - cur.press * 0.04})`, boxShadow: '0 14px 34px rgba(0,214,111,0.3)', opacity: ease(frame, 14, 26, 0, 1) }}>
					{spin && <div style={{ width: 34, height: 34, borderRadius: '50%', border: '4px solid rgba(11,29,18,0.25)', borderTopColor: '#0b1d12', transform: `rotate(${(frame - PAY) * 40}deg)` }} />}
					{!spin && !paid && <>Pay with Link</>}
					{paid && (
						<div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#fff', transform: `scale(${done})` }}>
							<Icon name="check" size={34} color="#fff" stroke={3} /> Paid
						</div>
					)}
				</div>

				{/* Google Cloud Marketplace */}
				<div style={{ position: 'absolute', left: GCM_BTN.x, top: GCM_BTN.y, width: GCM_BTN.w, height: GCM_BTN.h, borderRadius: 16, background: '#fff', color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 27, fontWeight: 700, opacity: ease(frame, 18, 30, 0, 1), boxShadow: gcm > 0.05 ? `0 0 0 ${4 * gcm}px rgba(66,133,244,0.6), 0 0 ${50 * gcm}px rgba(66,133,244,0.45)` : '0 10px 26px rgba(0,0,0,0.35)' }}>
					<Img src={staticFile('logos/googlecloud-mark.svg')} style={{ width: 40, height: 40 }} />
					Buy on Google Cloud Marketplace
				</div>
			</div>

			{/* welcome toast */}
			{frame >= PAY + 18 && (
				<div style={{ position: 'absolute', left: 160, top: 70, transform: `translateY(${(1 - sp(frame, PAY + 18, SPRING.magnet)) * -60}px)`, opacity: Math.min(1, sp(frame, PAY + 18, SPRING.magnet) * 1.5) * (1 - gcm) }}>
					<Chip icon="check" color="#fff" bg="rgba(16,185,129,0.2)" border="rgba(16,185,129,0.6)" size={22}>Welcome to Business Pro. 5 seats ready.</Chip>
				</div>
			)}

			<Cursor x={cur.x} y={cur.y} press={cur.press} />
			<ClickSpark x={LINK_BTN.x + LINK_BTN.w / 2} y={LINK_BTN.y + LINK_BTN.h / 2} at={PAY} radius={110} color={C.green} />
		</Whip>
	);
};
