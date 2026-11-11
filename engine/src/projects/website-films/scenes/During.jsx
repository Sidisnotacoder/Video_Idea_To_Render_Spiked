import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { bf, sectionFrom } from '../showreel/timing.js';
import { Avatar, Chip, Dot, Eyebrow, Label, Panel, Reveal, Typed } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { Mark } from '../../../core/components/Logo.jsx';
import { Glow } from '../../../core/components/fx.jsx';
import { Waveform } from '../../../core/components/Waveform.jsx';

const OFFSET = sectionFrom('during');
const LINES = [
	{ who: 'Sam Okafor', i: 'SO', at: 26, text: 'We’d like this live for the whole team next quarter.' },
	{ who: 'Dana Ruiz', i: 'DR', at: 80, text: 'Remind me, what did we agree for the pilot in August?', q: true },
	{ who: 'You', i: 'ME', at: 196, text: 'Twenty-five seats, annual, security review first.' },
];
const MEDPIC = [['M', 40], ['E', 70], ['D', 100], ['P', 175], ['I', 215], ['C', 9999]];
const Q_AT = bf(3.5); // 131: question detected (ping)
const A_AT = bf(4.25); // 159: answer surfaces (ping)
const NBM_AT = bf(6.5); // 244: next best move (ping)

const Tile = ({ name, i, speaking, frame, children }) => (
	<div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', background: 'radial-gradient(120% 120% at 50% 0%, #1c1c20 0%, #0c0c0e 70%)', border: `1px solid ${speaking ? 'rgba(16,185,129,0.6)' : C.line}`, boxShadow: speaking ? '0 0 0 3px rgba(16,185,129,0.15)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
		{children ?? <Avatar initials={i} size={96} ring={speaking ? 0.6 + 0.4 * Math.abs(Math.sin(frame / 5)) : 0} />}
		<div style={{ position: 'absolute', left: 14, bottom: 14, display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 10, background: 'rgba(0,0,0,0.55)', fontSize: 17, fontWeight: 600 }}>
			<Icon name="mic" size={16} color={speaking ? C.green : C.text2} /> {name}
		</div>
	</div>
);

/**
 * `answer="land"` drops the sourced answer in whole (a surfaced signal) instead of
 * typing it out, which reads as a chatbot replying. The showreel keeps the typed one.
 */
export const During = ({ answer: answerMode = 'typed', audio = 'soundtrack.wav', audioOffset = OFFSET }) => {
	const frame = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const V = height > width;
	const speaker = frame >= 26 && frame < 78 ? 'SO' : frame >= 80 && frame < 136 ? 'DR' : frame >= 196 && frame < 250 ? 'ME' : null;
	const exit = ease(frame, bf(7.5), bf(8), 0, 1, EXPO_IN_OUT);
	const dim = { opacity: 1 - exit, filter: `blur(${exit * 8}px)` };
	const tileIn = (n) => sp(frame, 2 + n * 3, SPRING.snap);
	const nbm = sp(frame, NBM_AT, SPRING.magnet);
	const ans = sp(frame, A_AT, SPRING.snap);
	const qFlag = sp(frame, Q_AT, SPRING.pop);
	const filled = MEDPIC.filter(([, at]) => frame >= at).length;
	const talk = Math.round(ease(frame, 20, 260, 52, 38));

	const grid = (
		<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, height: V ? 520 : 470, perspective: 1400 }}>
			{[
				{ n: 'You', i: 'ME' },
				{ n: 'Dana Ruiz', i: 'DR' },
				{ n: 'Sam Okafor', i: 'SO' },
				{ n: 'SpikedAI', i: 'AI' },
			].map((t, n) => (
				<div key={t.i} style={{ display: 'grid', transform: `rotateX(${(1 - tileIn(n)) * 75}deg)`, transformOrigin: '50% 100%', opacity: tileIn(n) }}>
					{t.i === 'AI' ? (
						<Tile name="SpikedAI · Listening" i="AI" speaking={false} frame={frame}>
							<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
								<div style={{ position: 'relative' }}>
									{[0, 1].map((r) => {
										const p = ((frame + r * 22) % 45) / 45;
										return <div key={r} style={{ position: 'absolute', inset: -p * 34, border: `2px solid rgba(239,68,68,${0.5 * (1 - p)})` }} />;
									})}
									<Mark size={78} />
								</div>
								<Waveform offset={audioOffset} src={audio} bars={22} width={200} height={34} />
							</div>
						</Tile>
					) : (
						<Tile name={t.n} i={t.i} speaking={speaker === t.i} frame={frame} />
					)}
				</div>
			))}
		</div>
	);

	const transcript = (
		<Panel pad={24} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, opacity: ease(frame, 14, 26, 0, 1) }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
				<Icon name="transcript" size={22} color={C.red} />
				<span style={{ fontSize: 21, fontWeight: 700 }}>Live transcript</span>
				<div style={{ flex: 1 }} />
				<Dot color={C.red} pulse={(frame % 30) / 30} />
				<Label color={C.red}>Live</Label>
			</div>
			{LINES.map((l) =>
				frame >= l.at ? (
					<div key={l.who} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
						<Avatar initials={l.i} size={34} />
						<div style={{ fontSize: 20, lineHeight: 1.4 }}>
							<span style={{ fontWeight: 700, marginRight: 10 }}>{l.who}</span>
							<span style={{ color: C.text2, background: l.q && frame >= Q_AT ? `rgba(239,68,68,${0.18 * qFlag})` : 'transparent', borderBottom: l.q && frame >= Q_AT ? `2px solid ${C.red}` : 'none', color: l.q && frame >= Q_AT ? C.text : C.text2 }}>
								<Typed text={l.text} start={l.at} cps={58} />
							</span>
						</div>
					</div>
				) : null,
			)}
		</Panel>
	);

	const answer = (
		<Panel pad={26} glow={frame >= A_AT && frame < A_AT + 40} style={{ minHeight: V ? 270 : 300 }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
				<Icon name="sparkles" size={22} color={C.red} />
				<span style={{ fontSize: 21, fontWeight: 700 }}>Meeting Q&A</span>
				<div style={{ flex: 1 }} />
				{frame >= Q_AT && (
					<div style={{ transform: `scale(${qFlag})` }}>
						<Chip color={C.red} bg="rgba(239,68,68,0.12)" border="rgba(239,68,68,0.4)" size={16}>Question detected</Chip>
					</div>
				)}
			</div>
			{frame < A_AT ? (
				<div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 12 }}>
					{[0.92, 0.75, 0.5].map((w, i) => (
						<div key={i} style={{ height: 14, width: `${w * 100}%`, borderRadius: 8, background: `linear-gradient(90deg, ${C.s3} 0%, ${C.s4} ${((frame * 2 + i * 30) % 200) - 50}%, ${C.s3} 100%)` }} />
					))}
					<div style={{ fontSize: 17, color: C.muted, fontFamily: FONT.mono, marginTop: 6 }}>Listening for questions…</div>
				</div>
			) : (
				<div style={{ transform: `translateY(${(1 - ans) * 16}px)`, opacity: ans }}>
					<div style={{ marginTop: 18, fontSize: V ? 30 : 29, fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
						{answerMode === 'land' ? (
							<span style={{ display: 'inline-block', filter: `blur(${(1 - ans) * 10}px)`, letterSpacing: `${(1 - ans) * 0.06}em` }}>25 seats on an annual term, with a security review before rollout.</span>
						) : (
							<Typed text="25 seats on an annual term, with a security review before rollout." start={A_AT + 3} cps={80} />
						)}
					</div>
					<div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
						{['Q3_QBR_notes.docx · p.2', 'HubSpot · Deal note, Aug 12'].map((s, i) => {
							const t = sp(frame, A_AT + 40 + i * 9, SPRING.pop);
							return <div key={s} style={{ transform: `scale(${t})`, opacity: t > 0.02 ? 1 : 0 }}><Chip icon="file" size={16} style={{ fontFamily: FONT.mono, fontWeight: 400 }}>{s}</Chip></div>;
						})}
					</div>
				</div>
			)}
		</Panel>
	);

	const medpic = (
		<Panel pad={22} style={{ flex: 1 }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
				<Icon name="target" size={20} color={C.red} />
				<span style={{ fontSize: 19, fontWeight: 700 }}>MEDPIC tracker</span>
				<div style={{ flex: 1 }} />
				<span style={{ fontFamily: FONT.mono, fontSize: 18, color: C.text2 }}>{filled}/6</span>
			</div>
			<div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
				{MEDPIC.map(([l, at]) => {
					const t = sp(frame, at, SPRING.pop);
					return (
						<div key={l} style={{ flex: 1, height: 58, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 24, background: frame >= at ? `rgba(16,185,129,${0.15 * t})` : C.s2, border: `1px solid ${frame >= at ? 'rgba(16,185,129,0.5)' : C.line}`, color: frame >= at ? C.green : C.muted, transform: `scale(${frame >= at ? 0.85 + 0.15 * t : 1})` }}>
							{l}
						</div>
					);
				})}
			</div>
			<div style={{ fontSize: 16, color: C.text2, marginTop: 14 }}>Confirmed from the buyer’s own words</div>
		</Panel>
	);

	const sentiment = (
		<Panel pad={22} style={{ flex: 1 }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
				<Icon name="activity" size={20} color={C.red} />
				<span style={{ fontSize: 19, fontWeight: 700 }}>Sentiment</span>
			</div>
			{[['DR', 0.48, 0.74], ['SO', 0.66, 0.88]].map(([i, a, b], n) => {
				const v = ease(frame, 30 + n * 20, 260, a, b) + Math.sin(frame / 9 + n) * 0.02;
				return (
					<div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
						<Avatar initials={i} size={30} />
						<div style={{ flex: 1, height: 10, borderRadius: 6, background: C.s3, overflow: 'hidden' }}>
							<div style={{ width: `${v * 100}%`, height: '100%', borderRadius: 6, background: `linear-gradient(90deg, ${C.amber}, ${C.green})` }} />
						</div>
						<span style={{ fontFamily: FONT.mono, fontSize: 16, color: C.text2, width: 36 }}>{Math.round(v * 100)}</span>
					</div>
				);
			})}
			<div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16, fontSize: 16, color: C.text2 }}>
				Talk ratio
				<div style={{ flex: 1, height: 10, borderRadius: 6, background: 'rgba(59,130,246,0.35)', overflow: 'hidden' }}>
					<div style={{ width: `${talk}%`, height: '100%', background: C.text }} />
				</div>
				<span style={{ fontFamily: FONT.mono }}>{talk}%</span>
			</div>
		</Panel>
	);

	const nextMove = (
		<div style={{ transform: `scale(${frame >= NBM_AT ? nbm : 0}) translate(${exit * (V ? 0 : -260)}px, ${exit * (V ? -560 : -240)}px) scale(${1 + exit * 0.15})`, opacity: frame >= NBM_AT ? 1 : 0, transformOrigin: '50% 50%' }}>
			<Panel pad={24} glow style={{ borderColor: 'rgba(239,68,68,0.5)', background: `linear-gradient(135deg, rgba(239,68,68,0.16), rgba(239,68,68,0.03) 60%), ${C.s1}` }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
					<Icon name="compass" size={22} color={C.red} />
					<Label color={C.red}>Next best move</Label>
				</div>
				<div style={{ fontSize: V ? 28 : 27, fontWeight: 700, marginTop: 12, lineHeight: 1.3 }}>Bring Priya into the security review. Share the whitepaper before Thursday.</div>
			</Panel>
		</div>
	);

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<Glow x="80%" y="20%" size={1200} opacity={0.12} />
			<div style={{ position: 'absolute', left: V ? 60 : 80, top: V ? 100 : 64, ...dim }}>
				<div style={{ opacity: ease(frame, 4, 14, 0, 1) }}><Eyebrow>During the call</Eyebrow></div>
				<div style={{ marginTop: 24, fontWeight: 800, fontSize: V ? 80 : 64, lineHeight: 1.02, letterSpacing: '-0.04em', display: 'flex', flexDirection: V ? 'column' : 'row', gap: V ? 0 : 18 }}>
					<Reveal start={8}>Win the live moment,</Reveal>
					<Reveal start={14}><span style={monochrome}>not just the debrief.</span></Reveal>
				</div>
			</div>
			{V ? (
				<div style={{ position: 'absolute', left: 60, right: 60, top: 390, bottom: 70, display: 'flex', flexDirection: 'column', gap: 16 }}>
					<div style={{ display: 'flex', flexDirection: 'column', gap: 16, ...dim }}>
						{grid}
						<div style={{ height: 250, display: 'flex' }}>{transcript}</div>
						{answer}
						<div style={{ display: 'flex', gap: 16 }}>{medpic}{sentiment}</div>
					</div>
					{nextMove}
				</div>
			) : (
				<div style={{ position: 'absolute', left: 80, right: 80, top: 236, bottom: 60, display: 'flex', gap: 22 }}>
					<div style={{ width: 880, display: 'flex', flexDirection: 'column', gap: 16, ...dim }}>
						{grid}
						{transcript}
					</div>
					<div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
						<div style={dim}>{answer}</div>
						<div style={{ display: 'flex', gap: 16, ...dim }}>{medpic}{sentiment}</div>
						{nextMove}
					</div>
				</div>
			)}
		</AbsoluteFill>
	);
};
