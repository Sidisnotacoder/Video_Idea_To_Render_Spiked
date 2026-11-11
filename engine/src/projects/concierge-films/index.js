import { Concierge } from './concierge/Concierge.jsx';
import { TOTAL_FRAMES as CONCIERGE_FRAMES } from './concierge/timing.js';
import { Guide } from './guide/Guide.jsx';
import { TOTAL_FRAMES as GUIDE_FRAMES } from './guide/timing.js';
import { Join } from './join/Join.jsx';
import { SHORT_TOTAL_FRAMES, TOTAL_FRAMES as JOIN_FRAMES } from './join/timing.js';
import { FPS } from '../../core/grid.js';

const hd = { width: 1920, height: 1080, fps: FPS };

/** Films built on recorded product footage (Concierge, the Concierge guide, Join a meeting). */
export const compositions = [
	{ id: 'DigitalConcierge', component: Concierge, ...hd, durationInFrames: CONCIERGE_FRAMES },
	{ id: 'ConciergeGuide', component: Guide, ...hd, durationInFrames: GUIDE_FRAMES },
	{ id: 'JoinGuide', component: Join, ...hd, durationInFrames: JOIN_FRAMES },
	{ id: 'JoinGuideShort', component: Join, ...hd, durationInFrames: SHORT_TOTAL_FRAMES, defaultProps: { short: true } },
];
