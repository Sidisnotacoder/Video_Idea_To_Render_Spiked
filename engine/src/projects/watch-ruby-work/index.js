import { Ad } from './Ad.jsx';
import { ASSETS, FPS, assetFrames } from './timing.js';

const IDS = { cutA: 'AdCutA', cutB: 'AdCutB', cutC: 'AdCutC', bumper: 'AdBumper' };

/** Watch Ruby Work: three 30 s hook cuts and a bumper. Timed in seconds; an asset only registers if cues.json has it. */
export const compositions = Object.entries(IDS)
	.filter(([key]) => ASSETS[key])
	.map(([key, id]) => ({ id, component: Ad, width: 1920, height: 1080, fps: FPS, durationInFrames: assetFrames(key), defaultProps: { asset: key } }));
