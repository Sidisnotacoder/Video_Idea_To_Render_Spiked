import React from 'react';
import { OffthreadVideo, Sequence, staticFile } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { sf } from './timing.js';
import { GREEN, RED, Ic, Y0, rgba } from '../../../core/kit/Dashboard.jsx';

/**
 * The Concierge's floating card, as in the app: header, her video, and the
 * Mute / CC / Share / End controls. The video is the face area of the
 * recordings, looped per segment: idle (listening) between answers, talking
 * while a recorded answer plays. `segments` are in stage seconds.
 */
export const CARD = { x: 1160, y: Y0 + 520, w: 350, vh: 320 };
// the new recordings (concierge/ref*.mp4, guide/idle-*.mp4): 1776×880, her tile at about (1473, 530)
const NEW_FACE = { x: 1473, y: 530, w: 162, srcW: 1776, srcH: 880 };

const Loop = ({ seg, face }) => {
	const S = CARD.w / face.w;
	const L = Math.round((seg.to - seg.from) * 60);
	const total = sf(seg.end - seg.start);
	const n = Math.ceil(total / L);
	return Array.from({ length: n }).map((_, k) => (
		<Sequence key={k} from={sf(seg.start) + k * L} durationInFrames={Math.min(L, total - k * L)} layout="none">
			<OffthreadVideo
				src={staticFile(seg.src)}
				startFrom={Math.round(seg.from * 60)}
				muted
				style={{ position: 'absolute', left: -face.x * S, top: -face.y * S, width: face.srcW * S, height: face.srcH * S, maxWidth: 'none', filter: 'contrast(1.06) saturate(1.06)' }}
			/>
		</Sequence>
	));
};

export const ConciergeCard = ({ open, talking, segments, pulse, title = 'Spiked Concierge', face = NEW_FACE }) => (
	<div
		style={{
			position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, borderRadius: 16, overflow: 'hidden', background: '#111116',
			border: `1px solid ${talking ? rgba(RED, 0.6) : C.line2}`,
			boxShadow: `0 40px 100px rgba(0,0,0,0.75), 0 0 ${talking ? 50 : 0}px rgba(239,68,68,0.3)`,
			transformOrigin: '100% 100%', transform: `translate(${(1 - open) * 300}px, ${(1 - open) * 330}px) scale(${0.25 + 0.75 * open})`, opacity: Math.min(1, open * 1.4),
			fontFamily: FONT.sans, color: C.text,
		}}
	>
		<div style={{ height: 42, display: 'flex', alignItems: 'center', gap: 9, padding: '0 12px', borderBottom: `1px solid ${C.line}` }}>
			<span style={{ color: C.muted, fontSize: 14 }}>⋮⋮</span>
			<div style={{ width: 24, height: 24, borderRadius: 6, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Ic name="bot" size={13} /></div>
			<span style={{ fontSize: 14, fontWeight: 700 }}>{title}</span>
			<span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: GREEN, fontWeight: 700 }}>
				<span style={{ width: 6, height: 6, borderRadius: '50%', background: GREEN }} /> Live
			</span>
			<span style={{ marginLeft: 'auto', color: C.text2, fontSize: 16 }}>×</span>
		</div>
		<div style={{ position: 'relative', width: CARD.w, height: CARD.vh, overflow: 'hidden', background: '#000' }}>
			{segments.map((seg) => <Loop key={seg.start} seg={seg} face={face} />)}
			{talking && (
				<div style={{ position: 'absolute', left: 12, bottom: 12, display: 'flex', alignItems: 'flex-end', gap: 3, height: 18, padding: '6px 8px', borderRadius: 8, background: 'rgba(0,0,0,0.55)' }}>
					{[0, 1, 2, 3, 4].map((i) => (
						<div key={i} style={{ width: 3, borderRadius: 2, background: '#fff', height: 4 + 12 * Math.abs(Math.sin(pulse * Math.PI * 2 + i * 1.3)) }} />
					))}
				</div>
			)}
		</div>
		<div style={{ height: 50, display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px' }}>
			{[['mic', 'Mute'], [null, 'CC'], ['monitor', 'Share'], [null, '× End']].map(([i, l]) => (
				<div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 11px', borderRadius: 999, background: '#27272f', fontSize: 12, fontWeight: 600 }}>
					{i && <Ic name={i} size={11} />} {l}
				</div>
			))}
		</div>
	</div>
);
