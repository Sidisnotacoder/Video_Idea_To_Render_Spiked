import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { SIXTEENTH, bf, sectionFrom } from '../showreel/timing.js';
import { FlipText } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { Goo } from '../../../core/components/Goo.jsx';
import { MicroViz } from '../../../core/components/MicroViz.jsx';

const OFFSET = sectionFrom('blitz');
// Real capability names from the /platform pillar pages. One product, all of these inside it.
const CAPS = [
	['Live Transcripts', 'transcript', 'typing'],
	['Question Detection', 'search', 'ping'],
	['Grounded Answers', 'file', 'chips'],
	['Hallucination Check', 'shieldCheck', 'shield'],
	['Objection Whisperer', 'zap', 'cards'],
	['Critical Alerts', 'bell', 'alert'],
	['Sentiment Analysis', 'activity', 'wave'],
	['Influence Score', 'gauge', 'dial'],
	['MEDPIC Tracker', 'target', 'medpic'],
	['Conversation Health', 'chart', 'bars'],
	['KYC Buyer Research', 'eye', 'rank'],
	['Participant Profiles', 'users', 'avatars'],
	['Calendar Auto-Join', 'calendar', 'toggle'],
	['Deal Simulator', 'branch', 'branch'],
	['Hybrid Search', 'search', 'rank'],
	['Content Hub', 'layers', 'typing'],
	['Suggested CRM Updates', 'refresh', 'check'],
	['Human-Approved CRM', 'shieldCheck', 'approve'],
	['Summary Emails', 'mail', 'mail'],
	['Proposal Hub', 'pen', 'typing'],
	['Gap Analysis', 'compass', 'ring'],
	['Mind Maps', 'network', 'branch'],
	['Meeting Bot', 'video', 'wave'],
	['Per-Seat Credits', 'coins', 'slider'],
];
const WORDS = ['Govern', 'Connect', 'Know', 'Reason', 'Prepare', 'Guide', 'Act', 'Learn'];

export const Blitz = () => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const V = height > width;
	const cols = V ? 4 : 6;
	const tw = V ? 238 : 274, th = V ? 236 : 196, gap = V ? 12 : 16;
	const gw = cols * tw + (cols - 1) * gap, gh = (CAPS.length / cols) * th + (CAPS.length / cols - 1) * gap;
	const step = SIXTEENTH * 0.85; // ~8 frames per component
	const CAP_AT = bf(6);
	const caption = ease(frame, CAP_AT - 4, CAP_AT + 8, 0, 1);
	const collapse = ease(frame, bf(7.5), bf(8), 0, 1, EXPO_IN);
	const zoom = ease(frame, 0, CAP_AT, 1.06, 0.98, (x) => x);
	const reveal = ease(frame, 2, 30, 0, 1, EXPO_IN_OUT);

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			{/* the eight loop steps, streaming behind as an outline marquee */}
			<AbsoluteFill style={{ justifyContent: 'center', gap: V ? 120 : 30, opacity: 0.55 * (1 - collapse), transform: 'rotate(-6deg) scale(1.2)' }}>
				{[0, 1, 2].map((r) => {
					const dir = r % 2 ? 1 : -1;
					const x = dir * (frame * (2.2 + r * 0.6)) - 1800 + r * 400;
					return (
						<div key={r} style={{ whiteSpace: 'nowrap', fontWeight: 800, fontSize: V ? 220 : 210, letterSpacing: '-0.04em', color: 'transparent', WebkitTextStroke: `2px ${C.s4}`, transform: `translateX(${x}px)` }}>
							{[...WORDS, ...WORDS, ...WORDS].map((w, i) => <span key={i} style={{ marginRight: 80, color: (i + r * 3) % 9 === 0 ? 'rgba(239,68,68,0.18)' : 'transparent' }}>{w}</span>)}
						</div>
					);
				})}
			</AbsoluteFill>

			<div style={{ position: 'absolute', left: (width - gw) / 2, top: (height - gh) / 2, width: gw, display: 'grid', gridTemplateColumns: `repeat(${cols}, ${tw}px)`, gap, transform: `scale(${zoom * (1 - collapse * 0.85)})`, opacity: 1 - collapse, perspective: 1600 }}>
				{CAPS.map(([name, icon, viz], i) => {
					const at = 5 + i * step;
					const t = sp(frame, at, SPRING.magnet);
					const hot = ease(frame, at, at + 16, 1, 0);
					const dimmed = 1 - caption * 0.72;
					return (
						<div key={name} style={{ height: th, boxSizing: 'border-box', padding: 20, borderRadius: 18, background: `linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01)), ${C.s1}`, border: `1px solid ${hot > 0.02 ? `rgba(239,68,68,${0.25 + 0.6 * hot})` : C.line}`, boxShadow: hot > 0.02 ? `0 0 ${40 * hot}px rgba(239,68,68,${0.35 * hot})` : '0 20px 50px rgba(0,0,0,0.5)', transform: `rotateX(${(1 - t) * 70}deg) scale(${0.7 + 0.3 * t + hot * 0.04})`, opacity: frame < at ? 0 : Math.min(1, t * 1.4) * dimmed, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
							<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
								<div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={icon} size={21} color={C.red} /></div>
								<div style={{ fontSize: V ? 20 : 20, fontWeight: 700, lineHeight: 1.15 }}>{name}</div>
							</div>
							{frame >= at && <MicroViz type={viz} t={frame - at} offset={OFFSET} w={tw - 40} />}
						</div>
					);
				})}
			</div>

			{caption > 0 && (
				<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: 1 - collapse, transform: `scale(${1 + collapse * 0.2})` }}>
					<div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at center, rgba(8,8,9,${0.85 * caption}) 0%, rgba(8,8,9,${0.3 * caption}) 60%, transparent 100%)` }} />
					<div style={{ position: 'relative', textAlign: 'center', fontWeight: 800, fontSize: V ? 120 : 150, lineHeight: 1.02, letterSpacing: '-0.045em' }}>
						<FlipText text="One product." start={CAP_AT - 2} stagger={1.6} style={{ justifyContent: 'center' }} />
						<FlipText text="Every capability." start={CAP_AT + 12} stagger={1.6} style={{ justifyContent: 'center', maxWidth: V ? 900 : 1600 }} letterStyle={monochrome} />
					</div>
				</AbsoluteFill>
			)}

			{/* the liquid from the click recedes, revealing the grid */}
			{reveal < 1 && <Goo x={width / 2} y={height / 2} r={reveal * Math.hypot(width, height) * 0.62} t={frame} width={width} height={height} mode="hole" id="goo-blitz" />}
		</AbsoluteFill>
	);
};
