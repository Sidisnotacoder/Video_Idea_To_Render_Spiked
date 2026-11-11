import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, SPRING, ease, sp } from '../../../core/anim.js';
import { SIXTEENTH, bf } from '../showreel/timing.js';
import { Chip, Eyebrow, Reveal } from '../../../core/components/ui.jsx';
import { Mark } from '../../../core/components/Logo.jsx';
import { Glow } from '../../../core/components/fx.jsx';

// From integrations.js (homepage "Integrations" wall).
const LOGOS = ['googlemeet.svg', 'zoom.png', 'teams.png', 'slack.png', 'gmail.svg', 'outlook.png', 'google-calendar.svg', 'webex.svg', 'salesforce.png', 'hubspot.png', 'dynamics365.png', 'zoho.webp', 'jira.png', 'notion.svg', 'microsoft-365.webp', 'gemini-sm.webp'];
const PILLS = [['shieldCheck', 'Security'], ['lock', 'Privacy'], ['layers', 'Governance'], ['clipboard', 'Auditability']];

export const Proof = () => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const V = height > width;
	const cols = V ? 4 : 8;
	const tw = V ? 210 : 176, th = V ? 150 : 128, gap = 18;
	const rows = LOGOS.length / cols;
	const gw = cols * tw + (cols - 1) * gap, gh = rows * th + (rows - 1) * gap;
	const gx = (width - gw) / 2, gy = V ? 720 : 420;
	const OUT = bf(3.4);
	const out = ease(frame, OUT, bf(4) - 6, 0, 1, EXPO_IN);
	const sq = ease(frame, bf(4) - 12, bf(4), 0, 1);
	const cx = width / 2, cy = height / 2;
	const toCenter = (x, y) => `translate(${(cx - x) * out}px, ${(cy - y) * out}px) scale(${1 - out})`;

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<Glow y="55%" size={1400} opacity={0.12} />
			<div style={{ position: 'absolute', top: V ? 170 : 80, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', transform: toCenter(cx, V ? 300 : 200), opacity: 1 - out }}>
				<div style={{ opacity: ease(frame, 0, 10, 0, 1) }}><Eyebrow>Work wherever you go</Eyebrow></div>
				<div style={{ marginTop: 28, fontWeight: 800, fontSize: V ? 68 : 76, lineHeight: 1.04, letterSpacing: '-0.04em', maxWidth: V ? 1000 : 1600 }}>
					<Reveal start={4}>Connect the tools, models,</Reveal>
					<Reveal start={10}><span style={monochrome}>and data you already use.</span></Reveal>
				</div>
			</div>

			{LOGOS.map((l, i) => {
				const c = i % cols, r = Math.floor(i / cols);
				const x = gx + c * (tw + gap), y = gy + r * (th + gap);
				const d = Math.hypot(x + tw / 2 - cx, y + th / 2 - cy) / 900;
				const t = sp(frame, d * 14 + (i % 3) - 2, SPRING.magnet);
				const fx = (cx - (x + tw / 2)) * (1 - t), fy = (cy - (y + th / 2)) * (1 - t);
				return (
					<div key={l} style={{ position: 'absolute', left: x, top: y, width: tw, height: th, transform: out > 0 ? toCenter(x + tw / 2, y + th / 2) : `translate(${fx}px, ${fy}px) scale(${t}) rotateY(${(1 - t) * 60}deg)`, opacity: 1 - out, borderRadius: 20, background: `linear-gradient(180deg, #ffffff, ${C.cream})`, border: `1px solid ${C.creamLine}`, boxShadow: '0 24px 50px rgba(0,0,0,0.55), inset 0 -2px 0 rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
						<Img src={staticFile(`logos/${l}`)} style={{ width: tw * 0.38, height: th * 0.42, objectFit: 'contain' }} />
					</div>
				);
			})}

			<div style={{ position: 'absolute', top: gy + gh + (V ? 70 : 56), width: '100%', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, padding: '0 40px', boxSizing: 'border-box', transform: toCenter(cx, gy + gh + 80), opacity: 1 - out }}>
				{PILLS.map(([icon, t], i) => {
					const s = sp(frame, 40 + i * SIXTEENTH, SPRING.pop);
					return <div key={t} style={{ transform: `scale(${s})`, opacity: s > 0.02 ? 1 : 0 }}><Chip icon={icon} color={C.text} size={22}>{t}</Chip></div>;
				})}
			</div>

			<div style={{ position: 'absolute', top: gy + gh + (V ? 200 : 150), width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: V ? 40 : 64, opacity: ease(frame, 66, 80, 0, 1) * (1 - out), transform: toCenter(cx, gy + gh + 170), fontSize: 18, color: C.text2, letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 600 }}>
				{[['Powered by', 'googlecloud.png'], ['Member of', 'nvidiainception.png']].map(([lab, src]) => (
					<div key={src} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
						{lab}
						<div style={{ padding: '10px 18px', borderRadius: 12, background: C.cream, display: 'flex' }}><Img src={staticFile(`logos/${src}`)} style={{ height: 40, objectFit: 'contain' }} /></div>
					</div>
				))}
			</div>

			{sq > 0 && <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${sq})` }}><Mark size={V ? 150 : 130} stem={0} dot={0} /></div>}
		</AbsoluteFill>
	);
};
