import cues from './cues.json';

/** Same grid as the other films: 96 BPM at 60 fps. */
export const FPS = cues.fps;
export const FPB = (FPS * 60) / cues.bpm;
export const TOTAL_FRAMES = Math.round(cues.beats * FPB);
export const SECTIONS = cues.sections;

export const bf = (beat) => Math.round(beat * FPB);
export const sectionLength = (name) => bf(SECTIONS[name][1]) - bf(SECTIONS[name][0]);

/**
 * The two screen recordings, trimmed and cropped to the app viewport (1776×880, 60 fps) by
 * `svf footage concierge` from <workspace>/films/concierge/assets/footage/Reference_*_new.mp4. ref1 is the Autopilot answer
 * (connect, pick a client, toggle); ref2 is the meeting-objectives answer, used for the answer scene.
 */
export const SRC = { w: 1776, h: 880, ref1: 'concierge/ref1.mp4', ref2: 'concierge/ref2.mp4', ref1Len: 1068, ref2Len: 1458, ref1Soft: 'concierge/ref1-soft.wav', ref2Soft: 'concierge/ref2-soft.wav' };
export const CROPS = {
	window: { x: 0, y: 0, w: 1776, h: 880 },
	// 1.566-aspect cuts for the collage tiles: the sidebar, the middle, or the Intelli-Assist panel and the Concierge tile
	left: { x: 0, y: 0, w: 1378, h: 880 },
	center: { x: 199, y: 0, w: 1378, h: 880 },
	right: { x: 398, y: 0, w: 1378, h: 880 },
	avatar: { x: 1438, y: 530, w: 232, h: 148 },
};
