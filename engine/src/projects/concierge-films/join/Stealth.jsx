import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { clamp01, ease } from '../../../core/anim.js';
import { GREEN, Ic, RED, Y0, rgba } from '../../../core/kit/Dashboard.jsx';

/**
 * In-Person Mode: the dashboard drops to a night tint around the In-Person
 * card and transcript, and a laptop wakes up with the desktop app recording
 * the room (sonar rings from the mic). The Online variant (meeting platforms
 * underneath) stays in the component but cues.json no longer uses it.
 */
export const NightTint = ({ k }) => {
	if (k <= 0) return null;
	return (
		<div style={{ position: 'absolute', left: 4, top: Y0 + 278, width: 352, height: 444, borderRadius: 14, boxShadow: `0 0 0 4000px rgba(3,4,14,${0.74 * k}), inset 0 0 0 1px rgba(239,68,68,${0.4 * k})`, zIndex: 6, pointerEvents: 'none' }} />
	);
};

const LOGOS = [['logos/googlemeet.svg', 'Google Meet'], ['logos/zoom.png', 'Zoom'], ['logos/teams.png', 'Teams']];

export const Laptop = ({ t, cfg, until }) => {
	const on = cfg.online;
	const wake = ease(t, on + 0.1, on + 0.7, 0, 1);
	const gone = ease(t, until - 0.4, until, 0, 1);
	if (t < on || gone >= 1) return null;
	const person = t >= cfg.inperson;
	const swap = cfg.inperson <= on ? 1 : ease(t, cfg.inperson, cfg.inperson + 0.35, 0, 1);
	const mode = person ? 'inperson' : 'online';
	const link = `spikedai://start?mode=${person ? 'inperson' : 'online'}`;
	const typedN = Math.floor(clamp01((t - (person ? cfg.inperson : on) - 0.1) / 0.6) * link.length);
	const L = { x: 1010, y: 190, w: 780, h: 480 };
	const cx = L.x + L.w / 2;
	const cy = L.y + 250;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none', opacity: 1 - gone, fontFamily: FONT.sans }}>
			{/* sonar, behind the laptop */}
			{person && [0, 1, 2, 3].map((i) => {
				const p = ((t - cfg.inperson) * 0.55 + i / 4) % 1;
				return <div key={i} style={{ position: 'absolute', left: cx - 120 - 560 * p, top: cy - 120 - 560 * p, width: 240 + 1120 * p, height: 240 + 1120 * p, borderRadius: '50%', border: `2px solid ${rgba(RED, 0.55 * (1 - p) * swap)}` }} />;
			})}
			<div style={{ position: 'absolute', left: L.x, top: L.y, width: L.w, transform: `translateY(${(1 - wake) * 40}px) scale(${0.94 + 0.06 * wake})`, opacity: Math.min(1, wake * 1.5) }}>
				<div style={{ height: L.h, borderRadius: '22px 22px 6px 6px', background: '#16161b', border: '2px solid #2e2e36', padding: 14, boxShadow: `0 50px 120px rgba(0,0,0,0.8), 0 0 ${60 * wake}px ${rgba(RED, 0.18)}` }}>
					<div style={{ position: 'relative', height: '100%', borderRadius: 10, overflow: 'hidden', background: `radial-gradient(circle at 50% 40%, rgba(239,68,68,${0.12 * wake}), #050507 70%)`, filter: `brightness(${0.2 + 0.8 * wake})` }}>
						<div style={{ height: 40, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
							<div style={{ width: 22, height: 22, borderRadius: 6, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>!</div>
							<span style={{ fontSize: 14, fontWeight: 700 }}>SpikedAI Desktop</span>
							<span style={{ marginLeft: 'auto', fontFamily: FONT.mono, fontSize: 12, color: C.text2 }}>{link.slice(0, typedN)}</span>
						</div>
						<div style={{ position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
							<div style={{ position: 'relative', width: 120, height: 120, borderRadius: '50%', background: rgba(RED, 0.16), border: `2px solid ${rgba(RED, 0.6)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${30 + 20 * Math.sin(t * 6)}px ${rgba(RED, 0.4)}` }}>
								<div style={{ position: 'absolute', opacity: 1 - swap }}><Ic name="globe" size={54} color="#fca5a5" /></div>
								<div style={{ position: 'absolute', opacity: swap, transform: `scale(${0.6 + 0.4 * swap})` }}><Ic name="mic" size={54} color="#fca5a5" /></div>
							</div>
							<div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 10, fontSize: 26, fontWeight: 800 }}>
								{mode === 'online' ? 'Online Mode' : 'In-Person Mode'}
								<span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 999, background: rgba(GREEN, 0.15), border: `1px solid ${rgba(GREEN, 0.6)}`, color: GREEN, fontSize: 12.5, fontWeight: 800 }}>
									<span style={{ width: 6, height: 6, borderRadius: '50%', background: GREEN }} /> LIVE
								</span>
							</div>
							<div style={{ marginTop: 8, fontSize: 16, color: C.text2 }}>{mode === 'online' ? 'Google Meet · Zoom · Teams' : 'In-person meeting · Room audio'}</div>
							<div style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 4, height: 50 }}>
								{Array.from({ length: 36 }).map((_, i) => (
									<div key={i} style={{ width: 5, borderRadius: 3, background: i % 5 ? rgba(RED, 0.85) : '#fff', height: 6 + 40 * Math.abs(Math.sin(t * 7 + i * 0.55) * Math.sin(t * 2.3 + i * 0.21)) * wake }} />
								))}
							</div>
						</div>
					</div>
				</div>
				<div style={{ height: 22, margin: '0 -50px', borderRadius: '0 0 26px 26px', background: 'linear-gradient(180deg,#2a2a31,#151519)', boxShadow: '0 20px 40px rgba(0,0,0,0.6)' }} />
				<div style={{ marginTop: 34, display: 'flex', justifyContent: 'center', gap: 18, opacity: (1 - swap) * clamp01((t - on - 0.6) / 0.4) }}>
					{LOGOS.map(([src, l], i) => {
						const k = clamp01((t - on - 0.6 - i * 0.15) / 0.3);
						return (
							<div key={l} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 999, background: '#fff', color: C.ink, fontSize: 17, fontWeight: 700, transform: `translateY(${(1 - k) * 20}px) scale(${0.8 + 0.2 * k})`, opacity: k }}>
								<Img src={staticFile(src)} style={{ width: 26, height: 26, objectFit: 'contain' }} /> {l}
							</div>
						);
					})}
				</div>
			</div>
		</AbsoluteFill>
	);
};
