import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { clamp01 } from '../../../core/anim.js';
import { BORDER, GREEN, Ic, RED, Y0, rgba } from '../../../core/kit/Dashboard.jsx';

/**
 * Intelli-Assist › Integrations › Salesforce, over the right panel: link the
 * meeting to an opportunity, analyze it, create the next tasks. `dd`, `pick`,
 * `analyze` are 0–1; `tasks` holds each task's 0–1 arrival; `synced` 0–1.
 */
const P = { x: 1536, y: Y0 + 156, w: 384, h: 1044 - Y0 - 156 };
const SKY = '#38bdf8';
const INDIGO = '#818cf8';

export const SF_TARGETS = {
	select: { x: 1552, y: P.y + 56, w: 352, h: 46 },
	option: (i) => ({ x: 1552, y: P.y + 110 + i * 42, w: 352, h: 42 }),
	analyze: { x: 1552, y: P.y + 116, w: 172, h: 36 },
	create: { x: 1732, y: P.y + 116, w: 172, h: 36 },
};

export const SalesforcePanel = ({ t, open, dd, pick, analyze, tasks, synced, cfg, pulse }) => {
	if (open <= 0) return null;
	const T = SF_TARGETS;
	const picked = pick > 0.5;
	const row = (k) => ({ opacity: k, transform: `translateY(${(1 - k) * 10}px)` });
	return (
		<div style={{ position: 'absolute', left: P.x, top: P.y, width: P.w, height: P.h, background: '#09090d', fontFamily: FONT.sans, opacity: open, transform: `translateX(${(1 - open) * 40}px)`, zIndex: 4 }}>
			<div style={{ position: 'absolute', left: 16, right: 16, top: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
				<div style={{ width: 36, height: 28, borderRadius: 7, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Img src={staticFile('logos/salesforce.png')} style={{ width: 28, height: 21, objectFit: 'contain' }} /></div>
				<span style={{ fontSize: 16, fontWeight: 800 }}>Salesforce</span>
				<span style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '2px 9px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.55)}`, color: GREEN, fontSize: 11, fontWeight: 700 }}>
					<span style={{ width: 5, height: 5, borderRadius: '50%', background: GREEN }} /> Connected
				</span>
				<span style={{ marginLeft: 'auto', color: C.text2 }}><Ic name="refresh" size={14} /></span>
			</div>

			{/* link an opportunity */}
			<div style={{ position: 'absolute', left: T.select.x - P.x, top: T.select.y - P.y, width: T.select.w, height: T.select.h, borderRadius: 10, border: `1px solid ${dd > 0 || picked ? rgba(SKY, 0.6) : BORDER}`, background: '#0f1117', display: 'flex', alignItems: 'center', gap: 9, padding: '0 12px', fontSize: 13 }}>
				<Ic name="link" size={13} color={picked ? SKY : C.text2} />
				{picked ? (
					<>
						<span style={{ fontWeight: 700 }}>{cfg.opportunities[0][0]}</span>
						<span style={{ marginLeft: 'auto', padding: '2px 8px', borderRadius: 999, background: rgba(SKY, 0.14), color: SKY, fontSize: 11, fontWeight: 700 }}>{cfg.opportunities[0][1]}</span>
					</>
				) : (
					<span style={{ color: C.text2 }}>Link an opportunity to this meeting…</span>
				)}
				{!picked && <Ic name="chevron" size={13} color={C.text2} style={{ marginLeft: 'auto' }} />}
			</div>

			{/* actions */}
			{[['analyze', 'sparkles', 'Analyze opportunity', INDIGO], ['create', 'check', 'Create next tasks', RED]].map(([key, i, l, c]) => {
				const r = T[key];
				const on = picked;
				return (
					<div key={key} style={{ position: 'absolute', left: r.x - P.x, top: r.y - P.y, width: r.w, height: r.h, borderRadius: 9, background: key === 'create' && on ? c : rgba(c, on ? 0.16 : 0.06), border: `1px solid ${rgba(c, on ? 0.6 : 0.2)}`, color: key === 'create' && on ? '#fff' : on ? '#c7d2fe' : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, fontWeight: 700 }}>
						<Ic name={i} size={12} /> {l}
					</div>
				);
			})}

			{/* analysis */}
			{analyze > 0 && (
				<div style={{ position: 'absolute', left: 16, right: 16, top: 170, borderRadius: 12, border: `1px solid ${rgba(INDIGO, 0.45)}`, background: rgba(INDIGO, 0.06), padding: '14px 14px 10px', ...row(clamp01(analyze * 4)) }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 800, color: '#c7d2fe' }}><Ic name="sparkles" size={13} /> Opportunity analysis</div>
					{cfg.analysis.map(([l, v], i) => (
						<div key={l} style={{ marginTop: 9, display: 'flex', gap: 10, fontSize: 12.5, ...row(clamp01(analyze * 4 - 1 - i * 0.6)) }}>
							<span style={{ width: 78, color: C.text2 }}>{l}</span>
							<span style={{ flex: 1, fontWeight: 600 }}>{v}</span>
						</div>
					))}
					<div style={{ marginTop: 12, fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: C.text2, ...row(clamp01(analyze * 4 - 2.2)) }}>RISKS</div>
					{cfg.risks.map((r, i) => (
						<div key={r} style={{ marginTop: 7, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#fde68a', ...row(clamp01(analyze * 4 - 2.5 - i * 0.5)) }}>
							<Ic name="alert" size={12} color="#f59e0b" /> {r}
						</div>
					))}
				</div>
			)}

			{/* tasks */}
			<div style={{ position: 'absolute', left: 16, right: 16, top: 400 }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800, letterSpacing: '0.1em', color: C.text2 }}>
					MY TRACKED TASKS
					<div style={{ flex: 1, height: 1, background: BORDER }} />
				</div>
				{cfg.tasks.map(([l, due], i) => {
					const k = tasks[i] ?? 0;
					if (k <= 0) return null;
					return (
						<div key={l} style={{ marginTop: 9, height: 50, borderRadius: 10, border: `1px solid ${rgba(SKY, 0.35 + 0.4 * (1 - k))}`, background: '#0f1117', display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * -26}px) scale(${0.9 + 0.1 * k})` }}>
							<div style={{ width: 18, height: 18, borderRadius: 5, border: `1.5px solid ${SKY}` }} />
							<span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{l}</span>
							<span style={{ padding: '2px 8px', borderRadius: 999, border: `1px solid ${BORDER}`, fontSize: 11, color: C.text2 }}>{due}</span>
						</div>
					);
				})}
				{synced > 0 && (
					<div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 7, padding: '6px 12px', borderRadius: 999, background: rgba(GREEN, 0.14), border: `1px solid ${rgba(GREEN, 0.6)}`, color: '#4ade80', fontSize: 12.5, fontWeight: 700, transform: `scale(${0.6 + 0.4 * synced + 0.08 * Math.sin(Math.PI * synced)})`, transformOrigin: '0 50%', boxShadow: `0 0 ${16 + 8 * pulse}px ${rgba(GREEN, 0.35)}` }}>
						<Ic name="check" size={13} stroke={3} /> Synced to Salesforce
					</div>
				)}
			</div>

			{/* tracked opportunity */}
			{picked && (
				<div style={{ position: 'absolute', left: 16, right: 16, bottom: 22, display: 'flex', alignItems: 'center', gap: 9, padding: '10px 12px', borderRadius: 10, border: `1px solid ${BORDER}`, fontSize: 12.5, color: C.text2 }}>
					<Ic name="target" size={13} color={SKY} /> My tracked opportunities
					<span style={{ marginLeft: 'auto', color: C.text, fontWeight: 600 }}>1 tracking</span>
				</div>
			)}

			{/* the dropdown */}
			{dd > 0 && (
				<div style={{ position: 'absolute', left: 16, top: T.select.y - P.y + T.select.h + 4, width: 352, borderRadius: 12, border: `1px solid ${C.line2}`, background: '#111116', boxShadow: '0 30px 70px rgba(0,0,0,0.7)', padding: 4, opacity: dd, transform: `translateY(${(1 - dd) * -10}px)` }}>
					{cfg.opportunities.map(([n, stage], i) => (
						<div key={n} style={{ height: 42, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10, padding: '0 10px', fontSize: 13, fontWeight: 600, background: i === 0 ? rgba(SKY, 0.16 * Math.min(1, pick * 3 + 0.4)) : 'transparent' }}>
							<Ic name="target" size={13} color={SKY} /> {n}
							<span style={{ marginLeft: 'auto', fontSize: 11, color: C.text2, fontWeight: 500 }}>{stage}</span>
						</div>
					))}
				</div>
			)}
		</div>
	);
};
