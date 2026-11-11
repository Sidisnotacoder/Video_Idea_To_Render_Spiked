import cues from './cues.json';
import { FPS, sf, ramp, out, win } from '../../core/seconds.js';

/** Ads are timed in seconds (60 fps); the music bed sits on the same 96 BPM grid as the other films. */
export { FPS, sf, ramp, out, win };
export const ASSETS = cues.assets;
export const assetFrames = (key) => sf(ASSETS[key].dur);
export const name = cues.brand.name;
export const sub = (s) => s.replace(/\{name\}/g, name);
