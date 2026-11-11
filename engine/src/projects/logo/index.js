import { FOOTBALL_FRAMES, LogoFootball } from '../../core/kit/LogoFootball.jsx';
import { FPS } from '../../core/grid.js';

/** The 3.5 s logo sting (the end card used by every film). Alpha and square variants included. */
export const compositions = [
	{ id: 'LogoFootball', component: LogoFootball, width: 1920, height: 1080, fps: FPS, durationInFrames: FOOTBALL_FRAMES },
	{ id: 'LogoFootballSquare', component: LogoFootball, width: 1080, height: 1080, fps: FPS, durationInFrames: FOOTBALL_FRAMES },
	{ id: 'LogoFootballAlpha', component: LogoFootball, width: 1920, height: 1080, fps: FPS, durationInFrames: FOOTBALL_FRAMES, defaultProps: { transparent: true } },
];
