import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { EXPO_IN, EXPO_IN_OUT, EXPO_OUT, SPRING, ease, sp } from '../../../core/anim.js';

/**
 * Small kit for the pricing demo: a whip-pan scene wrapper, a cursor path,
 * a toggle, a segmented control and a money counter, all in the showreel's
 * UI language (src/components/ui.jsx).
 */

/** Scene wrapper: whips in from the right with blur, drifts, whips out left. */
export const Whip = ({ length, children, drift = 0.03, noIn = false, noOut = false }) => {
	const frame = useCurrentFrame();
	const enter = noIn ? 0 : ease(frame, 0, 14, 1, 0, EXPO_OUT);
	const exit = noOut ? 0 : ease(frame, length - 12, length, 0, 1, EXPO_IN);
	const x = enter * 260 - exit * 260;
	const blur = (enter + exit) * 18;
	const scale = 1 + ease(frame, 0, length, 0, drift, (t) => t);
	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<AbsoluteFill style={{ transform: `translateX(${x}px) scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

/**
 * Cursor waypoints: [{ f, x, y }]. Moves between them on expo curves; `clicks`
 * are frames where it presses (returns press 0..1 for a short squash).
 */
export const cursorAt = (frame, keys, clicks = []) => {
	let i = 0;
	while (i < keys.length - 2 && frame >= keys[i + 1].f) i++;
	const a = keys[i];
	const b = keys[i + 1] ?? a;
	const t = b === a ? 1 : EXPO_IN_OUT(Math.max(0, Math.min(1, (frame - a.f) / (b.f - a.f))));
	const press = clicks.reduce((m, c) => Math.max(m, frame >= c && frame < c + 8 ? Math.sin(((frame - c) / 8) * Math.PI) : 0), 0);
	return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, press };
};

/** On/off switch. */
export const Toggle = ({ on, w = 76, h = 42 }) => (
	<div style={{ position: 'relative', width: w, height: h, borderRadius: h, background: on > 0.5 ? C.red : C.s4, boxShadow: on > 0.5 ? '0 0 24px rgba(239,68,68,0.45)' : 'none' }}>
		<div style={{ position: 'absolute', top: 4, left: 4 + (w - h) * on, width: h - 8, height: h - 8, borderRadius: '50%', background: '#fff' }} />
	</div>
);

/** Two-option segmented control with a sliding thumb. `k` 0..1 = how far toward option 2. */
export const Segmented = ({ a, b, k, w = 440, h = 66 }) => (
	<div style={{ position: 'relative', width: w, height: h, borderRadius: h, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.line2}`, display: 'flex', fontSize: 24, fontWeight: 700 }}>
		<div style={{ position: 'absolute', top: 5, bottom: 5, left: 5 + (w / 2 - 5) * k, width: w / 2 - 5, borderRadius: h, background: '#fff' }} />
		{[a, b].map((label, i) => (
			<div key={label} style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: (i === 0 ? 1 - k : k) > 0.5 ? C.ink : C.text2 }}>
				{label}
			</div>
		))}
	</div>
);

/** A number that rolls from `from` to `to` over [a, b] frames. */
export const Roll = ({ from, to, a, b, prefix = '', suffix = '', style }) => {
	const frame = useCurrentFrame();
	const v = interpolate(frame, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EXPO_OUT });
	return (
		<span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>
			{prefix}
			{Math.round(v).toLocaleString('en-US')}
			{suffix}
		</span>
	);
};

/** Pop-in wrapper (scale spring) from `at`. */
export const Pop = ({ at, children, cfg = SPRING.pop, style }) => {
	const frame = useCurrentFrame();
	const t = sp(frame, at, cfg);
	if (frame < at) return null;
	return <div style={{ display: 'inline-flex', transform: `scale(${t})`, ...style }}>{children}</div>;
};
