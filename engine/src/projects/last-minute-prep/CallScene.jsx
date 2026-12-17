import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../core/theme.js';
import { SMOOTH, SPRING, clamp01, ease, sp } from '../../core/anim.js';
import { ClickSpark, Cursor } from '../../core/components/fx.jsx';
import { Orb } from '../../core/fx/Orb.jsx';
import { DotGrid } from '../../core/kit/LogoFootball.jsx';
import { Dashboard, Ic, WIN, Y0, rgba } from '../../core/kit/Dashboard.jsx';
import { ScenarioTag } from './ScenarioTag.jsx';
import cues from './cues.json';

/**
 * 04 Bring it in. The live dashboard: the cursor presses Summon Colleague (DashboardSidebar.tsx:649), the camera dives
 * in and the call opens (a generic video call: no vendor name or logo). Ruby joins with the Research Agent selection
 * showing (ResearchAgentBubble.tsx). Dana asks; you address Ruby by name (wake phrase `Hey ${name}`); only then does
 * Ruby answer, from the deck you prepared it with. Speech is shown as caption bubbles (no voice).
 */
const S = cues.scenes.call;
const SUMMON = { x: 12, y: Y0 + 250, w: 335, h: 30 };
const PEOPLE = [
	{ name: 'You', you: true },
	{ name: 'Dana', hue: 210 },
	{ name: 'Ruby', ruby: true },
];
const keyed = (k, t, key) => interpolate(t, k.map((c) => c.t), k.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });

const MEETING = { title: 'Customer review', link: 'call.example.com/customer-review', startClock: 0, people: {}, lines: [], keywords: [], userForecast: [], clientForecast: [], influence: [[0, 0], [100, 0]], influenceNote: '' };
const consoleAt = (t) => ({ noEarlier: true, connect: 'live', liveK: 1, ripple: 0, link: MEETING.link, linkFocus: false, colleague: t >= S.summon ? 2 : 1, presentation: 0, presentationLabel: 'Q4-Review.pdf', presentationGlow: 0, colleagueLabel: 'Ruby', userLabel: 'Account' });

const speaker = (t) => S.bubbles.find((b) => t >= b.from && t < b.to)?.who ?? null;

const Tile = ({ p, i, t, frame, talking }) => {
	const r = { x: 60 + i * 610, y: 150, w: 580, h: 560 };
	const join = p.ruby ? sp(frame, Math.round(S.rubyJoins * 60), SPRING.pop) : 1;
	if (p.ruby && t < S.rubyJoins) return <div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 22, border: `2px dashed ${C.line2}` }} />;
	const ring = p.ruby ? C.red : C.blue;
	return (
		<div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 22, overflow: 'hidden', background: p.ruby ? `radial-gradient(circle at 50% 45%, ${rgba(C.red, 0.28)}, ${C.s1})` : `radial-gradient(circle at 50% 35%, ${C.s4}, ${C.s1})`, border: `4px solid ${talking ? ring : 'transparent'}`, transform: `scale(${0.6 + 0.4 * join})`, opacity: Math.min(1, join * 2) }}>
			{p.ruby ? (
				<div style={{ position: 'absolute', left: '50%', top: '46%', transform: 'translate(-50%, -50%) scale(0.75)' }}>
					<Orb t={t} size={300} level={talking ? 0.55 + 0.35 * Math.abs(Math.sin(t * 7)) : 0.12} />
				</div>
			) : (
				<div style={{ position: 'absolute', left: '50%', top: '44%', width: 180, height: 180, marginLeft: -90, marginTop: -90, borderRadius: '50%', background: p.you ? C.s4 : `linear-gradient(140deg, ${C.blue}, ${C.s4})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 800, boxShadow: talking ? `0 0 0 ${6 + 6 * Math.abs(Math.sin(t * 9))}px ${rgba(C.blue, 0.35)}` : 'none' }}>
					{p.you ? <Ic name="user" size={90} stroke={2.2} /> : 'D'}
				</div>
			)}
			<div style={{ position: 'absolute', left: 16, bottom: 14, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px', borderRadius: 12, background: 'rgba(0,0,0,0.55)', fontSize: 32, fontWeight: 700 }}>
				{p.ruby ? 'Ruby · Digital Colleague' : p.name}
			</div>
		</div>
	);
};

const Bubble = ({ t, frame }) => {
	const b = S.bubbles.find((x) => t >= x.from - 0.05 && t < x.to + 0.25);
	if (!b) return null;
	const pop = sp(frame, Math.round(b.from * 60), SPRING.pop);
	const gone = ease(t, b.to, b.to + 0.25, 0, 1);
	const n = Math.floor(clamp01((t - b.type[0]) / (b.type[1] - b.type[0])) * b.text.length);
	const ruby = b.who === 'Ruby';
	const col = ruby ? C.red : C.blue;
	return (
		<div style={{ position: 'absolute', left: '50%', bottom: 60, transform: `translate(-50%, ${(1 - pop) * 30 + gone * 16}px)`, opacity: Math.min(1, pop * 1.5) * (1 - gone), display: 'flex', alignItems: 'center', gap: 22, padding: '18px 36px 18px 20px', borderRadius: 26, background: C.s1, border: `1.5px solid ${rgba(col, 0.6)}`, boxShadow: '0 30px 70px rgba(0,0,0,0.6)', whiteSpace: 'nowrap', zIndex: 15 }}>
			<div style={{ width: 72, height: 72, borderRadius: '50%', background: ruby ? C.red : b.who === 'You' ? C.s4 : C.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800 }}>{b.who === 'You' ? <Ic name="user" size={36} stroke={2.4} /> : b.who[0]}</div>
			<div>
				<div style={{ fontSize: 30, fontWeight: 700, color: col }}>{ruby ? 'Ruby · Digital Colleague' : b.who}</div>
				<div style={{ fontSize: 44, fontWeight: 700, letterSpacing: '-0.01em' }}>{b.text.slice(0, n)}</div>
			</div>
		</div>
	);
};

const Call = ({ t, frame }) => {
	const who = speaker(t);
	const chip = sp(frame, Math.round(S.chip * 60), SPRING.magnet);
	return (
		<AbsoluteFill style={{ background: C.s2, fontFamily: FONT.sans, color: C.text }}>
			<div style={{ position: 'absolute', left: 60, top: 40, display: 'flex', alignItems: 'center', gap: 18 }}>
				<div style={{ width: 52, height: 52, borderRadius: 14, background: C.s4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="video" size={28} /></div>
				<span style={{ fontSize: 36, fontWeight: 800 }}>Customer review</span>
				<span style={{ fontSize: 32, color: C.text2, fontFamily: FONT.mono }}>9:02</span>
			</div>
			<div style={{ position: 'absolute', left: 900, top: 40, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 999, background: rgba(C.red, 0.12), border: `1.5px solid ${rgba(C.red, 0.55)}`, fontSize: 30, fontWeight: 700, opacity: Math.min(1, chip * 1.5), transform: `translateY(${(1 - chip) * -20}px)` }}>
				<Ic name="search" size={26} color={C.red} /> Research Agent — Customer review
			</div>
			{PEOPLE.map((p, i) => <Tile key={p.name} p={p} i={i} t={t} frame={frame} talking={who === p.name} />)}
			<Bubble t={t} frame={frame} />
		</AbsoluteFill>
	);
};

export const CallScene = () => {
	const frame = useCurrentFrame();
	const t = frame / 60;
	const callK = ease(t, S.toCall[0], S.toCall[1], 0, 1);
	const cam = { x: keyed(S.camera, t, 'x'), y: keyed(S.camera, t, 'y'), z: keyed(S.camera, t, 'z') };
	const cur = { x: keyed(S.cursor, t, 'x'), y: keyed(S.cursor, t, 'y'), o: keyed(S.cursor, t, 'o') };
	const press = ease(t, S.summon - 0.08, S.summon, 0, 1) * (1 - ease(t, S.summon + 0.05, S.summon + 0.15, 0, 1));
	const ringK = ease(t, 0.6, 0.85, 0, 1) * (1 - ease(t, 1.5, 1.7, 0, 1));
	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
			{callK < 1 && (
				<AbsoluteFill style={{ opacity: 1 - callK, filter: callK > 0.02 ? `blur(${10 * callK}px)` : 'none' }}>
					<DotGrid />
					<div style={{ position: 'absolute', left: 960 - cam.x * cam.z, top: 540 - cam.y * cam.z, width: WIN.w, height: WIN.h, transformOrigin: '0 0', transform: `scale(${cam.z})` }}>
						<Dashboard t={t} st={consoleAt(t)} meeting={MEETING} />
						{ringK > 0 && <div style={{ position: 'absolute', left: SUMMON.x - 6, top: SUMMON.y - 6, width: SUMMON.w + 12, height: SUMMON.h + 12, borderRadius: 22, border: `2.5px solid ${C.red}`, opacity: ringK, boxShadow: `0 0 20px ${C.red}` }} />}
						{cur.o > 0 && <Cursor x={cur.x - 6} y={cur.y - 4} press={press} opacity={cur.o} scale={0.6} />}
						<ClickSpark x={cur.x} y={cur.y} at={Math.round(S.summon * 60)} radius={50} />
					</div>
				</AbsoluteFill>
			)}
			{callK > 0 && (
				<AbsoluteFill style={{ opacity: callK, transform: `scale(${1.12 - 0.12 * callK})` }}>
					<Call t={t} frame={frame} />
				</AbsoluteFill>
			)}
			<ScenarioTag />
		</AbsoluteFill>
	);
};
