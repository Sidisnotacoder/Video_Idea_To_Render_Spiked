import React from 'react';
import { interpolate } from 'remotion';
import { C, FONT } from '../../core/theme.js';
import { EXPO_IN_OUT, SMOOTH, SPRING, clamp01, ease, sp } from '../../core/anim.js';
import { Orb } from '../../core/fx/Orb.jsx';
import { Ic, rgba } from '../../core/kit/Dashboard.jsx';
import { BarChart, DiagramCard, LineChart, NoteCard, PieChart, StatTiles, TableCard, WbScreen } from './wb/cards.jsx';
import { BAR, DIAGRAM_V1, DIAGRAM_V2, KPIS, LINE, NOTE, PIE, TABLE } from './wb/mockData.js';
import { bf } from './timing.js';
import cues from './cues.json';

/**
 * The call itself, full frame (a generic video-call app: no vendor name or logo). Four tiles (you, two colleagues, Ruby) in a grid until Ruby starts
 * sharing the whiteboard, then the tiles slide into a column and the share takes the stage. Who speaks is shown as a
 * caption bubble at the bottom (the film has no voice). Stage seconds; window pixels = screen pixels.
 */
const S = cues.stage;
const SHARE = { x: 40, y: 96, w: 1320, h: 742 };
const SC = SHARE.w / 1920;
const PEOPLE = [
	{ name: 'You', hue: 350, you: true },
	{ name: 'Daniel', hue: 210 },
	{ name: 'Maya', hue: 150 },
	{ name: 'Ruby', ruby: true },
];
const BLUE = '#8ab4f8';

const gridRect = (i) => {
	const w = (1840 - 20) / 2;
	const h = (742 - 20) / 2;
	return { x: 40 + (i % 2) * (w + 20), y: 96 + Math.floor(i / 2) * (h + 20), w, h };
};
const colRect = (i) => ({ x: 1384, y: 96 + i * 190, w: 496, h: 172 });
const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k });

const zoomAt = (t) => interpolate(t, S.zoom.map((z) => z.t), S.zoom.map((z) => z.z), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });

const speakerAt = (t) => S.bubbles.find((b) => t >= b.from && t < b.to)?.who ?? null;

const Tile = ({ p, r, t, frame, talking }) => {
	const join = p.ruby ? sp(frame, Math.round(S.rubyJoins * 60), SPRING.pop) : 1;
	if (p.ruby && t < S.rubyJoins) {
		return <div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 16, border: '2px dashed rgba(255,255,255,0.12)' }} />;
	}
	const av = Math.min(r.h * 0.42, 120);
	return (
		<div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 16, overflow: 'hidden', background: p.ruby ? 'radial-gradient(circle at 50% 45%, #3b0d12, #120709)' : `radial-gradient(circle at 50% 35%, hsl(${p.hue} 30% 26%), hsl(${p.hue} 25% 11%))`, border: talking ? `3px solid ${p.ruby ? C.red : BLUE}` : '3px solid transparent', boxShadow: p.ruby ? `0 0 ${40 * join}px ${rgba(C.red, 0.35)}` : 'none', transform: `scale(${0.6 + 0.4 * join})`, opacity: Math.min(1, join * 2) }}>
			{p.ruby ? (
				<div style={{ position: 'absolute', left: '50%', top: '46%', transform: `translate(-50%, -50%) scale(${av / 300})` }}>
					<Orb t={t} size={300} level={talking ? 0.55 + 0.35 * Math.abs(Math.sin(t * 7)) : 0.1} />
				</div>
			) : (
				<div style={{ position: 'absolute', left: '50%', top: '46%', width: av, height: av, marginLeft: -av / 2, marginTop: -av / 2, borderRadius: '50%', background: `hsl(${p.hue} 45% 42%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: av * 0.42, fontWeight: 800, boxShadow: talking ? `0 0 0 ${5 + 5 * Math.abs(Math.sin(t * 9))}px rgba(138,180,248,0.35)` : 'none' }}>
					{p.you ? <Ic name="user" size={av * 0.5} stroke={2.4} /> : p.name[0]}
				</div>
			)}
			<div style={{ position: 'absolute', left: 12, bottom: 10, display: 'flex', alignItems: 'center', gap: 10, padding: '4px 14px', borderRadius: 10, background: 'rgba(0,0,0,0.55)', fontSize: 30, fontWeight: 600 }}>
				{p.name}
				{talking && (
					<span style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 22 }}>
						{[0, 1, 2].map((k) => <span key={k} style={{ width: 5, borderRadius: 2, background: p.ruby ? '#fca5a5' : BLUE, height: 5 + 17 * Math.abs(Math.sin(t * 11 + k * 1.4)) }} />)}
					</span>
				)}
			</div>
		</div>
	);
};

/** The caption bubble for whoever is speaking: avatar, name, and the line typing on. */
const Bubble = ({ t, frame }) => {
	const b = S.bubbles.find((x) => t >= x.from - 0.05 && t < x.to + 0.3);
	if (!b) return null;
	const pop = sp(frame, Math.round(b.from * 60), SPRING.pop);
	const gone = ease(t, b.to, b.to + 0.25, 0, 1);
	const n = Math.floor(clamp01((t - b.type[0]) / (b.type[1] - b.type[0])) * b.text.length);
	const typing = n > 0 && n < b.text.length;
	const ruby = b.who === 'Ruby';
	const p = PEOPLE.find((x) => x.name === b.who);
	return (
		<div style={{ position: 'absolute', left: '50%', bottom: 34, transform: `translate(-50%, ${(1 - pop) * 30 + gone * 16}px)`, opacity: Math.min(1, pop * 1.5) * (1 - gone), display: 'flex', alignItems: 'center', gap: 22, padding: '18px 34px 18px 20px', borderRadius: 26, background: 'rgba(16,17,22,0.94)', border: `1px solid ${ruby ? rgba(C.red, 0.55) : 'rgba(138,180,248,0.45)'}`, boxShadow: '0 30px 70px rgba(0,0,0,0.6)', fontFamily: FONT.sans, whiteSpace: 'nowrap', zIndex: 15 }}>
			<div style={{ width: 70, height: 70, borderRadius: '50%', flex: 'none', background: ruby ? `radial-gradient(circle at 40% 35%, #fca5a5, ${C.red} 55%, #7f1d1d)` : `hsl(${p.hue} 45% 42%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800 }}>{p?.you ? <Ic name="user" size={36} stroke={2.4} /> : b.who[0]}</div>
			<div>
				<div style={{ fontSize: 30, fontWeight: 600, color: ruby ? '#fca5a5' : BLUE }}>{ruby ? 'Ruby · Digital Colleague' : b.who}</div>
				<div style={{ fontSize: 42, fontWeight: 700, color: C.text, letterSpacing: '-0.01em' }}>
					{b.text.slice(0, n)}
					{typing && <span style={{ display: 'inline-block', width: '0.45em', height: '0.95em', background: ruby ? C.red : BLUE, verticalAlign: '-0.1em', marginLeft: 3 }} />}
				</div>
			</div>
		</div>
	);
};

/** Every card the share can show, at share size (59.4 vw, or 87.5 vw for the wide ones). */
const CARD = {
	note: (k) => <NoteCard t={k} w={1140} fs={33} d={NOTE} />,
	kpis: (k) => <StatTiles t={k} w={1140} fs={33} d={KPIS} />,
	table: (k) => <TableCard t={k} w={1680} fs={33} d={TABLE} />,
	bar: (k) => <BarChart t={k} w={1140} fs={33} d={BAR} id="sb" />,
	line: (k) => <LineChart t={k} w={1140} fs={33} d={LINE} id="sl" />,
	pie: (k) => <PieChart t={k} w={1140} fs={33} d={PIE} />,
	diagram: (k) => <DiagramCard t={k} w={1680} fs={33} d={DIAGRAM_V1} />,
	diagramEdit: (k) => <DiagramCard t={k} w={1680} fs={33} d={DIAGRAM_V2} />,
};
/** Stage seconds of a film beat (the stage section starts at its own first beat). */
const stageSec = (beat) => (bf(beat) - bf(cues.sections.stage[0])) / 60;
/**
 * What the share shows at stage second t: the big numbers you asked for, then (after card 02) a quick montage, one card
 * per beat, each replacing the last as a new request would. The montage plays the cards' animations faster (montageSpeed)
 * so each finishes inside its beat.
 */
const MONTAGE = S.montage.map((m) => ({ at: stageSec(m.beat), card: m.card }));
const shareCard = (t) => {
	const m = [...MONTAGE].reverse().find((x) => t >= x.at);
	if (m) return { at: m.at, draw: (k) => CARD[m.card](0.08 + k * S.montageSpeed) }; // a beat-cut: skip the first, fully transparent frames
	return { at: S.kpis, draw: CARD.kpis };
};

export const CallWindow = ({ t, frame }) => {
	const lay = ease(t, S.share, S.share + 0.6, 0, 1, EXPO_IN_OUT);
	const shareIn = ease(t, S.share + 0.2, S.share + 0.7, 0, 1);
	const z = zoomAt(t);
	const zk = clamp01((z - 1) / 0.3);
	const who = speakerAt(t);
	const sc = shareCard(t);
	return (
		<div style={{ position: 'absolute', inset: 0, background: '#16171b', overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			<div style={{ position: 'absolute', inset: 0, transformOrigin: `${SHARE.x + SHARE.w / 2}px ${SHARE.y + SHARE.h / 2}px`, transform: `translate(${(960 - (SHARE.x + SHARE.w / 2)) * zk}px, ${(470 - (SHARE.y + SHARE.h / 2)) * zk}px) scale(${z})` }}>
				<div style={{ position: 'absolute', left: 40, top: 0, height: 84, display: 'flex', alignItems: 'center', gap: 16 }}>
					<div style={{ width: 44, height: 44, borderRadius: 12, background: '#2a2c33', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="video" size={24} /></div>
					<span style={{ fontSize: 32, fontWeight: 700 }}>Q4 review</span>
					<span style={{ fontSize: 30, color: C.text2, fontFamily: FONT.mono }}>10:32</span>
				</div>
				{lay > 0 && (
					<div style={{ position: 'absolute', left: SHARE.x, top: SHARE.y, width: SHARE.w, height: SHARE.h, borderRadius: 16, overflow: 'hidden', opacity: shareIn, transform: `scale(${0.96 + 0.04 * shareIn})`, boxShadow: '0 30px 80px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.08)' }}>
						<div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${SC})`, transformOrigin: '0 0' }}>
							<WbScreen t={t} cardAt={sc.at} card={sc.draw} firstAt={S.kpis} />
						</div>
						<div style={{ position: 'absolute', left: 16, top: 14, display: 'flex', alignItems: 'center', gap: 10, padding: '4px 14px', borderRadius: 10, background: 'rgba(0,0,0,0.6)', fontSize: 30, fontWeight: 600, opacity: 1 - zk }}>
							<Ic name="monitor" size={22} /> Ruby is presenting
						</div>
					</div>
				)}
				{PEOPLE.map((p, i) => (
					<Tile key={p.name} p={p} r={mix(gridRect(i), colRect(i), lay)} t={t} frame={frame} talking={who === p.name} />
				))}
			</div>
			<Bubble t={t} frame={frame} />
		</div>
	);
};
