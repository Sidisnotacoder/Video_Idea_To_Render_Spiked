import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, clamp01, ease, sp } from '../../../core/anim.js';
import { Reveal } from '../../../core/components/ui.jsx';
import { GREEN, Ic, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import { sf } from './timing.js';

/**
 * Screen-space titles for the join film: the numbered steps, captions, the
 * bridge, the connect toast, the triptych recap, the payoff and the tag; plus
 * the meeting-platform logos orbiting the link field (window space).
 */
export const between = (t, a, b, fade = 0.25) => ease(t, a, a + fade, 0, 1) * (1 - ease(t, b - fade, b, 0, 1));

/** A huge numeral punches in beside its label, then flies into a corner badge that stays for the section. */
export const Numeral = ({ t, n }) => {
	const frame = useCurrentFrame();
	if (t < n.at || t > n.until) return null;
	const hit = sp(frame, sf(n.at), SPRING.pop);
	const fly = ease(t, n.at + 1.15, n.at + 1.6, 0, 1, EXPO_IN_OUT);
	const badge = sp(frame, sf(n.at + 1.5), SPRING.magnet);
	const out = ease(t, n.until - 0.3, n.until, 0, 1);
	const wipe = ease(t, n.at + 0.25, n.at + 0.75, 0, 1);
	return (
		<AbsoluteFill style={{ pointerEvents: 'none', fontFamily: FONT.sans }}>
			{fly < 1 && (
				<>
					<AbsoluteFill style={{ background: 'radial-gradient(70% 60% at 50% 50%, rgba(0,0,0,0.88), rgba(0,0,0,0.55))', opacity: (1 - fly) * Math.min(1, hit * 1.5) }} />
					<div style={{ position: 'absolute', left: 300, top: 540, display: 'flex', alignItems: 'center', gap: 50, transformOrigin: '0 50%', transform: `translate(${-fly * 220}px, ${-50 - fly * 470}%) scale(${(0.6 + 0.4 * hit) * (1 - 0.82 * fly)})`, opacity: 1 - fly }}>
						<span style={{ fontSize: 420, fontWeight: 800, lineHeight: 0.85, letterSpacing: '-0.06em', ...monochrome, filter: `drop-shadow(0 0 60px rgba(239,68,68,${0.5 * hit}))` }}>{n.n}</span>
						<div>
							<div style={{ fontSize: 30, fontFamily: FONT.mono, letterSpacing: '0.2em', color: C.red }}>WAY {n.n} OF 3</div>
							<div style={{ marginTop: 10, fontSize: 92, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.02, maxWidth: 1100 }}>{n.label}</div>
							<div style={{ marginTop: 18, height: 8, width: 360 * wipe, borderRadius: 4, background: C.red }} />
						</div>
					</div>
				</>
			)}
			{fly > 0.9 && (
				<div style={{ position: 'absolute', [n.left ? 'left' : 'right']: 48, top: 44, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px 10px 10px', borderRadius: 999, background: 'rgba(10,10,14,0.88)', border: `1px solid ${C.line2}`, boxShadow: '0 16px 40px rgba(0,0,0,0.5)', transform: `scale(${badge}) translateY(${out * -20}px)`, transformOrigin: n.left ? '0 50%' : '100% 50%', opacity: 1 - out }}>
					<div style={{ width: 46, height: 46, borderRadius: 13, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800 }}>{n.n}</div>
					<span style={{ fontSize: 26, fontWeight: 700 }}>{n.label}</span>
				</div>
			)}
		</AbsoluteFill>
	);
};

const LogoChip = ({ src, size = 44 }) => (
	<div style={{ width: size * 1.4, height: size * 1.4, borderRadius: size * 0.36, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
		<Img src={staticFile(src)} style={{ width: size, height: size, objectFit: 'contain' }} />
	</div>
);

/** Bottom-left captions, one at a time, with optional logos. */
export const Lines = ({ t, list }) => {
	const c = list.find((x) => t >= x.from && t < x.to);
	if (!c) return null;
	const k = between(t, c.from, c.to, 0.35);
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<AbsoluteFill style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 24%, transparent 40%)', opacity: k }} />
			<div style={{ position: 'absolute', left: 90, right: 90, bottom: 76, display: 'flex', alignItems: 'center', gap: 26, opacity: k }}>
				{c.logo && <div style={{ transform: `scale(${sp(sf(t) , sf(c.from), SPRING.pop)})` }}><LogoChip src={c.logo} /></div>}
				<Reveal start={sf(c.from)}><span style={{ fontSize: 60, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.1, ...monochrome }}>{c.text}</span></Reveal>
				{c.logos && (
					<div style={{ display: 'flex', gap: 14 }}>
						{c.logos.map((l, i) => (
							<div key={l} style={{ transform: `scale(${sp(sf(t), sf(c.from + 0.35 + i * 0.14), SPRING.pop)})` }}><LogoChip src={l} size={38} /></div>
						))}
					</div>
				)}
			</div>
		</AbsoluteFill>
	);
};

export const Bridge = ({ t, b }) => {
	const k = between(t, b.from, b.to, 0.35);
	if (k <= 0) return null;
	return (
		<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', fontFamily: FONT.sans }}>
			<AbsoluteFill style={{ background: 'radial-gradient(60% 55% at 50% 50%, rgba(0,0,0,0.9), rgba(0,0,0,0.55))', opacity: k }} />
			<div style={{ opacity: k, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56 }}>
				<div style={{ fontSize: 110, fontWeight: 800, letterSpacing: '-0.045em', textAlign: 'center', lineHeight: 1.04 }}>
					<Reveal start={sf(b.from + 0.2)}><span style={monochrome}>{b.text}</span></Reveal>
				</div>
				<div style={{ display: 'flex', gap: 22 }}>
					{b.chips.map(([at, label], i) => {
						const s = sp(sf(t), sf(at), SPRING.pop);
						const shown = t >= at;
						return (
							<div key={label} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 26px 14px 14px', borderRadius: 999, border: `1px solid ${rgba(RED, 0.55)}`, background: 'rgba(239,68,68,0.1)', fontSize: 34, fontWeight: 700, opacity: shown ? Math.min(1, s * 2) : 0, transform: `scale(${shown ? 1.8 - 0.8 * s : 1.8})`, filter: `blur(${shown ? (1 - s) * 8 : 8}px)` }}>
								<span style={{ width: 50, height: 50, borderRadius: '50%', background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800 }}>{i + 1}</span>
								{label}
							</div>
						);
					})}
				</div>
			</div>
		</AbsoluteFill>
	);
};

/** The app's success toast, top centre. */
export const Toast = ({ t, from, to, text }) => {
	const k = between(t, from, to, 0.3);
	if (k <= 0) return null;
	return (
		<div style={{ position: 'absolute', top: 40, width: '100%', display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * -24}px)`, fontFamily: FONT.sans }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 26px', borderRadius: 16, background: 'rgba(8,24,16,0.95)', border: `1px solid ${rgba(GREEN, 0.6)}`, boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 40px ${rgba(GREEN, 0.2)}`, fontSize: 28, fontWeight: 600 }}>
				<div style={{ width: 36, height: 36, borderRadius: '50%', background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="check" size={20} stroke={3.5} /></div>
				{text}
			</div>
		</div>
	);
};

/** Google Meet, Zoom and Teams circling the link field on a tilted ellipse; Meet drops into the field. */
export const LogoOrbit = ({ t, from, snap, until }) => {
	if (t < from || t > until) return null;
	const grow = ease(t, from, from + 0.5, 0, 1);
	const cx = 196, cy = 146;
	const L = ['logos/googlemeet.svg', 'logos/zoom.png', 'logos/teams.png'];
	return L.map((src, i) => {
		const a = -Math.PI / 2 + (i * Math.PI * 2) / 3 + (t - from) * 2.6;
		let x = cx + 165 * grow * Math.cos(a);
		let y = cy + 58 * grow * Math.sin(a);
		const depth = (Math.sin(a) + 1) / 2;
		let s = 0.7 + 0.45 * depth;
		let o = Math.min(1, grow * 1.5) * (0.55 + 0.45 * depth);
		if (t > snap) {
			const p = ease(t, snap, snap + 0.35, 0, 1, EXPO_IN_OUT);
			if (i === 0) {
				x += (34 - x) * p;
				y += (146 - y) * p;
				s *= 1 - 0.65 * p;
				o = 1 - clamp01((t - snap - 0.3) / 0.1);
			} else {
				s *= 1 - p;
				o *= 1 - p;
			}
		}
		return (
			<div key={src} style={{ position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: 12, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: o, zIndex: Math.round(depth * 10) + 5, boxShadow: '0 10px 24px rgba(0,0,0,0.5)' }}>
				<Img src={staticFile(src)} style={{ width: 30, height: 30, objectFit: 'contain' }} />
			</div>
		);
	});
};

/** The three ways side by side, each a live crop of its own screen. */
export const Triptych = ({ t, from, to, cards }) => {
	const frame = useCurrentFrame();
	if (t < from || t > to + 0.1) return null;
	const out = ease(t, to - 0.45, to, 0, 1, EXPO_IN_OUT);
	const W = 540, H = 400, gap = 36;
	const x0 = (1920 - (W * 3 + gap * 2)) / 2;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none', fontFamily: FONT.sans }}>
			<AbsoluteFill style={{ background: 'rgba(0,0,0,0.55)', opacity: 1 - out }} />
			<div style={{ position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontSize: 30, fontFamily: FONT.mono, letterSpacing: '0.2em', color: C.text2, opacity: (1 - out) * clamp01((t - from) / 0.4) }}>THREE WAYS IN</div>
			{cards.map((c, i) => {
				const s = sp(frame, sf(from + 0.1 + i * 0.18), SPRING.magnet);
				const x = x0 + i * (W + gap);
				const toward = (960 - (x + W / 2)) * out;
				return (
					<div key={c.label} style={{ position: 'absolute', left: x, top: 240, width: W, height: H, borderRadius: 20, overflow: 'hidden', background: '#0b0b10', border: `1px solid ${C.line2}`, boxShadow: '0 40px 100px rgba(0,0,0,0.7)', perspective: 1200, transform: `translate(${toward}px, ${(1 - s) * 220}px) rotateY(${(1 - s) * (i - 1) * 24}deg) scale(${1 - 0.3 * out})`, opacity: Math.min(1, s * 1.6) * (1 - out) }}>
						<div style={{ height: 66, display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', borderBottom: `1px solid ${C.line}` }}>
							<span style={{ width: 36, height: 36, borderRadius: 10, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 21, fontWeight: 800 }}>{i + 1}</span>
							<span style={{ fontSize: 22, fontWeight: 700 }}>{c.label}</span>
							<span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '4px 11px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.6)}`, color: GREEN, fontSize: 13, fontWeight: 800 }}>
								<span style={{ width: 6, height: 6, borderRadius: '50%', background: GREEN }} /> {c.status}
							</span>
						</div>
						<div style={{ position: 'relative', height: H - 66, overflow: 'hidden' }}>
							<div style={{ position: 'absolute', left: -c.crop.x * c.crop.z, top: -c.crop.y * c.crop.z, transformOrigin: '0 0', transform: `scale(${c.crop.z})` }}>{c.render()}</div>
						</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

export const PayoffLines = ({ t, at, until, lines }) => {
	const k = between(t, at, until, 0.35);
	if (k <= 0) return null;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<AbsoluteFill style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 32%, transparent 52%)', opacity: k }} />
			<div style={{ position: 'absolute', left: 90, bottom: 80, opacity: k }}>
				<Reveal start={sf(at)}><span style={{ fontSize: 64, fontWeight: 800, letterSpacing: '-0.045em', color: C.text }}>{lines[0]}</span></Reveal>
				<Reveal start={sf(at + 0.45)}><span style={{ fontSize: 64, fontWeight: 800, letterSpacing: '-0.045em', ...monochrome }}>{lines[1]}</span></Reveal>
			</div>
		</AbsoluteFill>
	);
};

export const Tag = ({ t, at, lines }) => {
	if (t < at) return null;
	const s = sf(at);
	const type = { fontWeight: 800, fontSize: 120, lineHeight: 1.06, letterSpacing: '-0.045em' };
	return (
		<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONT.sans }}>
			<Reveal start={s + 20}><span style={{ ...type, color: C.text }}>{lines[0]}</span></Reveal>
			<Reveal start={s + 34}><span style={{ ...type, ...monochrome }}>{lines[1]}</span></Reveal>
		</AbsoluteFill>
	);
};
