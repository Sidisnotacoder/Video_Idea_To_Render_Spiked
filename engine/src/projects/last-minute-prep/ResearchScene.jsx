import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../core/theme.js';
import { SMOOTH, SPRING, clamp01, ease, sp } from '../../core/anim.js';
import { ClickSpark, Cursor } from '../../core/components/fx.jsx';
import { Ic, rgba } from '../../core/kit/Dashboard.jsx';
import { AppFrame, Button, Card, CardTitle, Field, Ring, Spinner, Toast, between, caretOn, typed } from './kit.jsx';
import { ScenarioTag } from './ScenarioTag.jsx';
import cues from './cues.json';
import { sectionLength } from './timing.js';

/**
 * 01 Research it. Research Agent (Content Hub), rebuilt from production (ResearchAgent.tsx, ResearchAgentProgressOverlay.tsx,
 * ReasoningAgentGuide.tsx @ 1b858c7): Client Identity form, Start Deep Analysis, the "being generated" overlay, the ready
 * toast, and the report's Executive Snapshot / Keywords / Meeting Focus. The company is blurred (no company names on
 * screen, even made-up ones). The real analysis takes minutes; the film compresses it.
 */
const S = cues.scenes.research;
const LEN = sectionLength('research') / 60;
const BTN = { x: 30, y: 640, w: 640, h: 88 };
const CUR = [
	{ t: 0.0, x: 1100, y: 760, o: 0 },
	{ t: 0.3, x: 1060, y: 720, o: 1 },
	{ t: 1.75, x: 560, y: 700, o: 1 },
	{ t: 2.15, x: 360, y: 690, o: 1 },
	{ t: 2.4, x: 360, y: 690, o: 0 },
];
const at = (key, t) => interpolate(t, CUR.map((c) => c.t), CUR.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });

const ReportCard = ({ frame, from, y, h, icon, title, children }) => {
	const k = sp(frame, Math.round(from * 60), SPRING.magnet);
	return (
		<Card style={{ left: 740, top: y, width: 680, height: h, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 30}px)` }}>
			<CardTitle icon={icon}>{title}</CardTitle>
			{children}
		</Card>
	);
};

export const ResearchScene = () => {
	const frame = useCurrentFrame();
	const t = frame / 60;
	const [oa, ob] = S.overlay;
	const ov = between(t, oa, ob, 0.2);
	const prog = clamp01((t - oa) / (ob - oa - 0.1));
	const running = t >= S.click && t < ob;
	const press = between(t, S.click - 0.08, S.click + 0.1, 0.05);
	const done = t >= S.report[0];
	return (
		<>
			<AppFrame t={t} len={LEN} active="Content Hub" title="Research Agent" sub="Brief your Digital Colleague before the call."
				right={
					<div style={{ display: 'flex', gap: 10, padding: 8, borderRadius: 16, background: C.bg, border: `1px solid ${C.line}` }}>
						{['New Analysis', 'Current Report'].map((x, i) => {
							const on = (i === 1) === done;
							return <div key={x} style={{ padding: '10px 22px', borderRadius: 12, fontSize: 30, fontWeight: 700, background: on ? rgba(C.red, 0.18) : 'transparent', color: on ? C.text : C.text2 }}>{x}</div>;
						})}
					</div>
				}>
				<Card style={{ left: 0, top: 0, width: 700, height: 780 }}>
					<CardTitle icon="users">Client Identity</CardTitle>
					<Field label="Client Name *" value={typed(S.who, t, S.typeWho)} placeholder="Full name" focus={t > S.typeWho[0] - 0.1 && t < S.typeWho[1] + 0.1} caret={caretOn(t, S.typeWho) && t < S.typeWho[1] + 0.1} style={{ left: 30, top: 96, width: 640 }} />
					<Field label="Job Title" value={typed(S.role, t, S.typeRole)} placeholder="Role" focus={t > S.typeRole[0] - 0.1 && t < S.typeRole[1] + 0.2} caret={caretOn(t, S.typeRole)} style={{ left: 30, top: 270, width: 640 }} />
					<div style={{ position: 'absolute', left: 30, top: 444, width: 640 }}>
						<div style={{ fontSize: 30, fontWeight: 600, color: C.text2, marginBottom: 12 }}>Client Company *</div>
						<div style={{ height: 78, borderRadius: 16, border: `1.5px solid ${C.line2}`, background: C.bg, display: 'flex', alignItems: 'center', padding: '0 26px' }}>
							<div style={{ width: 300, height: 30, borderRadius: 8, background: C.s4, filter: 'blur(3px)', opacity: ease(t, S.typeWho[0], S.typeWho[0] + 0.3, 0.35, 1) }} />
						</div>
					</div>
					<Button r={BTN} t={t} label="Start Deep Analysis" icon="sparkles" busy={running} busyLabel="Running analysis…" />
					<Ring t={t} r={BTN} from={1.6} to={2.2} />
				</Card>

				{!done && (
					<div style={{ position: 'absolute', left: 740, top: 0, width: 680, height: 780, borderRadius: 22, border: `2px dashed ${C.line2}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, color: C.muted, fontSize: 32, fontWeight: 600 }}>
						<Ic name="file" size={56} color={C.faint} />
						Research Agent Report
					</div>
				)}
				<ReportCard frame={frame} from={S.report[0]} y={0} h={250} icon="eye" title="Executive Snapshot">
					<div style={{ fontSize: 32, lineHeight: 1.35, color: C.text }}>{S.snapshot}</div>
				</ReportCard>
				<ReportCard frame={frame} from={S.report[1]} y={270} h={220} icon="search" title="Keywords">
					<div style={{ display: 'flex', gap: 14 }}>
						{S.keywords.map((k) => <div key={k} style={{ padding: '8px 22px', borderRadius: 999, background: rgba(C.red, 0.14), border: `1px solid ${rgba(C.red, 0.5)}`, fontSize: 30, fontWeight: 700 }}>{k}</div>)}
					</div>
				</ReportCard>
				<ReportCard frame={frame} from={S.report[2]} y={510} h={270} icon="target" title="Meeting Focus">
					<div style={{ fontSize: 32, lineHeight: 1.35 }}>{S.focus}</div>
				</ReportCard>

				{ov > 0 && (
					<div style={{ position: 'absolute', left: -380, top: -190, width: 1840, height: 1000, background: 'rgba(0,0,0,0.6)', opacity: ov, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 }}>
						<div style={{ width: 1060, padding: '50px 56px', borderRadius: 28, background: C.s2, border: `1px solid ${rgba(C.red, 0.45)}`, boxShadow: `0 0 60px ${rgba(C.red, 0.2)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, transform: `scale(${0.94 + 0.06 * ov})` }}>
							<Spinner t={t} size={64} color={C.red} />
							<div style={{ fontSize: 46, fontWeight: 800, letterSpacing: '-0.02em' }}>Research Agent Being Generated</div>
							<div style={{ fontSize: 30, color: C.text2, textAlign: 'center' }}>Analyzing client data and generating Research Agent report...</div>
							<div style={{ width: '100%', height: 12, borderRadius: 6, background: C.s4, overflow: 'hidden' }}>
								<div style={{ width: `${prog * 100}%`, height: '100%', background: C.red }} />
							</div>
						</div>
					</div>
				)}

				{at('o', t) > 0 && <Cursor x={at('x', t) - 6} y={at('y', t) - 4} press={press} opacity={at('o', t)} />}
				<ClickSpark x={BTN.x + BTN.w / 2 + 30} y={BTN.y + BTN.h / 2 + 20} at={Math.round(S.click * 60)} radius={70} />
			</AppFrame>
			<Toast t={t} frame={frame} at={S.toast[0]} to={S.toast[1]}>Research Agent report is ready and has been saved to Content Hub.</Toast>
			<ScenarioTag />
		</>
	);
};
