import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { EXPO_IN, EXPO_OUT, SPRING, ease, sp } from '../../../core/anim.js';
import { Dot, Reveal } from '../../../core/components/ui.jsx';
import cues from './cues.json';
import { CROPS, FPS, SRC, sectionLength } from './timing.js';
import { Clip } from './Clip.jsx';

/**
 * A wall of Concierge answers: twelve tiles cut from both recordings, each
 * captioned with the doubt it answers. The camera starts on the lead tile and
 * pulls back as the rest pop in; the speaking tiles light up one after
 * another, their voices softened (`*-soft.wav`) and kept low over the music.
 * "Have a doubt? Ask the Digital Concierge." sits over the wall until it
 * collapses to the center.
 */
const COLS = 4;
const TW = 420;
const TH = Math.round(TW / 1.566);
const GAP = 24;
const GW = COLS * TW + (COLS - 1) * GAP;
const GH = 3 * TH + 2 * GAP;
const { tiles: TILES, lead: LEAD } = cues.collage;
const PULL = [0, 96];
const FADE = [420, 480];
const TEXT = 104; // the line lands once the camera has pulled back

const cell = (i) => ({ x: (i % COLS) * (TW + GAP), y: Math.floor(i / COLS) * (TH + GAP) });
const center = (i) => ({ x: cell(i).x + TW / 2, y: cell(i).y + TH / 2 });
const dist = (i) => Math.hypot(center(i).x - center(LEAD).x, (center(i).y - center(LEAD).y) * 1.4) / (TW + GAP);
const popAt = (i) => (i === LEAD ? 0 : Math.round(10 + dist(i) * 16));

export const Collage = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('collage');
	const pull = ease(frame, PULL[0], PULL[1], 0, 1, EXPO_OUT);
	const zoom = interpolate(pull, [0, 1], [2.2, 1]) * (1 + 0.04 * ease(frame, PULL[1], len, 0, 1));
	const lc = center(LEAD);
	// the camera moves from the lead tile's center to the grid's center
	const cx = interpolate(pull, [0, 1], [lc.x, GW / 2]);
	const cy = interpolate(pull, [0, 1], [lc.y, GH / 2]);
	const collapse = ease(frame, len - 50, len - 8, 0, 1, EXPO_IN);

	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans }}>
			<div style={{ position: 'absolute', left: 960 - cx * zoom, top: 540 - cy * zoom, width: GW, height: GH, transformOrigin: '0 0', transform: `scale(${zoom})` }}>
				{TILES.map((tile, i) => {
					const pop = popAt(i);
					const k = sp(frame, pop, SPRING.magnet);
					const c = cell(i);
					const toMid = { x: GW / 2 - center(i).x, y: GH / 2 - center(i).y };
					const fold = Math.min(1, collapse * (1.2 + dist(i) * 0.15));
					if (frame < pop) return null;
					return (
						<div key={i} style={{ position: 'absolute', left: c.x + toMid.x * fold, top: c.y + toMid.y * fold, width: TW, height: TH, opacity: Math.min(1, k * 1.5) * (1 - fold), transform: `scale(${(0.7 + 0.3 * k) * (1 - 0.6 * fold)})` }}>
							<Tile tile={tile} pop={pop} len={len} frame={frame} />
						</div>
					);
				})}
			</div>
			<Doubt frame={frame} out={collapse} />
			<AbsoluteFill style={{ background: '#000', opacity: ease(frame, len - 14, len, 0, 1) }} />
		</AbsoluteFill>
	);
};

const Tile = ({ tile, pop, len, frame }) => {
	const speaks = tile.voiceAt !== undefined;
	const voiceAt = speaks ? Math.max(pop, tile.voiceAt) : pop;
	// line the recording up so `from` plays as this tile's voice comes in
	const startFrom = Math.max(0, Math.round(tile.from * FPS) - (voiceAt - pop));
	const length = SRC[`${tile.src}Len`];
	const vol = (f) => {
		const at = voiceAt + f;
		const fadeIn = interpolate(at, [voiceAt, voiceAt + 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
		const fadeOut = interpolate(at, FADE, [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
		// the lead steps back as the others join
		const level = tile.volume >= 1 ? interpolate(at, [100, 150], [1, 0.55], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : tile.volume;
		return cues.collage.voiceGain * fadeIn * fadeOut * level;
	};
	const live = speaks && frame >= voiceAt && frame < FADE[1];
	const crop = CROPS[tile.crop];
	const drift = ease(frame, pop, len, 0, 1, (t) => t);
	const view = { ...crop, x: crop.x + crop.w * 0.03 * drift, y: crop.y + crop.h * 0.02 * drift, w: crop.w * (1 - 0.06 * drift), h: crop.h * (1 - 0.06 * drift) };
	return (
		<div style={{ position: 'absolute', inset: 0, borderRadius: 16, overflow: 'hidden', background: C.s1, border: `1px solid ${live ? 'rgba(239,68,68,0.55)' : C.line2}`, boxShadow: live ? '0 0 36px rgba(239,68,68,0.25)' : '0 20px 50px rgba(0,0,0,0.5)' }}>
			<Sequence from={pop} layout="none">
				<Clip src={SRC[tile.src]} w={TW} h={TH} view={view} startFrom={startFrom} length={length} hold={tile.hold ? Math.round(tile.hold * FPS) : length} duration={len - pop} />
			</Sequence>
			{speaks && (
				<Sequence from={voiceAt} durationInFrames={FADE[1] - voiceAt} layout="none">
					<Audio src={staticFile(SRC[`${tile.src}Soft`])} startFrom={Math.round(tile.from * FPS)} volume={vol} />
				</Sequence>
			)}
			<div style={{ position: 'absolute', left: 12, top: 12, right: 12, display: 'flex' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', borderRadius: 999, background: 'rgba(0,0,0,0.74)', border: `1px solid ${C.line}`, color: C.text, fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap' }}>
					{live && <Dot color={C.red} size={8} pulse={((frame - voiceAt) % 36) / 36} />}
					{tile.q}
				</div>
			</div>
		</div>
	);
};

/** "Have a doubt? / Ask the Digital Concierge." over the wall, on a soft scrim. */
const Doubt = ({ frame, out }) => {
	const type = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 112, lineHeight: 1.06, letterSpacing: '-0.045em' };
	const dot = sp(frame, TEXT + 30, SPRING.pop);
	const shown = ease(frame, TEXT - 10, TEXT + 14, 0, 1) * (1 - out);
	return (
		<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
			<AbsoluteFill style={{ background: 'radial-gradient(48% 42% at 50% 50%, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.6) 55%, rgba(0,0,0,0.25) 100%)', opacity: shown }} />
			<div style={{ textAlign: 'center', opacity: 1 - out, transform: `scale(${1 - 0.08 * out})` }}>
				<Reveal start={TEXT}><span style={{ ...type, color: C.text2 }}>Have a doubt?</span></Reveal>
				<Reveal start={TEXT + 12}>
					<span style={{ ...type, ...monochrome }}>Ask the Digital Concierge</span>
					<span style={{ display: 'inline-block', width: 24, height: 24, marginLeft: 8, background: C.logoRed, transform: `scale(${dot})` }} />
				</Reveal>
			</div>
		</AbsoluteFill>
	);
};
