import { {{Id}} } from './{{Id}}.jsx';
import cues from './cues.json';
import { assetFrames } from './timing.js';
import { FPS } from '../../core/grid.js';

const IDS = { hero: '{{Id}}Hero' };

/** {{title}}. Timed in seconds; an asset only registers once cues.json has it (run `svf cues {{id}}`). */
export const compositions = Object.entries(IDS)
	.filter(([key]) => cues.assets[key])
	.map(([key, id]) => ({ id, component: {{Id}}, width: 1920, height: 1080, fps: FPS, durationInFrames: assetFrames(key), defaultProps: { asset: key } }));
