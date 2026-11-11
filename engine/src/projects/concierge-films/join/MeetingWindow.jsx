import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { SPRING, clamp01, ease, sp } from '../../../core/anim.js';
import { BORDER, GREEN, Ic, RED, rgba } from '../../../core/kit/Dashboard.jsx';

/**
 * The meeting itself, as a picture-in-picture call window over the dimmed
 * dashboard: three people on camera, "SpikedAI wants to join", Admit, and
 * SpikedAI's tile joining the grid. Window pixels, stage seconds.
 */
export const CALL = { x: 540, y: 300, w: 840, h: 520 };
const TOAST = { x: CALL.x + CALL.w - 20 - 330, y: CALL.y + 64, w: 330, h: 124 };
export const ADMIT = { x: TOAST.x + 176, y: TOAST.y + 76, w: 138, h: 34 };

const TILES = [
	['Priya', 350],
	['Daniel', 210],
	['Maya', 150],
];

export const MeetingWindow = ({ t, frame, cfg, meetingTitle, link }) => {
	const [a, b] = cfg.window;
	if (t < a - 0.05 || t > b + 0.45) return null;
	const inK = ease(t, a, a + 0.5, 0, 1);
	const outK = ease(t, b, b + 0.4, 0, 1);
	const ask = ease(t, cfg.ask, cfg.ask + 0.35, 0, 1) * (1 - ease(t, cfg.admit + 0.15, cfg.admit + 0.4, 0, 1));
	const join = sp(frame, Math.round(cfg.joined * 60), SPRING.pop);
	const pressed = t >= cfg.admit && t < cfg.admit + 0.15;
	const tw = (CALL.w - 36) / 2;
	const th = (CALL.h - 52 - 64 - 24) / 2;
	return (
		<>
			<div style={{ position: 'absolute', left: -2000, top: -2000, width: 6000, height: 6000, background: 'rgba(0,0,0,0.6)', opacity: inK * (1 - outK), zIndex: 6 }} />
			<div style={{ position: 'absolute', left: CALL.x, top: CALL.y, width: CALL.w, height: CALL.h, borderRadius: 18, overflow: 'hidden', background: '#1b1c20', border: `1px solid ${C.line2}`, boxShadow: '0 50px 120px rgba(0,0,0,0.8)', fontFamily: FONT.sans, opacity: inK * (1 - outK), transform: `translateY(${(1 - inK) * 70 + outK * 40}px) scale(${0.94 + 0.06 * inK - 0.06 * outK})`, zIndex: 7 }}>
				<div style={{ height: 52, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
					<Img src={staticFile('logos/googlemeet.svg')} style={{ width: 24, height: 24 }} />
					<span style={{ fontSize: 15, fontWeight: 700 }}>{meetingTitle}</span>
					<span style={{ fontSize: 12.5, color: C.text2, fontFamily: FONT.mono }}>{link}</span>
				</div>
				{TILES.concat([['SpikedAI', null]]).map(([n, hue], i) => {
					const x = 12 + (i % 2) * (tw + 12);
					const y = 52 + 12 + Math.floor(i / 2) * (th + 12);
					const spike = hue == null;
					if (spike && t < cfg.joined) {
						return <div key={n} style={{ position: 'absolute', left: x, top: y, width: tw, height: th, borderRadius: 12, border: '1.5px dashed rgba(255,255,255,0.12)' }} />;
					}
					const talk = !spike && Math.floor(t * 0.9 + i * 0.7) % 3 === i;
					return (
						<div key={n} style={{ position: 'absolute', left: x, top: y, width: tw, height: th, borderRadius: 12, overflow: 'hidden', background: spike ? 'radial-gradient(circle at 50% 40%, #3b0d12, #120709)' : `radial-gradient(circle at 50% 35%, hsl(${hue} 30% 26%), hsl(${hue} 25% 11%))`, border: spike ? `2px solid ${rgba(RED, 0.8)}` : talk ? '2px solid #8ab4f8' : '2px solid transparent', boxShadow: spike ? `0 0 ${40 * join}px ${rgba(RED, 0.5)}` : 'none', transform: spike ? `scale(${0.5 + 0.5 * join})` : 'none', opacity: spike ? Math.min(1, join * 2) : 1 }}>
							<div style={{ position: 'absolute', left: '50%', top: '46%', width: 74, height: 74, marginLeft: -37, marginTop: -37, borderRadius: spike ? 18 : '50%', background: spike ? RED : `hsl(${hue} 45% 42%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: spike ? 40 : 30, fontWeight: 800, boxShadow: talk ? `0 0 0 ${4 + 4 * Math.abs(Math.sin(t * 9))}px rgba(138,180,248,0.35)` : 'none' }}>
								{spike ? '!' : n[0]}
							</div>
							<div style={{ position: 'absolute', left: 12, bottom: 10, display: 'flex', alignItems: 'center', gap: 7, padding: '4px 10px', borderRadius: 8, background: 'rgba(0,0,0,0.5)', fontSize: 12.5, fontWeight: 600 }}>
								{n}{spike && <span style={{ color: '#fca5a5', fontWeight: 500 }}>· Twin</span>}
								{talk && (
									<span style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 12 }}>
										{[0, 1, 2].map((k) => <span key={k} style={{ width: 3, borderRadius: 2, background: '#8ab4f8', height: 3 + 9 * Math.abs(Math.sin(t * 11 + k * 1.4)) }} />)}
									</span>
								)}
							</div>
						</div>
					);
				})}
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
					{['mic', 'video', 'monitor', 'users'].map((i) => (
						<div key={i} style={{ width: 42, height: 42, borderRadius: '50%', background: '#33353a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name={i} size={17} /></div>
					))}
					<div style={{ width: 62, height: 42, borderRadius: 999, background: '#ea4335', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="x" size={18} /></div>
				</div>
				{ask > 0 && (
					<div style={{ position: 'absolute', left: TOAST.x - CALL.x, top: TOAST.y - CALL.y, width: TOAST.w, height: TOAST.h, borderRadius: 14, background: '#2a2b30', border: `1px solid ${C.line2}`, boxShadow: '0 24px 60px rgba(0,0,0,0.6)', padding: '14px 16px', opacity: ask, transform: `translateY(${(1 - ask) * -14}px)` }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
							<div style={{ width: 34, height: 34, borderRadius: 9, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18 }}>!</div>
							<div>
								<div style={{ fontSize: 14.5, fontWeight: 700 }}>SpikedAI wants to join</div>
								<div style={{ fontSize: 12, color: C.text2 }}>{meetingTitle}</div>
							</div>
						</div>
						<div style={{ position: 'absolute', left: 16, top: ADMIT.y - TOAST.y, width: 138, height: ADMIT.h, borderRadius: 999, border: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, color: '#8ab4f8' }}>Deny</div>
						<div style={{ position: 'absolute', left: ADMIT.x - TOAST.x, top: ADMIT.y - TOAST.y, width: ADMIT.w, height: ADMIT.h, borderRadius: 999, background: pressed ? '#6b9ce8' : '#8ab4f8', color: '#0b1a33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, transform: `scale(${pressed ? 0.94 : 1})` }}>Admit</div>
					</div>
				)}
				{t >= cfg.joined && (
					<div style={{ position: 'absolute', left: 12 + tw + 12, top: 52 + 12 + th + 12 - 34, width: tw, display: 'flex', justifyContent: 'center', opacity: clamp01((t - cfg.joined) / 0.2) * (1 - clamp01((t - cfg.joined - 1.2) / 0.3)) }}>
						<span style={{ padding: '4px 12px', borderRadius: 999, background: rgba(GREEN, 0.18), border: `1px solid ${rgba(GREEN, 0.6)}`, color: '#4ade80', fontSize: 12, fontWeight: 700 }}>SpikedAI joined</span>
					</div>
				)}
			</div>
		</>
	);
};
