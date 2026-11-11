/** Time helpers for second-timed projects (ads and campaigns). Pure; no project data. */
import { FPS } from './grid.js';

export { FPS };
/** Seconds -> frames. */
export const sf = (s) => Math.round(s * FPS);
/** A 0..1 ramp over [a, a+dur] seconds, clamped. */
export const ramp = (t, a, dur = 0.4) => Math.max(0, Math.min(1, (t - a) / dur));
/** Expo-out of a ramp, for pops and slides. */
export const out = (t, a, dur = 0.4) => 1 - Math.pow(1 - ramp(t, a, dur), 4);
/** A 0..1 window envelope: fades in at a, out at b. */
export const win = (t, a, b, fade = 0.25) => Math.min(ramp(t, a, fade), 1 - ramp(t, b - fade, fade));
