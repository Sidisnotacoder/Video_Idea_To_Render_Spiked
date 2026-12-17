import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../core/theme.js';
import { SPRING, clamp01, ease, sp } from '../../core/anim.js';
import { DotGrid } from '../../core/kit/LogoFootball.jsx';
import { Mark } from '../../core/components/Logo.jsx';
import { Ic, rgba } from '../../core/kit/Dashboard.jsx';

/**
 * Screen-scale building blocks for this film's product re-creations. Unlike the window-scale dashboard kit, everything
 * here is drawn at 1920x1080 with type of 30 px or more, so the screens read at a glance. Scenes are functions of the
 * frame: pass section seconds (`t`).
 */
export const between = (t, a, b, fade = 0.2) => ease(t, a, a + fade, 0, 1) * (1 - ease(t, b - fade, b, 0, 1));
export const typed = (text, t, [a, b]) => text.slice(0, Math.floor(clamp01((t - a) / (b - a)) * text.length));
export const caretOn = (t, [a, b]) => t > a - 0.1 && t < b + 0.4 && Math.floor(t * 2.5) % 2 === 0;

export const Caret = ({ on, color = C.red }) => (
	<span style={{ display: 'inline-block', width: 4, height: '1em', marginLeft: 3, verticalAlign: '-0.12em', background: on ? color : 'transparent' }} />
);

export const Spinner = ({ t, size = 30, color = C.text2 }) => <Ic name="loader" size={size} color={color} style={{ transform: `rotate(${t * 400}deg)` }} />;

const NAV = [
	['Dashboard', 'grid'],
	['Content Hub', 'stack'],
	['Digital Colleague', 'bot'],
	['Deal Simulator', 'flask'],
];

/**
 * The app window: a slim left rail with the logo mark and four destinations, a page title, and a content area from
 * x 400 to 1840. A slow push-in (scale 1.0 -> 1.04) keeps the screen alive. `active` names the lit nav item.
 */
export const AppFrame = ({ t, len, active, title, sub, right, children }) => {
	const frame = useCurrentFrame();
	const push = 1 + 0.04 * clamp01(t / len);
	const rise = sp(frame, 0, SPRING.heavy);
	return (
		<AbsoluteFill style={{ background: C.bg, fontFamily: FONT.sans, color: C.text, overflow: 'hidden' }}>
			<DotGrid />
			<div style={{ position: 'absolute', left: 40, top: 40, width: 1840, height: 1000, borderRadius: 28, overflow: 'hidden', background: C.s1, border: `1px solid ${C.line2}`, boxShadow: '0 60px 140px rgba(0,0,0,0.7)', transform: `translateY(${(1 - rise) * 40}px) scale(${push})`, opacity: Math.min(1, rise * 1.4) }}>
				<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 330, background: C.bg, borderRight: `1px solid ${C.line}`, padding: '34px 22px' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, fontWeight: 800, padding: '0 12px 34px' }}>
						<Mark size={40} /> SpikedAI
					</div>
					{NAV.map(([n, icon]) => {
						const on = n === active;
						return (
							<div key={n} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', marginBottom: 8, borderRadius: 14, fontSize: 30, fontWeight: on ? 700 : 500, background: on ? rgba(C.red, 0.15) : 'transparent', color: on ? C.text : C.text2, whiteSpace: 'nowrap' }}>
								<Ic name={icon} size={28} color={on ? C.red : C.text2} /> {n}
							</div>
						);
					})}
				</div>
				<div style={{ position: 'absolute', left: 380, top: 40, fontSize: 56, fontWeight: 800, letterSpacing: '-0.025em' }}>{title}</div>
				{sub && <div style={{ position: 'absolute', left: 380, top: 118, width: 1000, fontSize: 30, color: C.text2 }}>{sub}</div>}
				{right && <div style={{ position: 'absolute', right: 40, top: 48 }}>{right}</div>}
				<div style={{ position: 'absolute', left: 380, top: 190, width: 1420, height: 780 }}>{children}</div>
			</div>
		</AbsoluteFill>
	);
};

/** A content card inside the frame (positioned by the caller). */
export const Card = ({ style, glow, children }) => (
	<div style={{ position: 'absolute', borderRadius: 22, background: C.s2, border: `1px solid ${glow ? rgba(C.red, 0.25 + 0.45 * glow) : C.line}`, boxShadow: glow ? `0 0 ${36 * glow}px ${rgba(C.red, 0.22)}` : 'none', padding: '26px 30px', ...style }}>
		{children}
	</div>
);

export const CardTitle = ({ icon, color = C.red, children }) => (
	<div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, fontWeight: 800, marginBottom: 18 }}>
		<Ic name={icon} size={30} color={color} /> {children}
	</div>
);

/** Pulsing highlight ring over a rect (frame pixels), shown between `from` and `to`. */
export const Ring = ({ t, r, from, to, color = C.red }) => {
	const k = between(t, from, to, 0.2);
	if (k <= 0) return null;
	const p = ((t - from) % 1.2) / 1.2;
	return <div style={{ position: 'absolute', left: r.x - 8, top: r.y - 8, width: r.w + 16, height: r.h + 16, borderRadius: Math.min(26, r.h / 2 + 8), border: `3px solid ${color}`, opacity: k, boxShadow: `0 0 ${18 + 14 * Math.sin(p * Math.PI)}px ${color}`, zIndex: 9 }} />;
};

/** Bottom-center toast, as the product shows them. */
export const Toast = ({ t, frame, at, to, icon = 'check', color = C.green, children }) => {
	const k = between(t, at, to, 0.25);
	if (k <= 0) return null;
	const pop = sp(frame, Math.round(at * 60), SPRING.pop);
	return (
		<div style={{ position: 'absolute', left: '50%', bottom: 70, transform: `translate(-50%, ${(1 - pop) * 40}px)`, opacity: k, display: 'flex', alignItems: 'center', gap: 18, padding: '22px 34px', borderRadius: 18, background: C.s1, border: `1px solid ${rgba(color, 0.6)}`, boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 26px ${rgba(color, 0.25)}`, fontFamily: FONT.sans, fontSize: 32, fontWeight: 700, color: C.text, whiteSpace: 'nowrap', zIndex: 30 }}>
			<div style={{ width: 42, height: 42, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name={icon} size={24} color={C.bg} stroke={3.5} /></div>
			{children}
		</div>
	);
};

/** A text field with a label above it. */
export const Field = ({ label, value, placeholder, focus, caret, style }) => (
	<div style={{ position: 'absolute', ...style }}>
		<div style={{ fontSize: 30, fontWeight: 600, color: C.text2, marginBottom: 12 }}>{label}</div>
		<div style={{ height: 78, borderRadius: 16, border: `1.5px solid ${focus ? rgba(C.red, 0.7) : C.line2}`, background: C.bg, display: 'flex', alignItems: 'center', padding: '0 26px', fontSize: 34, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden' }}>
			{value ? <span>{value}<Caret on={caret} /></span> : <span style={{ color: C.muted }}>{placeholder}</span>}
		</div>
	</div>
);

/** A button; `state` 'busy' shows a spinner and `busyLabel`. */
export const Button = ({ r, t, label, icon, busy, busyLabel, ghost, color = C.red }) => (
	<div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 16, background: ghost ? rgba(color, 0.14) : busy ? rgba(color, 0.7) : color, border: ghost ? `1.5px solid ${rgba(color, 0.65)}` : 'none', color: ghost ? C.text : C.text, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 32, fontWeight: 700, whiteSpace: 'nowrap' }}>
		{busy ? <><Spinner t={t} size={28} color={C.text} /> {busyLabel}</> : <>{icon && <Ic name={icon} size={28} color={C.text} />}{label}</>}
	</div>
);
