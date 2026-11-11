import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { SMOOTH, SPRING, clamp01, ease, sp } from '../../../core/anim.js';
import { BORDER, GREEN, Ic, RED, Y0, rgba } from '../../../core/kit/Dashboard.jsx';

/**
 * Meeting SetUp → 1. Knowledge Agent, in the canvas: sources fly in, land in
 * the AI-sorted folders, and the sidebar banner vectorizes. Then the
 * Salesforce opportunity card unfolds beside it. Window pixels, stage seconds.
 */
export const SHEET = { x: 400, y: Y0 + 236, w: 730, h: 640 };
const NAV = 210;
const PAD = 22;
const FOLDER_Y = 296;
const FOLDER_H = 46;
const FOLDER_GAP = 54;
const DROP = { x: SHEET.x + NAV + PAD + 238, y: SHEET.y + 230 };
const folderAt = (i) => ({ x: SHEET.x + NAV + PAD + 150, y: SHEET.y + FOLDER_Y + FOLDER_H / 2 + i * FOLDER_GAP });

const BLUE = '#3b82f6';
const kindColor = (d) => (d.web ? GREEN : d.name.endsWith('.docx') ? BLUE : RED);

export const KnowledgeSheet = ({ t, k, open }) => {
	const landed = (i) => k.docs.filter((d) => d.folder === i && t >= d.land).length;
	const flash = (i) => Math.max(0, ...k.docs.filter((d) => d.folder === i).map((d) => (t >= d.land ? 1 - clamp01((t - d.land) / 0.6) : 0)));
	const drop = Math.max(0, ...k.docs.map((d) => 1 - Math.min(1, Math.abs(t - (d.land - 0.3)) / 0.25)));
	const sparkle = clamp01((t - k.docs[0].land) / 2.2);
	return (
		<div style={{ position: 'absolute', left: SHEET.x, top: SHEET.y, width: SHEET.w, height: SHEET.h, borderRadius: 16, border: `1px solid ${C.line2}`, background: '#0b0b10', boxShadow: '0 40px 100px rgba(0,0,0,0.75)', overflow: 'hidden', opacity: open, transform: `translateY(${(1 - open) * 30}px) scale(${0.97 + 0.03 * open})`, fontFamily: FONT.sans }}>
			<div style={{ height: 52, borderBottom: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', fontSize: 14, color: C.text2 }}>
				<Ic name="stack" size={14} /> Meeting SetUp <span style={{ color: C.muted }}>›</span> <span style={{ color: C.text, fontWeight: 600 }}>1. Knowledge Agent</span>
			</div>
			<div style={{ position: 'absolute', left: 0, top: 52, bottom: 0, width: NAV, borderRight: `1px solid ${BORDER}`, padding: '12px 8px' }}>
				{['1. Knowledge Agent', '2. Reasoning Agent', '3. Research Agent (Optional)', '4. Integrations'].map((it, i) => (
					<div key={it} style={{ padding: '9px 12px', marginBottom: 2, borderRadius: 8, fontSize: 13.5, background: i === 0 ? 'rgba(239,68,68,0.14)' : 'transparent', color: i === 0 ? '#fca5a5' : C.text2, fontWeight: i === 0 ? 700 : 500 }}>{it}</div>
				))}
				<div style={{ margin: '18px 12px 6px', fontSize: 10.5, fontWeight: 700, letterSpacing: '0.14em', color: C.muted }}>ADVANCED</div>
				{['Browse Chunks', 'Retrieval', 'Business Rules'].map((it) => (
					<div key={it} style={{ padding: '7px 12px', fontSize: 13, color: C.muted }}>{it}</div>
				))}
			</div>
			<div style={{ position: 'absolute', left: NAV, top: 52, right: 0, bottom: 0, padding: `22px ${PAD}px` }}>
				<div style={{ fontSize: 22, fontWeight: 800 }}>Knowledge Agent</div>
				<div style={{ marginTop: 4, fontSize: 13, color: C.text2 }}>The documents and sites your Digital Colleagues answer from.</div>
				<div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
					{[['plus', 'Files', BLUE, true], ['plus', 'Websites', GREEN, true], ['search', 'Ask', RED], ['network', 'Mind Map', RED]].map(([i, l, c, solid]) => (
						<div key={l} style={{ height: 32, padding: '0 13px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, background: solid ? c : rgba(c, 0.12), color: solid ? '#fff' : '#fca5a5', border: solid ? 'none' : `1px solid ${rgba(c, 0.4)}` }}>
							<Ic name={i} size={12} /> {l}
						</div>
					))}
				</div>
				<div style={{ marginTop: 14, height: 96, borderRadius: 12, border: `1.5px dashed ${drop > 0 ? rgba(RED, 0.4 + 0.5 * drop) : C.line2}`, background: rgba(RED, 0.06 * drop), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 13.5, fontWeight: 600, transform: `scale(${1 + 0.02 * drop})` }}>
					<Ic name="cloud" size={18} color={drop > 0 ? RED : C.text2} /> Click to upload or drag and drop
					<span style={{ fontSize: 11.5, color: C.muted, fontWeight: 400 }}>PDF, DOC, TXT (Max 50 MB each)</span>
				</div>
				<div style={{ position: 'absolute', left: PAD, right: PAD, top: FOLDER_Y - 52 }}>
					{k.folders.map((f, i) => {
						const n = landed(i);
						const fl = flash(i);
						return (
							<div key={f} style={{ height: FOLDER_H, marginBottom: FOLDER_GAP - FOLDER_H, borderRadius: 10, border: `1px solid ${fl > 0 ? rgba(GREEN, 0.3 + 0.5 * fl) : BORDER}`, background: fl > 0 ? rgba(GREEN, 0.1 * fl) : 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px' }}>
								<Ic name="folder" size={16} color={n ? '#fbbf24' : C.muted} />
								<span style={{ fontSize: 14, fontWeight: 600, color: n ? C.text : C.text2 }}>{f}</span>
								<span style={{ marginLeft: 'auto', minWidth: 54, textAlign: 'center', padding: '2px 8px', borderRadius: 999, background: n ? rgba(GREEN, 0.14) : 'rgba(255,255,255,0.04)', color: n ? '#4ade80' : C.muted, fontSize: 11.5, fontWeight: 700, transform: `scale(${1 + 0.35 * fl})` }}>
									{n} {n === 1 ? 'file' : 'files'}
								</span>
							</div>
						);
					})}
				</div>
				<div style={{ position: 'absolute', left: PAD, right: PAD, bottom: 22, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#c084fc', opacity: 0.4 + 0.6 * sparkle }}>
					<Ic name="sparkles" size={13} style={{ transform: `rotate(${t * 90}deg) scale(${1 + 0.2 * Math.sin(t * 8)})` }} />
					<span style={{ background: `linear-gradient(90deg, #c084fc ${sparkle * 100 - 20}%, #fff ${sparkle * 100}%, #c084fc ${sparkle * 100 + 20}%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Files will be automatically categorized into folders by AI</span>
				</div>
			</div>
		</div>
	);
};

/** Each source arcs in from off-frame, dips through the drop zone and shrinks into its folder. */
export const DocFlights = ({ t, k }) =>
	k.docs.map((d, i) => {
		const a = d.land - 0.85;
		const mid = d.land - 0.3;
		if (t < a || t > d.land + 0.05) return null;
		const s = { x: -280, y: 230 + i * 130 };
		const ctl = { x: 420, y: 90 + i * 40 };
		const f = folderAt(d.folder);
		let x, y, sc, rot;
		if (t < mid) {
			const p = ease(t, a, mid, 0, 1, SMOOTH);
			x = (1 - p) ** 2 * s.x + 2 * (1 - p) * p * ctl.x + p * p * DROP.x;
			y = (1 - p) ** 2 * s.y + 2 * (1 - p) * p * ctl.y + p * p * DROP.y;
			sc = 1;
			rot = (1 - p) * (i % 2 ? 14 : -12);
		} else {
			const p = ease(t, mid, d.land, 0, 1, SMOOTH);
			x = DROP.x + (f.x - DROP.x) * p;
			y = DROP.y + (f.y - DROP.y) * p;
			sc = 1 - 0.6 * p;
			rot = 0;
		}
		const c = kindColor(d);
		return (
			<div key={d.name} style={{ position: 'absolute', left: x - 120, top: y - 26, width: 240, height: 52, borderRadius: 12, background: '#16161c', border: `1px solid ${rgba(c, 0.6)}`, boxShadow: `0 20px 40px rgba(0,0,0,0.6), 0 0 24px ${rgba(c, 0.3)}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', transform: `rotate(${rot}deg) scale(${sc})`, opacity: t > d.land - 0.08 ? 0 : 1, fontFamily: FONT.sans, zIndex: 8 }}>
				<div style={{ width: 30, height: 30, borderRadius: 8, background: rgba(c, 0.18), display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name={d.web ? 'globe' : 'file'} size={15} color={c} /></div>
				<span style={{ fontSize: 14, fontWeight: 700, color: C.text, whiteSpace: 'nowrap' }}>{d.name}</span>
			</div>
		);
	});

/** The Salesforce logo bounces in, then the opportunity card unfolds under it. */
export const OpportunityCard = ({ t, frame, at, out, opp }) => {
	const logo = sp(frame, Math.round(at * 60), SPRING.pop);
	const unfold = ease(t, at + 0.35, at + 0.95, 0, 1);
	const gone = ease(t, out, out + 0.4, 0, 1);
	if (t < at) return null;
	const r = { x: 1150, y: Y0 + 300, w: 360 };
	return (
		<div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, opacity: 1 - gone, transform: `translateX(${gone * 40}px)`, fontFamily: FONT.sans, perspective: 900 }}>
			<div style={{ position: 'absolute', left: r.w / 2 - 44, top: -84 + (1 - logo) * -140, width: 88, height: 66, borderRadius: 16, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(0,161,224,0.35)', transform: `scale(${0.6 + 0.4 * logo})`, opacity: Math.min(1, logo * 2) }}>
				<Img src={staticFile('logos/salesforce.png')} style={{ width: 66, height: 50, objectFit: 'contain' }} />
			</div>
			<div style={{ transformOrigin: '50% 0', transform: `rotateX(${(1 - unfold) * 88}deg)`, opacity: unfold > 0 ? 1 : 0, borderRadius: 16, border: '1px solid rgba(0,161,224,0.55)', background: '#0b0d12', boxShadow: '0 40px 90px rgba(0,0,0,0.7), 0 0 40px rgba(0,161,224,0.15)', padding: '18px 20px' }}>
				<div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', color: '#38bdf8' }}>OPPORTUNITY</div>
				<div style={{ marginTop: 6, fontSize: 19, fontWeight: 800 }}>{opp.name}</div>
				<div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '110px 1fr', rowGap: 9, fontSize: 13.5 }}>
					{opp.rows.map(([l, v], i) => {
						const k = clamp01((t - at - 0.9 - i * 0.15) / 0.3);
						return (
							<React.Fragment key={l}>
								<span style={{ color: C.text2, opacity: k }}>{l}</span>
								<span style={{ fontWeight: 600, opacity: k, transform: `translateX(${(1 - k) * 10}px)` }}>{v}</span>
							</React.Fragment>
						);
					})}
				</div>
				<div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${BORDER}`, display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: C.text2 }}>
					<Ic name="refresh" size={12} color="#38bdf8" /> Synced from Salesforce · just now
				</div>
			</div>
		</div>
	);
};

/** A verified answer from the Knowledge Agent's sources, building itself in the canvas during the live meeting. */
export const VerifiedCard = ({ t, a, show }) => {
	const k = clamp01((t - a.at) / 0.4) * show;
	if (k <= 0) return null;
	const body = a.body.slice(0, Math.max(0, Math.floor((t - a.at - 0.7) * 70)));
	const src = clamp01((t - a.at - 2.6) / 0.4);
	return (
		<div style={{ position: 'absolute', left: 400, top: Y0 + 256, width: 730, borderRadius: 14, border: `1px solid ${rgba(GREEN, 0.4)}`, background: '#0c0c11', padding: '18px 22px', opacity: k, transform: `translateY(${(1 - k) * 20}px)`, fontFamily: FONT.sans, boxShadow: `0 0 40px ${rgba(GREEN, 0.08)}` }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: C.text2 }}>
				<span style={{ padding: '3px 9px', borderRadius: 999, background: rgba(GREEN, 0.12), color: GREEN, fontWeight: 700 }}>Verified answer</span>
				Maya asked · just now
			</div>
			<div style={{ marginTop: 10, fontSize: 17, fontWeight: 700 }}>"{a.quote}"</div>
			<div style={{ marginTop: 8, minHeight: 44, fontSize: 14.5, lineHeight: 1.5, color: '#d4d4d8' }}>{body}</div>
			<div style={{ marginTop: 12, display: 'flex', gap: 8, opacity: src, transform: `translateY(${(1 - src) * 8}px)` }}>
				<span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 12, color: C.text2 }}><Ic name="file" size={12} color="#3b82f6" /> {a.source}</span>
				<span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 8, border: `1px solid ${rgba('#a855f7', 0.4)}`, fontSize: 12, color: '#d8b4fe' }}><Ic name="stack" size={12} /> Knowledge Agent</span>
			</div>
		</div>
	);
};
