import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../../core/theme.js';
import { SMOOTH, ease } from '../../core/anim.js';
import { ClickSpark, Cursor } from '../../core/components/fx.jsx';
import { DotGrid } from '../../core/kit/LogoFootball.jsx';
import { Dashboard, WIN, Y0 } from '../../core/kit/Dashboard.jsx';
import { CallWindow } from './CallWindow.jsx';
import { ScenarioTag } from './ScenarioTag.jsx';
import cues from './cues.json';
import { FPS } from './timing.js';

/**
 * One continuous take. The live dashboard first: the cursor presses Summon Colleague in the sidebar (Ruby goes into
 * the call), the camera dives into the button and the call opens around us. In the call: you ask Ruby for the Q4
 * numbers on the whiteboard, Ruby shares it and the big-number card lands; after card 02 ("Not what you had in mind?
 * Just ask.") the share flips through other cards on the beat, ending on the edited diagram with its new box pulsing.
 */
const S = cues.stage;
const SUMMON = { x: 12, y: Y0 + 250, w: 335, h: 30 };

const keyed = (k, t, key) => interpolate(t, k.map((c) => c.t), k.map((c) => c[key]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: SMOOTH });
const camAt = (t) => ({ x: keyed(S.camera, t, 'x'), y: keyed(S.camera, t, 'y'), z: keyed(S.camera, t, 'z') });
const pointAt = (t) => ({ x: keyed(S.cursor, t, 'x'), y: keyed(S.cursor, t, 'y'), o: keyed(S.cursor, t, 'o') });

const MEETING = {
	title: 'Q4 review',
	link: 'call.company.com/q3-review',
	startClock: 0,
	people: {},
	lines: [],
	keywords: [],
	userForecast: [],
	clientForecast: [],
	influence: [[0, 0], [100, 0]],
	influenceNote: '',
};

const consoleAt = (t) => ({
	noEarlier: true,
	connect: 'live',
	liveK: 1,
	ripple: 0,
	link: MEETING.link,
	linkFocus: false,
	colleague: t >= S.summon ? 2 : 1,
	presentation: 0,
	presentationLabel: 'None',
	presentationGlow: 0,
	colleagueLabel: 'Ruby',
	userLabel: 'Account',
});

const Ring = ({ t, r, from, to, color }) => {
	const k = ease(t, from, from + 0.25, 0, 1) * (1 - ease(t, to - 0.25, to, 0, 1));
	if (k <= 0) return null;
	const p = ((t - from) % 1.2) / 1.2;
	return <div style={{ position: 'absolute', left: r.x - 6, top: r.y - 6, width: r.w + 12, height: r.h + 12, borderRadius: r.h / 2 + 6, border: `2.5px solid ${color}`, opacity: k, boxShadow: `0 0 ${18 + 14 * Math.sin(p * Math.PI)}px ${color}`, zIndex: 9 }} />;
};

export const StageScene = () => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const [ca, cb] = S.toCall;
	const callK = ease(t, ca, cb, 0, 1);
	const cam = camAt(t);
	const cur = pointAt(t);
	const press = ease(t, S.summon - 0.08, S.summon, 0, 1) * (1 - ease(t, S.summon + 0.05, S.summon + 0.15, 0, 1));
	return (
		<AbsoluteFill style={{ background: C.bg, overflow: 'hidden', fontFamily: FONT.sans, color: C.text }}>
			{callK < 1 && (
				<AbsoluteFill style={{ opacity: 1 - callK, filter: callK > 0.02 ? `blur(${10 * callK}px)` : 'none' }}>
					<DotGrid />
					<div style={{ position: 'absolute', left: 960 - cam.x * cam.z, top: 540 - cam.y * cam.z, width: WIN.w, height: WIN.h, transformOrigin: '0 0', transform: `scale(${cam.z})` }}>
						<Dashboard t={t} st={consoleAt(t)} meeting={MEETING} />
						<Ring t={t} r={SUMMON} from={1.1} to={2.5} color={C.red} />
						{cur.o > 0 && <Cursor x={cur.x - 6} y={cur.y - 4} press={press} opacity={cur.o} />}
						<ClickSpark x={cur.x} y={cur.y} at={Math.round(S.summon * FPS)} radius={60} />
					</div>
				</AbsoluteFill>
			)}
			{callK > 0 && (
				<AbsoluteFill style={{ opacity: callK, transform: `scale(${1.12 - 0.12 * callK})` }}>
					<CallWindow t={t} frame={frame} />
				</AbsoluteFill>
			)}
			<ScenarioTag />
		</AbsoluteFill>
	);
};
