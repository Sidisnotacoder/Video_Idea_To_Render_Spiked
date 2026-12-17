import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { C, FONT } from '../theme.js';
import { clamp01 } from '../anim.js';
import { Icon } from '../components/Icon.jsx';
import MEETING from './meeting.json';

/**
 * The SpikedAI dashboard, rebuilt from the product screenshot as live UI:
 * sidebar (meeting link, Connect Twin, Stealth Mode, live transcript,
 * Features), the chip bar and ask bar, the center canvas, and the
 * Intelli-Assist panel, with the Spiked Concierge and Ask Spiked buttons.
 * Laid out at 1920×1044 (a 44 px browser strip, then the app). Everything
 * runs off `t`, the stage clock in seconds, so the meeting keeps moving
 * across every demo; `st` holds what the demos change (objectives,
 * Autopilot, client, presentation, the client dropdown).
 */
export const WIN = { w: 1920, h: 1044 };
const Y0 = 44;

const GREEN = '#22c55e';
const RED = '#ef4444';
const BLUE = '#60a5fa';
const INDIGO = '#818cf8';
const ORANGE = '#f59e0b';
const PURPLE = '#a855f7';
const PANEL = '#0c0c11';
const BORDER = 'rgba(255,255,255,0.09)';

/** Rects (window pixels) that the stage points at: highlight rings, the cursor, cards. */
export const TARGETS = {
	link: { x: 12, y: Y0 + 80, w: 335, h: 46 },
	live: { x: 12, y: Y0 + 136, w: 335, h: 34 },
	transcript: { x: 8, y: Y0 + 384, w: 344, h: 336 },
	features: { x: 8, y: Y0 + 760, w: 344, h: 186 },
	simulator: { x: 8, y: Y0 + 850, w: 344, h: 40 },
	proposal: { x: 8, y: Y0 + 892, w: 344, h: 40 },
	objectives: { x: 380, y: Y0 + 14, w: 162, h: 32 },
	autopilot: { x: 552, y: Y0 + 14, w: 118, h: 32 },
	presentation: { x: 948, y: Y0 + 14, w: 196, h: 32 },
	client: { x: 1154, y: Y0 + 14, w: 148, h: 32 },
	clientForecast: { x: 1552, y: Y0 + 356, w: 352, h: 86 },
	questions: { x: 1552, y: Y0 + 454, w: 352, h: 86 },
	concierge: { x: 1738, y: Y0 + 852, w: 152, h: 44 },
	canvas: { x: 400, y: Y0 + 236, w: 730, h: 640 },
};

export const CLIENTS = ['All Docs', 'SpikedAI', 'Sales Methodology', 'Product Playbook'];

const path = {
	headphones: <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />,
	bot: <><rect x="4" y="8" width="16" height="12" rx="2" /><path d="M12 4v4M2 14h2M20 14h2M9 13v2M15 13v2" /></>,
	flask: <path d="M10 2v7.5L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9.5V2M8.5 2h7M7 16h10" />,
	bulb: <path d="M15 14c.2-1 .7-1.7 1.5-2.5A5 5 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4" />,
	note: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
	chevron: <path d="m6 9 6 6 6-6" />,
	send: <path d="m22 2-7 20-4-9-9-4zM22 2 11 13" />,
	user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
	globe: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" /></>,
	monitor: <><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></>,
	key: <><circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3" /></>,
	dollar: <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />,
	help: <><circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" /></>,
	trend: <path d="m22 7-8.5 8.5-5-5L2 17M16 7h6v6" />,
	grid: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></>,
	trash: <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />,
	sidebar: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18" /></>,
	laptop: <><rect x="4" y="4" width="16" height="11" rx="2" /><path d="M2 19h20" /></>,
	plus: <path d="M12 5v14M5 12h14" />,
	x: <path d="M18 6 6 18M6 6l12 12" />,
	loader: <path d="M21 12a9 9 0 1 1-6.2-8.56" />,
	stack: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3" /></>,
};
export const Ic = ({ name, size = 16, color = 'currentColor', stroke = 2, style }) =>
	path[name] ? (
		<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', flexShrink: 0, ...style }}>
			{path[name]}
		</svg>
	) : (
		<Icon name={name} size={size} color={color} stroke={stroke} style={style} />
	);

const abs = (r, extra) => ({ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, ...extra });
const rgba = (hex, a) => {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

/** A pill like the app's toolbar chips: tinted fill, coloured hairline. */
const Pill = ({ r, color, children, icon, style }) => (
	<div style={abs(r, { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 999, border: `1px solid ${rgba(color, 0.65)}`, background: rgba(color, 0.08), color, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', ...style })}>
		{icon && <Ic name={icon} size={13} />}
		{children}
	</div>
);

const SectionLabel = ({ y, icon, color, children, right }) => (
	<div style={{ position: 'absolute', left: 1552, top: y, width: 352, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 800, letterSpacing: '0.04em', color: C.text }}>
		<Ic name={icon} size={13} color={color} />
		{children}
		<div style={{ flex: 1, height: 1, background: BORDER }} />
		{right}
	</div>
);

/** Items with `at <= t`, newest last. */
const upTo = (list, t) => list.filter((x) => x.at <= t);
const typed = (text, t, at, cps = 38) => text.slice(0, Math.max(0, Math.floor((t - at) * cps)));
const clock = (s) => {
	if (s < 0) return '--:--:--';
	const v = Math.floor(s);
	return `00:${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
};

export const Dashboard = ({ t, st, meeting = MEETING }) => {
	const M = meeting;
	const f = t * 60;
	const pulse = (f % 60) / 60;
	return (
		<div style={{ position: 'absolute', left: 0, top: 0, width: WIN.w, height: WIN.h, borderRadius: 18, overflow: 'hidden', background: '#07070b', border: `1px solid ${C.line2}`, boxShadow: '0 60px 140px rgba(0,0,0,0.7)', fontFamily: FONT.sans, color: C.text }}>
			<BrowserBar />
			<Sidebar t={t} st={st} M={M} pulse={pulse} />
			<Center t={t} st={st} M={M} pulse={pulse} />
			<RightPanel t={t} st={st} M={M} />
			{/* floating buttons, as in the app */}
			<div style={abs(TARGETS.concierge, { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 999, background: RED, fontSize: 13.5, fontWeight: 700, boxShadow: `0 10px 30px rgba(239,68,68,${0.35 + 0.25 * (st.conciergeGlow ?? 0)}), 0 0 0 ${6 * (st.conciergeGlow ?? 0)}px rgba(239,68,68,0.25)` })}>
				<Ic name="bot" size={16} /> Spiked Concierge
			</div>
			<div style={abs({ x: 1764, y: Y0 + 918, w: 134, h: 46 }, { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 999, background: RED, fontSize: 15, fontWeight: 700, boxShadow: '0 10px 30px rgba(239,68,68,0.35)' })}>
				<Ic name="note" size={17} /> Ask Spiked
			</div>
		</div>
	);
};

export const BrowserBar = () => (
	<div style={{ position: 'absolute', left: 0, top: 0, width: WIN.w, height: Y0, background: '#141418', borderBottom: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center' }}>
		<div style={{ display: 'flex', gap: 8, marginLeft: 18 }}>
			{['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />)}
		</div>
		<div style={{ position: 'absolute', left: 760, width: 400, height: 28, borderRadius: 8, background: '#1f1f25', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 13.5, color: C.text2 }}>
			<Ic name="lock" size={12} /> app.spiked.ai
		</div>
	</div>
);

const Sidebar = ({ t, st, M, pulse }) => {
	const lines = upTo(M.lines, t).filter((l) => l.at >= (st.transcriptFrom ?? -Infinity)).slice(-6);
	const newest = lines[lines.length - 1];
	return (
		<div style={{ position: 'absolute', left: 0, top: Y0, width: 360, height: WIN.h - Y0, background: '#0a0a0e', borderRight: `1px solid ${BORDER}` }}>
			{/* brand */}
			<div style={{ position: 'absolute', left: 22, top: 16, width: 36, height: 36, borderRadius: 8, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20 }}>!</div>
			<div style={{ position: 'absolute', left: 72, top: 16, fontSize: 15, fontWeight: 800 }}>SpikedAI</div>
			<div style={{ position: 'absolute', left: 72, top: 37, fontSize: 11, color: '#fca5a5' }}>Corporate Intelligence Platform</div>
			<div style={{ position: 'absolute', left: 236, top: 24, padding: '2px 7px', borderRadius: 999, border: `1px solid ${BORDER}`, fontSize: 10.5, color: C.text2 }}>v2.1</div>
			<div style={{ position: 'absolute', left: 278, top: 18, width: 30, height: 30, borderRadius: 8, border: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.text2 }}><Ic name="sidebar" size={14} /></div>
			<div style={{ position: 'absolute', left: 0, right: 0, top: 66, height: 1, background: BORDER }} />

			<MeetingControls st={st} M={M} pulse={pulse} />
			<div style={{ position: 'absolute', left: 0, right: 0, top: 378, height: 1, background: BORDER }} />

			{/* live transcript */}
			<div style={{ position: 'absolute', left: 16, top: 392, right: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: 10.5, fontWeight: 800, letterSpacing: '0.12em', color: C.text2 }}>
				<span style={{ width: 7, height: 7, borderRadius: '50%', background: RED, boxShadow: `0 0 0 ${4 * pulse}px rgba(239,68,68,${0.5 * (1 - pulse)})` }} />
				LIVE TRANSCRIPT
				<span style={{ marginLeft: 'auto', fontFamily: FONT.mono, letterSpacing: 0, color: C.muted }}>{st.connect === 'idle' && !st.stealth ? '--:--:--' : clock(M.startClock + t)}</span>
			</div>
			<div style={{ position: 'absolute', left: 14, top: 414, width: 332, height: 300, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 10, maskImage: 'linear-gradient(to bottom, transparent, black 22%)' }}>
				{lines.map((l) => {
					const age = t - l.at;
					const grow = clamp01(age / 0.35);
					const p = M.people[l.who];
					return (
						<div key={l.at} style={{ maxHeight: l === newest ? 70 * grow : 70, opacity: l === newest ? grow : 1, overflow: 'hidden', flexShrink: 0 }}>
							<div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, fontWeight: 700, color: `hsl(${p.hue} 80% 70%)` }}>
								<div style={{ width: 18, height: 18, borderRadius: '50%', background: `hsl(${p.hue} 50% 35%)`, color: '#fff', fontSize: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{l.who[0]}</div>
								{l.who}
								<span style={{ color: C.muted, fontWeight: 500 }}>{p.role}</span>
							</div>
							<div style={{ marginTop: 3, marginLeft: 25, fontSize: 13, lineHeight: 1.35, color: '#e4e4e7' }}>{typed(l.text, t, l.at, 48)}</div>
						</div>
					);
				})}
			</div>

			{/* features */}
			<div style={{ position: 'absolute', left: 0, right: 0, top: 724, height: 1, background: BORDER }} />
			<div style={{ position: 'absolute', left: 16, top: 740, fontSize: 10.5, fontWeight: 700, letterSpacing: '0.14em', color: C.text2 }}>FEATURES</div>
			{[['stack', 'Meeting SetUp'], ['note', 'Live-Note'], ['flask', 'Deal Simulator'], ['bulb', 'Proposal Agent']].map(([i, l], k) => (
				<div key={l} style={{ position: 'absolute', left: 18, top: 770 + 42 * k, display: 'flex', alignItems: 'center', gap: 12, fontSize: 16.5, color: '#e4e4e7' }}>
					<Ic name={i} size={16} color={C.text2} /> {l}
				</div>
			))}
			<div style={{ position: 'absolute', left: 0, right: 0, top: 942, height: 1, background: BORDER }} />
			<div style={{ position: 'absolute', left: 14, top: 954, display: 'flex', alignItems: 'center', gap: 12, fontSize: 16.5, color: '#e4e4e7' }}>
				<div style={{ width: 30, height: 30, borderRadius: '50%', border: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="user" size={14} color={C.text2} /></div>
				Account <span style={{ color: C.muted }}>···</span>
			</div>
		</div>
	);
};

/**
 * Meeting link, Connect Twin, Knowledge Base, Colleague and Stealth Mode.
 * With no `st.connect` it draws the connected state the guide uses; the join
 * film drives the rest: `link` ('' = placeholder), `linkLogo`, `connect`
 * ('idle' | 'connecting' | 'live'), `liveK` (the red → green fill), `ripple`,
 * `kb` (-1 no docs, 0–1 vectorizing, 1 ready), `colleague` (1 summon, 2 summoned) and
 * `stealth` ('online' | 'inperson').
 */
const MeetingControls = ({ st, M, pulse }) => {
	const conn = st.connect;
	const liveK = conn === 'live' ? (st.liveK ?? 1) : 0;
	const live = conn === undefined || liveK > 0.5;
	const link = st.link ?? M.link;
	const kb = st.kb;
	const col = st.colleague ?? 0;
	const ripple = st.ripple ?? 0;
	return (
		<>
			<div style={{ position: 'absolute', left: 12, top: 80, width: 335, height: 44, borderRadius: 8, border: `1px solid ${st.linkFocus ? rgba(RED, 0.6) : BORDER}`, background: '#101015', display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', fontSize: 13.5, overflow: 'hidden', whiteSpace: 'nowrap' }}>
				{st.linkLogo ? (
					<Img src={staticFile(st.linkLogo)} style={{ width: 16, height: 16, objectFit: 'contain', transform: `scale(${st.linkLogoK ?? 1})` }} />
				) : (
					<Ic name="link" size={14} color={C.text2} />
				)}
				{link ? link : <span style={{ color: C.muted }}>Paste your meeting URL...</span>}
			</div>
			<div style={{ position: 'absolute', left: 12, top: 136, width: 270, height: 32, borderRadius: 7, background: RED, overflow: 'hidden', fontSize: 12.5, fontWeight: 700 }}>
				<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${liveK * 100}%`, background: 'linear-gradient(90deg,#10b981,#059669)', borderRadius: liveK < 1 ? '0 16px 16px 0' : 0 }} />
				<div style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
					{conn === 'connecting' ? (
						<><Ic name="loader" size={14} style={{ transform: `rotate(${pulse * 360}deg)` }} /> Connecting...</>
					) : (
						<><Ic name="video" size={14} /> {liveK > 0.5 ? 'Disconnect Twin' : 'Connect Twin'}</>
					)}
				</div>
			</div>
			<div style={{ position: 'absolute', left: 290, top: 140, width: 57, height: 24, borderRadius: 999, background: live ? rgba(GREEN, 0.14) : 'rgba(255,255,255,0.05)', border: `1px solid ${live ? rgba(GREEN, 0.6) : BORDER}`, color: live ? GREEN : C.text2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 10.5, fontWeight: 800, boxShadow: ripple > 0 && ripple < 1 ? `0 0 0 ${22 * ripple}px ${rgba(GREEN, 0.45 * (1 - ripple))}` : 'none' }}>
				<span style={{ width: 6, height: 6, borderRadius: '50%', background: live ? GREEN : C.muted, boxShadow: live ? `0 0 ${6 + 6 * pulse}px ${GREEN}` : 'none' }} /> {live ? 'LIVE' : 'IDLE'}
			</div>
			<div style={{ position: 'absolute', left: 12, top: 178, display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: C.text2 }}>
				<div style={{ width: 13, height: 13, borderRadius: 3, background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="check" size={10} stroke={3.5} /></div>
				Save meeting summary to Content Hub
			</div>
			{kb != null && kb < 0 ? (
				<div style={{ position: 'absolute', left: 12, top: 202, width: 335, height: 40, borderRadius: 8, border: `1px solid ${BORDER}`, background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', fontSize: 12, fontWeight: 600, color: C.text2 }}>
					<Ic name="user" size={12} /> General Persona Mode (No Docs)
				</div>
			) : kb == null || kb < 1 ? (
				<div style={{ position: 'absolute', left: 12, top: 202, width: 335, height: 40, borderRadius: 8, border: `1px solid ${rgba(PURPLE, 0.45)}`, background: rgba(PURPLE, 0.08), padding: '7px 12px' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#c084fc' }}>
						{kb == null ? <><Ic name="check" size={12} /> Knowledge Base ready (100%)</> : <><Ic name="loader" size={12} style={{ transform: `rotate(${pulse * 360}deg)` }} /> Vectorizing Knowledge Base ({Math.floor(kb * 100)}%)</>}
					</div>
					<div style={{ marginTop: 6, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
						<div style={{ width: `${(kb ?? 1) * 100}%`, height: '100%', background: `linear-gradient(90deg,#a855f7,#ec4899,#a855f7)`, backgroundSize: '200% 100%', backgroundPosition: `${pulse * 200}% 0` }} />
					</div>
				</div>
			) : (
				<div style={{ position: 'absolute', left: 12, top: 202, width: 335, height: 40, borderRadius: 8, border: `1px solid ${rgba(GREEN, 0.5)}`, background: rgba(GREEN, 0.08), padding: '7px 12px', boxShadow: `0 0 ${24 * (st.kbFlash ?? 0)}px ${rgba(GREEN, 0.5)}` }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#4ade80' }}><Ic name="check" size={12} stroke={3} /> Knowledge Base Ready</div>
					<div style={{ marginTop: 6, height: 3, borderRadius: 2, background: GREEN }} />
				</div>
			)}
			<div style={{ position: 'absolute', left: 12, top: 250, width: 335, height: 30, borderRadius: 8, background: col ? (col === 2 ? 'rgba(59,130,246,0.12)' : '#2563eb') : '#0e0e12', border: col === 2 ? '1px solid rgba(96,165,250,0.6)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, color: col ? (col === 2 ? '#93c5fd' : '#fff') : '#3f3f46', fontWeight: 600, boxShadow: col === 1 ? `0 0 ${10 + 8 * pulse}px rgba(59,130,246,0.45)` : 'none' }}>
				<Ic name="user" size={12} /> {col === 2 ? 'Return to Ambient Mode' : col ? 'Summon Colleague' : 'Connect Colleague'}
				{col === 1 && <span style={{ marginLeft: 6, padding: '0 5px', borderRadius: 4, border: '1px solid rgba(255,255,255,0.5)', fontSize: 10, fontFamily: FONT.mono }}>V</span>}
			</div>
			{conn !== undefined && live ? (
				<div style={{ position: 'absolute', left: 12, top: 288, width: 335, display: 'flex', flexDirection: 'column', gap: 8 }}>
					{[['mic', 'Mute Colleague', 'M'], ['monitor', 'Share Presentation', null]].map(([i, l, k]) => (
						<div key={l} style={{ height: 34, borderRadius: 8, border: `1px solid ${BORDER}`, background: '#101015', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 12, fontWeight: 600, color: '#d4d4d8' }}>
							<Ic name={i} size={12} /> {l}
							{k && <span style={{ padding: '0 5px', borderRadius: 4, border: `1px solid ${BORDER}`, fontSize: 10, fontFamily: FONT.mono, color: C.text2 }}>{k}</span>}
						</div>
					))}
				</div>
			) : (
				<div style={{ position: 'absolute', left: 12, top: 288, width: 335, height: 80, borderRadius: 8, border: `1px solid ${st.stealth ? rgba(RED, 0.6) : BORDER}`, padding: 10 }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700 }}>
						<div style={{ width: 22, height: 22, borderRadius: 6, border: `1px solid ${rgba(RED, 0.5)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: RED, transform: `scale(${st.stealth ? 1 + 0.1 * Math.sin(pulse * Math.PI * 2) : 1})` }}><Ic name={st.inPersonCard ? 'mic' : 'headphones'} size={12} /></div>
						{st.inPersonCard ? 'In-Person Mode' : 'Stealth Mode'}
						{st.stealth && (
							<span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.6)}`, color: GREEN, fontSize: 10, fontWeight: 800 }}>
								<span style={{ width: 5, height: 5, borderRadius: '50%', background: GREEN }} /> LIVE
							</span>
						)}
					</div>
					<div style={{ display: 'flex', gap: 4, marginTop: 10 }}>
						{(st.inPersonCard ? [['mic', 'In-Person', 'inperson']] : [['globe', 'Online', 'online'], ['mic', 'In-Person', 'inperson']]).map(([i, l, m]) => {
							const on = !st.stealth || st.stealth === m;
							return (
								<div key={l} style={{ flex: 1, height: 26, borderRadius: 4, background: on ? RED : rgba(RED, 0.18), color: on ? '#fff' : '#fca5a5', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 11.5, fontWeight: 700, boxShadow: st.stealth === m ? `0 0 ${12 + 8 * pulse}px ${rgba(RED, 0.6)}` : 'none' }}><Ic name={i} size={11} /> {l}</div>
							);
						})}
					</div>
				</div>
			)}
		</>
	);
};

const Center = ({ t, st, M, pulse }) => {
	const T = TARGETS;
	const obj = st.objectives ?? 0;
	const ap = st.autopilot ?? 0;
	const pres = st.presentation ?? 0;
	const open = st.clientOpen ?? 0;
	const answered = upTo(M.clientForecast, t).length;
	const idle = st.connect !== undefined && !(st.connect === 'live' && (st.liveK ?? 1) > 0.5) && !st.stealth;
	return (
		<>
			{/* toolbar */}
			<Pill r={T.objectives} color={obj > 0.5 ? GREEN : '#d4d4d8'} icon={obj > 0.5 ? 'target' : 'target'} style={{ background: obj > 0.5 ? rgba(GREEN, 0.12) : 'rgba(255,255,255,0.04)', border: `1px solid ${obj > 0.5 ? rgba(GREEN, 0.7) : BORDER}`, transform: `scale(${1 + 0.12 * Math.sin(Math.PI * clamp01((obj - 0.5) * 2))})` }}>
				{obj > 0.5 ? '3 meeting objectives' : 'No meeting objectives'}
			</Pill>
			<Pill r={T.autopilot} color={ap > 0.5 ? GREEN : RED} icon="zap" style={{ transform: `scale(${1 + 0.14 * Math.sin(Math.PI * ap)})`, boxShadow: ap > 0.5 ? `0 0 ${14 + 8 * pulse}px ${rgba(GREEN, 0.45)}` : 'none' }}>
				Autopilot {ap > 0.5 ? 'ON' : 'OFF'}
			</Pill>
			<Pill r={{ x: 680, y: T.objectives.y, w: 150, h: 32 }} color={RED} icon="plug">Integrations <span style={{ fontWeight: 800 }}>2 to fix</span></Pill>
			<Pill r={{ x: 840, y: T.objectives.y, w: 98, h: 32 }} color={GREEN} icon="bot">{st.colleagueLabel ?? 'Ruby'}</Pill>
			{/* opt-in (deck-handoff): `presentationLabel` replaces the file name, `presentationGlow` (0-1) lights the pill */}
			<Pill r={T.presentation} color={GREEN} icon="monitor" style={{ transform: `scale(${1 + 0.12 * Math.sin(Math.PI * pres)})`, ...(st.presentationGlow ? { background: rgba(GREEN, 0.08 + 0.2 * st.presentationGlow), boxShadow: `0 0 ${26 * st.presentationGlow}px ${rgba(GREEN, 0.6)}` } : null) }}>
				<span style={{ color: '#86efac' }}>Presentation</span> {st.presentationLabel ?? (pres > 0.5 ? 'SpikedAI Rollout.pdf' : 'test.pdf')}
			</Pill>
			<Pill r={T.client} color={GREEN} icon="users">
				<span style={{ maxWidth: 104, overflow: 'hidden', textOverflow: 'ellipsis' }}>{st.client ?? 'All Docs'}</span>
				<Ic name="chevron" size={12} />
			</Pill>
			<Pill r={{ x: 1312, y: T.objectives.y, w: 52, h: 32 }} color="#d4d4d8" style={{ border: `1px solid ${BORDER}`, background: 'transparent' }}><Ic name="user" size={13} /><Ic name="chevron" size={12} /></Pill>
			<Pill r={{ x: 1374, y: T.objectives.y, w: 142, h: 32 }} color={GREEN} icon="user">{st.userLabel ?? 'Priya Raman'} <Ic name="chevron" size={12} /></Pill>

			{/* ask bar on its red-tinted band */}
			<div style={{ position: 'absolute', left: 361, top: Y0 + 60, width: 1174, height: 92, background: 'linear-gradient(180deg, rgba(127,29,29,0.22), rgba(127,29,29,0.08))', borderTop: `1px solid ${rgba(RED, 0.18)}`, borderBottom: `1px solid ${rgba(RED, 0.18)}` }} />
			<div style={{ position: 'absolute', left: 394, top: Y0 + 74, width: 980, height: 62, borderRadius: 10, border: `1px solid ${rgba(RED, 0.35)}`, background: '#0b0a0f', display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', fontSize: 16, color: C.text2 }}>
				<Ic name="search" size={15} color={RED} /> Ask me anything verified from your documents...
				<div style={{ marginLeft: 'auto', width: 40, height: 40, borderRadius: '50%', background: rgba(RED, 0.15), display: 'flex', alignItems: 'center', justifyContent: 'center', color: RED }}><Ic name="mic" size={15} /></div>
			</div>
			<div style={{ position: 'absolute', left: 1386, top: Y0 + 80, width: 118, height: 50, borderRadius: 8, background: RED, display: 'flex', alignItems: 'center', gap: 0 }}>
				<div style={{ width: 42, display: 'flex', justifyContent: 'center' }}><Ic name="send" size={16} /></div>
				<div style={{ width: 36, height: '100%', background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="chevron" size={13} /></div>
				<div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}><Ic name="target" size={15} /></div>
			</div>

			{/* the live meeting card */}
			<div style={{ position: 'absolute', left: 400, top: Y0 + 176, width: 1100, height: 64, borderRadius: 12, border: `1px solid ${BORDER}`, background: PANEL, display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '5px 10px', borderRadius: 999, background: idle ? 'rgba(255,255,255,0.06)' : rgba(RED, 0.14), color: idle ? C.text2 : '#fca5a5', fontSize: 11.5, fontWeight: 800, letterSpacing: '0.08em' }}>
					<span style={{ width: 7, height: 7, borderRadius: '50%', background: idle ? C.muted : RED }} /> {idle ? 'IDLE' : st.stealth ? (st.inPersonCard ? 'IN PERSON' : 'STEALTH') : 'LIVE'}
				</div>
				<div style={{ fontSize: 16, fontWeight: 700, color: idle ? C.text2 : C.text }}>{idle ? 'No meeting connected' : M.title}</div>
				<div style={{ fontFamily: FONT.mono, fontSize: 14, color: C.text2 }}>{idle ? '--:--:--' : clock(M.startClock + t)}</div>
				<div style={{ marginLeft: 'auto', display: 'flex', opacity: idle ? 0 : 1 }}>
					{Object.entries(M.people).map(([n, p], i) => (
						<div key={n} style={{ width: 34, height: 34, marginLeft: i ? -8 : 0, borderRadius: '50%', border: '2px solid #0c0c11', background: `hsl(${p.hue} 50% 38%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{n[0]}</div>
					))}
				</div>
				<div style={{ fontSize: 13, color: C.text2, opacity: idle ? 0 : 1 }}>{answered} {answered === 1 ? 'question' : 'questions'} detected</div>
			</div>

			{/* an answer from earlier in the meeting */}
			{!st.noEarlier && <div style={{ position: 'absolute', left: 400, top: Y0 + 256, width: 730, borderRadius: 14, border: `1px solid ${BORDER}`, background: PANEL, padding: '18px 22px', opacity: st.canvasDim != null ? 1 - 0.75 * st.canvasDim : 1 }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: C.text2 }}>
					<span style={{ padding: '3px 9px', borderRadius: 999, background: rgba(GREEN, 0.12), color: GREEN, fontWeight: 700 }}>Verified answer</span>
					14 min in · Maya asked
				</div>
				<div style={{ marginTop: 10, fontSize: 17, fontWeight: 700 }}>"Where can we see your security documentation?"</div>
				<div style={{ marginTop: 8, fontSize: 14.5, lineHeight: 1.5, color: '#d4d4d8' }}>The security overview covers data handling, access controls and retention. Daniel can share it after the meeting, ahead of the security review.</div>
				<div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
					<span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 12, color: C.text2 }}><Ic name="file" size={12} /> Security Overview.pdf</span>
				</div>
			</div>}

			{/* the client dropdown */}
			{open > 0 && (
				<div style={{ position: 'absolute', left: T.client.x - 30, top: T.client.y + 40, width: 230, borderRadius: 12, border: `1px solid ${C.line2}`, background: '#111116', boxShadow: '0 30px 70px rgba(0,0,0,0.7)', padding: 6, opacity: open, transform: `translateY(${(1 - open) * -10}px)`, zIndex: 5 }}>
					<div style={{ padding: '6px 10px', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.12em', color: C.muted }}>CLIENT PROFILE</div>
					{CLIENTS.map((c, i) => {
						const on = c === 'SpikedAI' && (st.clientPick ?? 0) > 0;
						return (
							<div key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, background: on ? rgba(GREEN, 0.14 * st.clientPick) : 'transparent', fontSize: 13.5, fontWeight: 600 }}>
								<div style={{ width: 22, height: 22, borderRadius: '50%', background: i === 0 ? '#27272a' : `hsl(${[0, 150, 260, 30][i]} 50% 40%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800 }}>{i === 0 ? <Ic name="users" size={11} /> : c[0]}</div>
								{c}
								{on && <Ic name="check" size={14} color={GREEN} style={{ marginLeft: 'auto' }} />}
							</div>
						);
					})}
				</div>
			)}
		</>
	);
};

const Box = ({ y, h, children, style }) => (
	<div style={{ position: 'absolute', left: 1552, top: y, width: 352, height: h, borderRadius: 8, border: `1px solid ${BORDER}`, background: '#0b0b10', padding: '9px 12px', overflow: 'hidden', ...style }}>{children}</div>
);

const Fresh = ({ at, t, children, style }) => {
	const k = clamp01((t - at) / 0.3);
	return <div style={{ opacity: k, transform: `translateY(${(1 - k) * 6}px)`, ...style }}>{children}</div>;
};

const RightPanel = ({ t, st, M }) => {
	const kw = upTo(M.keywords, t);
	const uf = upTo(M.userForecast, t).slice(-2);
	const cf = upTo(M.clientForecast, t).slice(-2);
	const q = upTo(M.clientForecast, t).slice(-1)[0];
	const inf = interpolate(t, M.influence.map((p) => p[0]), M.influence.map((p) => p[1]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const filters = [
		[['grid', 'All', '#d4d4d8'], ['grid', 'Influence', INDIGO], ['key', 'Keywords', ORANGE], ['dollar', 'User Forecast', INDIGO]],
		[['users', 'Client Forecast', RED], ['help', 'Meeting Questions', GREEN], ['trend', 'Sentiment', INDIGO]],
		[['plug', 'Integrations', '#d4d4d8'], ['file', 'Sources', GREEN]],
	];
	const fq = (x) => (
		<Fresh key={x.at} at={x.at} t={t} style={{ fontSize: 12.5, lineHeight: 1.4, color: '#e4e4e7', display: 'flex', gap: 7, marginBottom: 5 }}>
			<span style={{ color: C.muted }}>›</span>{x.text}
		</Fresh>
	);
	return (
		<div style={{ position: 'absolute', left: 1536, top: Y0, width: 384, height: WIN.h - Y0, background: '#09090d', borderLeft: `1px solid ${BORDER}` }}>
			<div style={{ position: 'absolute', inset: 0, left: -1536, top: -Y0 }}>
				<div style={{ position: 'absolute', left: 1552, top: Y0 + 18, display: 'flex', alignItems: 'center', gap: 10, fontSize: 14.5, fontWeight: 800 }}>
					<div style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="sparkles" size={13} /></div>
					Intelli-Assist
				</div>
				<div style={{ position: 'absolute', left: 1762, top: Y0 + 18, padding: '4px 12px', borderRadius: 999, border: `1px solid ${rgba(GREEN, 0.45)}`, color: GREEN, fontSize: 11.5, display: 'flex', gap: 5, alignItems: 'center' }}><Ic name="eye" size={11} /> Visual</div>
				{filters.map((row, r) => (
					<div key={r} style={{ position: 'absolute', left: 1552, top: Y0 + 60 + r * 30, display: 'flex', gap: 5 }}>
						{row.map(([i, l, c]) => (
							<div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 7, border: `1px solid ${l === (st.rightTab ?? 'All') ? '#71717a' : rgba(c, 0.5)}`, background: l === (st.rightTab ?? 'All') ? '#27272a' : 'transparent', color: c, fontSize: 11 }}>
								<Ic name={i} size={10} /> {l}
							</div>
						))}
					</div>
				))}
				<div style={{ position: 'absolute', left: 1536, width: 384, top: Y0 + 156, height: 1, background: BORDER }} />

				<SectionLabel y={Y0 + 170} icon="key" color={ORANGE} right={<span style={{ fontSize: 10.5, color: C.muted, border: `1px solid ${BORDER}`, borderRadius: 999, padding: '2px 8px', fontWeight: 500 }}>Clear</span>}>KEYWORDS</SectionLabel>
				<Box y={Y0 + 190} h={64} style={{ display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: 6 }}>
					{kw.map((k) => (
						<Fresh key={k.text} at={k.at} t={t} style={{ padding: '3px 9px', borderRadius: 999, background: rgba(ORANGE, 0.1), border: `1px solid ${rgba(ORANGE, 0.5)}`, color: '#fcd34d', fontSize: 11.5, fontWeight: 600 }}>{k.text}</Fresh>
					))}
				</Box>
				<SectionLabel y={Y0 + 266} icon="dollar" color={INDIGO}>USER FORECAST</SectionLabel>
				<Box y={Y0 + 286} h={58}>{uf.map(fq)}</Box>
				<SectionLabel y={Y0 + 356} icon="users" color={RED}>CLIENT FORECAST</SectionLabel>
				<Box y={Y0 + 376} h={58}>{cf.map(fq)}</Box>
				<SectionLabel y={Y0 + 446} icon="help" color={GREEN}>MEETING QUESTIONS</SectionLabel>
				<Box y={Y0 + 466} h={66} style={{ background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(96,165,250,0.4)' }}>
					{q && (
						<Fresh key={q.at} at={q.at} t={t}>
							<div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, fontWeight: 800, color: BLUE, letterSpacing: '0.08em' }}>
								<span style={{ width: 6, height: 6, borderRadius: '50%', background: BLUE }} /> DETECTED · {(M.asker ?? 'Maya').toUpperCase()}
							</div>
							<div style={{ marginTop: 5, fontSize: 13, fontWeight: 600 }}>{q.text}</div>
						</Fresh>
					)}
				</Box>

				{/* revenue influence */}
				<div style={{ position: 'absolute', left: 1552, top: Y0 + 548, width: 352, height: 200, borderRadius: 12, border: `1px solid ${BORDER}`, background: '#0b0b10' }}>
					<div style={{ position: 'absolute', left: 16, top: 14, display: 'flex', alignItems: 'center', gap: 8, fontSize: 16.5, fontWeight: 600 }}><Ic name="sparkles" size={13} color={INDIGO} /> Revenue Influence</div>
					<div style={{ position: 'absolute', left: 14, top: 50, width: 324, height: 136, borderRadius: 10, border: `1px solid ${BORDER}`, padding: 12 }}>
						<div style={{ width: 196, fontSize: 12.5, lineHeight: 1.45, color: '#d4d4d8' }}>{M.influenceNote ?? 'Maya is engaged on rollout and integrations. The security review is the open item.'}</div>
						<div style={{ position: 'absolute', right: 12, top: 12, width: 82, height: 56, borderRadius: 8, background: '#000', border: `1px solid ${BORDER}`, textAlign: 'right', padding: '6px 9px' }}>
							<div style={{ fontSize: 9, color: C.text2, letterSpacing: '0.1em' }}>LIVE</div>
							<div style={{ fontSize: 19, fontWeight: 800, color: GREEN, fontVariantNumeric: 'tabular-nums' }}>{inf.toFixed(1)}/10</div>
						</div>
						<div style={{ position: 'absolute', left: 12, right: 12, bottom: 12, display: 'flex', gap: 3, alignItems: 'flex-end', height: 30 }}>
							{Array.from({ length: 30 }).map((_, i) => {
								const v = 0.3 + 0.55 * clamp01((i / 29) * (inf / 8)) + 0.12 * Math.sin(i * 1.7 + t * 2);
								return <div key={i} style={{ flex: 1, height: `${Math.min(100, v * 100)}%`, borderRadius: 2, background: i > 29 * clamp01((t + 20) / 80) ? '#27272a' : rgba(INDIGO, 0.8) }} />;
							})}
						</div>
					</div>
				</div>

				{/* sentiment */}
				<div style={{ position: 'absolute', left: 1552, top: Y0 + 762, width: 352, height: 260, borderRadius: 12, border: `1px solid ${BORDER}`, background: '#0b0b10' }}>
					<div style={{ position: 'absolute', left: 16, top: 14, display: 'flex', alignItems: 'center', gap: 8, fontSize: 16.5, fontWeight: 600 }}><Ic name="trend" size={13} color={INDIGO} /> Sentiment</div>
					<div style={{ position: 'absolute', left: 14, top: 48, padding: '4px 10px', borderRadius: 999, border: `1px solid ${BORDER}`, fontSize: 11, color: C.text2, display: 'flex', gap: 5, alignItems: 'center' }}><Ic name="refresh" size={10} /> Reset Sentiment</div>
					<div style={{ position: 'absolute', left: 16, top: 84, fontSize: 13, fontWeight: 700 }}>Participant Sentiments</div>
					{Object.entries(M.people).map(([n, p], i) => {
						const v = [0.74, 0.69, 0.58][i] + 0.06 * Math.sin(t * 0.7 + i * 2) + (i === 2 ? 0.2 * clamp01(t / 50) : 0);
						return (
							<div key={n} style={{ position: 'absolute', left: 16, top: 110 + i * 26, width: 200, display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: C.text2 }}>
								<span style={{ width: 44 }}>{n}</span>
								<div style={{ flex: 1, height: 6, borderRadius: 3, background: '#27272a' }}>
									<div style={{ width: `${v * 100}%`, height: '100%', borderRadius: 3, background: v > 0.7 ? GREEN : ORANGE }} />
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
};

/** The objectives sheet (Account → Digital Colleague), scrolled from Presentation down to Meeting Objectives. */
export const ObjectivesSheet = ({ t, open, tab, scroll, goals, list }) => {
	const r = { x: 400, y: Y0 + 236, w: 730, h: 640 };
	const items = ['Profile', 'Calendar', 'Digital Colleague', 'Integrations', 'Knowledge', 'Billing'];
	return (
		<div style={abs(r, { borderRadius: 16, border: `1px solid ${C.line2}`, background: '#0b0b10', boxShadow: '0 40px 100px rgba(0,0,0,0.75)', overflow: 'hidden', opacity: open, transform: `translateY(${(1 - open) * 30}px) scale(${0.97 + 0.03 * open})`, fontFamily: FONT.sans })}>
			<div style={{ height: 52, borderBottom: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', fontSize: 14, color: C.text2 }}>
				<Ic name="user" size={14} /> Account <span style={{ color: C.muted }}>›</span> <span style={{ color: C.text, fontWeight: 600 }}>{tab > 0.5 ? 'Digital Colleague' : 'Profile'}</span>
			</div>
			<div style={{ position: 'absolute', left: 0, top: 52, bottom: 0, width: 190, borderRight: `1px solid ${BORDER}`, padding: '12px 8px' }}>
				{items.map((it) => {
					const on = it === 'Digital Colleague' ? tab : it === 'Profile' ? 1 - tab : 0;
					return (
						<div key={it} style={{ padding: '9px 12px', marginBottom: 2, borderRadius: 8, fontSize: 14, background: `rgba(239,68,68,${0.14 * on})`, color: on > 0.5 ? '#fca5a5' : C.text2, fontWeight: on > 0.5 ? 700 : 500, boxShadow: it === 'Digital Colleague' && tab > 0 && tab < 1 ? `0 0 0 2px rgba(239,68,68,${tab})` : 'none' }}>{it}</div>
					);
				})}
			</div>
			<div style={{ position: 'absolute', left: 190, top: 52, right: 0, bottom: 0, overflow: 'hidden', opacity: tab }}>
				<div style={{ padding: '22px 26px', transform: `translateY(${-300 * scroll}px)` }}>
					<div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', color: RED }}>COLLEAGUE</div>
					<div style={{ marginTop: 6, fontSize: 24, fontWeight: 800 }}>Digital Colleague</div>
					<div style={{ marginTop: 6, fontSize: 13.5, color: C.text2, lineHeight: 1.45 }}>Configure the live Spiked Colleague that joins your meetings: its look, identity, conversational pacing, and branding.</div>
					<div style={{ marginTop: 18, borderRadius: 12, border: `1px solid ${BORDER}`, padding: 16 }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, fontWeight: 700 }}><Ic name="monitor" size={15} color={RED} /> Presentation</div>
						<div style={{ marginTop: 12, height: 88, borderRadius: 10, border: `1px dashed ${C.line2}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 13, fontWeight: 600 }}>
							<Ic name="cloud" size={16} color={C.text2} /> Upload a presentation
							<span style={{ fontSize: 11, color: C.muted, fontWeight: 400 }}>PDF up to 55 pages, or a PNG, JPEG, or WebP image. 50 MB max.</span>
						</div>
					</div>
					<div style={{ marginTop: 16, borderRadius: 12, border: `1px solid ${BORDER}`, padding: 16, height: 120, color: C.muted, fontSize: 13 }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, fontWeight: 700, color: C.text }}><Ic name="user" size={15} color={RED} /> Identity &amp; pacing</div>
						<div style={{ marginTop: 10 }}>Voice, greeting, and how often your Colleague speaks up.</div>
					</div>
					<div style={{ marginTop: 16, borderRadius: 12, border: `1px solid ${rgba(RED, 0.35 + 0.4 * goals)}`, padding: 16, boxShadow: `0 0 ${30 * goals}px rgba(239,68,68,0.18)` }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, fontWeight: 700 }}><Ic name="target" size={15} color={RED} /> Meeting Objectives</div>
						<div style={{ marginTop: 4, fontSize: 12.5, color: C.text2 }}>Goals for this meeting, with a category and any variables.</div>
						{list.map((g, i) => {
							const k = clamp01(goals * 3.2 - i * 0.9);
							return (
								<div key={g.goal} style={{ marginTop: 10, padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: `1px solid ${BORDER}`, opacity: k, transform: `translateX(${(1 - k) * 24}px)`, display: 'flex', alignItems: 'center', gap: 10 }}>
									<div style={{ width: 18, height: 18, borderRadius: 5, border: `1.5px solid ${GREEN}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="check" size={11} color={GREEN} stroke={3} /></div>
									<div style={{ fontSize: 14, fontWeight: 700, flex: 1 }}>{g.goal}</div>
									<span style={{ padding: '3px 8px', borderRadius: 999, background: rgba(INDIGO, 0.14), color: '#a5b4fc', fontSize: 11, fontWeight: 700 }}>{g.category}</span>
									{g.vars.map((v) => (
										<span key={v} style={{ padding: '3px 8px', borderRadius: 6, border: `1px solid ${BORDER}`, color: C.text2, fontSize: 11, fontFamily: FONT.mono }}>{v}</span>
									))}
								</div>
							);
						})}
					</div>
				</div>
			</div>
		</div>
	);
};

/** Autopilot's answer card, building itself in the canvas. */
export const AutopilotCard = ({ t, at, card }) => {
	const k = clamp01((t - at) / 0.4);
	const r = { x: 400, y: Y0 + 256, w: 730, h: 0 };
	const body = card.body.slice(0, Math.max(0, Math.floor((t - at - 0.9) * 70)));
	const src = clamp01((t - at - 3.2) / 0.4);
	return (
		<div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, borderRadius: 16, border: `1px solid ${rgba(GREEN, 0.5)}`, background: '#0b0d0c', boxShadow: `0 40px 100px rgba(0,0,0,0.7), 0 0 50px ${rgba(GREEN, 0.15)}`, padding: '20px 24px', opacity: k, transform: `translateY(${(1 - k) * 24}px) scale(${0.96 + 0.04 * k})`, fontFamily: FONT.sans }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
				<div style={{ width: 34, height: 34, borderRadius: 9, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="bot" size={18} /></div>
				<div>
					<div style={{ fontSize: 15, fontWeight: 800 }}>Ruby</div>
					<div style={{ fontSize: 11.5, color: C.text2 }}>Digital Colleague</div>
				</div>
				<span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '5px 11px', borderRadius: 999, background: rgba(GREEN, 0.12), border: `1px solid ${rgba(GREEN, 0.5)}`, color: GREEN, fontSize: 12, fontWeight: 700 }}><Ic name="zap" size={12} /> Autopilot · answered live</span>
			</div>
			<div style={{ marginTop: 14, padding: '10px 14px', borderLeft: `3px solid ${BLUE}`, background: 'rgba(96,165,250,0.08)', borderRadius: 6 }}>
				<div style={{ fontSize: 11.5, color: BLUE, fontWeight: 700 }}>{card.asked}</div>
				<div style={{ marginTop: 3, fontSize: 16.5, fontWeight: 700 }}>"{card.quote}"</div>
			</div>
			<div style={{ marginTop: 12, minHeight: 72, fontSize: 16, lineHeight: 1.5, color: '#e4e4e7' }}>{body}</div>
			<div style={{ marginTop: 10, display: 'flex', gap: 8, opacity: src, transform: `translateY(${(1 - src) * 8}px)` }}>
				{card.sources.map((s) => (
					<span key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 12, color: C.text2 }}><Ic name="file" size={12} /> {s}</span>
				))}
			</div>
		</div>
	);
};

export { Y0, GREEN, RED, BORDER, rgba };
