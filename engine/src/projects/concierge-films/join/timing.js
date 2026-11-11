import cues from './cues.json';

/** Same grid as the other films: 96 BPM at 60 fps. */
export const FPS = cues.fps;
export const FPB = (FPS * 60) / cues.bpm;
export const TOTAL_FRAMES = Math.round(cues.beats * FPB);
export const SECTIONS = cues.sections;

export const bf = (beat) => Math.round(beat * FPB);
export const sectionLength = (name) => bf(SECTIONS[name][1]) - bf(SECTIONS[name][0]);

/** Stage seconds → stage frames (the stage's cues are in seconds from its start). */
export const sf = (s) => Math.round(s * FPS);

/**
 * The short cut (JoinGuideShort): the same stage, played faster. `warp` maps
 * the short stage's seconds to the source stage's seconds, piecewise linear
 * over cues.short.warp, so every cue in cues.json keeps its source time.
 */
const SHORT = cues.short;
export const SHORT_SECTIONS = SHORT.sections;
export const SHORT_TOTAL_FRAMES = Math.round(SHORT.beats * FPB);
export const shortSectionLength = (name) => bf(SHORT_SECTIONS[name][1]) - bf(SHORT_SECTIONS[name][0]);
const lerpKeys = (x, from, to) => {
	const xs = SHORT.warp.map((k) => k[from]);
	const ys = SHORT.warp.map((k) => k[to]);
	if (x <= xs[0]) return ys[0];
	for (let i = 1; i < xs.length; i++) {
		if (x <= xs[i]) return ys[i - 1] + ((x - xs[i - 1]) / (xs[i] - xs[i - 1])) * (ys[i] - ys[i - 1]);
	}
	return ys[ys.length - 1];
};
export const warp = (outSec) => lerpKeys(outSec, 0, 1);



