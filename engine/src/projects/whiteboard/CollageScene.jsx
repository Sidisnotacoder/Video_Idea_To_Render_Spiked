import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, monochrome } from '../../core/theme.js';
import { SMOOTH, SPRING, ease, sp } from '../../core/anim.js';
import { DotGrid } from '../../core/kit/LogoFootball.jsx';
import { BarChart, DiagramCard, LineChart, MinutesCard, NoteCard, PieChart, StatTiles, TableCard } from './wb/cards.jsx';
import { BAR, DIAGRAM_V2, KPIS, LINE, MINUTES, NOTE, PIE, TABLE } from './wb/mockData.js';
import { ScenarioTag } from './ScenarioTag.jsx';
import cues from './cues.json';
import { FPS } from './timing.js';

/**
 * Every kind of card the whiteboard draws, as an uneven (bento) wall: the visual cards (diagram, bar, pie, line) big,
 * the text cards (big numbers, note, table, minutes) small down the right. Each tile is a small whiteboard screen with
 * the real card in it, playing its own entrance as it pops in; the camera starts close on the diagram and pulls back
 * as the rest arrive. A tile draws its card at scale `s` (centred, or top-aligned and faded out at the bottom for the
 * tall text cards that would otherwise be too small to read).
 */
const K = cues.collage;
const TILES = [
	{ r: { x: 60, y: 180, w: 760, h: 400 }, s: 0.43, draw: (t) => <DiagramCard t={t} w={1680} fs={33} d={DIAGRAM_V2} /> },
	{ r: { x: 840, y: 180, w: 520, h: 400 }, s: 0.43, draw: (t) => <BarChart t={t} w={1140} fs={33} d={BAR} id="cb" /> },
	{ r: { x: 1380, y: 180, w: 480, h: 190 }, s: 0.34, draw: (t) => <StatTiles t={t} w={1140} fs={33} d={KPIS} /> },
	{ r: { x: 1380, y: 390, w: 480, h: 190 }, s: 0.4, draw: (t) => <NoteCard t={t} w={1140} fs={33} d={NOTE} /> },
	{ r: { x: 60, y: 600, w: 600, h: 400 }, s: 0.49, draw: (t) => <PieChart t={t} w={1140} fs={33} d={PIE} /> },
	{ r: { x: 680, y: 600, w: 600, h: 400 }, s: 0.46, draw: (t) => <LineChart t={t} w={1140} fs={33} d={LINE} id="cl" /> },
	{ r: { x: 1300, y: 600, w: 560, h: 190 }, s: 0.318, top: true, draw: (t) => <TableCard t={t} w={1680} fs={33} d={TABLE} /> },
	{ r: { x: 1300, y: 810, w: 560, h: 190 }, s: 0.318, top: true, draw: (t) => <MinutesCard t={t} w={1680} fs={33} d={MINUTES} /> },
];
const TILE_BG = '#080c14';

export const CollageScene = () => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const pull = interpolate(t, K.pull, [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
	const r0 = TILES[0].r;
	const first = { x: r0.x + r0.w / 2, y: r0.y + r0.h / 2 };
	const z = 1.55 - 0.55 * pull;
	const fx = first.x + (960 - first.x) * pull;
	const fy = first.y + (540 - first.y) * pull;
	const head = ease(t, 1.6, 2.2, 0, 1);
	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text, opacity: ease(frame, 0, 12, 0, 1) }}>
			<DotGrid />
			<div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${960 - fx * z}px, ${540 - fy * z}px) scale(${z})` }}>
				{TILES.map((tile, i) => {
					const at = K.first + K.step * i;
					const pop = sp(frame, Math.round(at * FPS), SPRING.pop);
					if (t < at - 0.05) return null;
					const { r, s: sc } = tile;
					return (
						<div key={i} style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 20, overflow: 'hidden', background: `radial-gradient(circle at 50% 30%, #101b30, ${TILE_BG} 75%)`, border: '1px solid rgba(96,165,250,0.28)', boxShadow: '0 24px 60px rgba(0,0,0,0.55)', transform: `scale(${0.7 + 0.3 * pop})`, opacity: Math.min(1, pop * 1.6) }}>
							<div style={{ position: 'absolute', left: 0, top: 0, width: r.w / sc, height: r.h / sc, transform: `scale(${sc})`, transformOrigin: '0 0', display: 'flex', alignItems: tile.top ? 'flex-start' : 'center', justifyContent: 'center', paddingTop: tile.top ? 40 : 0, boxSizing: 'border-box' }}>
								{tile.draw(t - at)}
							</div>
							{tile.top && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%', background: `linear-gradient(180deg, rgba(8,12,20,0), ${TILE_BG} 85%)` }} />}
							<div style={{ position: 'absolute', left: 14, bottom: 12, padding: '4px 16px', borderRadius: 12, background: 'rgba(8,8,9,0.82)', border: '1px solid rgba(255,255,255,0.12)', fontSize: 30, fontWeight: 700, color: C.text }}>{K.tiles[i]}</div>
						</div>
					);
				})}
			</div>
			<div style={{ position: 'absolute', top: 70, width: '100%', textAlign: 'center', opacity: head, transform: `translateY(${(1 - head) * 24}px)` }}>
				<span style={{ fontSize: 76, fontWeight: 800, letterSpacing: '-0.04em', ...monochrome }}>Ask for any of these.</span>
			</div>
			<ScenarioTag opacity={head} />
		</AbsoluteFill>
	);
};
