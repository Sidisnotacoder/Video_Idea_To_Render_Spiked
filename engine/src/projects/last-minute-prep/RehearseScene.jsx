import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../core/theme.js';
import { SMOOTH, SPRING, ease, sp } from '../../core/anim.js';
import { ClickSpark, Cursor } from '../../core/components/fx.jsx';
import { Ic, rgba } from '../../core/kit/Dashboard.jsx';
import { AppFrame, Button, Card, CardTitle, Caret, Ring, between, caretOn, typed } from './kit.jsx';
import { ScenarioTag } from './ScenarioTag.jsx';
import cues from './cues.json';
import { sectionLength } from './timing.js';

/**
 * 03 Rehearse it. Deal Simulator, rebuilt from production (LearningModulePage.tsx, PersonaCard.tsx, CoachPanel.tsx
 * @ 1b858c7): the buyer persona with its "Pushback patterns:", Roleplay (practice the meeting end-to-end), one exchange,
 * and the coach's "Objection handling" meter. The meter shows no score: the number would be made up.
 */
const S = cues.scenes.rehearse;
const LEN = sectionLength('rehearse') / 60;
const ROLE = { x: 30, y: 660, w: 330, h: 88 };
const CUR = [
	{ t: 0.0, x: 1000, y: 700, o: 0 },
	{ t: 0.9, x: 1000, y: 700, o: 0 },
	{ t: 1.05, x: 900, y: 720, o: 1 },
	{ t: 1.5, x: 195, y: 704, o: 1 },
	{ t: 1.9, x: 195, y: 704, o: 1 },
	{ t: 2.1, x: 195, y: 704, o: 0 },
];
const at = (key, t) => interpolate(t, CUR.map((c) => c.t), CUR.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });

const Bubble = ({ frame, from, who, text, mine, typedText, caret }) => {
	const k = sp(frame, Math.round(from * 60), SPRING.pop);
	return (
		<div style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: 540, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 20}px)` }}>
			<div style={{ fontSize: 30, fontWeight: 600, color: mine ? C.text2 : C.red, marginBottom: 6, textAlign: mine ? 'right' : 'left' }}>{who}</div>
			<div style={{ padding: '18px 24px', borderRadius: 20, background: mine ? C.s4 : rgba(C.red, 0.14), border: `1px solid ${mine ? C.line2 : rgba(C.red, 0.45)}`, fontSize: 32, fontWeight: 600, lineHeight: 1.3 }}>
				{typedText}<Caret on={caret} color={mine ? C.text : C.red} />
			</div>
		</div>
	);
};

export const RehearseScene = () => {
	const frame = useCurrentFrame();
	const t = frame / 60;
	const playing = t >= S.roleplay;
	const meter = ease(t, S.meter[0], S.meter[1], 0, 0.82);
	const press = between(t, S.roleplay - 0.08, S.roleplay + 0.1, 0.05);
	return (
		<>
			<AppFrame t={t} len={LEN} active="Deal Simulator" title="Deal Simulator" sub="Practice the meeting before it happens.">
				<Card style={{ left: 0, top: 0, width: 700, height: 780 }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 28 }}>
						<div style={{ width: 96, height: 96, borderRadius: '50%', background: `linear-gradient(140deg, ${C.blue}, ${C.s4})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800 }}>DL</div>
						<div>
							<div style={{ fontSize: 42, fontWeight: 800 }}>Dana Lee</div>
							<div style={{ fontSize: 30, color: C.text2 }}>CFO · Buyer persona</div>
						</div>
					</div>
					<div style={{ fontSize: 32, fontWeight: 800, marginBottom: 16 }}>Pushback patterns:</div>
					{S.list.map((p, i) => {
						const k = sp(frame, Math.round(S.patterns[i] * 60), SPRING.magnet);
						return (
							<div key={p} style={{ display: 'flex', alignItems: 'center', gap: 16, height: 76, marginBottom: 12, padding: '0 20px', borderRadius: 14, background: C.s3, border: `1px solid ${C.line}`, fontSize: 32, fontWeight: 600, opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 30}px)` }}>
								<Ic name="alert" size={28} color={C.amber} /> {p}
							</div>
						);
					})}
					<Button r={ROLE} t={t} label="▶ Roleplay" />
					<Button r={{ x: 380, y: ROLE.y, w: 290, h: ROLE.h }} t={t} ghost color={C.text2} label="Quiz" />
				</Card>

				<Card style={{ left: 740, top: 0, width: 680, height: 540 }}>
					<CardTitle icon="users">Roleplay</CardTitle>
					{!playing ? (
						<div style={{ fontSize: 32, color: C.muted, lineHeight: 1.35, marginTop: 40 }}>Pick Roleplay to practice the live meeting, or Quiz to drill objection responses.</div>
					) : (
						<div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
							{t >= S.ask[0] && <Bubble frame={frame} from={S.ask[0]} who="Dana Lee" typedText={typed(S.question, t, [S.ask[0] + 0.1, S.ask[0] + 0.7])} caret={caretOn(t, [S.ask[0] + 0.1, S.ask[0] + 0.7]) && t < S.answer[0]} />}
							{t >= S.answer[0] && <Bubble frame={frame} from={S.answer[0]} who="You" mine typedText={typed(S.reply, t, [S.answer[0] + 0.05, S.answer[1]])} caret={caretOn(t, [S.answer[0] + 0.05, S.answer[1]])} />}
						</div>
					)}
				</Card>
				<Card glow={between(t, S.meter[0], S.meter[1] + 0.5, 0.3)} style={{ left: 740, top: 560, width: 680, height: 220 }}>
					<CardTitle icon="gauge">Objection handling</CardTitle>
					<div style={{ height: 22, borderRadius: 11, background: C.s4, overflow: 'hidden' }}>
						<div style={{ width: `${meter * 100}%`, height: '100%', borderRadius: 11, background: `linear-gradient(90deg, ${C.amber}, ${C.green})` }} />
					</div>
					<div style={{ marginTop: 18, fontSize: 30, color: C.text2, opacity: ease(t, S.meter[1] - 0.2, S.meter[1] + 0.1, 0, 1) }}>Strong answer. Lead with the timeline.</div>
				</Card>

				<Ring t={t} r={ROLE} from={1.1} to={1.75} />
				{at('o', t) > 0 && <Cursor x={at('x', t) - 6} y={at('y', t) - 4} press={press} opacity={at('o', t)} />}
				<ClickSpark x={195} y={704} at={Math.round(S.roleplay * 60)} radius={60} />
			</AppFrame>
			<ScenarioTag />
		</>
	);
};
