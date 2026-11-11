import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import { Orb } from '../../../core/fx/Orb.jsx';
import { glass } from '../../../core/fx/glass.js';
import { FPS, out, ramp, typed } from '../timing.js';
import { Bars, Person, ScenarioTag } from './common.jsx';

/**
 * The whole story on one screen: the same call twice, side by side. Left: without SpikedAI. Right: with it.
 * Time only moves forward: "On the call", then "Friday". The side that is speaking is bright, the other dims.
 *
 * p: { hookEnd, maya:[from,to], hold:[from,to] (seller, left), ask:[from,to] (seller, right), ans:[from,to] (Digital
 *      Colleague), voFile, questionAt, slideAt, cardAt, summaryAt?, noteAt?, fridayAt, outcome }
 * The product moments are mock-ups until the capture (03-creative/capture-plan.md).
 */
const AMBER = '#f59e0b';
const QUESTION = 'How do our reps sign in?';
const STEPS = ['Open the SpikedAI login page', 'Choose Continue with Google', 'Use your Google account'];
const PW = 870, PH = 650, PT = 215, LX = 60, RX = 990, PAD = 15;

const Tile = ({ t, who, x, w, on, e = 1 }) => (
	<div style={{ position: 'absolute', left: x, top: PAD, width: w, height: 215, borderRadius: 22, overflow: 'hidden', background: `linear-gradient(155deg, hsl(${who.hue} 30% 21%), hsl(${who.hue + 22} 34% 9%))`, border: `${on ? 2.5 : 1}px solid ${on ? GREEN : 'rgba(255,255,255,0.12)'}`, boxShadow: on ? `0 0 40px ${rgba(GREEN, 0.4)}` : 'none', opacity: e }}>
		<div style={{ position: 'absolute', left: w / 2 - 55, top: 34 }}><Person label={who.label} hue={who.hue} size={110} ring={on} /></div>
		<div style={{ position: 'absolute', left: 14, bottom: 12, padding: '6px 16px', borderRadius: 999, background: 'rgba(0,0,0,0.6)', fontSize: 22, fontWeight: 700 }}>{who.label}</div>
		{on && <div style={{ position: 'absolute', right: 12, bottom: 10, padding: '7px 9px', borderRadius: 10, background: 'rgba(0,0,0,0.55)' }}><Bars t={t} n={5} h={18} w={4} /></div>}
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
			<div style={{ fontSize: 66, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.05, textAlign: 'center', color: txt, padding: '0 30px' }}>{title}</div>
			<div style={{ fontSize: 30, color: C.text2, fontWeight: 600 }}>{sub}</div>
		</div>
	);
};

const Label = ({ x, text, hot, e }) => (
	<div style={{ position: 'absolute', left: x, top: 135, width: PW, display: 'flex', justifyContent: 'center', opacity: e }}>
		<div style={{ padding: '12px 34px', borderRadius: 999, fontSize: 38, fontWeight: 800, letterSpacing: '-0.02em', color: hot ? '#fff' : C.text2, background: hot ? 'linear-gradient(135deg, rgba(239,68,68,0.9), rgba(190,24,93,0.85))' : 'rgba(255,255,255,0.07)', border: hot ? '1px solid rgba(252,165,165,0.6)' : `1px solid ${C.line2}`, boxShadow: hot ? '0 10px 40px rgba(239,68,68,0.32)' : 'none' }}>{text}</div>
	</div>
);

export const SplitSceneV4 = ({ t, from = 0, p }) => {
	const audio = useAudioData(staticFile(`fridays/vo/${p.voFile}.wav`));
	const [af, at] = p.ans;
	const talking = t >= af && t < at;
	let spectrum = null, level = 0;
	if (audio && talking) {
		spectrum = visualizeAudio({ audioData: audio, frame: Math.round((t - af) * FPS), fps: FPS, numberOfSamples: 32, optimizeFor: 'speed' });
		level = Math.min(1, (spectrum.slice(0, 12).reduce((a, b) => a + b, 0) / 12) * 6);
	}
	const within = (r) => t >= r[0] && t < r[1];
	const mayaOn = within(p.maya);
	const holdOn = within(p.hold);
	const askOn = within(p.ask);
	const friday = t >= p.fridayAt;

	// the hook plays over a dimmed split, then it comes up
	const base = 0.14 + 0.86 * ramp(t, p.hookEnd - 0.35, 0.55);
	const e = out(t, from + 0.05, 0.6);
	// who is bright: both while the buyer talks and at Friday; left while it holds; right from the ask on
	const dimL = friday ? 0 : ramp(t, p.hold[1] + 0.2, 0.4);
	const dimR = friday ? 0 : 1 - ramp(t, p.ask[0] - 0.25, 0.4);
	const dimming = (k) => 1 - 0.55 * Math.max(0, k) * (1 - ramp(t, p.fridayAt - 0.2, 0.3));
	const aL = dimming(dimL), aR = dimming(dimR * ramp(t, p.hold[0] - 0.1, 0.3));

	const panel = (x, hot) => ({ position: 'absolute', left: x, top: PT, width: PW, height: PH, borderRadius: 34, overflow: 'hidden', ...glass({ borderRadius: 34, border: `1.5px solid ${hot ? rgba(RED, 0.5) : 'rgba(255,255,255,0.13)'}`, boxShadow: hot ? `inset 0 1px 0 rgba(255,255,255,0.16), 0 50px 110px rgba(0,0,0,0.62), 0 0 80px ${rgba(RED, 0.16)}` : undefined }) });
	const area = { position: 'absolute', left: PAD, top: 245, width: PW - 2 * PAD, height: 375 };

	const qk = out(t, p.maya[0] + 0.15, 0.6) * (1 - ramp(t, p.slideAt - 0.1, 0.4));
	const slideOut = p.summaryAt !== undefined ? ramp(t, p.summaryAt - 0.1, 0.4) : 0;
	const slideK = out(t, p.slideAt, 0.7) * (1 - slideOut);
	const sumK = p.summaryAt !== undefined ? out(t, p.summaryAt, 0.7) : 0;
	const fadeContent = 1 - ramp(t, p.fridayAt - 0.1, 0.4);

	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text }}>
			<ScenarioTag />
			{/* time label */}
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
						{(
							<div style={{ height: '100%', ...glass({ borderRadius: 26 }), padding: '26px 32px', opacity: out(t, p.maya[0] + 0.15, 0.6) }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.text2 }}>
									<Ic name="calendar" size={26} color="#fcd34d" /> {t >= p.hold[0] ? 'To do after the call' : 'Your notes'}
								</div>
								<div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 18, fontSize: 38, fontWeight: 700 }}>
									<span style={{ width: 34, height: 34, borderRadius: 9, border: `2.5px solid ${rgba(AMBER, 0.85)}` }} /> {t >= p.hold[0] ? 'Find out how reps sign in' : <span style={{ color: C.muted }}>Taking notes by hand...</span>}
								</div>
								{p.noteAt !== undefined && (
									<div style={{ marginTop: 26, padding: '20px 24px', borderRadius: 18, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.line2}`, opacity: out(t, p.noteAt, 0.5) }}>
										<div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.muted }}>Draft email · To: Maya</div>
										<div style={{ marginTop: 12, fontSize: 30, color: C.text, minHeight: 40 }}>{typed("Hi Maya, I'll check with the team and get back to you.", t, p.noteAt + 0.3, 26)}<span style={{ opacity: Math.sin(t * 8) > 0 ? 1 : 0 }}>|</span></div>
									</div>
								)}
							</div>
						)}
					</div>
					{friday && <Stamp t={t} at={p.fridayAt} good={false} title="Still waiting on security" sub={p.outcome.left} />}
				</div>

				{/* RIGHT: with */}
				<div style={{ ...panel(RX, true), opacity: e * aR, transform: `translateY(${(1 - e) * 30}px)` }}>
					<Tile t={t} who={{ label: 'Maya', hue: 205 }} x={PAD} w={270} on={mayaOn} />
					<Tile t={t} who={{ label: 'You', hue: 330 }} x={PAD + 285} w={270} on={askOn} />
					<div style={{ position: 'absolute', left: PAD + 570, top: PAD, width: 270, height: 215, borderRadius: 22, overflow: 'hidden', ...glass({ borderRadius: 22, border: `1.5px solid ${talking ? rgba(RED, 0.65) : 'rgba(255,255,255,0.13)'}`, boxShadow: `0 0 ${talking ? 50 + 30 * level : 0}px ${rgba(RED, 0.35)}` }) }}>
						<div style={{ position: 'absolute', left: 270 / 2 - 90, top: 8 }}><Orb t={t} size={180} spectrum={spectrum} level={level} /></div>
						<div style={{ position: 'absolute', left: 10, bottom: 10, padding: '5px 12px', borderRadius: 999, background: 'rgba(0,0,0,0.6)', fontSize: 19, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><Ic name="bot" size={18} color="#fca5a5" /> Digital Colleague</div>
					</div>
					<div style={{ ...area, opacity: fadeContent }}>
						{/* Meeting Questions: the question detected live */}
						{qk > 0.01 && (
							<div style={{ position: 'absolute', inset: 0, ...glass({ borderRadius: 26 }), padding: '26px 32px', opacity: qk, transform: `translateY(${(1 - out(t, p.maya[0] + 0.15, 0.6)) * 30}px)` }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
									<div style={{ width: 40, height: 40, borderRadius: 11, background: 'linear-gradient(140deg, #6366f1, #4338ca)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="help" size={24} color="#fff" /></div>
									<div style={{ fontSize: 28, fontWeight: 800 }}>Meeting Questions</div>
									<span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.55)}`, color: '#4ade80', fontSize: 17, fontWeight: 800, letterSpacing: '0.08em' }}>
										<span style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN, opacity: 0.5 + 0.5 * Math.sin(t * 6) }} /> LIVE
									</span>
								</div>
								<div style={{ marginTop: 22, fontSize: 18, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.text2 }}>Detected on this call</div>
								<div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px', borderRadius: 20, border: `1px solid ${rgba('#6366f1', 0.6)}`, background: rgba('#6366f1', 0.1), fontSize: 38, fontWeight: 700 }}>
									<Ic name="help" size={32} color="#a5b4fc" /> {t >= p.questionAt ? typed(QUESTION, t, p.questionAt + 0.15, 34) : <span style={{ color: C.muted, fontWeight: 500 }}>Waiting for the next question...</span>}
								</div>
							</div>
						)}
						{/* the sign-in guide as a shared slide, with the sourced answer */}
						{slideK > 0.01 && (
							<div style={{ position: 'absolute', inset: 0, ...glass({ borderRadius: 26, border: `1px solid ${rgba('#3b82f6', 0.5)}` }), padding: '22px 30px', opacity: Math.min(1, slideK * 2), transform: `translateX(${(1 - out(t, p.slideAt, 0.7)) * 70}px)` }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
									<div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(140deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="file" size={22} color="#fff" /></div>
									<div style={{ fontSize: 22, fontWeight: 700 }}>SpikedAI Sign-in Guide</div>
									<span style={{ marginLeft: 'auto', padding: '5px 14px', borderRadius: 999, background: 'rgba(59,130,246,0.16)', border: '1px solid rgba(59,130,246,0.5)', color: '#93c5fd', fontSize: 15, fontWeight: 800, letterSpacing: '0.1em' }}>SHARED SLIDE</span>
								</div>
								<div style={{ marginTop: 14, fontSize: 52, fontWeight: 800, letterSpacing: '-0.03em' }}>Sign in with Google</div>
								<div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 9 }}>
									{STEPS.map((s, i) => (
										<div key={s} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, fontWeight: 600, opacity: out(t, p.slideAt + 0.3 + i * 0.18, 0.4) }}>
											<span style={{ width: 34, height: 34, borderRadius: '50%', background: rgba('#3b82f6', 0.25), border: '1px solid rgba(59,130,246,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, fontWeight: 800, color: '#93c5fd' }}>{i + 1}</span> {s}
										</div>
									))}
								</div>
								<div style={{ position: 'absolute', left: 30, right: 30, bottom: 20, display: 'flex', alignItems: 'center', gap: 12, opacity: out(t, p.cardAt, 0.5) }}>
									<span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '4px 12px', borderRadius: 999, background: rgba(GREEN, 0.16), border: `1px solid ${rgba(GREEN, 0.6)}`, color: '#4ade80', fontSize: 15, fontWeight: 800, letterSpacing: '0.1em' }}><Ic name="check" size={15} stroke={3.4} /> VERIFIED</span>
									<span style={{ fontSize: 19, color: C.text2 }}>Source: SpikedAI Sign-in Guide.pdf</span>
								</div>
							</div>
						)}
						{/* after the call: the meeting summary (hero only) */}
						{sumK > 0.01 && (
							<div style={{ position: 'absolute', inset: 0, ...glass({ borderRadius: 26 }), padding: '22px 30px', opacity: Math.min(1, sumK * 2), transform: `translateY(${(1 - sumK) * 40}px)` }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
									<div style={{ width: 40, height: 40, borderRadius: 11, background: 'linear-gradient(140deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="file" size={22} color="#fff" /></div>
									<div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em' }}>Meeting summary</div>
									<span style={{ marginLeft: 'auto', padding: '5px 14px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.55)}`, color: '#4ade80', fontSize: 16, fontWeight: 700 }}>Saved automatically</span>
								</div>
								<div style={{ marginTop: 18, fontSize: 17, fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: C.text2, opacity: out(t, p.summaryAt + 0.3, 0.4) }}>Decision</div>
								<div style={{ marginTop: 6, fontSize: 28, fontWeight: 600, opacity: out(t, p.summaryAt + 0.45, 0.4) }}>Reps sign in with their Google account.</div>
								<div style={{ marginTop: 16, fontSize: 17, fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: C.text2, opacity: out(t, p.summaryAt + 0.7, 0.4) }}>Action item</div>
								<div style={{ marginTop: 6, fontSize: 28, fontWeight: 600, lineHeight: 1.25, opacity: out(t, p.summaryAt + 0.85, 0.4) }}>
									<span style={{ color: C.text2 }}>You · </span>
									<span style={{ backgroundImage: 'linear-gradient(rgba(250,204,21,0.34), rgba(250,204,21,0.34))', backgroundRepeat: 'no-repeat', backgroundSize: `${ramp(t, p.summaryAt + 1.1, 0.8) * 100}% 100%`, padding: '2px 4px' }}>Send the sign-in guide before Thursday's security review</span>
								</div>
							</div>
						)}
					</div>
					{friday && <Stamp t={t} at={p.fridayAt} good title="Approved" sub={p.outcome.right} />}
				</div>
			</div>
		</AbsoluteFill>
	);
};
