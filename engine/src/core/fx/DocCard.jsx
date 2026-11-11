import React from 'react';
import { C, FONT } from '../theme.js';
import { Ic, GREEN, rgba } from '../kit/Dashboard.jsx';
import { glass, mix } from './glass.js';
import { out, ramp } from '../seconds.js';

/**
 * The evidence card: the source document with the matching sentence highlighted and a
 * VERIFIED badge. It lifts out of `from` (the orb) to `to` and the highlight sweeps in.
 */
const SENTENCE = 'Onboarding runs in three steps: connect your tools, add your documents, run your first meeting.';
const BARS = [0.92, 0.74, 0.86];

export const DocCard = ({ t, at, from, to, source }) => {
	const k = out(t, at, 0.95);
	if (t < at) return null;
	const x = mix(from.x, to.x, k), y = mix(from.y, to.y, k);
	const hl = ramp(t, at + 0.75, 0.9);
	return (
		<div style={{ position: 'absolute', left: x, top: y, width: to.w, height: to.h, ...glass({ borderRadius: 24, border: `1px solid ${rgba(GREEN, 0.5)}`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), 0 40px 100px rgba(0,0,0,0.7), 0 0 ${50 * k}px ${rgba(GREEN, 0.25)}` }), padding: '26px 30px', transform: `scale(${mix(0.3, 1, k)}) rotate(${(1 - k) * -9}deg)`, transformOrigin: '0 0', opacity: Math.min(1, k * 3), fontFamily: FONT.sans, color: C.text }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
				<div style={{ width: 40, height: 40, borderRadius: 11, background: 'linear-gradient(140deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="file" size={22} color="#fff" /></div>
				<div>
					<div style={{ fontSize: 24, fontWeight: 800 }}>{source}</div>
					<div style={{ fontSize: 15, color: C.text2, marginTop: 1 }}>Your documents · page 2</div>
				</div>
				<span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7, padding: '6px 14px', borderRadius: 999, background: rgba(GREEN, 0.16), border: `1px solid ${rgba(GREEN, 0.6)}`, color: '#4ade80', fontSize: 15, fontWeight: 800, letterSpacing: '0.1em' }}>
					<Ic name="check" size={15} stroke={3.4} /> VERIFIED
				</span>
			</div>
			<div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 11 }}>
				<div style={{ height: 10, width: `${BARS[0] * 100}%`, borderRadius: 5, background: 'rgba(255,255,255,0.10)' }} />
				<div style={{ fontSize: 25, fontWeight: 600, lineHeight: 1.34, padding: '8px 0' }}>
					<span style={{ backgroundImage: 'linear-gradient(rgba(250,204,21,0.34), rgba(250,204,21,0.34))', backgroundRepeat: 'no-repeat', backgroundSize: `${hl * 100}% 100%`, boxDecorationBreak: 'slice', WebkitBoxDecorationBreak: 'slice', padding: '2px 4px' }}>{SENTENCE}</span>
				</div>
				<div style={{ height: 10, width: `${BARS[1] * 100}%`, borderRadius: 5, background: 'rgba(255,255,255,0.08)' }} />
			</div>
		</div>
	);
};
