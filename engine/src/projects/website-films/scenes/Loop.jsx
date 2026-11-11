import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, SPRING, ease, sp } from '../../../core/anim.js';
import { FPB, bf, sectionFrom } from '../showreel/timing.js';
import { Eyebrow, Reveal } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { Mark } from '../../../core/components/Logo.jsx';
import { Glow } from '../../../core/components/fx.jsx';
import { useSpectrum } from '../../../core/components/Waveform.jsx';

const OFFSET = sectionFrom('loop');
// The 8-step Digital Teammate Intelligence Loop (homepage WordGrid).
const STEPS = [
	['01', 'Govern', 'shieldCheck'],
	['02', 'Connect', 'plug'],
	['03', 'Know', 'database'],
	['04', 'Reason', 'sparkles'],
	['05', 'Prepare', 'clipboard'],
	['06', 'Guide', 'compass'],
	['07', 'Act', 'zap'],
	['08', 'Learn', 'learn'],
];
const TILT = 62;

export const Loop = () => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const V = height > width;
	const R = V ? 400 : 470;
	const cy = height / 2 + (V ? 20 : 10);
	const grow = sp(frame, 0, SPRING.heavy);
	const spin = -frame * 0.55 - 20;
	const lit = Math.floor(frame / (FPB / 2)); // a new step lights every 8th note
	const out = ease(frame, bf(3.5), bf(4), 0, 1, EXPO_IN);
	const spec = useSpectrum(OFFSET, 64);
	const progress = Math.min(1, (frame / (FPB / 2) + 1) / 8);

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<Glow y={`${(cy / height) * 100}%`} size={1100} opacity={0.22 + (spec[1] ?? 0) * 0.3} />
			<div style={{ position: 'absolute', top: V ? 150 : 70, width: '100%', display: 'flex', justifyContent: 'center', opacity: ease(frame, 2, 12, 0, 1) * (1 - out) }}>
				<Eyebrow>The intelligence loop</Eyebrow>
			</div>

			{/* tilted ring plane */}
			<div style={{ position: 'absolute', left: width / 2, top: cy, perspective: 1600, transform: `scale(${(0.4 + 0.6 * grow) * (1 + out * 0.3)})`, opacity: 1 - out * 0.6 }}>
				<div style={{ position: 'absolute', transformStyle: 'preserve-3d', transform: `rotateX(${TILT}deg) rotateZ(${spin}deg)` }}>
					<svg width={R * 2 + 40} height={R * 2 + 40} style={{ position: 'absolute', left: -R - 20, top: -R - 20, overflow: 'visible' }}>
						<circle cx={R + 20} cy={R + 20} r={R} fill="none" stroke={C.line2} strokeWidth="3" />
						<circle cx={R + 20} cy={R + 20} r={R} fill="none" stroke={C.red} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${progress * 2 * Math.PI * R} ${2 * Math.PI * R}`} transform={`rotate(-90 ${R + 20} ${R + 20})`} style={{ filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.8))' }} />
					</svg>
					{STEPS.map(([n, name, icon], i) => {
						const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
						const on = i <= lit;
						const k = sp(frame, i * (FPB / 2), SPRING.pop);
						const rr = R * (1 + out * 1.6);
						return (
							<div key={name} style={{ position: 'absolute', left: Math.cos(a) * rr, top: Math.sin(a) * rr, transformStyle: 'preserve-3d', transform: `rotateZ(${-spin}deg) rotateX(${-TILT}deg)` }}>
								<div style={{ transform: `translate(-50%, -50%) scale(${on ? 0.9 + 0.1 * k : 0.85})`, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px 14px 14px', borderRadius: 999, whiteSpace: 'nowrap', background: on ? `linear-gradient(135deg, rgba(239,68,68,0.22), rgba(239,68,68,0.06)), ${C.s1}` : C.s1, border: `1px solid ${on ? 'rgba(239,68,68,0.6)' : C.line}`, boxShadow: on ? `0 0 ${30 * k}px rgba(239,68,68,0.35)` : 'none', opacity: 1 - out }}>
									<div style={{ width: 44, height: 44, borderRadius: 99, background: on ? C.red : C.s3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={22} color="#fff" /></div>
									<span style={{ fontFamily: FONT.mono, fontSize: 16, color: on ? '#fecaca' : C.muted }}>{n}</span>
									<span style={{ fontSize: 26, fontWeight: 700, color: on ? '#fff' : C.text2 }}>{name}</span>
								</div>
							</div>
						);
					})}
				</div>
				{/* audio-reactive core */}
				<div style={{ position: 'absolute', left: 0, top: 0 }}>
					{spec.map((v, i) => {
						const a = (i / spec.length) * 360;
						const h = 10 + Math.min(1, Math.pow(v * 3, 0.7)) * 70;
						return <div key={i} style={{ position: 'absolute', left: -2.5, top: -h - 92, width: 5, height: h, borderRadius: 4, background: i % 2 ? 'rgba(255,255,255,0.7)' : C.red, transformOrigin: `2.5px ${h + 92}px`, transform: `rotate(${a + frame * 0.3}deg)` }} />;
					})}
					<div style={{ position: 'absolute', left: -55, top: -55 }}><Mark size={110} /></div>
				</div>
			</div>

			<div style={{ position: 'absolute', bottom: V ? 170 : 64, width: '100%', textAlign: 'center', fontWeight: 800, fontSize: V ? 84 : 72, lineHeight: 1.04, letterSpacing: '-0.04em', opacity: 1 - out }}>
				<div style={{ display: 'flex', flexDirection: V ? 'column' : 'row', justifyContent: 'center', alignItems: 'center', gap: V ? 0 : 20 }}>
					<Reveal start={10}>Every interaction</Reveal>
					<Reveal start={16}><span style={monochrome}>strengthens the next one.</span></Reveal>
				</div>
			</div>
		</AbsoluteFill>
	);
};
