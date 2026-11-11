import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { EXPO_IN, EXPO_IN_OUT, SPRING, ease, lerp, rand, sp } from '../../../core/anim.js';
import { bf } from '../showreel/timing.js';
import { Logo } from '../../../core/components/Logo.jsx';
import { Icon } from '../../../core/components/Icon.jsx';

const GLYPHS = ' .:-=+*#%@01{}<>/$&';
// The overload: the noise a rep carries into a call.
const FRAGMENTS = [
	{ icon: 'mail', t: 'Inbox (47)' },
	{ icon: 'transcript', t: 'Team chat · 23 unread' },
	{ icon: 'database', t: 'CRM: 6 fields stale' },
	{ icon: 'calendar', t: 'Calendar conflict · 2:00' },
	{ icon: 'file', t: 'Pricing_v7_FINAL(2).xlsx' },
	{ icon: 'mic', t: 'Transcript 01:12:44' },
	{ icon: 'users', t: 'Who is the economic buyer?' },
	{ icon: 'alert', t: 'Follow-up overdue' },
	{ icon: 'bell', t: '3 new stakeholders' },
	{ icon: 'file', t: 'QBR_notes_old.docx' },
	{ icon: 'chart', t: 'Pipeline review moved' },
	{ icon: 'link', t: '14 open tabs' },
];

/** `exit={false}` holds on the finished logo instead of zooming into the square (the pricing story hands off from there). */
export const ColdOpen = ({ exit = true }) => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const V = height > width;
	const cell = 30;
	const cols = Math.ceil(width / cell), rows = Math.ceil(height / cell);
	const cx = width / 2, cy = height / 2;
	const S = V ? 200 : 180; // the mark's size once it locks
	const LOCK = bf(2); // 75: chime
	const converge = ease(frame, bf(1.25), LOCK, 0, 1, EXPO_IN_OUT);
	const density = ease(frame, 0, bf(1.4), 0.05, 0.85);
	const push = 1 + ease(frame, 0, LOCK, 0, 0.08, EXPO_IN);

	const chars = [];
	if (frame < LOCK + 2) {
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				const i = r * cols + c;
				const seed = rand(i * 1.37);
				if (seed > density) continue;
				const g = GLYPHS[Math.floor(rand(i + Math.floor(frame / 3) * 7.1) * GLYPHS.length)];
				const x0 = c * cell + cell / 2, y0 = r * cell + cell / 2;
				// each glyph is pulled to a random spot inside the square, far ones arrive last
				const tx = cx + (rand(i * 3.3) - 0.5) * S * 0.9, ty = cy + (rand(i * 5.1) - 0.5) * S * 0.9;
				const d = Math.hypot(x0 - cx, y0 - cy) / Math.hypot(cx, cy);
				const k = Math.min(1, Math.max(0, (converge - d * 0.35) / 0.65));
				const x = lerp(x0, tx, k), y = lerp(y0, ty, k);
				const hot = k > 0.2 || seed < 0.04;
				chars.push(
					<span key={i} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${1 - k * 0.4})`, color: hot ? C.red : seed < 0.3 ? C.text2 : C.muted, opacity: 0.4 + seed * 0.6, fontFamily: FONT.mono, fontSize: 20, fontWeight: 600 }}>
						{g}
					</span>,
				);
			}
		}
	}

	// readable fragments flicker in on 16ths, then get sucked in
	const frags = FRAGMENTS.map((f, i) => {
		const at = 6 + i * 4.7;
		const a = rand(i * 9.7) * Math.PI * 2;
		const rx = V ? width * 0.36 : width * 0.36, ry = V ? height * 0.36 : height * 0.34;
		const x0 = cx + Math.cos(a) * rx * (0.65 + rand(i) * 0.35), y0 = cy + Math.sin(a) * ry * (0.65 + rand(i + 4) * 0.35);
		const k = Math.min(1, Math.max(0, (converge - 0.1) / 0.75));
		const app = frame >= at ? 1 : 0;
		const flick = frame - at < 6 ? (Math.floor(frame) % 2 ? 0.35 : 1) : 1;
		if (!app || k >= 1) return null;
		return (
			<div key={i} style={{ position: 'absolute', left: lerp(x0, cx, k * k), top: lerp(y0, cy, k * k), transform: `translate(-50%,-50%) scale(${1 - k})`, opacity: flick * (1 - k), display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 10, border: `1px solid ${C.line2}`, background: 'rgba(18,18,20,0.85)', color: C.text2, fontFamily: FONT.mono, fontSize: 19, whiteSpace: 'nowrap' }}>
				<Icon name={f.icon} size={18} color={C.muted} />
				{f.t}
			</div>
		);
	});

	// lock: the overload becomes one signal
	const lockT = sp(frame, LOCK, SPRING.magnet);
	const stem = ease(frame, LOCK + 4, LOCK + 16, 0, 1);
	const dot = sp(frame, LOCK + 15, SPRING.pop);
	const WORD0 = bf(2.5);
	const letters = Array.from({ length: 6 }, (_, i) => sp(frame, WORD0 + i * 2.6, SPRING.snap));
	const wordT = ease(frame, WORD0, WORD0 + 22, 0, 1);
	// exit: letters drop, stem retracts, the square swallows the frame
	const OUT = exit ? bf(3.5) : 1e6;
	const outLetters = letters.map((l, i) => l * (1 - ease(frame, OUT - 6 + i * 1.2, OUT + 2 + i * 1.2, 0, 1)));
	const stemOut = 1 - ease(frame, OUT, OUT + 7, 0, 1, EXPO_IN);
	const zoom = exit ? ease(frame, OUT + 2, bf(4), 0, 1, EXPO_IN) : 0;
	const H = S;
	const logoW = (H * 460.9) / 100;
	const shift = (1 - wordT) * (logoW / 2 - H / 2) + ease(frame, OUT - 4, OUT + 6, 0, 1, EXPO_IN_OUT) * (logoW / 2 - H / 2);
	const scale = (frame < LOCK ? 0 : 1.25 - 0.25 * lockT) * (1 + zoom * (Math.max(width, height) / H) * 2.6);
	// glass sweep across the square on lock
	const sweep = ease(frame, LOCK, LOCK + 26, -1, 1.6, EXPO_IN_OUT);

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
			<AbsoluteFill style={{ transform: `scale(${push})` }}>
				{chars}
				{frags}
			</AbsoluteFill>
			{frame >= LOCK && (
				<div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) translateX(${shift}px)` }}>
					<div style={{ position: 'relative', transform: `scale(${scale})`, transformOrigin: `${H / 2}px ${H / 2}px` }}>
						<Logo height={H} stem={Math.min(stem, stemOut)} dot={Math.min(dot, stemOut)} letters={frame >= OUT - 6 ? outLetters : letters} />
						<div style={{ position: 'absolute', left: 0, top: 0, width: H, height: H, overflow: 'hidden', pointerEvents: 'none' }}>
							<div style={{ position: 'absolute', top: -H, left: sweep * H, width: H * 0.35, height: H * 3, transform: 'rotate(25deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), rgba(255,220,220,0.15), transparent)', mixBlendMode: 'screen' }} />
						</div>
					</div>
				</div>
			)}
			{/* lock flash */}
			<AbsoluteFill style={{ background: 'white', opacity: frame >= LOCK ? ease(frame, LOCK, LOCK + 8, 0.22, 0) : 0, pointerEvents: 'none' }} />
		</AbsoluteFill>
	);
};
