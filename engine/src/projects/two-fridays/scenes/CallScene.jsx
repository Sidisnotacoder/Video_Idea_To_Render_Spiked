import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT } from '../../../core/theme.js';
import { Ic, GREEN, rgba } from '../../../core/kit/Dashboard.jsx';
import { out } from '../timing.js';
import { Bars, DayTag, Person, ScenarioTag } from './common.jsx';

/** Wednesday: the buyer and you on a call, no Digital Colleague yet. The review date lands as a chip. */
const AMBER = '#f59e0b';
const TILES = [
	{ id: 'maya', label: 'Maya', sub: 'Buyer', hue: 205, x: 110 },
	{ id: 'you', label: 'You', sub: 'Seller', hue: 330, x: 1010 },
];

export const CallScene = ({ t, from = 0, p }) => {
	const live = (id) => p.speak.some((s) => s.who === id && t >= s.from && t < s.to);
	return (
		<AbsoluteFill style={{ fontFamily: FONT.sans, color: C.text }}>
			<DayTag t={t} at={from} text={p.dayTag} />
			<ScenarioTag />
			{p.chipAt < 99 && (
				<div style={{ position: 'absolute', left: 960 - 190, top: 52, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 26px', borderRadius: 999, border: `1px solid ${rgba(AMBER, 0.6)}`, background: rgba(AMBER, 0.14), color: '#fcd34d', fontSize: 28, fontWeight: 700, opacity: out(t, p.chipAt, 0.4), transform: `translateY(${(1 - out(t, p.chipAt, 0.5)) * -20}px) scale(${0.9 + 0.1 * out(t, p.chipAt, 0.5)})` }}>
					<Ic name="calendar" size={26} color="#fcd34d" /> Security review · Thu
				</div>
			)}
			{TILES.map((tile, i) => {
				const e = out(t, from + 0.05 + 0.12 * i, 0.6);
				const on = live(tile.id);
				const sheen = ((t * 0.22 + i * 0.3) % 1) * 160 - 30;
				return (
					<div key={tile.id} style={{ position: 'absolute', left: tile.x, top: 170 + (1 - e) * 36, width: 800, height: 560, borderRadius: 32, overflow: 'hidden', background: `linear-gradient(155deg, hsl(${tile.hue} 30% 21%), hsl(${tile.hue + 22} 34% 9%))`, border: `${on ? 3 : 1}px solid ${on ? GREEN : 'rgba(255,255,255,0.12)'}`, boxShadow: on ? `0 0 ${60 + 14 * Math.sin(t * 6)}px ${rgba(GREEN, 0.4)}` : '0 30px 80px rgba(0,0,0,0.55)', opacity: e }}>
						<div style={{ position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${sheen - 12}%, rgba(255,255,255,0.06) ${sheen}%, transparent ${sheen + 12}%)` }} />
						<div style={{ position: 'absolute', left: 400 - 100, top: 150, transform: `scale(${1 + 0.012 * Math.sin(t * 1.4 + i)})` }}><Person label={tile.label} hue={tile.hue} size={200} ring={on} /></div>
						<div style={{ position: 'absolute', left: 24, bottom: 24, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 999, background: 'rgba(0,0,0,0.6)', fontSize: 30, fontWeight: 700 }}>
							{tile.label}<span style={{ color: C.text2, fontWeight: 500, fontSize: 22 }}>{tile.sub}</span>
						</div>
						{on && <div style={{ position: 'absolute', right: 24, bottom: 24, padding: '12px 14px', borderRadius: 14, background: 'rgba(0,0,0,0.6)' }}><Bars t={t} n={7} h={30} w={5} /></div>}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
