import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { EXPO_IN, SMOOTH, clamp01, ease } from '../../../core/anim.js';
import { ClickSpark, Cursor } from '../../../core/components/fx.jsx';
import { DotGrid } from '../../../core/kit/LogoFootball.jsx';
import { Dashboard, GREEN, RED, TARGETS, WIN, Y0 } from '../../../core/kit/Dashboard.jsx';
import { ConciergeCard } from '../guide/ConciergeCard.jsx';
import cues from './cues.json';
import { FPS, sectionLength, sf } from './timing.js';
import { DocFlights, KnowledgeSheet, OpportunityCard, VerifiedCard } from './Knowledge.jsx';
import { SF_TARGETS, SalesforcePanel } from './Salesforce.jsx';
import { ADMIT, MeetingWindow } from './MeetingWindow.jsx';
import { CAL_TARGETS, CalendarPage } from './Calendar.jsx';
import { Laptop, NightTint } from './Stealth.jsx';
import { Bridge, Lines, LogoOrbit, Numeral, PayoffLines, Tag, Toast, Triptych, between } from './Overlays.jsx';

/**
 * One continuous take over two pages: the dashboard, and the Calendar page
 * parked to its right (OX), which the camera whip-pans to and back. The
 * Knowledge Agent fills and Salesforce syncs; then the three ways in: paste a
 * link and Connect Twin (the call window, Admit), the calendar's auto-join
 * and Invite SpikedAI, and In-Person Mode with the desktop app. A triptych
 * recap, Salesforce tasks, and the tag over the blurred dashboard.
 */
const ST = cues.stage;
const P = ST.parts;
const K = cues.knowledge;
const LK = cues.link;
const SF = cues.salesforce;
const CAL = cues.calendar;
const SL = cues.stealth;
const PO = cues.payoff;
const M = cues.meeting;
const OX = WIN.w + 200;

const camAt = (t) => {
	const k = ST.camera;
	const at = (key) => interpolate(t, k.map((c) => c.t), k.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
	return { x: at('x'), y: at('y'), z: at('z') };
};

const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const shift = (p) => ({ x: p.x + OX, y: p.y });
const CONNECT = { x: 12, y: Y0 + 136, w: 270, h: 32 };
const SUMMON = { x: 12, y: Y0 + 250, w: 335, h: 30 };
const INPERSON = { x: 180, y: 387 };
const INTEGRATIONS_TAB = { x: 1552, y: Y0 + 120, w: 98, h: 24 };

/** The cursor's path (stage seconds → window pixels; the calendar is shifted by OX) and its clicks. */
const CURSOR = [
	{ t: 19.0, x: 330, y: 120, o: 0 },
	{ t: 19.2, x: 300, y: 130, o: 1 },
	{ t: 19.8, ...center(CONNECT), o: 1 },
	{ t: 20.2, ...center(CONNECT), o: 1 },
	{ t: 21.6, x: 1120, y: 560, o: 1 },
	{ t: 22.25, ...center(ADMIT), o: 1 },
	{ t: 22.7, ...center(ADMIT), o: 1 },
	{ t: 23.0, ...center(ADMIT), o: 0 },
	{ t: 28.4, x: 620, y: 420, o: 0 },
	{ t: 28.6, x: 600, y: 410, o: 1 },
	{ t: 29.1, ...center(SUMMON), o: 1 },
	{ t: 29.5, ...center(SUMMON), o: 1 },
	{ t: 29.9, ...center(SUMMON), o: 0 },
	{ t: 33.0, x: 1660, y: 440, o: 0 },
	{ t: 33.15, x: 1660, y: 430, o: 1 },
	{ t: 33.5, ...center(SF_TARGETS.select), o: 1 },
	{ t: 34.3, ...center(SF_TARGETS.option(0)), o: 1 },
	{ t: 35.1, ...center(SF_TARGETS.analyze), o: 1 },
	{ t: 35.5, ...center(SF_TARGETS.analyze), o: 1 },
	{ t: 35.9, ...center(SF_TARGETS.analyze), o: 0 },
	{ t: 40.55, ...shift({ x: 1240, y: 300 }), o: 0 },
	{ t: 40.7, ...shift({ x: 1250, y: 290 }), o: 1 },
	{ t: 40.85, ...shift(center(CAL_TARGETS.toggle(0))), o: 1 },
	{ t: 41.35, ...shift(center(CAL_TARGETS.toggle(1))), o: 1 },
	{ t: 41.85, ...shift(center(CAL_TARGETS.toggle(2))), o: 1 },
	{ t: 42.3, ...shift(center(CAL_TARGETS.toggle(2))), o: 1 },
	{ t: 42.95, ...shift(center(CAL_TARGETS.event)), o: 1 },
	{ t: 43.85, ...shift(center(CAL_TARGETS.invite)), o: 1 },
	{ t: 44.2, ...shift(center(CAL_TARGETS.invite)), o: 1 },
	{ t: 44.5, ...shift(center(CAL_TARGETS.invite)), o: 0 },
	{ t: 51.4, x: 330, y: 520, o: 0 },
	{ t: 51.6, x: 320, y: 510, o: 1 },
	{ t: 51.95, ...INPERSON, o: 1 },
	{ t: 52.4, ...INPERSON, o: 1 },
	{ t: 52.7, ...INPERSON, o: 0 },
	{ t: 61.8, x: 1700, y: 520, o: 0 },
	{ t: 61.95, x: 1720, y: 500, o: 1 },
	{ t: 62.15, ...center(SF_TARGETS.create), o: 1 },
	{ t: 62.6, ...center(SF_TARGETS.create), o: 1 },
	{ t: 62.9, ...center(SF_TARGETS.create), o: 0 },
];
const CLICKS = [LK.connect, LK.admit, LK.summon, SF.dropdown, SF.pick, SF.analyze, ...CAL.toggles, CAL.event, CAL.invite, SL.inperson, PO.create];

const pointAt = (c) => {
	const k = CURSOR;
	const at = (key) => interpolate(c, k.map((p) => p.t), k.map((p) => p[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
	return { x: at('x'), y: at('y'), o: at('o') };
};

const RINGS = [
	{ r: { x: 12, y: Y0 + 202, w: 335, h: 40 }, from: K.kb[0], to: K.kb[1] + 0.8, color: '#a855f7' },
	{ r: TARGETS.client, from: K.clientAt - 0.5, to: K.clientAt + 1.1, color: GREEN },
	{ r: TARGETS.link, from: LK.snap - 0.1, to: LK.connect - 0.3 },
	{ r: CONNECT, from: LK.connect - 0.5, to: LK.connect + 0.6 },
	{ r: { x: 290, y: Y0 + 140, w: 57, h: 24 }, from: LK.live, to: LK.live + 1.4, color: GREEN },
	{ r: SUMMON, from: LK.summon - 0.5, to: LK.summon + 0.5, color: '#3b82f6' },
	{ r: INTEGRATIONS_TAB, from: SF.tab - 0.2, to: SF.tab + 1.0 },
	{ r: { x: 12, y: Y0 + 288, w: 335, h: 80 }, from: 51.0, to: SL.online + 0.3 },
	{ r: SF_TARGETS.create, from: PO.create - 0.5, to: PO.create + 0.4 },
];
const CAL_RINGS = [{ r: CAL_TARGETS.event, from: CAL.event - 0.5, to: CAL.event + 0.3 }];

/** Everything the scenes change on the dashboard, at stage second `t`. */
const stateAt = (t) => {
	const stealthSpan = t >= P.stealth && t < P.payoff;
	const payoff = t >= P.payoff;
	const connect = payoff ? 'live' : stealthSpan || t < LK.connect ? 'idle' : t < LK.live ? 'connecting' : 'live';
	const url = M.link;
	return {
		noEarlier: true,
		connect,
		liveK: payoff ? 1 : ease(t, LK.live, LK.live + 0.55, 0, 1),
		ripple: t > LK.live && t < LK.live + 0.9 ? (t - LK.live) / 0.9 : 0,
		link: stealthSpan ? '' : payoff ? url : url.slice(0, Math.max(0, Math.floor((t - LK.type) * 24))),
		linkLogo: !stealthSpan && t >= LK.snap + 0.3 ? 'logos/googlemeet.svg' : undefined,
		linkLogoK: 1 + 0.5 * Math.sin(Math.PI * clamp01((t - LK.snap - 0.3) / 0.3)),
		linkFocus: t > LK.snap - 0.2 && t < LK.connect,
		kb: t < K.kb[0] ? -1 : t < K.kb[1] ? Math.min(0.99, (t - K.kb[0]) / (K.kb[1] - K.kb[0])) : 1,
		kbFlash: between(t, K.kb[1], K.kb[1] + 1.0, 0.3),
		client: t >= K.clientAt ? 'SpikedAI' : 'All Docs',
		colleague: payoff ? 2 : connect === 'live' && t >= LK.live + 0.5 ? (t >= LK.summon ? 2 : 1) : 0,
		stealth: t >= SL.inperson && stealthSpan ? 'inperson' : undefined,
		inPersonCard: true,
		transcriptFrom: stealthSpan ? SL.from : undefined,
		rightTab: (t >= SF.tab && t < P.calendar + 0.8) || t >= PO.triptych[1] ? 'Integrations' : undefined,
	};
};

/** Short cut: a mild blur and dim around the action, so the rest of the dashboard is only hinted at. */
const Spotlight = ({ t, k }) => {
	const f = cues.short.focus;
	const at = (key) => interpolate(t, f.map((c) => c.t), f.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
	const mask = `radial-gradient(ellipse ${at('rx')}px ${at('ry')}px at ${at('x')}px ${at('y')}px, transparent 65%, #000 100%)`;
	return <div style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(1.4px) brightness(0.92)', WebkitMaskImage: mask, maskImage: mask, opacity: k, pointerEvents: 'none' }} />;
};

export const Stage = ({ spotlight = false }) => {
	const frame = useCurrentFrame();
	const len = sectionLength('stage');
	const t = frame / FPS;
	const cam = camAt(t);
	const prev = camAt(t - 1 / FPS);
	const whip = Math.min(46, Math.abs(cam.x * cam.z - prev.x * prev.z) * 0.32);

	const tag = ease(t, P.tag, P.tag + 1.2, 0, 1);
	const trip = between(t, PO.triptych[0], PO.triptych[1], 0.4);
	const z = cam.z * (1 - 0.12 * tag);
	const fadeIn = ease(frame, 0, 24, 0, 1);
	const out = ease(frame, len - 16, len, 0, 1, EXPO_IN);
	const blur = 8 * tag + 6 * trip;

	const st = stateAt(t);
	const sheet = ease(t, K.open, K.open + 0.5, 0, 1) * (1 - ease(t, K.close, K.close + 0.4, 0, 1));
	const sfOpen = ease(t, SF.tab + 0.1, SF.tab + 0.5, 0, 1) * (1 - ease(t, P.calendar + 0.6, P.calendar + 0.9, 0, 1)) + (t >= PO.triptych[1] ? 1 : 0);
	const payoff = t >= PO.triptych[1];
	const sfState = {
		dd: payoff ? 0 : ease(t, SF.dropdown, SF.dropdown + 0.25, 0, 1) * (1 - ease(t, SF.pick + 0.2, SF.pick + 0.45, 0, 1)),
		pick: payoff ? 1 : ease(t, SF.pick, SF.pick + 0.2, 0, 1),
		analyze: payoff ? 1 : clamp01((t - SF.analyze - 0.15) / 1.6),
		tasks: PO.tasks.map((a) => ease(t, a, a + 0.45, 0, 1)),
		synced: ease(t, PO.synced, PO.synced + 0.4, 0, 1),
	};
	const colleagueOpen = ease(t, LK.summon + 0.1, LK.summon + 0.7, 0, 1) * (1 - ease(t, P.salesforce, P.salesforce + 0.4, 0, 1));
	const cal = {
		drop: clamp01((t - CAL.drop) / 1.0),
		toggles: CAL.toggles.map((a) => ease(t, a + 0.05, a + 0.3, 0, 1)),
		auto: ease(t, CAL.toggles[1] + 0.2, CAL.toggles[1] + 0.7, 0, 1),
		pop: ease(t, CAL.event + 0.15, CAL.event + 0.4, 0, 1) * (1 - ease(t, CAL.invite + 0.15, CAL.invite + 0.35, 0, 1)),
		invite: ease(t, CAL.invite + 0.2, CAL.invite + 0.75, 0, 1, SMOOTH),
		minutes: 5 * ease(t, CAL.ff[0], CAL.ff[1], 0, 1, SMOOTH),
		ff: between(t, CAL.ff[0], CAL.ff[1], 0.4),
		joined: ease(t, CAL.joined, CAL.joined + 0.4, 0, 1),
	};
	const night = between(t, P.stealth + 0.6, P.payoff, 0.4);

	const cur = (() => {
		const p = pointAt(t);
		const press = Math.max(...CLICKS.map((c) => between(t, c - 0.08, c + 0.12, 0.06)));
		return { ...p, press };
	})();
	const pulse = (frame % 60) / 60;

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text, opacity: 1 - out }}>
			<DotGrid />
			<svg width="0" height="0" style={{ position: 'absolute' }}>
				<filter id="whip" x="-10%" y="-10%" width="120%" height="120%">
					<feGaussianBlur stdDeviation={`${whip} 0`} />
				</filter>
			</svg>
			{/* both pages, under the camera */}
			<div style={{ position: 'absolute', left: 960 - cam.x * z, top: 540 - cam.y * z, width: OX + WIN.w, height: WIN.h, transformOrigin: '0 0', transform: `scale(${z})`, opacity: fadeIn, filter: [whip > 0.5 ? 'url(#whip)' : '', blur > 0 ? `blur(${blur}px) brightness(${1 - 0.5 * Math.max(tag, trip)})` : ''].join(' ').trim() || 'none' }}>
				<div style={{ position: 'absolute', left: 0, top: 0, width: WIN.w, height: WIN.h }}>
					<Dashboard t={t} st={st} meeting={M} />
					<VerifiedCard t={t} a={cues.answer} show={t < P.stealth || t >= PO.triptych[1] ? 1 : 0} />
					{sheet > 0 && <KnowledgeSheet t={t} k={K} open={sheet} />}
					<DocFlights t={t} k={K} />
					<OpportunityCard t={t} frame={frame} at={K.sfAt} out={K.close} opp={K.opportunity} />
					<SalesforcePanel t={t} open={Math.min(1, sfOpen)} {...sfState} cfg={SF} pulse={pulse} />
					{colleagueOpen > 0 && <ConciergeCard title="Digital Colleague" open={Math.min(1, colleagueOpen)} talking={false} segments={[{ start: LK.summon, end: len / FPS, src: 'concierge/ref2.mp4', from: 1.0, to: 8.5 }]} pulse={(frame % 40) / 40} />}
					<LogoOrbit t={t} from={LK.orbit[0]} snap={LK.snap} until={LK.orbit[1]} />
					<MeetingWindow t={t} frame={frame} cfg={LK} meetingTitle={M.title} link={M.link} />
					<NightTint k={night} />
					{RINGS.map((g, i) => <Ring key={i} t={t} g={g} />)}
				</div>
				<div style={{ position: 'absolute', left: OX, top: 0, width: WIN.w, height: WIN.h }}>
					<CalendarPage t={t} st={cal} pulse={pulse} />
					{CAL_RINGS.map((g, i) => <Ring key={i} t={t} g={g} />)}
				</div>
				{cur.o > 0 && <Cursor x={cur.x - 6} y={cur.y - 4} press={cur.press} opacity={cur.o} />}
				{CLICKS.map((c) => {
					const p = pointAt(c);
					return <ClickSpark key={c} x={p.x} y={p.y} at={sf(c)} radius={60} />;
				})}
			</div>

			{spotlight && <Spotlight t={t} k={1 - Math.max(tag, trip)} />}

			{/* screen space */}
			<Laptop t={t} cfg={SL} until={P.payoff} />
			<Lines t={t} list={cues.lines} />
			<Toast t={t} from={LK.toast[0]} to={LK.toast[1]} text="Twin connected successfully. Real-time transcription active." />
			<Bridge t={t} b={cues.bridge} />
			{cues.numerals.map((n) => <Numeral key={n.n} t={t} n={n} />)}
			<Triptych
				t={t}
				from={PO.triptych[0]}
				to={PO.triptych[1]}
				cards={[
					{ label: 'Paste a link', status: 'LIVE', crop: { x: 0, y: 70, z: 1.0 }, render: () => <Dashboard t={t} st={{ ...stateAt(30), colleague: 2 }} meeting={M} /> },
					{ label: 'Calendar invite', status: 'Spiked Joined', crop: { x: 1110, y: 700, z: 1.0 }, render: () => <CalendarPage t={t} st={{ drop: 1, toggles: [1, 1, 1], auto: 1, invite: 1, minutes: 5, joined: 1 }} pulse={pulse} /> },
					{ label: 'In-Person Mode', status: 'Recording', crop: { x: 0, y: 300, z: 0.8 }, render: () => <Dashboard t={58.2} st={stateAt(58.2)} meeting={M} /> },
				]}
			/>
			<PayoffLines t={t} at={PO.triptych[1] + 0.3} until={P.tag - 0.1} lines={PO.lines} />
			<Tag t={t} at={P.tag} lines={cues.tag} />
		</AbsoluteFill>
	);
};

const Ring = ({ t, g }) => {
	const k = between(t, g.from, g.to, 0.3);
	if (k <= 0) return null;
	const c = g.color ?? RED;
	const p = ((t - g.from) % 1.2) / 1.2;
	return (
		<div style={{ position: 'absolute', left: g.r.x - 6, top: g.r.y - 6, width: g.r.w + 12, height: g.r.h + 12, borderRadius: Math.min(22, g.r.h / 2 + 6), border: `2.5px solid ${c}`, opacity: k, boxShadow: `0 0 ${18 + 14 * Math.sin(p * Math.PI)}px ${c}, inset 0 0 14px ${c}55`, pointerEvents: 'none', zIndex: 9 }} />
	);
};
