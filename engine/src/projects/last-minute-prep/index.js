import { LastMinutePrep } from './LastMinutePrep.jsx';
import { TOTAL_FRAMES } from './timing.js';
import { FPS } from '../../core/grid.js';

const hd = { width: 1920, height: 1080, fps: FPS, durationInFrames: TOTAL_FRAMES };

/**
 * Last-minute prep: one film, two framings for an A/B read. Same picture, timing and score; only the hook and turn cards
 * differ (cues.json -> cards.a / cards.b). A names the delivery service, as the requester wrote it; B keeps the analogy
 * unbranded.
 */
export const compositions = [
	{ id: 'LastMinutePrepA', component: LastMinutePrep, ...hd, defaultProps: { variant: 'a' } },
	{ id: 'LastMinutePrepB', component: LastMinutePrep, ...hd, defaultProps: { variant: 'b' } },
];
