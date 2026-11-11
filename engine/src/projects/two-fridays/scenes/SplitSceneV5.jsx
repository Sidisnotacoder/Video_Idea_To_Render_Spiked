import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import { Orb } from '../../../core/fx/Orb.jsx';
import { glass } from '../../../core/fx/glass.js';
import { out, ramp, typed, win } from '../timing.js';
import { Bars, Person, ScenarioTag } from './common.jsx';

/**
 * v5: the same call twice, side by side. Left: without SpikedAI. Right: with SpikedAI, where Ruby (the
 * Digital Colleague) joins and surfaces the answer on the rep's own screen. Time only moves forward.
 * Ruby does not speak here: she surfaces a sourced answer (seller-only, claims C3/C8) and the rep answers aloud.
 *
 * p: { dimWindows:[[a,b]], maya:[f,t], hold:[f,t] (rep hesitates, both sides), rep:[f,t] (rep answers, right),
 *      questionAt, postponedAt, rubyAt, surfaceAt, guideAt, infoAt, answerAt, summaryAt, fridayAt, outcome }
 * Every product moment is an illustrative mock-up until the capture (03-creative/capture-plan.md).
 * (The v4 version of this scene is SplitSceneV4.jsx.)
 */
const AMBER = '#f59e0b';
const QUESTION = 'Can our reps sign in using Gmail?';
const PW = 870, PH = 650, PT = 215, LX = 60, RX = 990, PAD = 15;

const Tile = ({ t, who, x, w, on, e = 1, children }) => (
	<div style={{ position: 'absolute', left: x, top: PAD, width: w, height: 215, borderRadius: 22, overflow: 'hidden', background: `linear-gradient(155deg, hsl(${who.hue} 30% 21%), hsl(${who.hue + 22} 34% 9%))`, border: `${on ? 2.5 : 1}px solid ${on ? GREEN : 'rgba(255,255,255,0.12)'}`, boxShadow: on ? `0 0 40px ${rgba(GREEN, 0.4)}` : 'none', opacity: e }}>
		<div style={{ position: 'absolute', left: w / 2 - 55, top: 34 }}><Person label={who.label} hue={who.hue} size={110} ring={on} /></div>
		<div style={{ position: 'absolute', left: 14, bottom: 12, padding: '6px 16px', borderRadius: 999, background: 'rgba(0,0,0,0.6)', fontSize: 22, fontWeight: 700, whiteSpace: 'nowrap' }}>{who.label}</div>
		{on && <div style={{ position: 'absolute', right: 12, bottom: 10, padding: '7px 9px', borderRadius: 10, background: 'rgba(0,0,0,0.55)' }}><Bars t={t} n={5} h={18} w={4} /></div>}
		{children}
	</div>
);

const Stamp = ({ t, at, good, title, sub }) => {
	const k = out(t, at, 0.6);
	const col = good ? GREEN : RED, txt = good ? '#4ade80' : '#fca5a5';
	return (
		<div style={{ position: 'absolute', left: 0, right: 0, top: 245, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, opacity: k, transform: `scale(${0.9 + 0.1 * k})` }}>
			<div style={{ width: 120, height: 120, borderRadius: '50%', background: rgba(col, 0.16), border: `3px solid ${rgba(col, 0.7)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 60px ${rgba(col, 0.35)}` }}>
				<Ic name={good ? 'check' : 'loader'} size={70} color={txt} stroke={3.2} style={good ? undefined : { transform: `rotate(${t * 240}deg)` }} />
			</div>
			<div style={{ fontSize: 64, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.05, textAlign: 'center', color: txt, padding: '0 30px' }}>{title}</div>
			<div style={{ fontSize: 30, color: C.text2, fontWeight: 600 }}>{sub}</div>
		</div>
	);
};

const Label = ({ x, text, hot, e }) => (
	<div style={{ position: 'absolute', left: x, top: 135, width: PW, display: 'flex', justifyContent: 'center', opacity: e }}>
		<div style={{ padding: '12px 34px', borderRadius: 999, fontSize: 38, fontWeight: 800, letterSpacing: '-0.02em', color: hot ? '#fff' : C.text2, background: hot ? 'linear-gradient(135deg, rgba(239,68,68,0.9), rgba(190,24,93,0.85))' : 'rgba(255,255,255,0.07)', border: hot ? '1px solid rgba(252,165,165,0.6)' : `1px solid ${C.line2}`, boxShadow: hot ? '0 10px 40px rgba(239,68,68,0.32)' : 'none' }}>{text}</div>
	</div>
);

const Chip = ({ children, color = GREEN, txt = '#4ade80', size = 16 }) => (
	<span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '4px 12px', borderRadius: 999, background: rgba(color, 0.16), border: `1px solid ${rgba(color, 0.6)}`, color: txt, fontSize: size, fontWeight: 800, letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>{children}</span>
);

export const SplitSceneV5 = ({ t, from = 0, p }) => {
	const within = (r) => t >= r[0] && t < r[1];
	const mayaOn = within(p.maya);
	const holdOn = within(p.hold);
	const repOn = within(p.rep);
	const friday = t >= p.fridayAt;
	const e = out(t, from + 0.05, 0.6);

	// the hook (and nothing else) softens the split; it stays visible so the comparison continues
	const base = 1 - 0.68 * Math.max(0, ...p.dimWindows.map(([a, b]) => win(t, a, b, 0.3)));
	// after Ruby joins, the left side settles back so the eye follows the right; both bright at Friday
	const settle = ramp(t, p.rubyAt - 0.2, 0.5) * (1 - ramp(t, p.fridayAt - 0.2, 0.4));
	const aL = 1 - 0.45 * settle;

	const panel = (x, hot) => ({ position: 'absolute', left: x, top: PT, width: PW, height: PH, borderRadius: 34, overflow: 'hidden', ...glass({ borderRadius: 34, border: `1.5px solid ${hot ? rgba(RED, 0.5) : 'rgba(255,255,255,0.13)'}`, boxShadow: hot ? `inset 0 1px 0 rgba(255,255,255,0.16), 0 50px 110px rgba(0,0,0,0.62), 0 0 80px ${rgba(RED, 0.16)}` : undefined }) });
	const area = { position: 'absolute', left: PAD, top: 245, width: PW - 2 * PAD, height: 375 };
	const fadeContent = 1 - ramp(t, p.fridayAt - 0.1, 0.4);

	// right tile row: two tiles like the left side, then Ruby's tile joins and the row makes room
	const rk = out(t, p.rubyAt, 0.9);
	const tw = 415 - 145 * rk, gap = 10 + 5 * rk;
	const xYou = PAD + tw + gap, xRuby = xYou + tw + gap;
	const level = rk > 0.5 ? 0.25 + 0.2 * Math.sin(t * 5) ** 2 : 0;

	const qk = out(t, from + 0.7, 0.6) * (1 - ramp(t, p.surfaceAt - 0.1, 0.4));
	const sk = out(t, p.surfaceAt, 0.7) * (1 - ramp(t, p.summaryAt - 0.1, 0.4));
	const sumK = out(t, p.summaryAt, 0.7);
	const leftNoted = t >= p.hold[0];

	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text }}>
			<ScenarioTag />
			<div style={{ position: 'absolute', left: 110, top: 46, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 999, background: 'rgba(255,255,255,0.07)', border: `1px solid ${C.line2}`, fontSize: 30, fontWeight: 700, opacity: base }}>
				<Ic name={friday ? 'calendar' : 'monitor'} size={26} color="#fca5a5" /> {friday ? 'Friday' : 'On the call'}
			</div>
			<div style={{ opacity: base }}>
				<Label x={LX} text="Without SpikedAI" hot={false} e={e} />
				<Label x={RX} text="With SpikedAI" hot e={e} />

				{/* LEFT: without */}
				<div style={{ ...panel(LX, false), opacity: e * aL, transform: `translateY(${(1 - e) * 30}px)` }}>
					<Tile t={t} who={{ label: 'Maya', hue: 205 }} x={PAD} w={415} on={mayaOn} />
					<Tile t={t} who={{ label: 'You', hue: 330 }} x={PAD + 425} w={415} on={holdOn} />
					<div style={{ ...area, opacity: fadeContent }}>
						<div style={{ height: '100%', ...glass({ borderRadius: 26 }), padding: '26px 32px', opacity: out(t, from + 0.7, 0.6) }}>
							<div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.text2 }}>
								<Ic name="calendar" size={26} color="#fcd34d" /> {leftNoted ? 'To do after the call' : 'Your notes'}
							</div>
							<div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 18, fontSize: 38, fontWeight: 700 }}>
								<span style={{ width: 34, height: 34, borderRadius: 9, border: `2.5px solid ${rgba(AMBER, 0.85)}`, flexShrink: 0 }} /> {leftNoted ? 'Check with the technical team' : <span style={{ color: C.muted }}>Taking notes by hand...</span>}
							</div>
							{p.postponedAt !== undefined && (
								<div style={{ marginTop: 30, padding: '20px 24px', borderRadius: 18, background: rgba(AMBER, 0.12), border: `1px solid ${rgba(AMBER, 0.6)}`, opacity: out(t, p.postponedAt, 0.5), transform: `translateY(${(1 - out(t, p.postponedAt, 0.5)) * 16}px)` }}>
									<div style={{ fontSize: 34, fontWeight: 800, color: '#fcd34d' }}>Deal postponed</div>
									<div style={{ marginTop: 6, fontSize: 24, color: C.text2 }}>Pending technical clarification</div>
								</div>
							)}
						</div>
					</div>
					{friday && <Stamp t={t} at={p.fridayAt} good={false} title="Deal still postponed" sub={p.outcome.left} />}
				</div>

				{/* RIGHT: with */}
				<div style={{ ...panel(RX, true), opacity: e, transform: `translateY(${(1 - e) * 30}px)` }}>
					<Tile t={t} who={{ label: 'Maya', hue: 205 }} x={PAD} w={tw} on={mayaOn} />
					<Tile t={t} who={{ label: 'You', hue: 330 }} x={xYou} w={tw} on={holdOn || repOn} />
					{rk > 0.01 && (
						<div style={{ position: 'absolute', left: xRuby, top: PAD, width: 270, height: 215, borderRadius: 22, overflow: 'hidden', opacity: rk, ...glass({ borderRadius: 22, border: `1.5px solid ${rgba(RED, 0.65)}`, boxShadow: `0 0 ${50 + 30 * level}px ${rgba(RED, 0.4)}` }) }}>
							<div style={{ position: 'absolute', left: 270 / 2 - 80, top: 4 }}><Orb t={t} size={160} spectrum={null} level={level} /></div>
							<div style={{ position: 'absolute', left: 0, right: 0, bottom: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
								<div style={{ padding: '4px 16px', borderRadius: 999, background: 'rgba(0,0,0,0.6)', fontSize: 28, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}><Ic name="bot" size={22} color="#fca5a5" /> Ruby</div>
								<div style={{ fontSize: 16, color: C.text2, fontWeight: 600 }}>Your SpikedAI Digital Colleague</div>
							</div>
						</div>
					)}
					<div style={{ ...area, opacity: fadeContent }}>
						{/* the question, detected on the live call (same scenario as the left side) */}
						{qk > 0.01 && (
							<div style={{ position: 'absolute', inset: 0, ...glass({ borderRadius: 26 }), padding: '26px 32px', opacity: qk, transform: `translateY(${(1 - out(t, from + 0.7, 0.6)) * 30}px)` }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
									<div style={{ width: 40, height: 40, borderRadius: 11, background: 'linear-gradient(140deg, #6366f1, #4338ca)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="help" size={24} color="#fff" /></div>
									<div style={{ fontSize: 28, fontWeight: 800 }}>Meeting Questions</div>
									<span style={{ marginLeft: 'auto' }}><Chip><span style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN, opacity: 0.5 + 0.5 * Math.sin(t * 6) }} /> LIVE</Chip></span>
								</div>
								<div style={{ marginTop: 22, fontSize: 18, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.text2 }}>Detected on this call</div>
								<div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px', borderRadius: 20, border: `1px solid ${rgba('#6366f1', 0.6)}`, background: rgba('#6366f1', 0.1), fontSize: 34, fontWeight: 700 }}>
									<Ic name="help" size={30} color="#a5b4fc" /> {t >= p.questionAt ? typed(QUESTION, t, p.questionAt, 34) : <span style={{ color: C.muted, fontWeight: 500 }}>Waiting for the next question...</span>}
								</div>
							</div>
						)}
						{/* Ruby surfaces the answer, on the rep's own screen */}
						{sk > 0.01 && (
							<div style={{ position: 'absolute', inset: 0, ...glass({ borderRadius: 26, border: `1px solid ${rgba(RED, 0.45)}` }), padding: '20px 28px', opacity: Math.min(1, sk * 2), transform: `translateX(${(1 - out(t, p.surfaceAt, 0.7)) * 60}px)` }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
									<div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(140deg, #ef4444, #be185d)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="bot" size={21} color="#fff" /></div>
									<div style={{ fontSize: 26, fontWeight: 800 }}>Ruby found this for you</div>
									<span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}><Chip color="#94a3b8" txt="#cbd5e1" size={14}>ONLY YOU SEE THIS</Chip></span>
								</div>
								<div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 16, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.45)', fontSize: 26, fontWeight: 600, opacity: out(t, p.guideAt, 0.45), transform: `translateY(${(1 - out(t, p.guideAt, 0.5)) * 14}px)` }}>
									<Ic name="file" size={26} color="#93c5fd" /> SpikedAI Sign-in Guide.pdf
									<span style={{ marginLeft: 'auto' }}><Chip color="#3b82f6" txt="#93c5fd" size={14}>SOURCE</Chip></span>
								</div>
								<div style={{ marginTop: 12, fontSize: 25, color: C.text2, opacity: out(t, p.infoAt, 0.45), transform: `translateY(${(1 - out(t, p.infoAt, 0.5)) * 14}px)` }}>
									Reps sign in with their Google account.
								</div>
								<div style={{ marginTop: 12, padding: '14px 18px', borderRadius: 16, border: `1px solid ${rgba(GREEN, 0.6)}`, background: rgba(GREEN, 0.1), opacity: out(t, p.answerAt, 0.5), transform: `translateY(${(1 - out(t, p.answerAt, 0.5)) * 14}px)` }}>
									<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
										<Chip><Ic name="check" size={14} stroke={3.4} /> VERIFIED</Chip>
										<span style={{ fontSize: 17, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.text2 }}>Suggested answer</span>
									</div>
									<div style={{ marginTop: 8, fontSize: 31, fontWeight: 700, lineHeight: 1.2 }}>Yes. Reps sign in with their Google account.</div>
								</div>
							</div>
						)}
						{/* after the call: the meeting summary's action item */}
						{sumK > 0.01 && (
							<div style={{ position: 'absolute', inset: 0, ...glass({ borderRadius: 26 }), padding: '24px 30px', opacity: Math.min(1, sumK * 2), transform: `translateY(${(1 - sumK) * 40}px)` }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
									<div style={{ width: 40, height: 40, borderRadius: 11, background: 'linear-gradient(140deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="file" size={22} color="#fff" /></div>
									<div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em' }}>Meeting summary</div>
									<span style={{ marginLeft: 'auto' }}><Chip size={15}>SAVED AUTOMATICALLY</Chip></span>
								</div>
								<div style={{ marginTop: 22, fontSize: 17, fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: C.text2, opacity: out(t, p.summaryAt + 0.3, 0.4) }}>Decision</div>
								<div style={{ marginTop: 6, fontSize: 28, fontWeight: 600, opacity: out(t, p.summaryAt + 0.45, 0.4) }}>Reps sign in with their Google account.</div>
								<div style={{ marginTop: 20, fontSize: 17, fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: C.text2, opacity: out(t, p.summaryAt + 0.7, 0.4) }}>Action item</div>
								<div style={{ marginTop: 6, fontSize: 28, fontWeight: 600, lineHeight: 1.25, opacity: out(t, p.summaryAt + 0.85, 0.4) }}>
									<span style={{ color: C.text2 }}>You · </span>
									<span style={{ backgroundImage: 'linear-gradient(rgba(250,204,21,0.34), rgba(250,204,21,0.34))', backgroundRepeat: 'no-repeat', backgroundSize: `${ramp(t, p.summaryAt + 1.1, 0.8) * 100}% 100%`, padding: '2px 4px' }}>Send the sign-in guide to Maya</span>
								</div>
							</div>
						)}
					</div>
					{friday && <Stamp t={t} at={p.fridayAt} good title="Security review approved" sub={p.outcome.right} />}
				</div>
			</div>
		</AbsoluteFill>
	);
};
