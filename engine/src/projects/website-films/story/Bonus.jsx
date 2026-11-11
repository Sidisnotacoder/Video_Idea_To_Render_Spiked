import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, monochrome } from '../../../core/theme.js';
import { SPRING, ease, sp } from '../../../core/anim.js';
import { Eyebrow, FlipText, Panel } from '../../../core/components/ui.jsx';
import { Icon } from '../../../core/components/Icon.jsx';
import { Glow, GridFloor } from '../../../core/components/fx.jsx';
import { Whip } from '../demo/kit.jsx';
import { local, sectionLength } from './timing.js';

/**
 * The pricing opens on the two things worth remembering, kept simple: "On
 * Business Pro, you get eighteen percent more credits, and an annual plan
 * saves you twenty percent." Left, 18% more credits; right, Save 20% pops in
 * on the next beat. No other numbers, no pricing mechanics.
 */
const L = (b) => local('bonus', b);
const SAVE = L(21.2);

export const Bonus = () => {
	const frame = useCurrentFrame();
	const len = sectionLength('bonus');
	const save = frame < SAVE ? 0 : sp(frame, SAVE, SPRING.magnet);

	return (
		<Whip length={len}>
			<GridFloor opacity={0.25} drift={frame * 0.5} />
			<Glow x="28%" y="50%" size={1200} opacity={0.13} />
			<Glow x="74%" y="52%" size={1100} opacity={0.1 * save} color="16,185,129" />

			<div style={{ position: 'absolute', left: 120, top: 250, width: 880 }}>
				<div style={{ opacity: ease(frame, 2, 14, 0, 1) }}>
					<Eyebrow style={{ fontSize: 15, padding: '9px 18px' }}>Business Pro</Eyebrow>
				</div>
				<div style={{ marginTop: 26, fontWeight: 800, fontSize: 150, lineHeight: 1.0, letterSpacing: '-0.05em' }}>
					<FlipText text="18% more" start={4} stagger={1.2} letterStyle={monochrome} />
					<FlipText text="credits." start={14} stagger={1.2} />
				</div>
				<div style={{ marginTop: 34, fontSize: 32, lineHeight: 1.45, color: C.text2, opacity: ease(frame, 32, 46, 0, 1), transform: `translateY(${ease(frame, 32, 50, 16, 0)}px)` }}>
					On Business Pro, on your plan and on every top-up.
				</div>
			</div>

			{save > 0 && (
				<div style={{ position: 'absolute', left: 1120, top: 330, width: 640, opacity: Math.min(1, save * 1.4), transform: `translateY(${(1 - save) * 60}px) scale(${0.92 + 0.08 * save})` }}>
					<Panel pad={52} radius={28} style={{ borderColor: 'rgba(16,185,129,0.5)', background: `linear-gradient(160deg, rgba(16,185,129,0.16), rgba(16,185,129,0.02) 60%), ${C.s1}`, boxShadow: '0 0 70px rgba(16,185,129,0.22), 0 40px 100px rgba(0,0,0,0.6)' }}>
						<div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(16,185,129,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
							<Icon name="check" size={36} color={C.green} stroke={3} />
						</div>
						<div style={{ marginTop: 30, fontSize: 140, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 1 }}>Save 20%</div>
						<div style={{ marginTop: 18, fontSize: 36, fontWeight: 700, color: C.text2, letterSpacing: '-0.02em' }}>with an annual plan</div>
					</Panel>
				</div>
			)}
		</Whip>
	);
};
