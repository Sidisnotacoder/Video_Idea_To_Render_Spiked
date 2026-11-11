import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, SMOOTH, ease } from '../../../core/anim.js';
import { Dot, Reveal, Typed } from '../../../core/components/ui.jsx';
import { ClickSpark, Cursor } from '../../../core/components/fx.jsx';
import { DotGrid } from '../../../core/kit/LogoFootball.jsx';
import cues from './cues.json';
import { FPS, sectionLength, sf } from './timing.js';
import { AutopilotCard, Dashboard, GREEN, Ic, ObjectivesSheet, RED, TARGETS, WIN } from '../../../core/kit/Dashboard.jsx';
import { ConciergeCard } from './ConciergeCard.jsx';

/**
 * One continuous take on the live dashboard. The meeting runs the whole time;
 * the Concierge opens from its button, answers "meeting objectives" and
 * "Autopilot" in its own voice (Reference 1 and 2) while the UI acts out each
 * step, then answers two more in text. The camera (cues.stage.camera, stage
 * seconds) moves over the window; captions, questions and titles sit on top
 * in screen space. Ends on "Any feature. Just ask." over the blurred dashboard.
 */
const ST = cues.stage;
const P = ST.parts;
const O = cues.objectives;
const A = cues.autopilot;
const R = cues.rapid;
const vo = O.voiceAt;
const va = A.voiceAt;

const camAt = (t) => {
	const k = ST.camera;
	const at = (key) => interpolate(t, k.map((c) => c.t), k.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
	return { x: at('x'), y: at('y'), z: at('z') };
};

const between = (t, a, b, fade = 0.25) => ease(t, a, a + fade, 0, 1) * (1 - ease(t, b - fade, b, 0, 1));

const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const opt = { x: TARGETS.client.x + 150, y: TARGETS.client.y + 40 + 6 + 26 + 38 + 19 };

/** The cursor's path (stage seconds → window pixels) and its clicks. */
const CURSOR = [
	{ t: 3.9, ...{ x: 1180, y: 760 }, o: 0 },
	{ t: 4.2, x: 1240, y: 790, o: 1 },
	{ t: 5.4, ...center(TARGETS.concierge), o: 1 },
	{ t: 6.4, ...center(TARGETS.concierge), o: 1 },
	{ t: 6.8, ...center(TARGETS.concierge), o: 0 },
	{ t: va + A.steps.dropdown - 0.9, x: 1000, y: 260, o: 0 },
	{ t: va + A.steps.dropdown - 0.7, x: 1040, y: 230, o: 1 },
	{ t: va + A.steps.dropdown - 0.1, ...center(TARGETS.client), o: 1 },
	{ t: va + A.steps.pick - 0.2, ...opt, o: 1 },
	{ t: va + A.steps.toggle - 0.6, ...center(TARGETS.autopilot), o: 1 },
	{ t: va + A.steps.toggle + 0.7, ...center(TARGETS.autopilot), o: 1 },
	{ t: va + A.steps.toggle + 1.1, ...center(TARGETS.autopilot), o: 0 },
];
const CLICKS = [ST.click, va + A.steps.dropdown, va + A.steps.pick, va + A.steps.toggle];

const RINGS = [
	{ r: TARGETS.objectives, from: vo + O.steps.chip, to: vo + 3.0 },
	{ r: TARGETS.objectives, from: vo + O.steps.done, to: vo + O.steps.done + 1.4, color: GREEN },
	{ r: TARGETS.clientForecast, from: cues.bridge.from + 0.3, to: cues.bridge.to + 0.2 },
	{ r: { x: 8, y: TARGETS.link.y - 4, w: 344, h: 96 }, from: va + A.steps.connect, to: va + A.steps.dropdown - 0.3 },
	{ r: TARGETS.transcript, from: va + A.steps.connect + 0.4, to: va + A.steps.dropdown - 0.3 },
	{ r: TARGETS.client, from: va + A.steps.dropdown - 0.3, to: va + A.steps.pick + 0.8 },
	{ r: TARGETS.autopilot, from: va + A.steps.toggle - 0.7, to: va + A.steps.toggle + 1.4, color: GREEN },
	{ r: TARGETS.questions, from: va + A.steps.detect, to: va + A.steps.detect + 2.0 },
	{ r: TARGETS.presentation, from: R[0].at + 1.4, to: R[0].at + 5.2, color: GREEN },
	{ r: { x: 8, y: TARGETS.simulator.y, w: 344, h: 84 }, from: R[1].at + 1.4, to: R[1].at + 5.2 },
];

export const Stage = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('stage');
	const t = frame / FPS;
	const cam = camAt(t);

	// the tag: the dashboard pulls back and blurs
	const tag = ease(t, P.tag, P.tag + 1.2, 0, 1);
	const z = cam.z * (1 - 0.12 * tag);
	const fadeIn = ease(frame, 0, 24, 0, 1);
	const out = ease(frame, len - 16, len, 0, 1, EXPO_IN);

	const st = {
		objectives: ease(t, vo + O.steps.done, vo + O.steps.done + 0.45, 0, 1),
		clientOpen: ease(t, va + A.steps.dropdown, va + A.steps.dropdown + 0.25, 0, 1) * (1 - ease(t, va + A.steps.pick + 0.45, va + A.steps.pick + 0.7, 0, 1)),
		clientPick: ease(t, va + A.steps.pick, va + A.steps.pick + 0.2, 0, 1),
		client: t >= va + A.steps.pick + 0.35 ? 'SpikedAI' : 'All Docs',
		autopilot: ease(t, va + A.steps.toggle, va + A.steps.toggle + 0.4, 0, 1),
		presentation: ease(t, R[0].at + 3.8, R[0].at + 4.25, 0, 1),
		conciergeGlow: between(t, 4.6, 6.4, 0.3) * (0.5 + 0.5 * Math.sin(t * 9)),
		canvasDim: Math.max(between(t, vo + O.steps.sheet, vo + O.steps.close + 0.4), t >= va + A.steps.card ? 1 : 0),
	};

	const sheetOpen = ease(t, vo + O.steps.sheet, vo + O.steps.sheet + 0.5, 0, 1) * (1 - ease(t, vo + O.steps.close, vo + O.steps.close + 0.4, 0, 1));
	const open = ease(t, ST.open, ST.open + 0.55, 0, 1);
	const talking = (t >= vo && t < vo + O.voiceLen) || (t >= va && t < va + A.voiceLen);
	// listening between answers: seamless ping-pong loops of her waiting (guide/idle-*.mp4, cut from the new recordings)
	const IDLE_A = { src: 'guide/idle-a.mp4', from: 0, to: 9.6 };
	const IDLE_B = { src: 'guide/idle-b.mp4', from: 0, to: 8.8 };
	const segments = [
		{ start: ST.open, end: vo, ...IDLE_A },
		{ start: vo, end: vo + O.voiceLen, ...O.avatar },
		{ start: vo + O.voiceLen, end: va, ...IDLE_B },
		{ start: va, end: va + A.voiceLen, ...A.avatar },
		{ start: va + A.voiceLen, end: len / FPS, ...IDLE_A },
	];

	const cur = (() => {
		const k = CURSOR;
		const at = (key) => interpolate(t, k.map((c) => c.t), k.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
		const press = Math.max(...CLICKS.map((c) => between(t, c - 0.08, c + 0.12, 0.06)));
		return { x: at('x'), y: at('y'), o: at('o'), press };
	})();

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text, opacity: 1 - out }}>
			<DotGrid />
			{/* the window, under the camera */}
			<div style={{ position: 'absolute', left: 960 - cam.x * z, top: 540 - cam.y * z, width: WIN.w, height: WIN.h, transformOrigin: '0 0', transform: `scale(${z})`, opacity: fadeIn, filter: tag > 0 ? `blur(${8 * tag}px) brightness(${1 - 0.55 * tag})` : 'none' }}>
				<Dashboard t={t} st={st} />
				{sheetOpen > 0 && (
					<ObjectivesSheet
						t={t}
						open={sheetOpen}
						tab={ease(t, vo + O.steps.tab, vo + O.steps.tab + 0.35, 0, 1)}
						scroll={ease(t, vo + O.steps.scroll, vo + O.steps.scroll + 1.6, 0, 1, SMOOTH)}
						goals={Math.min(1, Math.max(0, (t - vo - O.steps.goals) / 1.8))}
						list={O.goals}
					/>
				)}
				{t >= va + A.steps.card && <AutopilotCard t={t} at={va + A.steps.card} card={A.card} />}
				{t >= ST.open - 0.1 && <ConciergeCard open={open} talking={talking} segments={segments} pulse={(frame % 40) / 40} />}
				{RINGS.map((g, i) => {
					const k = between(t, g.from, g.to, 0.3);
					if (k <= 0) return null;
					const c = g.color ?? RED;
					const p = ((t - g.from) % 1.2) / 1.2;
					return (
						<div key={i} style={{ position: 'absolute', left: g.r.x - 6, top: g.r.y - 6, width: g.r.w + 12, height: g.r.h + 12, borderRadius: Math.min(22, g.r.h / 2 + 6), border: `2.5px solid ${c}`, opacity: k, boxShadow: `0 0 ${18 + 14 * Math.sin(p * Math.PI)}px ${c}, inset 0 0 14px ${c}55`, pointerEvents: 'none' }} />
					);
				})}
				{cur.o > 0 && <Cursor x={cur.x - 6} y={cur.y - 4} press={cur.press} opacity={cur.o} />}
				{CLICKS.map((c) => <ClickSpark key={c} x={interpolatePoint(c).x} y={interpolatePoint(c).y} at={sf(c)} radius={60} />)}
			</div>

			{/* screen space */}
			<LowerThird t={t} />
			<Question t={t} at={O.ask} until={vo + 2.6} text={O.question} />
			<Question t={t} at={A.ask} until={va + 2.2} text={A.question} />
			{R.map((r) => <Question key={r.at} t={t} at={r.at} until={r.at + 5.3} text={r.question} />)}
			<Captions t={t} at={vo} list={O.captions} />
			<Captions t={t} at={va} list={A.captions} />
			{R.map((r) => <TextAnswer key={r.at} t={t} r={r} />)}
			<Bridge t={t} />
			<Tag t={t} />

			{/* the recorded answers, in the Concierge's own voice */}
			<Sequence from={sf(vo)} durationInFrames={sf(O.voiceLen)} layout="none">
				<Audio src={staticFile(O.voice)} startFrom={sf(O.voiceFrom)} />
			</Sequence>
			<Sequence from={sf(va)} durationInFrames={sf(A.voiceLen)} layout="none">
				<Audio src={staticFile(A.voice)} startFrom={sf(A.voiceFrom)} volume={(f) => 1 - ease(f, sf(A.voiceLen) - 12, sf(A.voiceLen), 0, 1)} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Where the cursor is at stage second `c` (for the click sparks). */
const interpolatePoint = (c) => {
	const k = CURSOR;
	const at = (key) => interpolate(c, k.map((p) => p.t), k.map((p) => p[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
	return { x: at('x'), y: at('y') };
};

const LowerThird = ({ t }) => {
	const L = ST.lowerThird;
	const k = between(t, L.from, L.to, 0.4);
	if (k <= 0) return null;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<AbsoluteFill style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 28%, transparent 45%)', opacity: k }} />
			<div style={{ position: 'absolute', left: 90, bottom: 84, opacity: k }}>
				<Reveal start={sf(L.from)}><span style={{ fontSize: 64, fontWeight: 800, letterSpacing: '-0.04em', ...monochrome }}>{L.text}</span></Reveal>
			</div>
		</AbsoluteFill>
	);
};

/** "YOU  How do I…?", typed at the top, as in the first Concierge film. */
const Question = ({ t, at, until, text }) => {
	const k = between(t, at, until, 0.25);
	if (k <= 0) return null;
	return (
		<div style={{ position: 'absolute', top: 46, width: '100%', display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * -18}px)` }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 28px', borderRadius: 999, border: `1px solid ${C.line2}`, background: 'rgba(12,12,16,0.92)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', fontSize: 32, fontWeight: 600 }}>
				<span style={{ color: C.text2, fontSize: 20, fontFamily: FONT.mono, letterSpacing: '0.12em' }}>YOU</span>
				<Typed text={text} start={sf(at) + 4} cps={46} />
			</div>
		</div>
	);
};

const Captions = ({ t, at, list }) => {
	const v = t - at;
	const c = list.find((x) => v >= x.from && v < x.to);
	if (!c) return null;
	const k = ease(v, c.from, c.from + 0.12, 0, 1);
	return (
		<div style={{ position: 'absolute', left: 60, right: 760, bottom: 52, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT.mono, fontSize: 17, letterSpacing: '0.14em', color: C.text2 }}>
				<Dot color={C.red} size={9} pulse={((t * 60) % 40) / 40} /> DIGITAL CONCIERGE
			</div>
			<div style={{ maxWidth: 1160, padding: '14px 28px', borderRadius: 14, background: 'rgba(0,0,0,0.8)', fontSize: 36, fontWeight: 600, lineHeight: 1.25, textAlign: 'center', opacity: k }}>{c.text}</div>
		</div>
	);
};

/** A text-only answer from the Concierge, for the features without a recording. */
const TextAnswer = ({ t, r }) => {
	const k = between(t, r.at + 1.0, r.at + 5.3, 0.3);
	if (k <= 0) return null;
	const pos = r.place === 'top' ? { top: 150 } : { bottom: 56 };
	return (
		<div style={{ position: 'absolute', left: 0, right: 0, ...pos, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 16}px)` }}>
			<div style={{ width: 1180, display: 'flex', gap: 20, padding: '22px 28px', borderRadius: 20, border: `1px solid rgba(239,68,68,0.45)`, background: 'rgba(12,12,16,0.94)', boxShadow: '0 30px 80px rgba(0,0,0,0.7), 0 0 40px rgba(239,68,68,0.18)' }}>
				<div style={{ width: 52, height: 52, flexShrink: 0, borderRadius: 14, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="bot" size={28} /></div>
				<div>
					<div style={{ fontFamily: FONT.mono, fontSize: 16, letterSpacing: '0.14em', color: C.text2 }}>DIGITAL CONCIERGE</div>
					<div style={{ marginTop: 8, fontSize: 32, fontWeight: 600, lineHeight: 1.32 }}>
						<Typed text={r.answer} start={sf(r.at + 1.2)} cps={70} />
					</div>
				</div>
			</div>
		</div>
	);
};

const Bridge = ({ t }) => {
	const B = cues.bridge;
	const k = between(t, B.from, B.to, 0.3);
	if (k <= 0) return null;
	return (
		<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
			<AbsoluteFill style={{ background: 'radial-gradient(60% 50% at 50% 50%, rgba(0,0,0,0.85), rgba(0,0,0,0.45))', opacity: k }} />
			<div style={{ opacity: k, fontSize: 96, fontWeight: 800, letterSpacing: '-0.045em', textAlign: 'center', maxWidth: 1500, lineHeight: 1.06 }}>
				<Reveal start={sf(B.from)}><span style={monochrome}>{B.text}</span></Reveal>
			</div>
		</AbsoluteFill>
	);
};

const Tag = ({ t }) => {
	if (t < P.tag) return null;
	const s = sf(P.tag);
	const type = { fontWeight: 800, fontSize: 120, lineHeight: 1.06, letterSpacing: '-0.045em' };
	return (
		<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
			<Reveal start={s + 20}><span style={{ ...type, color: C.text }}>{cues.tag[0]}</span></Reveal>
			<Reveal start={s + 32}><span style={{ ...type, ...monochrome }}>{cues.tag[1]}</span></Reveal>
		</AbsoluteFill>
	);
};

