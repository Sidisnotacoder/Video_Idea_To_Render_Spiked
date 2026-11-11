import cues from './cues.json';
import { FPS, sf, ramp, out, win } from '../../core/seconds.js';

/** Campaigns are timed in seconds at 60 fps. Scenes import ramp/out/win to animate from the asset clock `t`. */
export { FPS, sf, ramp, out, win };
export const ASSETS = cues.assets;
export const assetFrames = (key) => sf(ASSETS[key].dur);
