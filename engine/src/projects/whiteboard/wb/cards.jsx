import React from 'react';
import { Easing, interpolate } from 'remotion';
import { FONT } from '../../../core/theme.js';
import { Logo, Mark } from '../../../core/components/Logo.jsx';
import { WB } from './palette.js';

/**
 * The whiteboard's native cards, rebuilt from Spiked-AI-Tavus origin/main whiteboard-renderer/src/native.css and
 * src/native/*.tsx. Every card is a pure function of `t` (seconds since the card arrived) so its CSS entrance and chart
 * animations replay frame-exact. `fs` is the card's base text size (the renderer's --wb-fs; 33 px on a 1920 share) and
 * `w` its width (59.4 vw, or 87.5 vw for the wide cards: tables, diagrams, minutes). px values from the CSS (set for
 * 22 px text) scale by u = fs / 22.
 */
const IN = Easing.bezier(0.2, 0.8, 0.2, 1);
const OUT = Easing.out(Easing.cubic);
export const k01 = (t, a, d, easing = IN) => interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

/** `**bold**` -> <strong>, the only markdown the mock bodies use. */
const md = (s) => s.split('**').map((p, i) => (i % 2 ? <strong key={i} style={{ color: '#fff', fontWeight: 700 }}>{p}</strong> : p));

export const WbCard = ({ t, w, fs, title, children }) => {
	const k = k01(t, 0, 0.4);
	return (
		<div style={{ width: w, boxSizing: 'border-box', fontFamily: FONT.sans, fontSize: fs, lineHeight: 1.5, color: WB.ink, padding: '1.36em 1.64em 1.45em', background: `linear-gradient(160deg, ${WB.cardTop}, ${WB.cardBottom})`, border: `1px solid ${WB.cardBorder}`, borderRadius: 20 * (fs / 22) * 0.75, boxShadow: '0 0 0 1px rgba(96,165,250,.08), inset 0 1px 0 rgba(255,255,255,.06)', overflow: 'hidden', opacity: k, transform: `translateY(${14 * (1 - k)}px) scale(${0.985 + 0.015 * k})` }}>
			{title && (
				<div style={{ margin: '0 0 .62em', fontSize: '1.45em', lineHeight: 1.2, fontWeight: 750, letterSpacing: '-.015em', color: '#fff' }}>
					<div style={{ width: '1.2em', height: '.13em', borderRadius: 2, background: WB.red, marginBottom: '.45em' }} />
					{title}
				</div>
			)}
			{children}
		</div>
	);
};

const P = ({ children, style }) => <div style={{ margin: '.6em 0', ...style }}>{children}</div>;

export const NoteCard = ({ t, w, fs, d }) => (
	<WbCard t={t} w={w} fs={fs} title={d.title}>
		{d.body.map((p, i) => <P key={i} style={i === 0 ? { marginTop: 0 } : i === d.body.length - 1 ? { marginBottom: 0 } : {}}>{md(p)}</P>)}
	</WbCard>
);

export const TableCard = ({ t, w, fs, d }) => {
	const cell = { padding: '.6em .9em', textAlign: 'left' };
	return (
		<WbCard t={t} w={w} fs={fs} title={d.title}>
			<div style={{ border: '1px solid rgba(148,163,184,.26)', borderRadius: 14 * (fs / 22), overflow: 'hidden' }}>
				<table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.92em' }}>
					<thead>
						<tr>{d.head.map((h) => <th key={h} style={{ ...cell, background: 'rgba(96,165,250,.16)', fontWeight: 700, letterSpacing: '.02em' }}>{h}</th>)}</tr>
					</thead>
					<tbody>
						{d.rows.map((r, i) => (
							<tr key={i}>{r.map((c, j) => <td key={j} style={{ ...cell, borderTop: '1px solid rgba(148,163,184,.18)', background: i % 2 ? 'rgba(255,255,255,.03)' : 'transparent' }}>{c}</td>)}</tr>
						))}
					</tbody>
				</table>
			</div>
		</WbCard>
	);
};

export const StatTiles = ({ t, w, fs, d }) => {
	const u = fs / 22;
	return (
		<WbCard t={t} w={w} fs={fs} title={d.title}>
			<P style={{ marginTop: 0 }}>{d.intro}</P>
			<div style={{ display: 'grid', gridTemplateColumns: `repeat(${d.tiles.length}, minmax(0, 1fr))`, gap: 14 * u, margin: '.8em 0' }}>
				{d.tiles.map(([v, l]) => (
					<div key={l} style={{ minWidth: 0, background: 'rgba(96,165,250,.1)', border: '1px solid rgba(96,165,250,.3)', borderRadius: 16 * u, padding: `${14 * u}px ${16 * u}px` }}>
						<div style={{ fontSize: '1.7em', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-.02em', color: '#fff', whiteSpace: 'nowrap' }}>{v}</div>
						<div style={{ marginTop: 6 * u, fontSize: '.68em', letterSpacing: '.1em', textTransform: 'uppercase', color: WB.muted }}>{l}</div>
					</div>
				))}
			</div>
			<P style={{ marginBottom: 0 }}>{d.outro}</P>
		</WbCard>
	);
};

/** Minutes block icons (stroke icons, as Minutes.tsx draws them). */
const ICON = {
	summary: <><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="14" y2="17" /></>,
	decisions: <polyline points="20 6 9 17 4 12" />,
	questions: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7" /><line x1="12" y1="17" x2="12" y2="17.01" /></>,
	actions: <><line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></>,
	risks: <><path d="M12 3 2 20h20L12 3z" /><line x1="12" y1="10" x2="12" y2="14" /><line x1="12" y1="17" x2="12" y2="17.01" /></>,
};
const BLOCK = {
	summary: { c: WB.muted, bg: 'rgba(148,163,184,.09)', line: 'rgba(148,163,184,.3)', head: 'Summary' },
	decisions: { c: WB.green, bg: 'rgba(52,211,153,.09)', line: 'rgba(52,211,153,.32)', head: 'Decisions' },
	questions: { c: WB.amber, bg: 'rgba(251,191,36,.09)', line: 'rgba(251,191,36,.32)', head: 'Open questions' },
	actions: { c: WB.accent, bg: 'rgba(96,165,250,.1)', line: 'rgba(96,165,250,.34)', head: 'Next steps' },
	risks: { c: WB.rose, bg: 'rgba(248,113,113,.09)', line: 'rgba(248,113,113,.32)', head: 'Risks' },
};
const Chip = ({ kind, children }) => (
	<span style={{ display: 'inline-block', fontSize: '.68em', fontWeight: 700, letterSpacing: '.04em', padding: '.22em .75em', borderRadius: 999, whiteSpace: 'nowrap', background: kind === 'due' ? 'rgba(251,191,36,.2)' : 'rgba(96,165,250,.22)', color: kind === 'due' ? '#fde68a' : '#bfdbfe' }}>{children}</span>
);
const Block = ({ kind, u, full, children }) => {
	const b = BLOCK[kind];
	return (
		<div style={{ gridColumn: full ? '1 / -1' : 'auto', background: b.bg, border: `1px solid ${b.line}`, borderLeft: `${5 * u}px solid ${b.c}`, borderRadius: 16 * u, padding: `${16 * u}px ${20 * u}px ${18 * u}px` }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: '.55em', margin: '0 0 .55em', fontSize: '.72em', fontWeight: 750, letterSpacing: '.13em', textTransform: 'uppercase', color: b.c }}>
				<svg viewBox="0 0 24 24" style={{ width: '1.55em', height: '1.55em', flex: 'none' }} fill="none" stroke={b.c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{ICON[kind]}</svg>
				{b.head}
			</div>
			{children}
		</div>
	);
};
const Items = ({ items }) => (
	<div>
		{items.map((it, i) => (
			<div key={i} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '.25em .6em', padding: i ? '.4em 0' : '0 0 .4em', borderTop: i ? '1px solid rgba(148,163,184,.13)' : 'none' }}>
				<span style={{ flex: '1 1 auto', minWidth: 0 }}>{typeof it === 'string' ? it : it.text}</span>
				{it.owner && <Chip kind="owner">{it.owner}</Chip>}
				{it.due && <Chip kind="due">{it.due}</Chip>}
			</div>
		))}
	</div>
);

export const MinutesCard = ({ t, w, fs, d, cols = 2 }) => {
	const u = fs / 22;
	return (
		<WbCard t={t} w={w} fs={fs} title={d.title}>
			<P style={{ marginTop: 0 }}>{d.intro}</P>
			<div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: 16 * u, marginTop: 18 * u }}>
				<Block kind="summary" u={u} full><div>{d.summary}</div></Block>
				<Block kind="decisions" u={u}><Items items={d.decisions} /></Block>
				<Block kind="questions" u={u}><Items items={d.questions} /></Block>
				<Block kind="actions" u={u}><Items items={d.steps} /></Block>
				<Block kind="risks" u={u}><Items items={d.risks} /></Block>
			</div>
		</WbCard>
	);
};

/**
 * A layered `flowchart LR` as the renderer's mermaid theme draws it: one cluster per layer, one box each, arrows left to
 * right and a dotted feedback edge back to the gateway. A layer marked `new` gets the diff highlight (green stroke 3 and a
 * 1.1 s glow pulse, three times), as src/diagram-diff.ts marks boxes added by an edit.
 */
export const DiagramCard = ({ t, w, fs, d }) => {
	const n = d.layers.length;
	const VW = 1600;
	const VH = 500;
	const cw = n === 4 ? 340 : 400;
	const gap = (VW - 40 - n * cw) / (n - 1);
	const cx = (i) => 20 + i * (cw + gap);
	const ny = 120;
	const nh = 120;
	const nw = cw - 60;
	const draw = k01(t, 0.3, 0.3, OUT); // .wb-diagram fades in once mermaid has laid out
	const pulse = (p) => (p < 0 || p > 3.3 ? 0 : 0.5 - 0.5 * Math.cos(((p % 1.1) / 1.1) * Math.PI * 2));
	const midY = ny + nh / 2;
	const fbY = ny + nh + 190; // the curve's low point clears the cluster boxes
	return (
		<WbCard t={t} w={w} fs={fs} title={d.title}>
			<svg viewBox={`0 0 ${VW} ${VH}`} style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible', opacity: draw, fontFamily: FONT.sans }}>
				<defs>
					<marker id="wb-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
						<path d="M0 0 L10 5 L0 10 z" fill={WB.edge} />
					</marker>
				</defs>
				{d.layers.map((L, i) => {
					const g = L.new ? pulse(t - 0.4) : 0;
					const stroke = L.new ? WB.green : WB.accent;
					const sw = L.new ? 3 : 2;
					const x = cx(i);
					const nx = x + 30;
					return (
						<g key={L.name} style={{ filter: g > 0.01 ? `drop-shadow(0 0 ${14 * g}px rgba(52,211,153,${0.95 * g}))` : 'none' }}>
							<rect x={x} y={20} width={cw} height={VH - 175} rx={10} fill={WB.cluster} stroke={L.new ? WB.green : WB.clusterLine} strokeWidth={L.new ? 3 : 1.5} />
							<text x={x + cw / 2} y={66} textAnchor="middle" fontSize={30} fontWeight={600} fill={WB.soft}>{L.name}</text>
							{L.db ? (
								<g>
									<path d={`M${nx} ${ny + 16} v${nh - 32} a${nw / 2} 16 0 0 0 ${nw} 0 v${-(nh - 32)}`} fill={WB.node} stroke={stroke} strokeWidth={sw} />
									<ellipse cx={nx + nw / 2} cy={ny + 16} rx={nw / 2} ry={16} fill={WB.node} stroke={stroke} strokeWidth={sw} />
								</g>
							) : (
								<rect x={nx} y={ny} width={nw} height={nh} rx={8} fill={WB.node} stroke={stroke} strokeWidth={sw} />
							)}
							<text x={nx + nw / 2} y={midY + 12 + (L.db ? 8 : 0)} textAnchor="middle" fontSize={32} fill={WB.ink}>{L.node}</text>
						</g>
					);
				})}
				{d.layers.slice(0, -1).map((L, i) => (
					<line key={L.name} x1={cx(i) + 30 + nw} y1={midY} x2={cx(i + 1) + 30 - 4} y2={midY} stroke={WB.edge} strokeWidth={2.5} markerEnd="url(#wb-arrow)" />
				))}
				{(() => {
					const m = d.layers.findIndex((L) => L.node === 'LLM Service');
					const x1 = cx(m) + 30 + nw / 2;
					const x0 = cx(0) + 30 + nw / 2;
					return (
						<g>
							<path d={`M${x1} ${ny + nh} C ${x1} ${fbY}, ${x0} ${fbY}, ${x0} ${ny + nh + 6}`} fill="none" stroke={WB.edge} strokeWidth={2.5} strokeDasharray="8 8" markerEnd="url(#wb-arrow)" />
							<rect x={(x0 + x1) / 2 - 80} y={fbY - 62} width={160} height={40} rx={6} fill={WB.cardBottom} />
							<text x={(x0 + x1) / 2} y={fbY - 32} textAnchor="middle" fontSize={26} fill={WB.soft}>feedback</text>
						</g>
					);
				})()}
			</svg>
		</WbCard>
	);
};

/** 4.2M / 12.5K, as src/chart.ts shortens numbers. */
export const short = (v) => (v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1e4 ? `${+(v / 1e3).toFixed(1)}K` : `${v.toLocaleString('en-US')}`);
const niceMax = (m) => { const p = 10 ** Math.floor(Math.log10(m)); const s = [1, 2, 2.5, 5, 10].find((k) => k * p >= m / 4) * p; return Math.ceil(m / s) * s; };

const Axes = ({ L, R, T, B, max, ticks = 4, x, y }) => (
	<g>
		{Array.from({ length: ticks + 1 }, (_, i) => {
			const yy = B - ((B - T) * i) / ticks;
			return (
				<g key={i}>
					<line x1={L} x2={R} y1={yy} y2={yy} stroke={i ? WB.grid : WB.axis} strokeWidth={i ? 1 : 1.5} />
					<text x={L - 14} y={yy + 9} textAnchor="end" fontSize={26} fill={WB.muted}>{short((max * i) / ticks)}</text>
				</g>
			);
		})}
		{x && <text x={(L + R) / 2} y={B + 96} textAnchor="middle" fontSize={26} fontWeight={600} letterSpacing="1" fill={WB.muted}>{x}</text>}
		{y && <text transform={`translate(${L - 92} ${(T + B) / 2}) rotate(-90)`} textAnchor="middle" fontSize={26} fontWeight={600} letterSpacing="1" fill={WB.muted}>{y}</text>}
	</g>
);

export const BarChart = ({ t, w, fs, d, id = 'bar' }) => {
	const L = 130, R = 980, T = 50, B = 470;
	const max = niceMax(Math.max(...d.data.map((p) => p[1])));
	const slot = (R - L) / d.data.length;
	const bw = slot * 0.56;
	const grow = k01(t, 0.15, 0.65);
	return (
		<WbCard t={t} w={w} fs={fs} title={d.title}>
			<svg viewBox="0 0 1000 580" style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible', fontFamily: FONT.sans }}>
				<defs>
					<linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WB.barTop} /><stop offset="1" stopColor={WB.barBottom} /></linearGradient>
				</defs>
				<Axes L={L} R={R} T={T} B={B} max={max} x={d.x} y={d.y} />
				{d.data.map(([l, v], i) => {
					const h = ((B - T) * v) / max;
					const x = L + i * slot + (slot - bw) / 2;
					return (
						<g key={l}>
							<rect x={x} y={B - h * grow} width={bw} height={h * grow} rx={8} fill={`url(#${id}-g)`} />
							<text x={x + bw / 2} y={B - h - 16} textAnchor="middle" fontSize={30} fontWeight={700} fill="#f8fafc" opacity={grow}>{short(v)}</text>
							<text x={x + bw / 2} y={B + 40} textAnchor="middle" fontSize={26} fill={WB.soft}>{l}</text>
						</g>
					);
				})}
			</svg>
		</WbCard>
	);
};

export const LineChart = ({ t, w, fs, d, id = 'line' }) => {
	const L = 130, R = 960, T = 50, B = 470;
	const max = niceMax(Math.max(...d.data.map((p) => p[1])));
	const pts = d.data.map(([, v], i) => [L + ((R - L) * i) / (d.data.length - 1), B - ((B - T) * v) / max]);
	const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
	const drawn = k01(t, 0.1, 1.0, OUT);
	const area = k01(t, 0.2, 0.9, OUT);
	const dots = k01(t, 0, 0.4, OUT);
	return (
		<WbCard t={t} w={w} fs={fs} title={d.title}>
			<svg viewBox="0 0 1000 580" style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible', fontFamily: FONT.sans }}>
				<defs>
					<linearGradient id={`${id}-a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WB.accent} stopOpacity=".35" /><stop offset="1" stopColor={WB.accent} stopOpacity="0" /></linearGradient>
				</defs>
				<Axes L={L} R={R} T={T} B={B} max={max} x={d.x} y={d.y} />
				<path d={`${line} L${R} ${B} L${L} ${B} Z`} fill={`url(#${id}-a)`} opacity={area} />
				<path d={line} fill="none" stroke={WB.accent} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - drawn} />
				{pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill={WB.cardBottom} stroke={WB.accent} strokeWidth={4} opacity={dots} />)}
				{d.data.map(([l], i) => <text key={l} x={pts[i][0]} y={B + 40} textAnchor="middle" fontSize={26} fill={WB.soft}>{l}</text>)}
			</svg>
		</WbCard>
	);
};

export const PieChart = ({ t, w, fs, d }) => {
	const total = d.data.reduce((s, p) => s + p[1], 0);
	const cx = 260, cy = 260, r = 230;
	let a0 = -Math.PI / 2;
	const slices = d.data.map(([l, v], i) => {
		const a1 = a0 + (v / total) * Math.PI * 2;
		const s = { l, v, i, a0, a1 };
		a0 = a1;
		return s;
	});
	const P2 = (a, rr) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
	return (
		<WbCard t={t} w={w} fs={fs} title={d.title}>
			<svg viewBox="0 0 1000 520" style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible', fontFamily: FONT.sans }}>
				{slices.map((s) => {
					const k = k01(t, 0.05 * s.i, 0.55);
					const [x0, y0] = P2(s.a0, r);
					const [x1, y1] = P2(s.a1, r);
					const big = s.a1 - s.a0 > Math.PI ? 1 : 0;
					const [mx, my] = P2((s.a0 + s.a1) / 2, r * 0.66);
					return (
						<g key={s.l} opacity={k} transform={`translate(${mx} ${my}) scale(${0.88 + 0.12 * k}) translate(${-mx} ${-my})`}>
							<path d={`M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${big} 1 ${x1} ${y1} Z`} fill={WB.pie[s.i % WB.pie.length]} stroke={WB.cardBottom} strokeWidth={3} />
							{s.v / total > 0.08 && <text x={mx} y={my + 11} textAnchor="middle" fontSize={32} fontWeight={800} fill={WB.sliceText}>{Math.round((100 * s.v) / total)}%</text>}
						</g>
					);
				})}
				{slices.map((s) => (
					<g key={s.l} opacity={k01(t, 0.2 + 0.05 * s.i, 0.4)}>
						<rect x={590} y={70 + s.i * 78} width={30} height={30} rx={7} fill={WB.pie[s.i % WB.pie.length]} />
						<text x={640} y={96 + s.i * 78} fontSize={32} fill={WB.soft}>{s.l}</text>
						<text x={990} y={96 + s.i * 78} textAnchor="end" fontSize={32} fontWeight={700} fill="#f8fafc">{s.v}</text>
					</g>
				))}
			</svg>
		</WbCard>
	);
};

/**
 * The shared whiteboard screen at 1920 x 1080 (what the meeting bot shares): the #080c14 page, the idle screen ("Your
 * teammate's whiteboard is ready." under the logo) that fades when a card shows, the corner mark, and the card slot
 * centred on the screen. `card` is a render function of the card's own seconds; `cardAt` is when it arrived (screen s);
 * `firstAt` is when the first card arrived (a card replacing another does not bring the idle screen back).
 */
export const WbScreen = ({ t, cardAt = null, card = null, firstAt = cardAt }) => {
	const on = cardAt != null && t >= cardAt;
	const idle = 1 - (on ? k01(t, firstAt, 0.3, OUT) : 0);
	return (
		<div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: WB.page, overflow: 'hidden', fontFamily: FONT.sans }}>
			<div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 42%, ${WB.ambientIn}, ${WB.page} 68%)`, opacity: idle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
				<Logo height={87} />
				<div style={{ marginTop: 30, fontSize: 30, letterSpacing: '.01em', color: WB.soft }}>Your teammate&apos;s whiteboard is ready.</div>
			</div>
			<div style={{ position: 'absolute', left: 28, top: 26, opacity: on ? 0.9 * k01(t, firstAt, 0.2) : 0 }}>
				<Mark size={44} />
			</div>
			{on && (
				<div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
					{card(t - cardAt)}
				</div>
			)}
		</div>
	);
};
