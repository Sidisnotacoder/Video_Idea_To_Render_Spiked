import { Fridays } from './Fridays.jsx';
import cues from './cues.json';
import { assetFrames } from './timing.js';
import { FPS } from '../../core/grid.js';

const IDS = { hero: 'FridaysHero', cutH1: 'FridaysCutH1', cutH2: 'FridaysCutH2', cutH3: 'FridaysCutH3', bumper: 'FridaysBumper' };

/** Q4 Two Fridays. Timed in seconds; an asset only registers once cues.json has it (run `svf cues two-fridays`). */
export const compositions = Object.entries(IDS)
	.filter(([key]) => cues.assets[key])
	.map(([key, id]) => ({ id, component: Fridays, width: 1920, height: 1080, fps: FPS, durationInFrames: assetFrames(key), defaultProps: { asset: key } }));
