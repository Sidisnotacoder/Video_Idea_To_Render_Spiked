import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { Cursor, ClickSpark } from '../../../core/components/fx.jsx';
import { Ic, GREEN, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import { rand } from '../../../core/anim.js';
import cues from '../cues.json';
import { glass, mix } from '../../../core/fx/glass.js';
import { out, ramp, sf } from '../timing.js';
import { DealCard } from './Deal.jsx';

/**
 * One click turns the meeting into next steps. The opportunity card sits left, the CRM panel
 * right (vendor-neutral: "Your CRM"). Analyze opportunity builds line by line, Create next tasks
 * drops three tasks in with a burst, and a glowing stream carries the result across to the deal
 * card, whose Next step fills. A cursor does the clicking.
 */
const CRM = cues.crm;
const P = { x: 790, y: 105, w: 1020, h: 810 };
const SKY = '#38bdf8';
const INDIGO = '#818cf8';
const BTN = {
	analyze: { x: P.x + 28, y: P.y + 196, w: 470, h: 60 },
	create: { x: P.x + 518, y: P.y + 196, w: 474, h: 60 },
};
const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const DEAL = { x: 96, y: 215, w: 640, h: 420 };
const STREAM = { x0: P.x + 6, y0: 700, x1: DEAL.x + DEAL.w - 40, y1: 520 };

const bez = (k) => {
	const { x0, y0, x1, y1 } = STREAM;
	const c0 = { x: x0 - 90, y: y0 }, c1 = { x: x1 + 120, y: y1 };
	const u = 1 - k;
	return { x: u * u * u * x0 + 3 * u * u * k * c0.x + 3 * u * k * k * c1.x + k * k * k * x1, y: u * u * u * y0 + 3 * u * u * k * c0.y + 3 * u * k * k * c1.y + k * k * k * y1 };
};

export const ActionScene = ({ t, from, p }) => {
	const hasAnalyze = !!p.analyze;
	const open = out(t, from, 0.6);
	const aOn = hasAnalyze ? ramp(t, p.analyze[0], 0.3) : 0;
	const analysis = hasAnalyze ? ramp(t, p.analyze[0] + 0.1, p.analyze[1] - p.analyze[0]) : 0;
	const tasksY = hasAnalyze ? 520 : 310;
	const toast = p.toast !== undefined ? out(t, p.toast, 0.45) : 0;
	const drift = Math.sin(t * 0.6);

	// the cursor rests low right, goes to Analyze (if any), then Create
	const stops = [[from, 1700, 790]];
	if (hasAnalyze) stops.push([p.analyze[0] - 0.18, center(BTN.analyze).x, center(BTN.analyze).y]);
	stops.push([p.create - 0.14, center(BTN.create).x, center(BTN.create).y]);
	let cx = stops[0][1], cy = stops[0][2], prev = stops[0];
	for (const s of stops.slice(1)) {
		if (t >= s[0]) { cx = s[1]; cy = s[2]; prev = s; continue; }
		const k = Math.max(0, Math.min(1, (t - prev[0]) / Math.max(0.01, s[0] - prev[0])));
		const e = 1 - Math.pow(1 - k, 3);
		cx = prev[1] + (s[1] - prev[1]) * e; cy = prev[2] + (s[2] - prev[2]) * e;
		break;
	}
	const pressAt = [hasAnalyze ? p.analyze[0] : null, p.create].filter((v) => v !== null);
	const press = Math.max(...pressAt.map((a) => (t >= a && t < a + 0.18 ? 1 : 0)));
	const createOn = ramp(t, p.create, 0.25);
	const lf = (s) => sf(s - from);
	const row = (k) => ({ opacity: k, transform: `translateY(${(1 - k) * 12}px)` });

	// the stream from the tasks to the deal card
	const sk = p.nextStep !== undefined ? ramp(t, p.nextStep - 0.55, 0.6) : 0;
	const dot = bez(Math.min(1, sk));
	const path = (() => { const { x0, y0, x1, y1 } = STREAM; return `M ${x0} ${y0} C ${x0 - 90} ${y0}, ${x1 + 120} ${y1}, ${x1} ${y1}`; })();

	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text }}>
			<DealCard t={t} x={DEAL.x} y={DEAL.y} w={DEAL.w} h={DEAL.h} appear={from} nextStepAt={p.nextStep} scale={0.95} tilt={[11 + 2 * drift, 2]} glow={p.nextStep !== undefined ? Math.sin(Math.PI * ramp(t, p.nextStep, 1.4)) : 0} />

			{/* CRM panel */}
			<div style={{ position: 'absolute', left: P.x, top: P.y, width: P.w, height: P.h, perspective: 2200, opacity: open }}>
				<div style={{ position: 'absolute', inset: 0, ...glass({ borderRadius: 30 }), transform: `translateY(${(1 - open) * 60}px) rotateY(${-5 - 1.2 * drift}deg) rotateX(1deg)`, transformOrigin: '0% 50%' }}>
					<div style={{ position: 'absolute', left: 30, right: 30, top: 28, display: 'flex', alignItems: 'center', gap: 16 }}>
						<div style={{ width: 58, height: 46, borderRadius: 12, background: 'linear-gradient(140deg, #38bdf8, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(99,102,241,0.45)' }}><Ic name="cloud" size={28} color="#fff" /></div>
						<span style={{ fontSize: 34, fontWeight: 800 }}>{CRM.title}</span>
						<span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 15px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.55)}`, color: GREEN, fontSize: 19, fontWeight: 700 }}>
							<span style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN }} /> Connected
						</span>
					</div>
					<div style={{ position: 'absolute', left: 30, right: 30, top: 104, height: 66, borderRadius: 16, border: `1px solid ${rgba(SKY, 0.55)}`, background: 'rgba(15,17,23,0.9)', display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', fontSize: 25 }}>
						<Ic name="link" size={23} color={SKY} />
						<span style={{ fontWeight: 700 }}>{CRM.opportunity[0]}</span>
						<span style={{ marginLeft: 'auto', padding: '4px 15px', borderRadius: 999, background: rgba(SKY, 0.14), color: SKY, fontSize: 19, fontWeight: 700 }}>{CRM.opportunity[1]}</span>
					</div>
					{hasAnalyze && (
						<div style={{ position: 'absolute', left: BTN.analyze.x - P.x, top: BTN.analyze.y - P.y, width: BTN.analyze.w, height: BTN.analyze.h, borderRadius: 16, background: rgba(INDIGO, 0.12 + 0.3 * aOn), border: `1.5px solid ${rgba(INDIGO, 0.7)}`, color: '#c7d2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 24, fontWeight: 700 }}>
							<Ic name="sparkles" size={23} /> Analyze opportunity
						</div>
					)}
					<div style={{ position: 'absolute', left: (hasAnalyze ? BTN.create.x : P.x + 30) - P.x, top: BTN.create.y - P.y, width: hasAnalyze ? BTN.create.w : P.w - 60, height: BTN.create.h, borderRadius: 16, background: 'linear-gradient(180deg, #f25555, #dc2626)', border: `1.5px solid ${rgba(RED, 0.9)}`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 24, fontWeight: 700, boxShadow: createOn > 0 ? `0 0 ${40 * (1 - createOn) + 10}px ${rgba(RED, 0.65)}` : `0 10px 30px ${rgba(RED, 0.25)}` }}>
						<Ic name="check" size={23} stroke={3} /> Create next tasks
					</div>

					{hasAnalyze && analysis > 0 && (
						<div style={{ position: 'absolute', left: 30, right: 30, top: 284, height: 196, borderRadius: 20, border: `1px solid ${rgba(INDIGO, 0.45)}`, background: rgba(INDIGO, 0.07), padding: '18px 24px', ...row(Math.min(1, analysis * 4)) }}>
							<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 800, color: '#c7d2fe' }}><Ic name="sparkles" size={21} /> Opportunity analysis</div>
							<div style={{ marginTop: 12, display: 'flex', gap: 40 }}>
								{CRM.analysis.map(([l, v], i) => (
									<div key={l} style={{ fontSize: 21, ...row(Math.max(0, Math.min(1, analysis * 4 - 0.8 - i * 0.5))) }}>
										<div style={{ color: C.text2, fontSize: 16 }}>{l}</div>
										<div style={{ fontWeight: 700, marginTop: 3 }}>{v}</div>
									</div>
								))}
							</div>
							<div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 7 }}>
								{CRM.risks.map((r, i) => (
									<div key={r} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 21, color: '#fde68a', ...row(Math.max(0, Math.min(1, analysis * 4 - 2 - i * 0.5))) }}>
										<Ic name="alert" size={19} color="#f59e0b" /> {r}
									</div>
								))}
							</div>
						</div>
					)}

					<div style={{ position: 'absolute', left: 30, right: 30, top: tasksY }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 17, fontWeight: 800, letterSpacing: '0.14em', color: C.text2 }}>
							MY TRACKED TASKS <div style={{ flex: 1, height: 1, background: C.line2 }} />
						</div>
						{CRM.tasks.map(([l, due], i) => {
							const k = p.tasks ? ramp(t, p.tasks[i], 0.45) : 0;
							if (k <= 0) return null;
							const bounce = 1 + 0.07 * Math.sin(Math.PI * Math.min(1, k * 1.1)) * (1 - k);
							const tick = ramp(t, p.tasks[i] + 0.35, 0.25);
							return (
								<div key={l} style={{ marginTop: 12, height: 64, borderRadius: 16, border: `1px solid ${rgba(SKY, 0.35 + 0.4 * (1 - k))}`, background: 'rgba(15,17,23,0.92)', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * -46}px) scale(${(0.9 + 0.1 * k) * bounce})` }}>
									<div style={{ width: 28, height: 28, borderRadius: 8, border: `2px solid ${tick > 0.5 ? GREEN : SKY}`, background: tick > 0.5 ? GREEN : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#052e16' }}>{tick > 0.5 && <Ic name="check" size={18} stroke={3.6} />}</div>
									<span style={{ flex: 1, fontSize: 25, fontWeight: 600 }}>{l}</span>
									<span style={{ padding: '3px 15px', borderRadius: 999, border: `1px solid ${C.line2}`, fontSize: 18, color: C.text2 }}>{due}</span>
								</div>
							);
						})}
					</div>
				</div>
			</div>

			{/* the stream: tasks -> the deal card's next step */}
			{sk > 0 && (
				<svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
					<defs><linearGradient id="stream" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor={GREEN} stopOpacity="0.9" /><stop offset="1" stopColor="#86efac" stopOpacity="0.9" /></linearGradient></defs>
					<path d={path} fill="none" stroke="url(#stream)" strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, sk)} style={{ filter: `drop-shadow(0 0 12px ${rgba(GREEN, 0.9)})` }} opacity={1 - ramp(t, p.nextStep + 1.2, 0.6) * 0.6} />
					<circle cx={dot.x} cy={dot.y} r={11} fill="#fff" style={{ filter: `drop-shadow(0 0 16px ${GREEN})` }} opacity={sk < 1 ? 1 : 0} />
				</svg>
			)}

			{/* confirmation + burst */}
			{toast > 0 && (
				<>
					{Array.from({ length: 16 }).map((_, i) => {
						const k = ramp(t, p.toast, 0.9), a = (i / 16) * Math.PI * 2 + rand(i) * 0.4, r = 40 + 190 * k * (0.6 + rand(i + 9) * 0.6);
						return <div key={i} style={{ position: 'absolute', left: P.x + P.w / 2 + Math.cos(a) * r - 5, top: 66 + Math.sin(a) * r * 0.55 - 5, width: 10, height: 10, borderRadius: i % 3 ? '50%' : 2, background: i % 2 ? GREEN : '#fff', opacity: (1 - k) * 0.9, transform: `rotate(${k * 200}deg)` }} />;
					})}
					<div style={{ position: 'absolute', left: P.x + P.w / 2 - 200, top: 34, width: 400, height: 62, borderRadius: 999, background: 'rgba(9,20,15,0.95)', border: `1.5px solid ${rgba(GREEN, 0.85)}`, color: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 27, fontWeight: 700, opacity: toast, transform: `translateY(${(1 - toast) * -34}px) scale(${mix(0.9, 1, toast)})`, boxShadow: `0 0 44px ${rgba(GREEN, 0.5)}` }}>
						<Ic name="check" size={26} stroke={3.2} color="#4ade80" /> Created 3 tasks
					</div>
				</>
			)}

			{p.cursor && <Cursor x={cx} y={cy} press={press} opacity={open} />}
			{hasAnalyze && <ClickSpark x={center(BTN.analyze).x} y={center(BTN.analyze).y} at={lf(p.analyze[0])} color={INDIGO} />}
			<ClickSpark x={center(BTN.create).x} y={center(BTN.create).y} at={lf(p.create)} />
		</AbsoluteFill>
	);
};
