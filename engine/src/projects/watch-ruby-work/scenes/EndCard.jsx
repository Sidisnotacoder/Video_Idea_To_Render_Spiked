import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, FONT, monochrome } from '../../../core/theme.js';
import { Dot } from '../../../core/components/ui.jsx';
import { End } from '../../../core/kit/End.jsx';
import { DotGrid } from '../../../core/kit/LogoFootball.jsx';
import cues from '../cues.json';
import { name, out } from '../timing.js';

/** "Watch Ruby / Work." with the football sting and the CTA pill. 3 s: cut at beat 4.8. */
export const EndCard = () => <End url={cues.brand.cta} lines={[`Watch ${name}`, 'Work.']} sub={null} cutBeat={4.8} />;

/** The 1 s bumper end: logo, the line, the URL. */
export const EndBump = ({ t, from }) => (
	<AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, color: C.text }}>
		<DotGrid />
		<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, opacity: out(t, from, 0.2), transform: `scale(${0.94 + 0.06 * out(t, from, 0.4)})` }}>
			<Img src={staticFile('spiked_logo.svg')} style={{ height: 120 }} />
			<div style={{ fontSize: 112, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1, ...monochrome }}>Watch {name} Work.</div>
			<div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 30px', borderRadius: 999, border: `1px solid ${C.line2}`, background: 'rgba(255,255,255,0.04)', fontFamily: FONT.mono, fontSize: 32 }}>
				<Dot color={C.red} size={12} /> spiked.ai/ruby
			</div>
		</div>
	</AbsoluteFill>
);
