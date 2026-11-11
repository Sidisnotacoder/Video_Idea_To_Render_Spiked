import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import { rand } from '../../../core/anim.js';
import cues from '../cues.json';
import { glass, mix } from '../../../core/fx/glass.js';
import { out, ramp, win } from '../timing.js';

/**
 * The hero: a packed week of ten meetings in 3D. Blocks spring in, then turn done in a wave
 * (a glowing playhead sweeps the week, sparks pop, the odometer counts to 10 / 10) while
 * three output chips fly to a tray. At the end the ten blocks lift off and converge into the
 * summary card (SummaryScene lands it).
 *
 * `done` [[t, n]] keyframes (n meetings done), `chips` [{ at, label, ev }], `counter`
 * [from, to, 'total' | 'n'], `tag` [from, to], `ff` [from, to] playhead window, `fly` [from, to],
 * `dim`, `tilt`, `orbit`. Asset seconds throughout.
 */
const EVENTS = cues.week.events;
const COL = { x0: 190, w: 292, step: 308 };
const BADGE = '#e8172c';
const TRAY_Y = 806;
const CENTER = { x: 960, y: 450 };

const rect = (e) => ({ x: COL.x0 + e.day * COL.step, y: e.y - 20, w: COL.w, h: e.h });

/** Counts up like an odometer: n may be fractional. */
const Odometer = ({ n, big = 84 }) => {
	const whole = Math.floor(n), frac = n - whole;
	const v = whole + (frac < 0.5 ? 0 : (frac - 0.5) * 2);
	return (
		<div style={{ height: big, overflow: 'hidden', fontFamily: FONT.mono, fontSize: big * 0.86, fontWeight: 700, lineHeight: `${big}px`, paddingTop: 2 }}>
			<div style={{ transform: `translateY(${-v * big}px)` }}>
				{Array.from({ length: 11 }).map((_, i) => <div key={i} style={{ height: big, textAlign: 'right' }}>{i}</div>)}
			</div>
		</div>
	);
};

export const WeekScene = ({ t, p }) => {
	const ts = p.done.map(([a]) => a);
	const ns = p.done.map(([, n]) => n);
	const n = interpolate(t, ts, ns, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const drop = p.drop ?? [0, 0.8];
	const ff = p.ff ? win(t, p.ff[0], p.ff[1] + 0.25, 0.15) : 0;
	const counter = p.counter ? win(t, p.counter[0], p.counter[1] + 1, 0.3) : 0;
	const tag = p.tag ? win(t, p.tag[0], p.tag[1] + 1, 0.3) : 0;
	const fly = p.fly ?? [999, 1000];
	const settled = ramp(t, drop[1], 0.8);
	const lvl = 1 - ramp(t, (p.fly ?? [999, 1000])[0] - 0.1, 1.0); // the board levels out as the blocks converge
	const rotY = (p.orbit ? -7 + 5 * Math.sin(t * 0.55) : -5 + 2.5 * Math.sin(t * 0.4)) * lvl;
	const rotX = (9 + 1.5 * Math.cos(t * 0.5)) * lvl;
	const dim = (p.dim ?? 0) * (1 - ramp(t, drop[1] + 4, 0.8));
	const flyFade = 1 - ramp(t, fly[0], 0.4);

	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text }}>
			<div style={{ position: 'absolute', inset: 0, perspective: 2300, perspectiveOrigin: '50% 38%' }}>
				<div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateY(${(1 - settled) * 18}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${0.97 + 0.03 * settled})`, transformOrigin: '50% 46%' }}>
					<div style={{ position: 'absolute', left: COL.x0, top: 64, display: 'flex', alignItems: 'center', gap: 16, opacity: out(t, drop[0], 0.5) * flyFade }}>
						<Ic name="calendar" size={36} color={RED} />
						<span style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.02em' }}>This week</span>
					</div>
					{cues.week.days.map((d, i) => (
						<React.Fragment key={d}>
							<div style={{ position: 'absolute', left: COL.x0 + i * COL.step, top: 150, width: COL.w, textAlign: 'center', fontSize: 22, fontWeight: 700, letterSpacing: '0.18em', color: C.text2, opacity: out(t, drop[0] + i * 0.05, 0.4) * flyFade }}>{d}</div>
							<div style={{ position: 'absolute', left: COL.x0 + i * COL.step - 8, top: 190, width: 1, height: 600, background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.12), transparent)', opacity: out(t, drop[0], 0.6) * flyFade }} />
						</React.Fragment>
					))}

					{EVENTS.map((e, i) => {
						const r = rect(e);
						const d = Math.max(0, Math.min(1, n - i));
						const a = Math.max(0, Math.min(1, ((t - drop[0]) / Math.max(0.2, drop[1] - drop[0])) * 1.7 - i * 0.11));
						const bounce = a < 1 ? -120 * (1 - a) ** 3 : 0;
						const done = d > 0.02;
						const pop = Math.sin(Math.PI * Math.min(1, d * 1.15));
						const f = ramp(t, fly[0] + i * 0.055, 0.8);
						const fe = f * f * (3 - 2 * f);
						const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
						const tx = (CENTER.x - cx) * fe, ty = (CENTER.y - cy) * fe - Math.sin(Math.PI * fe) * 150;
						return (
							<div key={e.title} style={{ position: 'absolute', left: r.x, top: r.y + bounce, width: r.w, height: r.h, ...glass({ borderRadius: 18, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.14), 0 ${24 - 10 * a}px 50px rgba(0,0,0,0.55)${done ? `, 0 0 ${26 * (0.4 + pop)}px ${rgba(GREEN, 0.34)}` : ''}`, border: `1.5px solid ${done ? rgba(GREEN, 0.4 + 0.45 * d) : 'rgba(255,255,255,0.13)'}` }), overflow: 'hidden', opacity: a * (1 - fe * fe), transform: `translate(${tx}px, ${ty}px) scale(${(1 + 0.04 * pop) * mix(1, 0.2, fe)}) rotate(${fe * (i % 2 ? 14 : -14)}deg)` }}>
								<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${d * 100}%`, background: `linear-gradient(90deg, ${rgba(GREEN, 0.28)}, ${rgba(GREEN, 0.14)})` }} />
								<div style={{ position: 'relative', padding: '16px 18px' }}>
									<div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.15, paddingRight: 46 }}>{e.title}</div>
									<div style={{ marginTop: 5, fontSize: 18, color: C.text2 }}>{e.time}</div>
								</div>
								{d > 0.5 && (
									<>
										<div style={{ position: 'absolute', right: 14, top: 14, width: 36, height: 36, borderRadius: '50%', background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#052e16', transform: `scale(${Math.min(1.12, (d - 0.5) * 2.6)})` }}>
											<Ic name="check" size={21} stroke={3.4} />
										</div>
										<div style={{ position: 'absolute', right: 14, bottom: 14, width: 34, height: 34, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #ff8f8f, ${BADGE} 60%, #7f1d1d)`, boxShadow: `0 0 14px ${rgba(RED, 0.6)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800, transform: `scale(${Math.min(1, (d - 0.5) * 2.6)})` }}>R</div>
									</>
								)}
								{d > 0.02 && d < 0.62 && Array.from({ length: 7 }).map((_, k) => {
									const ang = rand(i * 13 + k) * Math.PI * 2, rad = 30 + 90 * d * (0.6 + rand(i + k * 5));
									return <div key={k} style={{ position: 'absolute', left: r.w - 32 + Math.cos(ang) * rad, top: 32 + Math.sin(ang) * rad, width: 6, height: 6, borderRadius: '50%', background: k % 2 ? '#fff' : GREEN, opacity: 1 - d / 0.62 }} />;
								})}
							</div>
						);
					})}

					{p.tag && (
						<div style={{ position: 'absolute', left: COL.x0 + 272, top: 70, padding: '7px 16px', borderRadius: 999, border: `1px solid ${C.line2}`, background: 'rgba(255,255,255,0.05)', fontFamily: FONT.mono, fontSize: 16, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.text2, opacity: tag * flyFade }}>
							Illustrative workflow
						</div>
					)}
					{ff > 0 && (
						<div style={{ position: 'absolute', left: COL.x0 + (Math.min(10, n) / 10) * (COL.step * 5) - 70, top: 170, width: 140, height: 640, opacity: 0.85 * ff, background: `linear-gradient(90deg, transparent, ${rgba(RED, 0.55)} 50%, transparent)`, filter: 'blur(16px)' }} />
					)}
				</div>
			</div>

			{/* chips fly to the tray (screen space) */}
			{p.chips.map((c, i) => {
				const k = ramp(t, c.at, 0.65), kk = 1 - Math.pow(1 - k, 3);
				const e = rect(EVENTS[c.ev]);
				const slotX = 960 + (i - (p.chips.length - 1) / 2) * 420;
				const fromX = e.x + e.w / 2, fromY = e.y + e.h / 2;
				const x = mix(fromX, slotX, kk), y = mix(fromY, TRAY_Y + 30, kk) - Math.sin(Math.PI * kk) * 110;
				const away = ramp(t, fly[0] - 0.1, 0.5);
				return (
					<div key={c.label} style={{ position: 'absolute', left: x - 185, top: y - 30, width: 370, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, borderRadius: 999, border: `1.5px solid ${rgba(GREEN, 0.75)}`, background: 'rgba(9,20,15,0.92)', color: '#d1fae5', fontSize: 26, fontWeight: 700, opacity: Math.min(1, k * 3) * (1 - away), transform: `scale(${(0.55 + 0.45 * kk) * (1 - 0.3 * away)})`, boxShadow: `0 14px 44px rgba(0,0,0,0.6), 0 0 ${26 * (1 - kk)}px ${rgba(GREEN, 0.6)}` }}>
						<Ic name="check" size={23} stroke={3.2} color="#4ade80" /> {c.label}
					</div>
				);
			})}

			{p.counter && (
				<div style={{ position: 'absolute', right: COL.x0 - 10, top: 38, display: 'flex', alignItems: 'baseline', gap: 14, opacity: counter * flyFade, fontFamily: FONT.mono }}>
					{p.counter[2] === 'total' ? (
						<span style={{ fontSize: 72, fontWeight: 700 }}>10 <span style={{ fontSize: 34, color: C.text2 }}>meetings</span></span>
					) : (
						<>
							<span style={{ display: 'inline-flex', color: n >= 10 ? '#4ade80' : C.text }}><Odometer n={n} /></span>
							<span style={{ fontSize: 56, color: C.text2, fontWeight: 600 }}>/ 10</span>
						</>
					)}
				</div>
			)}
			{dim > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />}
		</AbsoluteFill>
	);
};
