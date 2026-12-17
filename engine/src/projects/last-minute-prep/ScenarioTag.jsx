import React from 'react';
import { C, FONT } from '../../core/theme.js';

/** "Illustrative scenario": the people, numbers and meeting on screen are made up (brand/rules.json, always). */
export const ScenarioTag = ({ opacity = 1, style }) => (
	<div style={{ position: 'absolute', right: 40, top: 22, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 20px', borderRadius: 999, background: 'rgba(8,8,9,0.72)', border: `1px solid ${C.line2}`, fontFamily: FONT.sans, fontSize: 30, fontWeight: 600, color: C.text2, opacity, zIndex: 20, ...style }}>
		<span style={{ width: 10, height: 10, borderRadius: '50%', background: C.amber }} />
		Illustrative scenario
	</div>
);
