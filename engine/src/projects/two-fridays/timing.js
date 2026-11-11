import cues from './cues.json';

import { FPS, sf, ramp, out, win } from '../../core/seconds.js';

/** Campaigns are timed in seconds at 60 fps; the music bed sits on the same 96 BPM grid as the other films. */
export { FPS, sf, ramp, out, win };
export const ASSETS = cues.assets;
export const assetFrames = (key) => sf(ASSETS[key].dur);

/** The text typed so far at `cps` characters per second from `at`. */
export const typed = (text, t, at, cps = 38) => text.slice(0, Math.max(0, Math.min(text.length, Math.floor((t - at) * cps))));
