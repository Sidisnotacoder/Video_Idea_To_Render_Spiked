import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import { Orb } from '../../../core/fx/Orb.jsx';
import { out, ramp, typed, win } from '../timing.js';
import { Bars, Person, ScenarioTag } from './common.jsx';

/**
 * v6: one stage, one hero per beat. The same call twice, split by a single glowing divider: left, without
 * SpikedAI; right, with it. Maya is one shared presence on the divider (same buyer, same question). The camera
 * reframes: when Ruby (the Digital Colleague) joins, the divider glides left and the right half grows into her
 * space; at Friday it glides back so the two outcomes sit side by side. Cards are one large element each and
 * flow into each other (notes -> "Deal postponed"; question -> answer -> action item) instead of popping.
 *
 * Nothing under 30 px except the required "Illustrative scenario" tag (see check-fridays-renders.py).
 * Ruby does not speak: she surfaces a sourced answer on the rep's own screen (claims C3/C8/C9); the rep answers aloud.
 * Every product card is an illustrative mock-up until the capture (03-creative/capture-plan.md): each is one
 * self-contained card, so a real capture can replace it one-for-one.
 *
 * p: { dimWindows:[[a,b]], maya:[f,t], hold:[f,t], rep:[f,t], questionAt, postponedAt, rubyAt, surfaceAt,
 *      guideAt, answerAt, summaryAt, fridayAt, outcome:{left,right} }
 * (v5 is SplitSceneV5.jsx, v4 is SplitSceneV4.jsx.)
 */
const AMBER = '#f59e0b';
const QUESTION = 'Can our reps sign in using Gmail?';
const W = 1920;
const ROW_Y = 310; // avatar row centre
const AREA_Y = 450; // content area top

// one gentle ease for every camera move and entrance
const io = (t, a, d = 0.9) => {
	const x = ramp(t, a, d);
	return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

const Chip = ({ children, color = GREEN, txt = '#4ade80' }) => (
	<span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 18px', borderRadius: 999, background: rgba(color, 0.16), border: `1.5px solid ${rgba(color, 0.6)}`, color: txt, fontSize: 30, fontWeight: 800, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{children}</span>
);

const Card = ({ style, children }) => (
	<div style={{ position: 'absolute', borderRadius: 34, background: 'linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0.02) 40%), rgba(13,13,19,0.88)', border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 40px 100px rgba(0,0,0,0.6)', ...style }}>{children}</div>
);

const Stamp = ({ t, at, cx, good, title, sub }) => {
	const k = out(t, at, 0.7);
	const col = good ? GREEN : RED, txt = good ? '#4ade80' : '#fca5a5';
	return (
		<div style={{ position: 'absolute', left: cx - 460, width: 920, top: AREA_Y - 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.94 + 0.06 * k})` }}>
			<div style={{ width: 150, height: 150, borderRadius: '50%', background: rgba(col, 0.15), border: `4px solid ${rgba(col, 0.7)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px ${rgba(col, 0.38)}` }}>
				<Ic name={good ? 'check' : 'loader'} size={88} color={txt} stroke={3.2} style={good ? undefined : { transform: `rotate(${t * 220}deg)` }} />
			</div>
			<div style={{ fontSize: 76, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.04, textAlign: 'center', color: txt }}>{title}</div>
			<div style={{ fontSize: 36, color: C.text2, fontWeight: 600 }}>{sub}</div>
		</div>
	);
};

export const SplitScene = ({ t, from = 0, p }) => {
	const within = (r) => t >= r[0] && t < r[1];
	const mayaOn = within(p.maya), holdOn = within(p.hold), repOn = within(p.rep);
	const friday = t >= p.fridayAt;
	const e = io(t, from + 0.05, 0.9);

	// the hook and the opening text soften the stage; it stays visible behind them
	const base = 1 - Math.max(0, ...p.dimWindows.map(([a, b]) => (a === 0 ? 0.78 : 0.7) * win(t, a, b, 0.35)));  // the opening text gets the stage almost to itself

	// camera: the divider glides left as Ruby joins (right half grows), and back for Friday
	const push = io(t, p.rubyAt - 0.1, 1.0) * (1 - io(t, p.fridayAt - 0.4, 0.9));
	const div = 960 - 320 * push;
	const wl = div, wr = W - div, cl = div / 2, cr = div + wr / 2;
	// the left side settles back (smaller, softer, greyer) while the story is on the right
	const settle = io(t, p.rubyAt - 0.2, 0.8) * (1 - io(t, p.fridayAt - 0.4, 0.9));
	const mayaFade = 1 - 0.55 * io(t, p.hold[1] + 0.3, 0.8) * (1 - io(t, p.fridayAt - 0.4, 0.9));

	const fadeContent = 1 - io(t, p.fridayAt - 0.15, 0.5);
	const toRuby = io(t, p.rubyAt, 0.7);

	// left card: empty notes -> the to-do -> "Deal postponed" (one card that changes)
	const noteK = out(t, from + 0.9, 0.8);
	const todo = ramp(t, p.hold[0] + 0.25, 0.4);
	const post = io(t, p.postponedAt, 0.6);
	const lw = Math.min(780, wl - 100);
	const lh = 190 + 70 * post;

	// right: Meeting Questions -> Ruby's answer -> the action item
	const qIn = out(t, from + 0.9, 0.8) * (1 - toRuby);
	const qw = Math.min(780, wr - 100);
	const sIn = out(t, p.surfaceAt, 0.8);
	const sumK = io(t, p.summaryAt, 0.7);
	const level = toRuby > 0.5 ? 0.25 + 0.2 * Math.sin(t * 5) ** 2 : 0;
	const cardX = div + 360, cardW = wr - 360 - 60;

	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text }}>
			<ScenarioTag />
			<div style={{ position: 'absolute', left: 110, top: 46, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 999, background: 'rgba(255,255,255,0.07)', border: `1px solid ${C.line2}`, fontSize: 30, fontWeight: 700, opacity: base }}>
				<Ic name={friday ? 'calendar' : 'monitor'} size={28} color="#fca5a5" /> {friday ? 'Friday' : 'On the call'}
			</div>

			<div style={{ opacity: base * e }}>
				{/* the two washes and the one divider */}
				<div style={{ position: 'absolute', left: 0, top: 0, width: wl, height: 1080, background: 'linear-gradient(90deg, rgba(100,116,139,0.0), rgba(100,116,139,0.13))', filter: `saturate(${1 - 0.5 * settle})` }} />
				<div style={{ position: 'absolute', left: div, top: 0, width: wr, height: 1080, background: `linear-gradient(270deg, rgba(239,68,68,${0.05 + 0.1 * push}), rgba(124,58,237,${0.1 + 0.05 * push}))` }} />
				<div style={{ position: 'absolute', left: div - 2, top: 120, width: 4, height: 840, borderRadius: 2, background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.55) 20%, rgba(255,255,255,0.55) 80%, transparent)', boxShadow: `0 0 40px ${rgba(RED, 0.5)}` }} />

				{/* headers */}
				<div style={{ position: 'absolute', left: cl - 400, width: 800, top: 100, textAlign: 'center', fontSize: 50, fontWeight: 800, letterSpacing: '-0.03em', color: C.text2, opacity: 1 - 0.4 * settle }}>Without SpikedAI</div>
				<div style={{ position: 'absolute', left: cr - 450, width: 900, top: 100, textAlign: 'center', fontSize: 50, fontWeight: 800, letterSpacing: '-0.03em', backgroundImage: 'linear-gradient(90deg, #fca5a5, #f472b6)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>With SpikedAI</div>

				{/* the call: the same buyer on the divider, the rep in each world */}
				<div style={{ position: 'absolute', left: div - 90, width: 180, top: ROW_Y - 90, textAlign: 'center', opacity: mayaFade }}>
					<div style={{ display: 'inline-block', position: 'relative' }}>
						<Person label="Maya" hue={205} size={150} ring={mayaOn} />
						{mayaOn && <div style={{ position: 'absolute', right: -10, bottom: 0, padding: '8px 10px', borderRadius: 12, background: 'rgba(0,0,0,0.65)' }}><Bars t={t} n={5} h={22} w={4} /></div>}
					</div>
					<div style={{ marginTop: 6, fontSize: 32, fontWeight: 700 }}>Maya</div>
				</div>
				{[{ x: cl, on: holdOn, dim: 1 - 0.35 * settle }, { x: cr, on: holdOn || repOn, dim: 1 }].map((who, i) => (
					<div key={i} style={{ position: 'absolute', left: who.x - 70, width: 140, top: ROW_Y - 55, textAlign: 'center', opacity: who.dim }}>
						<div style={{ display: 'inline-block', position: 'relative' }}>
							<Person label="You" hue={330} size={110} ring={who.on} />
							{who.on && <div style={{ position: 'absolute', right: -14, bottom: 0, padding: '7px 9px', borderRadius: 10, background: 'rgba(0,0,0,0.65)' }}><Bars t={t} n={5} h={18} w={4} /></div>}
						</div>
						<div style={{ marginTop: 4, fontSize: 32, fontWeight: 700 }}>You</div>
					</div>
				))}

				{/* LEFT: without. One card that changes: empty notes -> to-do -> Deal postponed */}
				<div style={{ opacity: fadeContent * (1 - 0.5 * settle), transform: `scale(${1 - 0.05 * settle})`, transformOrigin: `${cl}px 700px`, filter: settle > 0.02 ? `blur(${2.2 * settle}px)` : undefined }}>
					<Card style={{ left: cl - lw / 2, top: AREA_Y + 40, width: lw, height: lh, opacity: noteK, transform: `translateY(${(1 - noteK) * 40}px)`, background: post > 0.01 ? `linear-gradient(180deg, ${rgba(AMBER, 0.2 * post)}, ${rgba(AMBER, 0.06 * post)}), rgba(13,13,19,0.9)` : undefined, borderColor: post > 0.01 ? rgba(AMBER, 0.2 + 0.5 * post) : undefined }}>
						{/* empty notes */}
						<div style={{ position: 'absolute', inset: '38px 44px', opacity: 1 - todo }}>
							{[0.78, 0.55, 0.66].map((w, i) => <div key={i} style={{ height: 16, width: `${w * 100}%`, borderRadius: 8, background: 'rgba(255,255,255,0.1)', marginBottom: 28 }} />)}
						</div>
						{/* the to-do */}
						<div style={{ position: 'absolute', left: 44, right: 44, top: 0, height: 190, display: 'flex', alignItems: 'center', gap: 22, opacity: todo * (1 - post), transform: `translateY(${(1 - todo) * 18}px)` }}>
							<span style={{ width: 44, height: 44, borderRadius: 12, border: `3px solid ${rgba(AMBER, 0.9)}`, flexShrink: 0 }} />
							<span style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.1 }}>Check with the technical team</span>
						</div>
						{/* postponed */}
						<div style={{ position: 'absolute', left: 44, right: 44, top: 0, height: lh, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: post }}>
							<div style={{ fontSize: 60, fontWeight: 800, letterSpacing: '-0.03em', color: '#fcd34d' }}>Deal postponed</div>
							<div style={{ marginTop: 8, fontSize: 32, color: C.text2, fontWeight: 600 }}>Pending technical clarification</div>
						</div>
					</Card>
				</div>

				{/* RIGHT: with. Meeting Questions -> Ruby's answer -> the action item */}
				<div style={{ opacity: fadeContent }}>
					{qIn > 0.01 && (
						<Card style={{ left: cr - qw / 2 + (1 - qIn) * 0 - toRuby * 90, top: AREA_Y + 20, width: qw, height: 330, padding: '34px 40px', opacity: qIn, transform: `translateY(${(1 - out(t, from + 0.9, 0.8)) * 40}px) scale(${1 - 0.04 * toRuby})` }}>
							<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
								<div style={{ width: 54, height: 54, borderRadius: 15, background: 'linear-gradient(140deg, #6366f1, #4338ca)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="help" size={32} color="#fff" /></div>
								<div style={{ fontSize: 38, fontWeight: 800 }}>Meeting Questions</div>
								<span style={{ marginLeft: 'auto' }}><Chip><span style={{ width: 12, height: 12, borderRadius: '50%', background: GREEN, opacity: 0.5 + 0.5 * Math.sin(t * 6) }} /> LIVE</Chip></span>
							</div>
							<div style={{ marginTop: 30, fontSize: 30, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.text2 }}>Detected on this call</div>
							<div style={{ marginTop: 16, padding: '22px 26px', borderRadius: 22, border: `1.5px solid ${rgba('#6366f1', 0.6)}`, background: rgba('#6366f1', 0.12), fontSize: 38, fontWeight: 700, minHeight: 100, display: 'flex', alignItems: 'center' }}>
								{t >= p.questionAt ? typed(QUESTION, t, p.questionAt, 34) : <span style={{ color: C.muted, fontWeight: 500 }}>Waiting for the next question...</span>}
							</div>
						</Card>
					)}

					{/* Ruby: the hero of the Ruby beat */}
					{toRuby > 0.01 && (
						<div style={{ position: 'absolute', left: div + 60, top: AREA_Y - 10, width: 280, textAlign: 'center', opacity: toRuby, transform: `translateX(${(1 - toRuby) * 50}px)` }}>
							<div style={{ position: 'relative', width: 280, height: 240, marginLeft: 0 }}>
								<div style={{ position: 'absolute', inset: -50, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(RED, 0.3 + 0.2 * level)}, transparent 68%)` }} />
								<div style={{ position: 'absolute', left: 40, top: 20 }}><Orb t={t} size={200} spectrum={null} level={level} /></div>
							</div>
							<div style={{ marginTop: 2, fontSize: 52, fontWeight: 800, letterSpacing: '-0.03em' }}>Ruby</div>
							<div style={{ fontSize: 30, color: C.text2, fontWeight: 600, lineHeight: 1.2 }}>Your SpikedAI<br />Digital Colleague</div>
						</div>
					)}

					{sIn > 0.01 && (
						<Card style={{ left: cardX, top: AREA_Y + 10, width: cardW, height: 400, padding: '34px 44px', opacity: Math.min(1, sIn * 1.6), transform: `translateX(${(1 - sIn) * 90}px)`, borderColor: rgba(RED, 0.45) }}>
							{/* the answer */}
							<div style={{ position: 'absolute', inset: '34px 44px', opacity: 1 - sumK }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: io(t, p.answerAt, 0.6) }}>
									<Chip><Ic name="check" size={26} stroke={3.4} /> VERIFIED</Chip>
									<span style={{ fontSize: 30, color: C.text2, fontWeight: 600 }}>Only you see this</span>
								</div>
								<div style={{ marginTop: 26, fontSize: 62, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.08, opacity: ramp(t, p.answerAt, 0.2), minHeight: 140 }}>{typed('Yes. Reps sign in with their Google account.', t, p.answerAt, 36)}</div>
								<div style={{ position: 'absolute', left: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 600, opacity: io(t, p.guideAt, 0.7), transform: `translateY(${(1 - io(t, p.guideAt, 0.7)) * 16}px)` }}>
									<Ic name="file" size={34} color="#93c5fd" /> <span style={{ color: C.text2 }}>Source</span> SpikedAI Sign-in Guide.pdf
								</div>
							</div>
							{/* the action item */}
							<div style={{ position: 'absolute', inset: '34px 44px', opacity: sumK, transform: `translateY(${(1 - sumK) * 24}px)` }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
									<div style={{ width: 54, height: 54, borderRadius: 15, background: 'linear-gradient(140deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="file" size={30} color="#fff" /></div>
									<div style={{ fontSize: 38, fontWeight: 800 }}>Meeting summary</div>
									<span style={{ marginLeft: 'auto' }}><Chip>SAVED</Chip></span>
								</div>
								<div style={{ marginTop: 30, fontSize: 30, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.text2 }}>Action item</div>
								<div style={{ marginTop: 14, fontSize: 56, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
									<span style={{ backgroundImage: 'linear-gradient(rgba(250,204,21,0.34), rgba(250,204,21,0.34))', backgroundRepeat: 'no-repeat', backgroundSize: `${ramp(t, p.summaryAt + 0.6, 0.8) * 100}% 100%`, padding: '2px 6px' }}>Send the sign-in guide to Maya</span>
								</div>
							</div>
						</Card>
					)}
				</div>

				{/* Friday: the two outcomes, one stamp each */}
				{friday && <Stamp t={t} at={p.fridayAt} cx={cl} good={false} title="Deal still postponed" sub={p.outcome.left} />}
				{friday && <Stamp t={t} at={p.fridayAt} cx={cr} good title="Security review approved" sub={p.outcome.right} />}
			</div>
		</AbsoluteFill>
	);
};
