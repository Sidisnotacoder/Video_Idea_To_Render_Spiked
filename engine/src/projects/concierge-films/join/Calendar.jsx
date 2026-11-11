import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { clamp01 } from '../../../core/anim.js';
import { BORDER, BrowserBar, GREEN, Ic, RED, WIN, Y0, rgba } from '../../../core/kit/Dashboard.jsx';

/**
 * The Calendar page (Account › Calendar), rebuilt: connected Google Calendar
 * (Beta), the three Auto-Join Preferences, "How the agent joins" with a clock,
 * and the week of meetings. `st`: `drop` 0–1 (events fall in), `toggles`
 * [0–1 ×3], `auto` 0–1 (external meetings turn red), `pop` (the event
 * popover), `invite` 0–1 (the red sweep), `joined` 0–1, `minutes` past 1:55.
 * Window pixels, laid out like the dashboard (1920×1044).
 */
const BRAND = '#ef1820';
const GRID = { x: 470, y: 512, col: 282, row: 64, top: 9 };
const ev = (day, h, dur) => ({ x: GRID.x + day * GRID.col + 6, y: GRID.y + (h - GRID.top) * GRID.row + 2, w: GRID.col - 12, h: dur * GRID.row - 4 });

const EVENTS = [
	{ day: 0, h: 10, dur: 1, title: 'Team standup', kind: 'internal' },
	{ day: 0, h: 14, dur: 1, title: 'Discovery call', kind: 'external' },
	{ day: 1, h: 11, dur: 1.5, title: 'Product sync', kind: 'internal' },
	{ day: 2, h: 9.5, dur: 1, title: 'Onboarding · Client', kind: 'external' },
	{ day: 2, h: 15, dur: 1, title: 'Pipeline review', kind: 'internal' },
	{ day: 3, h: 14, dur: 1, title: 'Pilot review', kind: 'target' },
	{ day: 4, h: 11, dur: 1, title: 'Renewal call', kind: 'external' },
];

const PREFS = [
	['Auto-record all meetings', 'Joins every meeting with a valid video link (Google Meet, Zoom, MS Teams, etc.)'],
	['Auto-join external meetings', 'Joins meetings with guests from outside your team'],
	['Only join confirmed meetings', 'Skips invitations nobody has accepted yet'],
];

export const CAL_TARGETS = {
	prefs: { x: 820, y: Y0 + 126, w: 560, h: 250 },
	toggle: (i) => ({ x: 1330, y: Y0 + 126 + 56 + i * 62 + 12, w: 46, h: 26 }),
	event: ev(3, 14, 1),
	invite: { x: 1016, y: 888, w: 268, h: 38 },
	clock: { x: 1400, y: Y0 + 126, w: 480, h: 250 },
};

const Toggle = ({ r, k }) => (
	<div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 999, background: k > 0.5 ? BRAND : '#3f3f46', transition: 'none', boxShadow: k > 0 && k < 1 ? `0 0 0 ${6 * Math.sin(k * Math.PI)}px ${rgba(RED, 0.3)}` : 'none' }}>
		<div style={{ position: 'absolute', top: 3, left: 3 + (r.w - r.h) * k, width: r.h - 6, height: r.h - 6, borderRadius: '50%', background: '#fff', transform: `scaleX(${1 + 0.35 * Math.sin(k * Math.PI)})` }} />
	</div>
);

const Clock = ({ minutes, cx, cy, r, blur }) => {
	const total = 13 * 60 + 55 + minutes;
	const mA = ((total % 60) / 60) * 360;
	const hA = (((total / 60) % 12) / 12) * 360;
	return (
		<svg style={{ position: 'absolute', left: cx - r, top: cy - r, overflow: 'visible' }} width={r * 2} height={r * 2}>
			<circle cx={r} cy={r} r={r - 2} fill="#0d0d12" stroke={C.line2} strokeWidth="2" />
			{Array.from({ length: 12 }).map((_, i) => {
				const a = (i / 12) * Math.PI * 2;
				return <line key={i} x1={r + Math.sin(a) * (r - 10)} y1={r - Math.cos(a) * (r - 10)} x2={r + Math.sin(a) * (r - 4)} y2={r - Math.cos(a) * (r - 4)} stroke={i % 3 ? C.muted : C.text2} strokeWidth={i % 3 ? 1.5 : 2.5} />;
			})}
			{blur > 0 && [0.06, 0.12, 0.18].map((d) => <line key={d} x1={r} y1={r} x2={r + Math.sin(((mA - d * 160 * blur) * Math.PI) / 180) * (r - 14)} y2={r - Math.cos(((mA - d * 160 * blur) * Math.PI) / 180) * (r - 14)} stroke={RED} strokeWidth="3" strokeLinecap="round" opacity={0.25 - d} />)}
			<line x1={r} y1={r} x2={r + Math.sin((hA * Math.PI) / 180) * (r * 0.5)} y2={r - Math.cos((hA * Math.PI) / 180) * (r * 0.5)} stroke="#fff" strokeWidth="5" strokeLinecap="round" />
			<line x1={r} y1={r} x2={r + Math.sin((mA * Math.PI) / 180) * (r - 14)} y2={r - Math.cos((mA * Math.PI) / 180) * (r - 14)} stroke={RED} strokeWidth="3" strokeLinecap="round" />
			<circle cx={r} cy={r} r="5" fill={RED} />
		</svg>
	);
};

export const CalendarPage = ({ t, st, pulse }) => {
	const T = CAL_TARGETS;
	const mins = st.minutes ?? 0;
	const hh = Math.floor(mins) >= 5 ? '2:00' : `1:${String(55 + Math.floor(mins)).padStart(2, '0')}`;
	return (
		<div style={{ position: 'absolute', left: 0, top: 0, width: WIN.w, height: WIN.h, borderRadius: 18, overflow: 'hidden', background: '#07070b', border: `1px solid ${C.line2}`, boxShadow: '0 60px 140px rgba(0,0,0,0.7)', fontFamily: FONT.sans, color: C.text }}>
			<BrowserBar />
			{/* account sidebar */}
			<div style={{ position: 'absolute', left: 0, top: Y0, width: 360, height: WIN.h - Y0, background: '#0a0a0e', borderRight: `1px solid ${BORDER}` }}>
				<div style={{ position: 'absolute', left: 22, top: 16, width: 36, height: 36, borderRadius: 8, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20 }}>!</div>
				<div style={{ position: 'absolute', left: 72, top: 16, fontSize: 15, fontWeight: 800 }}>SpikedAI</div>
				<div style={{ position: 'absolute', left: 72, top: 37, fontSize: 11, color: '#fca5a5' }}>Corporate Intelligence Platform</div>
				<div style={{ position: 'absolute', left: 0, right: 0, top: 66, height: 1, background: BORDER }} />
				<div style={{ position: 'absolute', left: 16, top: 84, fontSize: 10.5, fontWeight: 700, letterSpacing: '0.14em', color: C.text2 }}>ACCOUNT</div>
				{[['grid', 'Dashboard'], ['user', 'User Profile'], ['bot', 'Digital Colleague'], ['key', 'Settings'], ['calendar', 'Calendar'], ['headphones', 'In-Person'], ['gauge', 'Usage'], ['help', 'Support'], ['learn', 'Tutorial']].map(([i, l], k) => {
					const on = l === 'Calendar';
					return (
						<div key={l} style={{ position: 'absolute', left: 10, width: 340, top: 108 + k * 46, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px', fontSize: 15, background: on ? rgba(RED, 0.14) : 'transparent', color: on ? '#fca5a5' : '#d4d4d8', fontWeight: on ? 700 : 500 }}>
							<Ic name={i} size={15} color={on ? RED : C.text2} /> {l}
						</div>
					);
				})}
			</div>

			{/* header */}
			<Img src={staticFile('logos/google-calendar.svg')} style={{ position: 'absolute', left: 400, top: Y0 + 26, width: 44, height: 44 }} />
			<div style={{ position: 'absolute', left: 458, top: Y0 + 22, display: 'flex', alignItems: 'center', gap: 12 }}>
				<span style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em' }}>Google Calendar</span>
				<span style={{ padding: '3px 10px', borderRadius: 999, background: rgba('#a855f7', 0.16), border: `1px solid ${rgba('#a855f7', 0.5)}`, color: '#d8b4fe', fontSize: 12, fontWeight: 700 }}>Beta</span>
			</div>
			<div style={{ position: 'absolute', left: 458, top: Y0 + 64, fontSize: 14, color: C.text2 }}>Sync your schedule to automate meeting insights and note-taking.</div>

			{/* connected */}
			<div style={{ position: 'absolute', left: 400, top: Y0 + 126, width: 400, height: 250, borderRadius: 14, border: `1px solid ${BORDER}`, background: '#0b0b10', padding: 20 }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
					<div style={{ width: 34, height: 34, borderRadius: '50%', background: rgba(GREEN, 0.15), display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="check" size={17} color={GREEN} stroke={3} /></div>
					<span style={{ fontSize: 18, fontWeight: 800 }}>Calendar Connected</span>
				</div>
				<div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: C.text2 }}>
					<span style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN }} /> Status: Connected
				</div>
				<div style={{ marginTop: 8, fontSize: 13.5, color: C.text2 }}>Google account · Priya Raman</div>
				<div style={{ position: 'absolute', left: 20, bottom: 20, height: 36, padding: '0 16px', borderRadius: 9, border: `1px solid ${rgba(RED, 0.5)}`, color: '#fca5a5', display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 600 }}>Disconnect Calendar</div>
			</div>

			{/* auto-join preferences */}
			<div style={{ position: 'absolute', left: T.prefs.x, top: T.prefs.y, width: T.prefs.w, height: T.prefs.h, borderRadius: 14, border: `1px solid ${BORDER}`, background: '#0b0b10' }}>
				<div style={{ position: 'absolute', left: 20, top: 18, display: 'flex', alignItems: 'center', gap: 9, fontSize: 16, fontWeight: 800 }}><Ic name="zap" size={15} color={RED} /> Auto-Join Preferences</div>
				{PREFS.map(([l, d], i) => (
					<div key={l} style={{ position: 'absolute', left: 20, right: 90, top: 56 + i * 62 + 6 }}>
						<div style={{ fontSize: 14, fontWeight: 700, color: (st.toggles?.[i] ?? 0) > 0.5 ? C.text : '#d4d4d8' }}>{l}</div>
						<div style={{ marginTop: 3, fontSize: 12, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d}</div>
					</div>
				))}
			</div>
			{PREFS.map((_, i) => <Toggle key={i} r={T.toggle(i)} k={st.toggles?.[i] ?? 0} />)}

			{/* how the agent joins */}
			<div style={{ position: 'absolute', left: T.clock.x, top: T.clock.y, width: T.clock.w, height: T.clock.h, borderRadius: 14, border: `1px solid ${rgba('#3b82f6', 0.35)}`, background: 'rgba(37,99,235,0.07)', padding: 20 }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 16, fontWeight: 800 }}><Ic name="help" size={15} color="#60a5fa" /> How the agent joins</div>
				<div style={{ marginTop: 12, width: 250, fontSize: 13.5, lineHeight: 1.5, color: '#d4d4d8' }}>Spiked waits for your meeting to actually start before joining.</div>
				<div style={{ position: 'absolute', left: 20, bottom: 20, fontSize: 12.5, color: C.text2 }}>
					Next: <span style={{ color: C.text, fontWeight: 700 }}>Pilot review</span>
					<div style={{ marginTop: 4, fontFamily: FONT.mono, fontSize: 22, color: mins >= 5 ? '#4ade80' : C.text }}>{hh} PM</div>
				</div>
			</div>
			<Clock minutes={mins} cx={T.clock.x + T.clock.w - 96} cy={T.clock.y + 136} r={74} blur={st.ff ?? 0} />

			{/* meetings */}
			<div style={{ position: 'absolute', left: 400, top: Y0 + 402, right: 40, display: 'flex', alignItems: 'center', gap: 18 }}>
				<span style={{ fontSize: 20, fontWeight: 800 }}>Meetings</span>
				<span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: C.text2 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: BRAND }} /> Agent Joining</span>
				<span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: C.text2 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: '#3f3f46' }} /> Not Joining</span>
				<div style={{ marginLeft: 'auto', display: 'flex', gap: 4, padding: 3, borderRadius: 9, border: `1px solid ${BORDER}` }}>
					{['Month', 'Week', 'Day', 'List'].map((v) => (
						<span key={v} style={{ padding: '4px 12px', borderRadius: 7, fontSize: 12.5, fontWeight: 600, background: v === 'Week' ? '#27272a' : 'transparent', color: v === 'Week' ? C.text : C.text2 }}>{v}</span>
					))}
				</div>
				<span style={{ padding: '6px 14px', borderRadius: 9, border: `1px solid ${BORDER}`, fontSize: 12.5, fontWeight: 600 }}>Today</span>
			</div>
			<div style={{ position: 'absolute', left: GRID.x, top: GRID.y - 26, display: 'flex' }}>
				{['MON 26', 'TUE 27', 'WED 28', 'THU 29', 'FRI 30'].map((d, i) => (
					<div key={d} style={{ width: GRID.col, textAlign: 'center', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.1em', color: i === 3 ? '#fca5a5' : C.text2 }}>{d}</div>
				))}
			</div>
			{Array.from({ length: 8 }).map((_, i) => (
				<React.Fragment key={i}>
					<div style={{ position: 'absolute', left: 400, top: GRID.y + i * GRID.row - 7, width: 60, textAlign: 'right', fontSize: 11, color: C.muted }}>{((GRID.top + i - 1) % 12) + 1} {GRID.top + i < 12 ? 'AM' : 'PM'}</div>
					<div style={{ position: 'absolute', left: GRID.x, top: GRID.y + i * GRID.row, width: GRID.col * 5, height: 1, background: BORDER }} />
				</React.Fragment>
			))}
			{Array.from({ length: 6 }).map((_, i) => (
				<div key={i} style={{ position: 'absolute', left: GRID.x + i * GRID.col, top: GRID.y, width: 1, height: GRID.row * 8, background: BORDER }} />
			))}
			{EVENTS.map((e, i) => {
				const r = ev(e.day, e.h, e.dur);
				const drop = clamp01((st.drop ?? 1) * 1.6 - i * 0.1);
				const red = e.kind === 'external' ? st.auto ?? 0 : e.kind === 'target' ? st.invite ?? 0 : 0;
				const joined = e.kind === 'target' && (st.joined ?? 0) > 0;
				const badge = red > 0.95 ? (joined ? 'Spiked Joined' : 'SpikedAI Joining') : null;
				const bounce = drop < 1 ? -60 * (1 - drop) ** 2 : 0;
				return (
					<div key={e.title} style={{ position: 'absolute', left: r.x, top: r.y + bounce, width: r.w, height: r.h, borderRadius: 9, overflow: 'hidden', background: '#18181d', border: `1px solid ${red > 0.5 ? rgba(BRAND, 0.9) : '#33333a'}`, opacity: drop, boxShadow: e.kind === 'target' && red > 0 ? `0 0 ${24 + 10 * pulse}px ${rgba(BRAND, 0.45)}` : 'none' }}>
						<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${red * 100}%`, background: joined ? rgba(GREEN, 0.22) : rgba(BRAND, 0.85) }} />
						<div style={{ position: 'relative', padding: '7px 11px', fontSize: 13, fontWeight: 700, color: '#fff' }}>
							{e.title}
							<div style={{ fontSize: 11, fontWeight: 500, color: red > 0.5 ? '#fee2e2' : C.text2, marginTop: 1 }}>{`${Math.floor(e.h) > 12 ? Math.floor(e.h) - 12 : Math.floor(e.h)}:${e.h % 1 ? '30' : '00'} ${e.h >= 12 ? 'PM' : 'AM'}`}</div>
						</div>
						{badge && (
							<div style={{ position: 'absolute', right: 8, top: 8, display: 'flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 999, background: joined ? GREEN : '#fff', color: joined ? '#052e16' : BRAND, fontSize: 10.5, fontWeight: 800, transform: `scale(${joined ? 1 + 0.15 * Math.sin(Math.PI * clamp01(st.joined * 1.4)) : 1 + 0.06 * Math.sin(pulse * Math.PI * 2)})` }}>
								{!joined && <span style={{ width: 6, height: 6, borderRadius: '50%', background: BRAND, opacity: 0.4 + 0.6 * pulse }} />}
								{joined && <Ic name="check" size={10} stroke={3.5} />}
								{badge}
							</div>
						)}
					</div>
				);
			})}

			{/* the event popover */}
			{(st.pop ?? 0) > 0 && (
				<div style={{ position: 'absolute', left: 1000, top: 770, width: 300, height: 170, borderRadius: 14, background: '#141419', border: `1px solid ${C.line2}`, boxShadow: '0 30px 80px rgba(0,0,0,0.75)', padding: '16px 16px', opacity: st.pop, transform: `translateX(${(1 - st.pop) * 16}px) scale(${0.96 + 0.04 * st.pop})`, transformOrigin: '100% 50%' }}>
					<div style={{ fontSize: 16, fontWeight: 800 }}>Pilot review</div>
					<div style={{ marginTop: 4, fontSize: 12.5, color: C.text2 }}>Thu, Oct 29 · 2:00 – 3:00 PM</div>
					<div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: C.text2 }}>
						<Img src={staticFile('logos/googlemeet.svg')} style={{ width: 16, height: 16 }} /> Google Meet
					</div>
					<div style={{ position: 'absolute', left: T.invite.x - 1000, top: T.invite.y - 770, width: T.invite.w, height: T.invite.h, borderRadius: 9, background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, fontSize: 13.5, fontWeight: 700 }}>
						<Ic name="plus" size={13} stroke={3} /> Invite SpikedAI
					</div>
				</div>
			)}
		</div>
	);
};
