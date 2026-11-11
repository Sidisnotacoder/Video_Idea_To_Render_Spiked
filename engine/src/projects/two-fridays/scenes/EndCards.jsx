import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { Dot } from '../../../core/components/ui.jsx';
import { DotGrid } from '../../../core/kit/LogoFootball.jsx';
import { End } from '../../../core/kit/End.jsx';
import { out } from '../timing.js';

/** The end card with the football sting: the line, "Ruby, your Digital Colleague from SpikedAI", Try Ruby. */
export const EndCard = ({ p = {} }) => (
	<End url={p.url ?? 'Try Ruby → spiked.ai/ruby'} lines={p.lines ?? ['Be there while the customer', 'is still on the call.']} sub={p.sub ?? 'Ruby, your Digital Colleague from SpikedAI'} cutBeat={p.cutBeat ?? 6.08} />
);

/** The bumper's 1.8 s end: logo, "Friday, take two." line, the URL. */
export const BumpEnd = ({ t, from }) => (
	<AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, color: C.text }}>
		<DotGrid />
		<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: out(t, from, 0.25), transform: `scale(${0.94 + 0.06 * out(t, from, 0.5)})` }}>
			<Img src={staticFile('spiked_logo.svg')} style={{ height: 110 }} />
			<div style={{ fontSize: 84, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.05, textAlign: 'center', ...monochrome }}>Be there while the customer<br />is still on the call.</div>
			<div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 30px', borderRadius: 999, border: `1px solid ${C.line2}`, background: 'rgba(255,255,255,0.04)', fontFamily: FONT.mono, fontSize: 30 }}>
				<Dot color={C.red} size={12} /> Try Ruby → spiked.ai/ruby
			</div>
		</div>
	</AbsoluteFill>
);
