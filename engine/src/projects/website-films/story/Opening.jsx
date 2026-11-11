import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, EXPO_IN_OUT, SPRING, ease, rand, sp } from '../../../core/anim.js';
import { Logo } from '../../../core/components/Logo.jsx';
import { ClickSpark } from '../../../core/components/fx.jsx';
import { ColdOpen } from '../scenes/ColdOpen.jsx';
import { bf, sectionLength } from './timing.js';

/**
 * "Hi, I'm Ruby, one of your Digital Colleagues by SpikedAI."
 * The showreel's cold open runs as far as the finished SpikedAI logo. Then the
 * logo glitches, shrinks into a "by SpikedAI" sign-off, and "Ruby" decodes
 * above it: each letter scrambles through the cold open's ASCII glyphs before
 * it locks in the site's headline type (Inter 800, .monochrome). The square
 * period pops with a spark and "Digital Colleagues" rises in between the two,
 * then the period swallows the frame into the hook.
 */
const HAND = bf(3.5); // ColdOpen's logo is finished and still
// Paced to be read: the logo holds, then steps aside; each letter of Ruby gets
// its own beat; the finished lockup holds for about a second before the exit.
const GLITCH = [HAND, HAND + 12];
const SHRINK = [HAND + 8, HAND + 53];
const SCRAMBLE = bf(4.55);
const LOCKS = [bf(5.33), bf(5.73), bf(6.13), bf(6.53)];
const PERIOD = bf(7);
const SWEEP = [PERIOD + 4, PERIOD + 40];

const WORD = 'Ruby';
const SIZE = 250; // px
const TRACK = -0.045 * SIZE;
const GLYPHS = '.:-=+*#%@01{}<>/$&';
const LOGO_H = 180; // ColdOpen's logo height
const SIGN_H = 58;
const BY = 44; // "by" font size
const ROLE = 64; // "Digital Colleagues" font size

// Letter advances in Inter 800, so the scrambling slots already sit where the letters land.
const advances = () => {
	const ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
	if (!ctx) return WORD.split('').map(() => SIZE * 0.6);
	ctx.font = `800 ${SIZE}px Inter`;
	return WORD.split('').map((ch) => ctx.measureText(ch).width + TRACK);
};

export const Opening = () => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	if (frame < HAND) return <ColdOpen exit={false} />;

	const cx = width / 2, cy = height / 2;
	const len = sectionLength('cold');
	const OUT = len - 22;
	const zoom = ease(frame, OUT, len, 0, 1, EXPO_IN);
	const fade = 1 - ease(frame, OUT, OUT + 10, 0, 1);

	// the logo: glitch, then shrink down into the sign-off line
	const g = frame < GLITCH[1] ? 1 - (frame - GLITCH[0]) / (GLITCH[1] - GLITCH[0]) : 0;
	const jx = g * (rand(frame * 3.1) - 0.5) * 34;
	const s = ease(frame, SHRINK[0], SHRINK[1], 0, 1, EXPO_IN_OUT);
	const h = LOGO_H + (SIGN_H - LOGO_H) * s;
	const lw = (h * 460.9) / 100;
	const signY = cy + 205;
	const by = ease(frame, SHRINK[1] - 12, SHRINK[1] + 6, 0, 1);
	const byW = (BY * 1.25 + 18) * by; // "by" plus the gap, pushes the logo right as it appears
	const logoX = cx + byW / 2;
	const logoY = cy + (signY - cy) * s;

	// Ruby: four slots, each scrambling until its lock
	const adv = advances();
	const wordW = adv.reduce((a, b) => a + b, 0);
	const periodSize = SIZE * 0.2;
	const total = wordW + 14 + periodSize;
	const rubyY = cy - 125;
	let x = cx - total / 2;
	const slots = adv.map((a, i) => {
		const left = x;
		x += a;
		const lock = LOCKS[i];
		const live = frame >= SCRAMBLE + i * 4;
		const locked = frame >= lock;
		const t = locked ? sp(frame, lock, SPRING.pop) : 0;
		const glyph = GLYPHS[Math.floor(rand(i * 13.7 + Math.floor(frame / 4) * 5.3) * GLYPHS.length)];
		const jy = locked ? 0 : (rand(i + Math.floor(frame / 4) * 0.71) - 0.5) * 16;
		return { left, a, live, locked, t, glyph, jy, ch: WORD[i] };
	});
	const periodX = x + 14;
	const pt = frame >= PERIOD ? sp(frame, PERIOD, SPRING.pop) : 0;
	const sweep = ease(frame, SWEEP[0], SWEEP[1], -0.3, 1.3, EXPO_IN_OUT);
	const role = ease(frame, PERIOD - 6, PERIOD + 14, 0, 1, EXPO_IN_OUT);

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans }}>
			<AbsoluteFill style={{ opacity: fade }}>
				{/* the SpikedAI logo, with a split-colour ghost while it glitches */}
				{g > 0 && (
					<div style={{ position: 'absolute', left: logoX + jx + 10, top: logoY - 4, transform: 'translate(-50%,-50%)', opacity: 0.55 * g, mixBlendMode: 'screen' }}>
						<Logo height={h} wordColor={C.cyan} squareColor={C.cyan} />
					</div>
				)}
				<div style={{ position: 'absolute', left: logoX + jx, top: logoY, transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center' }}>
					<Logo height={h} />
				</div>
				{by > 0 && (
					<div style={{ position: 'absolute', left: logoX - lw / 2 - 18, top: logoY, transform: `translate(-100%,-50%) translateY(${(1 - by) * 16}px)`, opacity: by, fontSize: BY, fontWeight: 600, color: C.text2, letterSpacing: '-0.02em', lineHeight: 1 }}>
						by
					</div>
				)}

				{/* Ruby, decoding */}
				{slots.map((sl, i) =>
					!sl.live ? null : (
						<div key={i} style={{ position: 'absolute', left: sl.left, top: rubyY, width: sl.a, height: SIZE, transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', justifyContent: sl.locked ? 'flex-start' : 'center' }}>
							{sl.locked ? (
								<span style={{ fontWeight: 800, fontSize: SIZE, lineHeight: 1, letterSpacing: TRACK, display: 'inline-block', transform: `scale(${1.18 - 0.18 * sl.t}) translateY(${(1 - sl.t) * -8}%)`, transformOrigin: '50% 80%', ...monochrome }}>
									{sl.ch}
								</span>
							) : (
								<span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: SIZE * 0.62, color: C.red, opacity: 0.85, transform: `translateY(${sl.jy}px)` }}>{sl.glyph}</span>
							)}
						</div>
					),
				)}
				{/* glass sweep over the finished word */}
				{frame >= SWEEP[0] && frame <= SWEEP[1] && (
					<div style={{ position: 'absolute', left: cx - total / 2, top: rubyY - SIZE / 2, width: total, height: SIZE, overflow: 'hidden', mixBlendMode: 'screen' }}>
						<div style={{ position: 'absolute', top: -SIZE, left: sweep * total, width: SIZE * 0.45, height: SIZE * 3, transform: 'rotate(22deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)' }} />
					</div>
				)}
				{/* the role, between the name and the sign-off */}
				{role > 0 && (
					<div style={{ position: 'absolute', left: 0, right: 0, top: cy + 78, transform: `translateY(calc(-50% + ${(1 - role) * 24}px))`, opacity: role, textAlign: 'center', fontSize: ROLE, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1, color: C.text2 }}>
						Digital Colleagues
					</div>
				)}
				<ClickSpark x={periodX + periodSize / 2} y={rubyY + SIZE * 0.265} at={PERIOD} radius={110} />
			</AbsoluteFill>

			{/* the square period, which swallows the frame on the way out */}
			{pt > 0 && (
				<div style={{ position: 'absolute', left: periodX, top: rubyY + SIZE * 0.265 - periodSize / 2, width: periodSize, height: periodSize, background: C.logoRed, transform: `scale(${pt * (1 + zoom * 70)})` }} />
			)}
		</AbsoluteFill>
	);
};
