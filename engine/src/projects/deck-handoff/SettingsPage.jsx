import React from 'react';
import { C, FONT } from '../../core/theme.js';
import { clamp01 } from '../../core/anim.js';
import { Mark } from '../../core/components/Logo.jsx';
import { BORDER, BrowserBar, GREEN, Ic, RED, rgba } from '../../core/kit/Dashboard.jsx';

/**
 * The Digital Colleague page (Account menu → Digital Colleague), rebuilt from production
 * (src/pages/admin/DigitalTeammateTab.tsx + PresentationDeckSection.tsx, origin/production 1b858c7):
 * the Presentation section (upload, deck list with its status, How your Colleague presents) and Meeting Objectives.
 * Page pixels, 1920 wide and taller than the window (the camera scrolls it). Driven entirely by `s` (see Stage.jsx).
 */
export const PAGE = { w: 1920, h: 1300 };
const X0 = 380;
const W = 1160;
export const SET_TARGETS = {
	save: { x: 1290, y: 92, w: 250, h: 50 },
	upload: { x: X0 + 30, y: 292, w: W - 60, h: 74 },
	select: { x: 1404, y: 452, w: 106, h: 40 },
	walk: { x: X0 + 30, y: 566, w: 535, h: 64 },
	text: { x: X0 + 30, y: 862, w: W - 60, h: 66 },
	refine: { x: 1290, y: 940, w: 220, h: 46 },
	row: { x: X0 + 30, y: 440, w: W - 60, h: 64 },
};
const NAV = ['Dashboard', 'User Profile', 'Digital Colleague', 'Settings', 'Calendar', 'Stealth', 'Usage', 'Support', 'Tutorial'];
const AMBER = C.amber;

const box = (r, extra) => ({ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, ...extra });
const Spinner = ({ pulse, size = 16, color }) => <Ic name="loader" size={size} color={color} style={{ transform: `rotate(${pulse * 360}deg)` }} />;

export const SettingsPage = ({ s, pulse }) => {
	const T = SET_TARGETS;
	const status = s.status; // null | 'Uploading' | 'Processing' | 'Ready' | 'Getting ready' | 'Selected'
	const statusColor = status === 'Selected' ? GREEN : status === 'Ready' ? C.text2 : AMBER;
	const spinning = status === 'Uploading' || status === 'Processing' || status === 'Getting ready';
	const uploading = s.progress != null && s.progress < 1;
	const chosen = s.walk ?? 0;
	return (
		<div style={{ position: 'absolute', left: 0, top: 0, width: PAGE.w, height: PAGE.h, borderRadius: 18, overflow: 'hidden', background: '#07070b', border: `1px solid ${C.line2}`, boxShadow: '0 60px 140px rgba(0,0,0,0.7)', fontFamily: FONT.sans, color: C.text }}>
			<BrowserBar />
			{/* account nav */}
			<div style={{ position: 'absolute', left: 0, top: 44, bottom: 0, width: 300, borderRight: `1px solid ${BORDER}`, background: '#0a0a0e', padding: '28px 16px' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 800, padding: '0 10px 24px' }}>
					<Mark size={30} /> SpikedAI
				</div>
				{NAV.map((n) => {
					const on = n === 'Digital Colleague';
					return (
						<div key={n} style={{ padding: '12px 14px', marginBottom: 4, borderRadius: 10, fontSize: 18, fontWeight: on ? 700 : 500, background: on ? rgba(RED, 0.14) : 'transparent', color: on ? C.text : C.text2 }}>{n}</div>
					);
				})}
			</div>

			{/* header */}
			<div style={{ position: 'absolute', left: X0, top: 84, fontSize: 38, fontWeight: 800, letterSpacing: '-0.02em' }}>Digital Colleague</div>
			<div style={{ position: 'absolute', left: X0, top: 140, width: 880, fontSize: 18, color: C.text2, lineHeight: 1.4 }}>
				Configure the live Spiked Colleague that joins your meetings — its look, identity, conversational pacing, and branding.
			</div>
			<div style={box(T.save, { borderRadius: 10, background: s.saving ? rgba(RED, 0.7) : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 18, fontWeight: 700 })}>
				{s.saving ? <><Spinner pulse={pulse} size={16} /> Saving Colleague...</> : 'Save All Changes'}
			</div>

			{/* Presentation */}
			<div style={{ position: 'absolute', left: X0, top: 196, width: W, height: 500, borderRadius: 16, border: `1px solid ${BORDER}`, background: '#0c0c11' }} />
			<div style={{ position: 'absolute', left: X0 + 30, top: 218, display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 800 }}><Ic name="monitor" size={22} color={RED} /> Presentation</div>
			<div style={{ position: 'absolute', left: X0 + 30, top: 256, fontSize: 18, color: C.text2 }}>A presentation your Colleague can present during the meeting.</div>
			<div style={box(T.upload, { borderRadius: 12, border: `1.5px dashed ${s.dropGlow ? rgba(RED, 0.4 + 0.5 * s.dropGlow) : C.line2}`, background: s.dropGlow ? rgba(RED, 0.08 * s.dropGlow) : 'rgba(255,255,255,0.02)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 21, fontWeight: 700 })}>
				{uploading ? (
					<>
						<Spinner pulse={pulse} size={18} color={C.text2} /> Uploading {s.file}… {Math.floor(s.progress * 100)}%
						<div style={{ position: 'absolute', left: 0, bottom: 0, height: 5, width: `${s.progress * 100}%`, background: RED }} />
					</>
				) : (
					<><Ic name="cloud" size={20} color={C.text2} /> {status ? 'Upload another presentation' : 'Upload a presentation'}</>
				)}
			</div>
			<div style={{ position: 'absolute', left: X0 + 30, top: 376, fontSize: 15, color: C.muted }}>PDF up to 50 pages, or a PNG, JPEG, or WebP image. 50 MB max.</div>

			<div style={{ position: 'absolute', left: X0 + 30, top: 410, fontSize: 16, fontWeight: 700, letterSpacing: '0.04em', color: C.text2 }}>Your presentations</div>
			{status ? (
				<div style={box(T.row, { borderRadius: 12, border: `1px solid ${status === 'Selected' ? rgba(GREEN, 0.55) : BORDER}`, background: status === 'Selected' ? rgba(GREEN, 0.06) : 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', opacity: s.rowK, transform: `translateY(${(1 - s.rowK) * 14}px)`, boxShadow: s.selectedFlash ? `0 0 ${34 * s.selectedFlash}px ${rgba(GREEN, 0.45)}` : 'none' })}>
					<div style={{ width: 38, height: 38, borderRadius: 9, background: rgba(RED, 0.14), display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="file" size={20} color={RED} /></div>
					<div style={{ fontSize: 21, fontWeight: 700 }}>{s.file}</div>
					<div style={{ fontSize: 16, color: C.muted }}>{s.size}</div>
					<div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7, padding: '5px 12px', borderRadius: 999, border: `1px solid ${status === 'Ready' ? BORDER : statusColor}`, color: statusColor, fontSize: 15, fontWeight: 700 }}>
						{spinning ? <Spinner pulse={pulse} size={13} color={statusColor} /> : status === 'Selected' ? <Ic name="check" size={13} color={GREEN} stroke={3} /> : null}
						{status}
					</div>
					<div style={{ width: 106 }} />
				</div>
			) : (
				<div style={{ position: 'absolute', left: X0 + 30, top: 452, fontSize: 18, color: C.muted }}>No presentations yet. Your Colleague will present the one you upload.</div>
			)}
			{status && (
				<div style={box(T.select, { borderRadius: 9, border: `1px solid ${status === 'Selected' || status === 'Getting ready' ? BORDER : rgba(RED, 0.6)}`, color: status === 'Selected' || status === 'Getting ready' ? C.text2 : '#fca5a5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, opacity: s.rowK })}>
					{status === 'Selected' || status === 'Getting ready' ? 'Deselect' : 'Select'}
				</div>
			)}

			<div style={{ position: 'absolute', left: X0 + 30, top: 532, fontSize: 16, fontWeight: 700, letterSpacing: '0.04em', color: C.text2 }}>How your Colleague presents</div>
			{[['Walk me through it', T.walk], ['Only when relevant', { ...T.walk, x: T.walk.x + T.walk.w + 30 }]].map(([label, r], i) => {
				const on = i === 0 ? chosen : 0;
				const enabled = status === 'Selected' || status === 'Getting ready';
				return (
					<div key={label} style={box(r, { borderRadius: 12, border: `1.5px solid ${on > 0.5 ? RED : BORDER}`, background: rgba(RED, 0.12 * on), display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', fontSize: 20, fontWeight: 700, color: on > 0.5 ? C.text : C.text2, opacity: enabled ? 1 : 0.45 })}>
						<div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${on > 0.5 ? RED : C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
							<div style={{ width: 10 * on, height: 10 * on, borderRadius: '50%', background: RED }} />
						</div>
						{label}
					</div>
				);
			})}
			<div style={{ position: 'absolute', left: X0 + 30, top: 644, width: W - 60, fontSize: 17, color: C.text2, opacity: chosen }}>
				Your Colleague leads, presenting from the first slide to the last and taking questions along the way.
			</div>

			{/* Meeting Objectives */}
			<div style={{ position: 'absolute', left: X0, top: 730, width: W, height: 520, borderRadius: 16, border: `1px solid ${rgba(RED, 0.2 + 0.4 * (s.goalsGlow ?? 0))}`, background: '#0c0c11', boxShadow: `0 0 ${30 * (s.goalsGlow ?? 0)}px ${rgba(RED, 0.18)}` }} />
			<div style={{ position: 'absolute', left: X0 + 30, top: 752, display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 800 }}><Ic name="target" size={22} color={RED} /> Meeting Objectives</div>
			<div style={{ position: 'absolute', left: X0 + 30, top: 790, width: W - 60, fontSize: 17, color: C.text2 }}>Broader outcomes your Colleague should drive the call toward, tracked separately from the questions below.</div>
			<div style={{ position: 'absolute', left: X0 + 30, top: 824, width: W - 60, fontSize: 15, color: C.muted }}>Describe what this meeting should achieve in your own words and your Colleague will turn it into objectives you can review and edit below.</div>
			<div style={box(T.text, { borderRadius: 12, border: `1px solid ${s.textFocus ? rgba(RED, 0.6) : BORDER}`, background: '#101015', display: 'flex', alignItems: 'center', padding: '0 20px', fontSize: 20, whiteSpace: 'nowrap', overflow: 'hidden' })}>
				{s.typed ? (
					<span>{s.typed}{s.caret && <span style={{ display: 'inline-block', width: 2, height: 22, marginLeft: 2, background: C.text, verticalAlign: '-4px' }} />}</span>
				) : (
					<span style={{ color: C.muted }}>e.g. Understand their current tooling and pain points, find out who signs off on budget…</span>
				)}
			</div>
			<div style={box(T.refine, { borderRadius: 10, background: s.generating ? rgba(RED, 0.25) : rgba(RED, 0.16), border: `1px solid ${rgba(RED, 0.6)}`, color: '#fca5a5', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 17, fontWeight: 700 })}>
				{s.generating ? <><Spinner pulse={pulse} size={15} color="#fca5a5" /> Generating…</> : <><Ic name="sparkles" size={15} color="#fca5a5" /> Refine objectives</>}
			</div>
			{s.list.map((g, i) => {
				const k = clamp01(s.rows[i]);
				return (
					<div key={g} style={{ position: 'absolute', left: X0 + 30, top: 1006 + i * 70, width: W - 60, height: 56, borderRadius: 12, border: `1px solid ${BORDER}`, background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px', opacity: k, transform: `translateX(${(1 - k) * 30}px)` }}>
						<div style={{ width: 24, height: 24, borderRadius: 6, border: `2px solid ${GREEN}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="check" size={14} color={GREEN} stroke={3} /></div>
						<div style={{ fontSize: 20, fontWeight: 700 }}>{g}</div>
					</div>
				);
			})}
		</div>
	);
};
