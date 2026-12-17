import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../core/theme.js';
import { EXPO_IN_OUT, SMOOTH, SPRING, clamp01, ease, sp } from '../../core/anim.js';
import { ClickSpark, Cursor } from '../../core/components/fx.jsx';
import { DotGrid } from '../../core/kit/LogoFootball.jsx';
import { Dashboard, GREEN, Ic, RED, TARGETS, WIN, Y0, rgba } from '../../core/kit/Dashboard.jsx';
import { PAGE, SET_TARGETS, SettingsPage } from './SettingsPage.jsx';
import cues from './cues.json';
import { FPS } from './timing.js';

/**
 * One continuous take over two pages: the Main Console, and the Digital Colleague page parked to its right (OX).
 * Upload (stage 0-7.5 s): click the Presentation pill, whip to the page, upload the PDF, Select it.
 * Prime (10-17.5 s): Walk me through it, describe the meeting, Refine objectives, Save All Changes.
 * Send it in (20-27.5 s): whip back, paste the link, Connect Twin, Summon Colleague, the pill reads Sharing.
 * The flash cards cover 7.5-10 and 17.5-20; the camera repositions underneath them.
 */
const ST = cues.stage;
const U = ST.upload;
const PR = ST.prime;
const J = ST.join;
const DECK = cues.deck;
const OX = WIN.w + 200;

const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const onPage = (r) => { const c = center(r); return { x: c.x + OX, y: c.y }; };
const CONNECT = { x: 12, y: Y0 + 136, w: 270, h: 32 };
const SUMMON = { x: 12, y: Y0 + 250, w: 335, h: 30 };
const LIVE_BADGE = { x: 290, y: Y0 + 140, w: 57, h: 24 };

const keyframes = (k, t) => {
	const at = (key) => interpolate(t, k.map((c) => c.t), k.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
	return at;
};
const camAt = (t) => { const at = keyframes(ST.camera, t); return { x: at('x'), y: at('y'), z: at('z') }; };

const CURSOR = [
	{ t: 0.0, x: 1340, y: 460, o: 0 },
	{ t: 0.15, x: 1320, y: 440, o: 1 },
	{ t: 0.55, ...center(TARGETS.presentation), o: 1 },
	{ t: 0.8, ...center(TARGETS.presentation), o: 1 },
	{ t: 0.95, ...center(TARGETS.presentation), o: 0 },
	{ t: 1.4, x: OX + 1200, y: 520, o: 0 },
	{ t: 1.55, x: OX + 1180, y: 500, o: 1 },
	{ t: 2.0, ...onPage(SET_TARGETS.upload), o: 1 },
	{ t: 2.3, ...onPage(SET_TARGETS.upload), o: 1 },
	{ t: 3.4, x: OX + 1250, y: 560, o: 1 },
	{ t: 5.55, ...onPage(SET_TARGETS.select), o: 1 },
	{ t: 6.6, ...onPage(SET_TARGETS.select), o: 1 },
	{ t: 7.2, x: OX + 1300, y: 620, o: 1 },
	{ t: 10.2, x: OX + 900, y: 700, o: 1 },
	{ t: 10.8, ...onPage(SET_TARGETS.walk), o: 1 },
	{ t: 11.5, ...onPage(SET_TARGETS.walk), o: 1 },
	{ t: 12.45, ...onPage(SET_TARGETS.text), o: 1 },
	{ t: 12.7, ...onPage(SET_TARGETS.text), o: 1 },
	{ t: 14.7, ...onPage(SET_TARGETS.refine), o: 1 },
	{ t: 15.9, ...onPage(SET_TARGETS.refine), o: 1 },
	{ t: 16.8, ...onPage(SET_TARGETS.save), o: 1 },
	{ t: 17.4, ...onPage(SET_TARGETS.save), o: 1 },
	{ t: 20.3, x: 420, y: 260, o: 0 },
	{ t: 20.45, x: 400, y: 240, o: 1 },
	{ t: 20.7, ...center(TARGETS.link), o: 1 },
	{ t: 21.9, ...center(TARGETS.link), o: 1 },
	{ t: 22.25, ...center(CONNECT), o: 1 },
	{ t: 23.4, ...center(CONNECT), o: 1 },
	{ t: 24.05, ...center(SUMMON), o: 1 },
	{ t: 24.5, ...center(SUMMON), o: 1 },
	{ t: 24.8, ...center(SUMMON), o: 0 },
];
const CLICKS = [U.pillClick, U.uploadClick, U.selectClick, PR.walkClick, PR.textClick, PR.refineClick, PR.saveClick, J.linkClick, J.connect, J.summon];
const pointAt = (t) => { const at = keyframes(CURSOR, t); return { x: at('x'), y: at('y'), o: at('o') }; };

const between = (t, a, b, fade = 0.25) => ease(t, a, a + fade, 0, 1) * (1 - ease(t, b - fade, b, 0, 1));

/** Highlight rings: window pixels, page targets shifted by OX. */
const shiftR = (r) => ({ ...r, x: r.x + OX });
const RINGS = [
	{ r: TARGETS.presentation, from: 0.25, to: 0.95 },
	{ r: shiftR(SET_TARGETS.upload), from: 1.7, to: 2.4 },
	{ r: shiftR(SET_TARGETS.select), from: 5.3, to: 5.95 },
	{ r: shiftR(SET_TARGETS.row), from: U.selected - 0.05, to: U.selected + 1.0, color: GREEN },
	{ r: shiftR(SET_TARGETS.walk), from: 10.5, to: 11.6 },
	{ r: shiftR(SET_TARGETS.refine), from: 14.4, to: 15.1 },
	{ r: shiftR(SET_TARGETS.save), from: 16.5, to: 17.4 },
	{ r: CONNECT, from: 21.95, to: 22.6 },
	{ r: LIVE_BADGE, from: J.live, to: J.live + 1.0, color: GREEN },
	{ r: SUMMON, from: 23.75, to: 24.5, color: C.blue },
	{ r: TARGETS.presentation, from: J.sharing - 0.1, to: J.sharing + 1.3, color: GREEN },
];

const MEETING = {
	title: 'Q4 review',
	link: J.url,
	startClock: 0,
	people: {},
	lines: [],
	keywords: [],
	userForecast: [],
	clientForecast: [],
	influence: [[0, 0], [100, 0]],
	influenceNote: '',
};

/** The console's state at stage second `t`. */
const consoleAt = (t) => {
	const connect = t < J.connect ? 'idle' : t < J.live ? 'connecting' : 'live';
	const selected = t >= U.selected;
	const sharing = t >= J.sharing;
	return {
		noEarlier: true,
		connect,
		liveK: ease(t, J.live, J.live + 0.55, 0, 1),
		ripple: t > J.live && t < J.live + 0.9 ? (t - J.live) / 0.9 : 0,
		link: J.url.slice(0, Math.max(0, Math.floor(((t - J.type[0]) / (J.type[1] - J.type[0])) * J.url.length))),
		linkLogo: t >= J.snap ? 'logos/googlemeet.svg' : undefined,
		linkLogoK: 1 + 0.5 * Math.sin(Math.PI * clamp01((t - J.snap) / 0.3)),
		linkFocus: t > J.linkClick - 0.1 && t < J.connect,
		colleague: connect === 'live' && t >= J.live + 0.45 ? (t >= J.summon ? 2 : 1) : 0,
		presentation: ease(t, J.sharing, J.sharing + 0.35, 0, 1) * (1 - ease(t, J.sharing + 0.35, J.sharing + 0.7, 0, 1)),
		presentationLabel: sharing ? 'Sharing' : selected ? DECK.file : 'None',
		presentationGlow: sharing ? 0.6 + 0.4 * Math.sin(((t - J.sharing) % 1.2) / 1.2 * Math.PI) : 0,
		colleagueLabel: 'Colleague',
		userLabel: 'Account',
	};
};

/** The Digital Colleague page's state at stage second `t`. */
const pageAt = (t) => {
	const status = t < U.fly[1] ? null : t < U.progress[1] ? 'Uploading' : t < U.ready ? 'Processing' : t < U.gettingReady ? 'Ready' : t < U.selected ? 'Getting ready' : 'Selected';
	const n = Math.floor(clamp01((t - PR.type[0]) / (PR.type[1] - PR.type[0])) * PR.text.length);
	return {
		file: DECK.file,
		size: DECK.size,
		status,
		progress: t >= U.progress[0] && t < U.progress[1] ? clamp01((t - U.progress[0]) / (U.progress[1] - U.progress[0])) : null,
		dropGlow: between(t, U.fly[0] + 0.3, U.fly[1] + 0.4, 0.2),
		rowK: ease(t, U.fly[1], U.fly[1] + 0.3, 0, 1),
		selectedFlash: between(t, U.selected, U.selected + 0.9, 0.2),
		walk: ease(t, PR.walkClick + 0.05, PR.walkClick + 0.3, 0, 1),
		textFocus: t > PR.textClick - 0.05 && t < PR.refineClick,
		typed: PR.text.slice(0, n),
		caret: t > PR.type[0] && t < PR.refineClick && Math.floor(t * 2.5) % 2 === 0,
		generating: t >= PR.generating[0] && t < PR.generating[1],
		list: PR.list,
		rows: PR.objectives.map((a) => ease(t, a, a + 0.35, 0, 1)),
		goalsGlow: between(t, PR.objectives[0], PR.objectives[2] + 0.9, 0.3),
		saving: t >= PR.saveClick && t < PR.saveClick + 0.55,
	};
};

/** The PDF flying in and dropping into the upload box (page pixels). */
const DeckFlight = ({ t }) => {
	const [a, b] = U.fly;
	if (t < a || t > b + 0.1) return null;
	const k = clamp01((t - a) / (b - a));
	const e = EXPO_IN_OUT(k);
	const end = center(SET_TARGETS.upload);
	const x = interpolate(e, [0, 1], [OX + 1700, OX + end.x]);
	const y = interpolate(e, [0, 1], [-120, end.y]) - Math.sin(Math.PI * e) * 120;
	const s = 1.25 - 0.55 * e;
	return (
		<div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotate(${(1 - e) * -10}deg)`, opacity: 1 - ease(k, 0.88, 1, 0, 1), display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderRadius: 14, background: '#15151b', border: `1px solid ${rgba(RED, 0.6)}`, boxShadow: `0 30px 70px rgba(0,0,0,0.6), 0 0 30px ${rgba(RED, 0.3)}`, fontFamily: FONT.sans, fontSize: 24, fontWeight: 700, color: C.text, whiteSpace: 'nowrap', zIndex: 8 }}>
			<div style={{ width: 44, height: 52, borderRadius: 8, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800 }}>PDF</div>
			{DECK.file}
		</div>
	);
};

const Ring = ({ t, g }) => {
	const k = between(t, g.from, g.to, 0.25);
	if (k <= 0) return null;
	const c = g.color ?? RED;
	const p = ((t - g.from) % 1.2) / 1.2;
	return (
		<div style={{ position: 'absolute', left: g.r.x - 6, top: g.r.y - 6, width: g.r.w + 12, height: g.r.h + 12, borderRadius: Math.min(22, g.r.h / 2 + 6), border: `2.5px solid ${c}`, opacity: k, boxShadow: `0 0 ${18 + 14 * Math.sin(p * Math.PI)}px ${c}, inset 0 0 14px ${c}55`, pointerEvents: 'none', zIndex: 9 }} />
	);
};

/** Screen-space toast, as the product shows it. */
const Toast = ({ t, frame }) => {
	const [a, b] = U.toast;
	const k = between(t, a, b, 0.3);
	if (k <= 0) return null;
	const pop = sp(frame, Math.round(a * FPS), SPRING.pop);
	return (
		<div style={{ position: 'absolute', left: '50%', bottom: 70, transform: `translate(-50%, ${(1 - pop) * 40}px)`, opacity: k, display: 'flex', alignItems: 'center', gap: 16, padding: '20px 32px', borderRadius: 16, background: 'rgba(10,10,14,0.94)', border: `1px solid ${rgba(GREEN, 0.6)}`, boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 26px ${rgba(GREEN, 0.25)}`, fontFamily: FONT.sans, fontSize: 32, fontWeight: 700, color: C.text, whiteSpace: 'nowrap' }}>
			<div style={{ width: 38, height: 38, borderRadius: '50%', background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="check" size={22} color={C.bg} stroke={3.5} /></div>
			Presentation uploaded. Your Colleague is preparing the slides.
		</div>
	);
};

export const Stage = () => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const cam = camAt(t);
	const prev = camAt(t - 1 / FPS);
	// blur only for sideways camera speed on screen (a zoom about the frame center is not a whip)
	const speed = Math.abs(cam.x - prev.x) * cam.z;
	const whip = speed > 20 ? Math.min(46, (speed - 20) * 0.32) : 0;
	const z = cam.z;
	const cur = pointAt(t);
	const press = Math.max(...CLICKS.map((c) => between(t, c - 0.08, c + 0.12, 0.06)));
	const pulse = (frame % 60) / 60;
	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<DotGrid />
			<svg width="0" height="0" style={{ position: 'absolute' }}>
				<filter id="dh-whip" x="-10%" y="-10%" width="120%" height="120%">
					<feGaussianBlur stdDeviation={`${whip} 0`} />
				</filter>
			</svg>
			<div style={{ position: 'absolute', left: 960 - cam.x * z, top: 540 - cam.y * z, width: OX + PAGE.w, height: PAGE.h, transformOrigin: '0 0', transform: `scale(${z})`, filter: whip > 0.5 ? 'url(#dh-whip)' : 'none' }}>
				<div style={{ position: 'absolute', left: 0, top: 0, width: WIN.w, height: WIN.h }}>
					<Dashboard t={t} st={consoleAt(t)} meeting={MEETING} />
				</div>
				<div style={{ position: 'absolute', left: OX, top: 0, width: PAGE.w, height: PAGE.h }}>
					<SettingsPage s={pageAt(t)} pulse={pulse} />
				</div>
				<DeckFlight t={t} />
				{RINGS.map((g, i) => <Ring key={i} t={t} g={g} />)}
				{cur.o > 0 && <Cursor x={cur.x - 6} y={cur.y - 4} press={press} opacity={cur.o} />}
				{CLICKS.map((c) => {
					const p = pointAt(c);
					return <ClickSpark key={c} x={p.x} y={p.y} at={Math.round(c * FPS)} radius={60} />;
				})}
			</div>
			<Toast t={t} frame={frame} />
		</AbsoluteFill>
	);
};
