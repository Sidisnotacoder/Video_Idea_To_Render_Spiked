import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../core/theme.js';
import { EXPO_IN_OUT, SMOOTH, clamp01, ease } from '../../core/anim.js';
import { ClickSpark, Cursor } from '../../core/components/fx.jsx';
import { Ic, rgba } from '../../core/kit/Dashboard.jsx';
import { AppFrame, Button, Card, CardTitle, Caret, Ring, Spinner, between, caretOn, typed } from './kit.jsx';
import { ScenarioTag } from './ScenarioTag.jsx';
import cues from './cues.json';
import { sectionLength } from './timing.js';

/**
 * 02 Prepare your Colleague. The Digital Colleague page, rebuilt from production (PresentationDeckSection.tsx, DigitalTeammateTab.tsx
 * @ 1b858c7): upload a presentation, describe the meeting, Refine objectives, Save All Changes ("Saving Colleague...").
 * Same screen as deck-handoff, redrawn at screen scale.
 */
const S = cues.scenes.prime;
const LEN = sectionLength('prime') / 60;
const SAVE = { x: 1070, y: -142, w: 350, h: 76 };
const UPLOAD = { x: 30, y: 150, w: 640, h: 96 };
const REFINE = { x: 1090, y: 330, w: 300, h: 74 };
const DECK = 'Q4-Review.pdf';

const CUR = [
	{ t: 0.0, x: 1000, y: 700, o: 0 },
	{ t: 1.3, x: 1000, y: 700, o: 0 },
	{ t: 1.5, x: 1060, y: 640, o: 1 },
	{ t: 2.65, x: 1240, y: 372, o: 1 },
	{ t: 3.2, x: 1240, y: 372, o: 1 },
	{ t: 3.95, x: 1245, y: -104, o: 1 },
	{ t: 4.5, x: 1245, y: -104, o: 1 },
	{ t: 4.8, x: 1245, y: -104, o: 0 },
];
const at = (key, t) => interpolate(t, CUR.map((c) => c.t), CUR.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });

const Flight = ({ t }) => {
	const [a, b] = S.fly;
	if (t < a || t > b + 0.05) return null;
	const e = EXPO_IN_OUT(clamp01((t - a) / (b - a)));
	const x = interpolate(e, [0, 1], [1300, UPLOAD.x + UPLOAD.w / 2]);
	const y = interpolate(e, [0, 1], [-260, UPLOAD.y + UPLOAD.h / 2]) - Math.sin(Math.PI * e) * 120;
	return (
		<div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${1.2 - 0.4 * e}) rotate(${(1 - e) * -10}deg)`, display: 'flex', alignItems: 'center', gap: 16, padding: '16px 26px', borderRadius: 16, background: C.s3, border: `1px solid ${rgba(C.red, 0.6)}`, boxShadow: `0 30px 70px rgba(0,0,0,0.6)`, fontSize: 32, fontWeight: 700, whiteSpace: 'nowrap', zIndex: 25 }}>
			<div style={{ width: 48, height: 56, borderRadius: 8, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800 }}>P</div>
			{DECK}
		</div>
	);
};

export const PrimeScene = () => {
	const frame = useCurrentFrame();
	const t = frame / 60;
	const [ua, ub] = S.uploading;
	const status = t < ua ? null : t < ub ? 'Uploading' : 'Ready';
	const pct = Math.floor(clamp01((t - ua) / (ub - ua)) * 100);
	const generating = t >= S.generating[0] && t < S.generating[1];
	const saving = t >= S.save && t < S.saved;
	const saved = t >= S.saved;
	const press = Math.max(between(t, S.refine - 0.08, S.refine + 0.1, 0.05), between(t, S.save - 0.08, S.save + 0.1, 0.05));
	const glow = between(t, S.objectives[0], S.objectives[2] + 0.8, 0.3);
	return (
		<>
			<AppFrame t={t} len={LEN} active="Digital Colleague" title="Digital Colleague" sub="Get your Colleague ready for this meeting.">
				<Card style={{ left: 0, top: 0, width: 700, height: 430 }}>
					<CardTitle icon="monitor">Presentation</CardTitle>
					<div style={{ fontSize: 30, color: C.text2, lineHeight: 1.3 }}>Your Colleague can present it.</div>
					<div style={{ position: 'absolute', left: UPLOAD.x, top: UPLOAD.y, width: UPLOAD.w, height: UPLOAD.h, borderRadius: 16, overflow: 'hidden', border: `2px dashed ${between(t, S.fly[0] + 0.2, ua + 0.3) ? C.red : C.line2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 32, fontWeight: 700 }}>
						{status === 'Uploading' ? (
							<><Spinner t={t} size={28} /> Uploading… {pct}%<div style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: `${pct}%`, background: C.red }} /></>
						) : (
							<><Ic name="cloud" size={30} color={C.text2} /> {status ? 'Upload another presentation' : 'Upload a presentation'}</>
						)}
					</div>
					{status && (
						<div style={{ position: 'absolute', left: 30, top: 280, width: 640, height: 96, borderRadius: 16, border: `1.5px solid ${status === 'Ready' ? rgba(C.green, 0.55) : C.line}`, background: status === 'Ready' ? rgba(C.green, 0.06) : C.bg, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', opacity: ease(t, ua, ua + 0.25, 0, 1) }}>
							<Ic name="file" size={34} color={C.red} />
							<div style={{ fontSize: 32, fontWeight: 700 }}>{DECK}</div>
							<div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 999, border: `1.5px solid ${status === 'Ready' ? C.green : C.amber}`, color: status === 'Ready' ? C.green : C.amber, fontSize: 30, fontWeight: 700 }}>
								{status === 'Ready' ? <Ic name="check" size={24} color={C.green} stroke={3} /> : <Spinner t={t} size={24} color={C.amber} />}{status}
							</div>
						</div>
					)}
				</Card>
				<Card style={{ left: 0, top: 450, width: 700, height: 330 }}>
					<CardTitle icon="play">How your Colleague presents</CardTitle>
					{['Walk me through it', 'Only when relevant'].map((x, i) => (
						<div key={x} style={{ display: 'flex', alignItems: 'center', gap: 16, height: 80, marginBottom: 16, padding: '0 22px', borderRadius: 16, border: `1.5px solid ${i === 0 ? C.red : C.line}`, background: i === 0 ? rgba(C.red, 0.1) : 'transparent', fontSize: 32, fontWeight: 700, color: i === 0 ? C.text : C.text2 }}>
							<div style={{ width: 28, height: 28, borderRadius: '50%', border: `3px solid ${i === 0 ? C.red : C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i === 0 && <div style={{ width: 12, height: 12, borderRadius: '50%', background: C.red }} />}</div>
							{x}
						</div>
					))}
				</Card>

				<Card glow={glow} style={{ left: 740, top: 0, width: 680, height: 780 }}>
					<CardTitle icon="target">Meeting Objectives</CardTitle>
					<div style={{ fontSize: 30, color: C.text2, lineHeight: 1.3 }}>Describe what this meeting should achieve.</div>
					<div style={{ position: 'absolute', left: 30, top: 160, width: 620, height: 150, borderRadius: 16, border: `1.5px solid ${t > S.type[0] - 0.1 && t < S.refine ? rgba(C.red, 0.7) : C.line2}`, background: C.bg, padding: '18px 24px', fontSize: 32, fontWeight: 600, lineHeight: 1.35 }}>
						{t >= S.type[0] ? <span>{typed(S.text, t, S.type)}<Caret on={caretOn(t, S.type) && t < S.refine} /></span> : <span style={{ color: C.muted }}>e.g. what should we agree?</span>}
					</div>
					<Button r={{ x: REFINE.x - 740, y: REFINE.y, w: REFINE.w, h: REFINE.h }} t={t} ghost label="Refine objectives" icon="sparkles" busy={generating} busyLabel="Generating…" />
					{S.list.map((g, i) => {
						const k = ease(t, S.objectives[i], S.objectives[i] + 0.3, 0, 1);
						return (
							<div key={g} style={{ position: 'absolute', left: 30, top: 440 + i * 96, width: 620, height: 80, borderRadius: 16, border: `1px solid ${C.line}`, background: C.s3, display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', opacity: k, transform: `translateX(${(1 - k) * 30}px)`, fontSize: 32, fontWeight: 700 }}>
								<div style={{ width: 34, height: 34, borderRadius: 8, border: `3px solid ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="check" size={20} color={C.green} stroke={3} /></div>
								{g}
							</div>
						);
					})}
				</Card>

				<div style={{ position: 'absolute', left: SAVE.x, top: SAVE.y, width: SAVE.w, height: SAVE.h, borderRadius: 16, background: saved ? C.green : saving ? rgba(C.red, 0.7) : C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap' }}>
					{saving ? <><Spinner t={t} size={26} color={C.text} /> Saving Colleague...</> : saved ? <><Ic name="check" size={28} color={C.text} stroke={3} /> Saved</> : 'Save All Changes'}
				</div>
				<Ring t={t} r={REFINE} from={2.4} to={3.0} />
				<Ring t={t} r={SAVE} from={3.7} to={4.3} />
				<Ring t={t} r={SAVE} from={S.saved} to={S.saved + 0.9} color={C.green} />
				<Flight t={t} />
				{at('o', t) > 0 && <Cursor x={at('x', t) - 6} y={at('y', t) - 4} press={press} opacity={at('o', t)} />}
				<ClickSpark x={1240} y={372} at={Math.round(S.refine * 60)} radius={60} />
				<ClickSpark x={1245} y={-104} at={Math.round(S.save * 60)} radius={60} />
			</AppFrame>
			<ScenarioTag />
		</>
	);
};
