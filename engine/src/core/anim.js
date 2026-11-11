import { Easing, interpolate, spring } from 'remotion';
import { FPS } from './grid.js';

export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EXPO_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const EXPO_IN_OUT = Easing.bezier(0.87, 0, 0.13, 1);
export const SMOOTH = Easing.bezier(0.4, 0, 0.2, 1);

export const SPRING = {
	/** Fast, no overshoot: UI settling. */
	snap: { damping: 22, stiffness: 260, mass: 0.6 },
	/** Slight overshoot: magnetic snaps, pops. */
	magnet: { damping: 13, stiffness: 240, mass: 0.55 },
	/** Heavy, cinematic: camera and big type. */
	heavy: { damping: 28, stiffness: 110, mass: 1 },
	/** Bouncy pop for badges. */
	pop: { damping: 10, stiffness: 300, mass: 0.5 },
};

/** Spring that starts at `start` (frames). */
export const sp = (frame, start, config = SPRING.snap, extra = {}) =>
	spring({ frame: frame - start, fps: FPS, config, ...extra });

/** Clamped interpolate over [a, b] with an easing (expo-out by default). */
export const ease = (frame, a, b, from = 0, to = 1, easing = EXPO_OUT) =>
	interpolate(frame, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (v) => Math.max(0, Math.min(1, v));

/** Deterministic hash → [0, 1). */
export const rand = (seed) => {
	const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
	return x - Math.floor(x);
};
