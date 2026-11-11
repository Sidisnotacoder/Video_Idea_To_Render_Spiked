import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, RED, rgba } from '../../../core/kit/Dashboard.jsx';
import cues from '../cues.json';
import { DocCard } from '../../../core/fx/DocCard.jsx';
import { Orb } from '../../../core/fx/Orb.jsx';
import { glass } from '../../../core/fx/glass.js';
import { FPS, name, out, ramp, win } from '../timing.js';

/**
 * The live moment. Ruby's orb fills the left, moving to Ruby's real voice; Maya, Priya and
 * Daniel stack on the right. Whoever speaks gets a ring and bars. When Ruby answers, the
 * evidence card lifts out of the orb: the source document with the sentence highlighted.
 * Set `ruby.clip` in cues.json to a recorded take and it plays in the orb's place.
 */
const RUBY_PANEL = { x: 130, y: 112, w: 890, h: 714 };
const COLX = 1060;
const PEOPLE = [
	{ id: 'maya', label: 'Maya', sub: 'Client', hue: 205, y: 112 },
	{ id: 'priya', label: 'Priya', sub: 'You', hue: 330, y: 350 },
	{ id: 'daniel', label: 'Daniel', sub: '', hue: 152, y: 588 },
];
const TILE_H = 226;

const Bars = ({ t, n = 5, h = 24, w = 4 }) => (
	<div style={{ display: 'flex', alignItems: 'flex-end', gap: w, height: h }}>
		{Array.from({ length: n }).map((_, i) => (
			<div key={i} style={{ width: w, borderRadius: 2, background: '#fff', height: h * 0.25 + h * 0.75 * Math.abs(Math.sin(t * 9 + i * 1.3)) }} />
		))}
	</div>
);

export const MeetingScene = ({ t, from = 0, p }) => {
	const audio = useAudioData(staticFile('ads/vo/RUBY.wav'));
	const [rf, rt] = p.ruby;
	const speaking = t >= rf && t < rt;
	let spectrum = null, level = 0;
	if (audio && speaking) {
		const frame = Math.round((t - rf) * FPS);
		spectrum = visualizeAudio({ audioData: audio, frame, fps: FPS, numberOfSamples: 32, optimizeFor: 'speed' });
		level = Math.min(1, (spectrum.slice(0, 12).reduce((a, b) => a + b, 0) / 12) * 6);
	}
	const speaker = (id) => p.speak.some((s) => s.who === id && t >= s.from && t < s.to);
	const enter = out(t, from + 0.05, 0.6);
	const dim = (p.dim ?? 0) * (1 - ramp(t, (p.dimUntil ?? 0) - 0.5, 0.5));
	const clip = cues.ruby.clip;

	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text }}>
			<div style={{ position: 'absolute', left: RUBY_PANEL.x, top: 48, display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 700 }}>
				<span style={{ width: 12, height: 12, borderRadius: '50%', background: RED, boxShadow: `0 0 ${10 + 6 * Math.sin(t * 5)}px ${RED}` }} />
				{cues.meeting.title}
				<span style={{ color: C.text2, fontWeight: 500, fontSize: 22 }}>· 4 people</span>
			</div>

			{/* Ruby */}
			<div style={{ position: 'absolute', left: RUBY_PANEL.x, top: RUBY_PANEL.y, width: RUBY_PANEL.w, height: RUBY_PANEL.h, ...glass({ borderRadius: 34, border: `1.5px solid ${speaking ? rgba(RED, 0.65) : 'rgba(255,255,255,0.13)'}`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), 0 50px 110px rgba(0,0,0,0.62), 0 0 ${speaking ? 70 + 40 * level : 0}px ${rgba(RED, 0.35)}` }), overflow: 'hidden', opacity: enter, transform: `translateY(${(1 - enter) * 30}px)` }}>
				{clip ? (
					<OffthreadVideo src={staticFile(clip)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
				) : (
					<div style={{ position: 'absolute', left: RUBY_PANEL.w / 2 - 190, top: RUBY_PANEL.h / 2 - 220 }}>
						<Orb t={t} size={380} spectrum={spectrum} level={level} />
					</div>
				)}
				<div style={{ position: 'absolute', left: 28, bottom: 26, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', borderRadius: 999, background: 'rgba(0,0,0,0.55)', fontSize: 26, fontWeight: 700 }}>
					<Ic name="bot" size={24} color="#fca5a5" /> {name}
					<span style={{ color: C.text2, fontWeight: 500, fontSize: 20 }}>Digital Colleague</span>
				</div>
				{speaking && (
					<div style={{ position: 'absolute', right: 28, bottom: 26, padding: '12px 16px', borderRadius: 14, background: 'rgba(0,0,0,0.55)' }}>
						<Bars t={t} n={7} h={28} w={5} />
					</div>
				)}
			</div>

			{/* the others */}
			{PEOPLE.map((who, i) => {
				const live = speaker(who.id);
				const e = out(t, from + 0.05 + 0.12 * (i + 1), 0.6);
				const sheen = ((t * 0.22 + i * 0.3) % 1) * 160 - 30;
				return (
					<div key={who.id} style={{ position: 'absolute', left: COLX, top: who.y + (1 - e) * 34, width: 720, height: TILE_H, borderRadius: 26, overflow: 'hidden', background: `linear-gradient(155deg, hsl(${who.hue} 30% 21%), hsl(${who.hue + 22} 34% 9%))`, border: `${live ? 2.5 : 1}px solid ${live ? GREEN : 'rgba(255,255,255,0.12)'}`, boxShadow: live ? `0 0 ${50 + 12 * Math.sin(t * 6)}px ${rgba(GREEN, 0.4)}` : '0 24px 60px rgba(0,0,0,0.5)', opacity: e * (who.id === 'daniel' && t > p.evidenceAt ? 0.45 : 1) }}>
						<div style={{ position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${sheen - 12}%, rgba(255,255,255,0.06) ${sheen}%, transparent ${sheen + 12}%)` }} />
						<div style={{ position: 'absolute', left: 36, top: TILE_H / 2 - 62, width: 124, height: 124, borderRadius: '50%', background: `linear-gradient(140deg, hsl(${who.hue} 48% 48%), hsl(${who.hue + 30} 44% 26%))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 700, transform: `scale(${1 + 0.012 * Math.sin(t * 1.4 + i)})`, boxShadow: live ? `0 0 0 6px ${rgba(GREEN, 0.35)}` : 'none' }}>{who.label[0]}</div>
						<div style={{ position: 'absolute', left: 186, top: TILE_H / 2 - 34 }}>
							<div style={{ fontSize: 34, fontWeight: 700 }}>{who.label}</div>
							{who.sub && <div style={{ fontSize: 20, color: C.text2, marginTop: 2 }}>{who.sub}</div>}
						</div>
						{live && (
							<div style={{ position: 'absolute', right: 22, bottom: 20, padding: '10px 12px', borderRadius: 12, background: 'rgba(0,0,0,0.55)' }}>
								<Bars t={t} />
							</div>
						)}
					</div>
				);
			})}

			{/* a question hanging in the air (ad C) */}
			{p.bubble && (
				<div style={{ position: 'absolute', left: COLX + 150, top: PEOPLE[0].y + 44, maxWidth: 520, padding: '18px 26px', borderRadius: 24, background: 'rgba(255,255,255,0.96)', color: '#111', fontSize: 30, fontWeight: 600, opacity: win(t, p.bubble.from, p.bubble.to, 0.3), transform: `scale(${0.88 + 0.12 * out(t, p.bubble.from, 0.5)})`, transformOrigin: '0 100%', boxShadow: '0 30px 80px rgba(0,0,0,0.55)' }}>
					{p.bubble.text}
				</div>
			)}

			{/* the evidence, lifted out of the orb */}
			<DocCard t={t} at={p.evidenceAt} from={{ x: RUBY_PANEL.x + RUBY_PANEL.w / 2 - 80, y: RUBY_PANEL.y + RUBY_PANEL.h / 2 - 60 }} to={{ x: 1040, y: 538, w: 760, h: 272 }} source={cues.meeting.source} />

			{dim > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />}
		</AbsoluteFill>
	);
};
