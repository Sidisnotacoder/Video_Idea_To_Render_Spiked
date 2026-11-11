import React from 'react';
import { C, FONT } from '../../../core/theme.js';
import { Ic, rgba } from '../../../core/kit/Dashboard.jsx';
import { out } from '../timing.js';

/** "Illustrative scenario": on screen whenever the buyer, the dates or the deal row appear. */
export const ScenarioTag = () => (
	<div style={{ position: 'absolute', right: 110, top: 54, padding: '7px 16px', borderRadius: 999, border: `1px solid ${C.line2}`, background: 'rgba(255,255,255,0.05)', fontFamily: FONT.mono, fontSize: 16, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.text2 }}>
		Illustrative scenario
	</div>
);

/** The day label, top left: "Wednesday · the call". */
export const DayTag = ({ t, at = 0, text }) => (
	<div style={{ position: 'absolute', left: 110, top: 46, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 999, background: 'rgba(255,255,255,0.07)', border: `1px solid ${C.line2}`, fontFamily: FONT.sans, fontSize: 30, fontWeight: 700, color: C.text, opacity: out(t, at, 0.4), transform: `translateY(${(1 - out(t, at, 0.5)) * -16}px)` }}>
		<Ic name="calendar" size={26} color="#fca5a5" /> {text}
	</div>
);

/** A person's initial in a gradient circle. */
export const Person = ({ label, hue, size = 120, ring = false }) => (
	<div style={{ width: size, height: size, borderRadius: '50%', background: `linear-gradient(140deg, hsl(${hue} 48% 48%), hsl(${hue + 30} 44% 26%))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.47, fontWeight: 700, color: '#fff', boxShadow: ring ? `0 0 0 6px ${rgba('#22c55e', 0.35)}` : 'none', fontFamily: FONT.sans }}>
		{label[0]}
	</div>
);

/** Talking bars. */
export const Bars = ({ t, n = 5, h = 24, w = 4 }) => (
	<div style={{ display: 'flex', alignItems: 'flex-end', gap: w, height: h }}>
		{Array.from({ length: n }).map((_, i) => (
			<div key={i} style={{ width: w, borderRadius: 2, background: '#fff', height: h * 0.25 + h * 0.75 * Math.abs(Math.sin(t * 9 + i * 1.3)) }} />
		))}
	</div>
);
