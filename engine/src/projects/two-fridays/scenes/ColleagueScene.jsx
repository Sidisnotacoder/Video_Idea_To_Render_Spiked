import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import { Orb } from '../../../core/fx/Orb.jsx';
import { glass } from '../../../core/fx/glass.js';
import { FPS, out, ramp, typed } from '../timing.js';
import { Bars, DayTag, Person, ScenarioTag } from './common.jsx';

/**
 * Same call, now with your Digital Colleague on it. You ask; the Digital Colleague answers aloud
 * (its orb moves to its real voice); the sign-in guide comes up as a slide for everyone; your own
 * screen shows the sourced answer. The name "Ruby" is kept for the title cards: here it is the
 * Digital Colleague.
 */
const QUESTION = 'How do our reps sign in?';
const STEPS = ['Open the SpikedAI login page', 'Choose Continue with Google', 'Use your Google account'];

export const ColleagueScene = ({ t, from = 0, p }) => {
	const audio = useAudioData(staticFile(`fridays/vo/${p.voFile}.wav`));
	const [cf, ct] = p.colleague;
	const speaking = t >= cf && t < ct;
	let spectrum = null, level = 0;
	if (audio && speaking) {
		spectrum = visualizeAudio({ audioData: audio, frame: Math.round((t - cf) * FPS), fps: FPS, numberOfSamples: 32, optimizeFor: 'speed' });
		level = Math.min(1, (spectrum.slice(0, 12).reduce((a, b) => a + b, 0) / 12) * 6);
	}
	const live = (id) => p.speak.some((s) => s.who === id && t >= s.from && t < s.to);
	const enter = out(t, from + 0.05, 0.6);
	const slide = out(t, p.slideAt, 0.7);
	const card = out(t, p.cardAt, 0.6);

	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text }}>
			<DayTag t={t} at={from} text="Wednesday · with your Digital Colleague" />
			<ScenarioTag />

			{/* the Digital Colleague */}
			<div style={{ position: 'absolute', left: 110, top: 130, width: 660, height: 480, ...glass({ borderRadius: 32, border: `1.5px solid ${speaking ? rgba(RED, 0.65) : 'rgba(255,255,255,0.13)'}`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), 0 50px 110px rgba(0,0,0,0.62), 0 0 ${speaking ? 70 + 40 * level : 0}px ${rgba(RED, 0.35)}` }), overflow: 'hidden', opacity: enter, transform: `translateY(${(1 - enter) * 30}px)` }}>
				<div style={{ position: 'absolute', left: 660 / 2 - 150, top: 480 / 2 - 190 }}><Orb t={t} size={300} spectrum={spectrum} level={level} /></div>
				<div style={{ position: 'absolute', left: 24, bottom: 22, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 999, background: 'rgba(0,0,0,0.55)', fontSize: 26, fontWeight: 700 }}>
					<Ic name="bot" size={24} color="#fca5a5" /> Digital Colleague
				</div>
				{speaking && <div style={{ position: 'absolute', right: 24, bottom: 22, padding: '12px 14px', borderRadius: 14, background: 'rgba(0,0,0,0.55)' }}><Bars t={t} n={7} h={28} w={5} /></div>}
			</div>

			{/* Maya and you */}
			{[{ id: 'maya', label: 'Maya', sub: 'Buyer', hue: 205, x: 110 }, { id: 'seller', label: 'You', sub: 'Seller', hue: 330, x: 450 }].map((who, i) => {
				const on = live(who.id);
				const e = out(t, from + 0.2 + 0.12 * i, 0.6);
				return (
					<div key={who.id} style={{ position: 'absolute', left: who.x, top: 640 + (1 - e) * 30, width: 320, height: 200, borderRadius: 24, overflow: 'hidden', background: `linear-gradient(155deg, hsl(${who.hue} 30% 21%), hsl(${who.hue + 22} 34% 9%))`, border: `${on ? 2.5 : 1}px solid ${on ? GREEN : 'rgba(255,255,255,0.12)'}`, boxShadow: on ? `0 0 44px ${rgba(GREEN, 0.4)}` : '0 24px 60px rgba(0,0,0,0.5)', opacity: e }}>
						<div style={{ position: 'absolute', left: 22, top: 30 }}><Person label={who.label} hue={who.hue} size={100} ring={on} /></div>
						<div style={{ position: 'absolute', left: 140, top: 62 }}><div style={{ fontSize: 28, fontWeight: 700 }}>{who.label}</div><div style={{ fontSize: 18, color: C.text2 }}>{who.sub}</div></div>
						{on && <div style={{ position: 'absolute', right: 14, bottom: 12, padding: '8px 10px', borderRadius: 10, background: 'rgba(0,0,0,0.55)' }}><Bars t={t} n={5} h={18} w={4} /></div>}
					</div>
				);
			})}

			{/* the product's Meeting Questions panel: the question detected in the live transcript, until the slide arrives */}
			{p.questionAt !== undefined && (() => {
				const qk = out(t, p.questionAt, 0.6) * (1 - ramp(t, p.slideAt - 0.1, 0.45));
				if (qk <= 0.01) return null;
				return (
					<div style={{ position: 'absolute', left: 820, top: 130, width: 990, height: 430, ...glass({ borderRadius: 28 }), padding: '28px 38px', opacity: qk, transform: `translateX(${(1 - out(t, p.questionAt, 0.7)) * 70}px) scale(${0.97 + 0.03 * qk})`, transformOrigin: '0 50%' }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
							<div style={{ width: 42, height: 42, borderRadius: 11, background: 'linear-gradient(140deg, #6366f1, #4338ca)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="help" size={24} color="#fff" /></div>
							<div style={{ fontSize: 26, fontWeight: 800 }}>Meeting Questions</div>
							<span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.55)}`, color: '#4ade80', fontSize: 17, fontWeight: 800, letterSpacing: '0.08em' }}>
								<span style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN, opacity: 0.5 + 0.5 * Math.sin(t * 6) }} /> LIVE
							</span>
						</div>
						<div style={{ marginTop: 28, fontSize: 18, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.text2 }}>Detected on this call</div>
						<div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 18, padding: '22px 26px', borderRadius: 20, border: `1px solid ${rgba('#6366f1', 0.6)}`, background: rgba('#6366f1', 0.1), fontSize: 40, fontWeight: 700, boxShadow: `0 0 ${36 * out(t, p.questionAt + 0.1, 0.6)}px ${rgba('#6366f1', 0.3)}` }}>
							<Ic name="help" size={34} color="#a5b4fc" /> {typed(QUESTION, t, p.questionAt + 0.15, 34)}
						</div>
						<div style={{ marginTop: 26, fontSize: 24, color: C.muted }}>Waiting for the next question...</div>
					</div>
				);
			})()}

			{/* the sign-in guide, as a slide for everyone */}
			<div style={{ position: 'absolute', left: 820, top: 130, width: 990, height: 430, ...glass({ borderRadius: 28, border: `1px solid ${rgba('#3b82f6', 0.5)}` }), padding: '28px 38px', opacity: Math.min(1, slide * 2), transform: `translateX(${(1 - slide) * 90}px) scale(${0.96 + 0.04 * slide})`, transformOrigin: '0 50%' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
					<div style={{ width: 42, height: 42, borderRadius: 11, background: 'linear-gradient(140deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="file" size={24} color="#fff" /></div>
					<div style={{ fontSize: 24, fontWeight: 700 }}>SpikedAI Sign-in Guide</div>
					<span style={{ marginLeft: 'auto', padding: '6px 16px', borderRadius: 999, background: 'rgba(59,130,246,0.16)', border: '1px solid rgba(59,130,246,0.5)', color: '#93c5fd', fontSize: 17, fontWeight: 800, letterSpacing: '0.1em' }}>SHARED SLIDE</span>
				</div>
				<div style={{ marginTop: 24, fontSize: 60, fontWeight: 800, letterSpacing: '-0.03em' }}>Sign in with Google</div>
				<div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
					{STEPS.map((s, i) => (
						<div key={s} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 30, fontWeight: 600, opacity: out(t, p.slideAt + 0.3 + i * 0.18, 0.4), transform: `translateX(${(1 - out(t, p.slideAt + 0.3 + i * 0.18, 0.4)) * 20}px)` }}>
							<span style={{ width: 40, height: 40, borderRadius: '50%', background: rgba('#3b82f6', 0.25), border: '1px solid rgba(59,130,246,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, color: '#93c5fd' }}>{i + 1}</span> {s}
						</div>
					))}
				</div>
			</div>

			{/* your screen: the sourced answer */}
			<div style={{ position: 'absolute', left: 820, top: 600, width: 990, height: 240, ...glass({ borderRadius: 28 }), padding: '24px 34px', opacity: Math.min(1, card * 2), transform: `translateY(${(1 - card) * 40}px)` }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT.mono, fontSize: 17, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.text2 }}>
					Your screen
					<span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.55)}`, color: GREEN, fontFamily: FONT.sans, fontSize: 16, fontWeight: 800, letterSpacing: 0, textTransform: 'none' }}>Autopilot ON</span>
				</div>
				<div style={{ marginTop: 16, display: 'flex', gap: 20, alignItems: 'stretch' }}>
					<div style={{ width: 6, borderRadius: 3, background: GREEN }} />
					<div style={{ flex: 1 }}>
						<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 999, background: rgba(GREEN, 0.16), border: `1px solid ${rgba(GREEN, 0.6)}`, color: '#4ade80', fontSize: 15, fontWeight: 800, letterSpacing: '0.1em' }}><Ic name="check" size={15} stroke={3.4} /> VERIFIED</span>
						<div style={{ marginTop: 10, fontSize: 34, fontWeight: 700 }}>Reps sign in with their Google account.</div>
						<div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10, fontSize: 21, color: C.text2 }}>Sources <Ic name="file" size={20} color="#93c5fd" /> <span style={{ color: C.text }}>SpikedAI Sign-in Guide.pdf</span></div>
					</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};
