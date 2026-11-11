import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme.js';
import { EXPO_OUT, SPRING, ease, sp } from '../anim.js';
import { Icon } from './Icon.jsx';

/** Elevated surface: surface-1 with the quote-tile sheen and a hairline border. */
export const Panel = ({ children, style, glow = false, radius = 22, pad = 28 }) => (
	<div
		style={{
			position: 'relative',
			background: `linear-gradient(180deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.012) 40%), ${C.s1}`,
			border: `1px solid ${C.line}`,
			borderRadius: radius,
			padding: pad,
			boxShadow: `0 40px 90px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.07)${glow ? ', 0 0 56px rgba(239,68,68,0.28)' : ''}`,
			color: C.text,
			fontFamily: FONT.sans,
			...style,
		}}
	>
		{children}
	</div>
);

/** `.about-badge` eyebrow from PageHero, dark-surface variant. */
export const Eyebrow = ({ children, light = false, style }) => (
	<div
		style={{
			display: 'inline-flex', alignItems: 'center', gap: 12,
			padding: '12px 22px', borderRadius: 999,
			border: `1px solid ${light ? C.creamLine : C.line2}`,
			background: light ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.04)',
			color: C.badgeRed, fontFamily: FONT.sans, fontSize: 18, fontWeight: 600,
			letterSpacing: '0.26em', textTransform: 'uppercase', whiteSpace: 'nowrap', ...style,
		}}
	>
		<span>✦</span>
		<span>{children}</span>
	</div>
);

const HUES = { DR: 8, SO: 205, PN: 280, ME: 150, AI: 0 };
export const Avatar = ({ initials, size = 56, ring = 0, style }) => {
	const h = HUES[initials] ?? 30;
	return (
		<div style={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: size * 0.36, color: '#fff', background: `linear-gradient(140deg, hsl(${h} 45% 42%), hsl(${h + 30} 40% 22%))`, boxShadow: ring ? `0 0 0 ${3 * ring}px ${C.bg}, 0 0 0 ${6 * ring}px rgba(16,185,129,${ring})` : 'none', ...style }}>
			{initials}
		</div>
	);
};

export const Dot = ({ color = C.green, size = 10, pulse = 0 }) => (
	<span style={{ position: 'relative', display: 'inline-block', width: size, height: size, flexShrink: 0 }}>
		<span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: color }} />
		{pulse > 0 && <span style={{ position: 'absolute', inset: -size * pulse, borderRadius: '50%', border: `2px solid ${color}`, opacity: 1 - pulse }} />}
	</span>
);

export const Chip = ({ icon, children, color = C.text2, bg = 'rgba(255,255,255,0.05)', border = C.line, size = 18, style }) => (
	<div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '9px 16px', borderRadius: 999, background: bg, border: `1px solid ${border}`, color, fontFamily: FONT.sans, fontSize: size, fontWeight: 600, whiteSpace: 'nowrap', ...style }}>
		{icon && <Icon name={icon} size={size + 2} />}
		{children}
	</div>
);

/** Small uppercase label used on panel headers. */
export const Label = ({ children, color = C.text2, style }) => (
	<div style={{ fontFamily: FONT.mono, fontSize: 15, letterSpacing: '0.14em', textTransform: 'uppercase', color, ...style }}>{children}</div>
);

/** Letter-by-letter 3D flip-in. */
export const FlipText = ({ text, start = 0, stagger = 2.2, style, letterStyle, config = SPRING.magnet }) => {
	const frame = useCurrentFrame();
	let k = 0;
	return (
		<div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'inherit', perspective: 1200, ...style }}>
			{text.split(' ').map((word, wi, arr) => (
				<span key={wi} style={{ display: 'inline-flex', whiteSpace: 'pre' }}>
					{(word + (wi < arr.length - 1 ? ' ' : '')).split('').map((ch, i) => {
						const t = sp(frame, start + k++ * stagger, config);
						return (
							<span key={i} style={{ display: 'inline-block', transformOrigin: '50% 100%', transform: `translateY(${(1 - t) * 45}%) rotateX(${(1 - t) * -100}deg)`, opacity: t > 0.01 ? Math.min(1, t * 1.6) : 0, ...letterStyle }}>
								{ch}
							</span>
						);
					})}
				</span>
			))}
		</div>
	);
};

/** Masked slide-up reveal for a block. */
export const Reveal = ({ children, start = 0, dur = 22, from = 110, style, inner }) => {
	const frame = useCurrentFrame();
	const t = ease(frame, start, start + dur, 0, 1, EXPO_OUT);
	return (
		<div style={{ overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em', ...style }}>
			<div style={{ transform: `translateY(${(1 - t) * from}%)`, ...inner }}>{children}</div>
		</div>
	);
};

/** Typewriter: reveals `text` from `start` at `cps` characters per second. */
export const Typed = ({ text, start, cps = 40, caret = true, style }) => {
	const frame = useCurrentFrame();
	const n = Math.max(0, Math.floor(((frame - start) / 60) * cps));
	const shown = text.slice(0, n);
	const typing = n > 0 && n < text.length;
	return (
		<span style={style}>
			{shown}
			{caret && typing && <span style={{ display: 'inline-block', width: '0.5em', height: '1em', background: C.red, verticalAlign: '-0.12em', marginLeft: 2 }} />}
		</span>
	);
};
