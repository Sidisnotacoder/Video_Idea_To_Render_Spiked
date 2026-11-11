import { Showreel } from './showreel/Showreel.jsx';
import { TOTAL_FRAMES as SHOWREEL_FRAMES } from './showreel/timing.js';
import { Pricing } from './pricing/Pricing.jsx';
import { TOTAL_FRAMES as PRICING_FRAMES } from './pricing/timing.js';
import { Demo } from './demo/Demo.jsx';
import { TOTAL_FRAMES as DEMO_FRAMES } from './demo/timing.js';
import { Story } from './story/Story.jsx';
import { TOTAL_FRAMES as STORY_FRAMES } from './story/timing.js';
import { FPS } from '../../core/grid.js';

const hd = { width: 1920, height: 1080, fps: FPS };

/** The showcase films for the website: 60 fps on the 96 BPM beat grid. */
export const compositions = [
	{ id: 'Showreel', component: Showreel, ...hd, durationInFrames: SHOWREEL_FRAMES },
	{ id: 'ShowreelVertical', component: Showreel, width: 1080, height: 1920, fps: FPS, durationInFrames: SHOWREEL_FRAMES },
	{ id: 'Pricing', component: Pricing, ...hd, durationInFrames: PRICING_FRAMES },
	{ id: 'PricingDemo', component: Demo, ...hd, durationInFrames: DEMO_FRAMES },
	{ id: 'PricingStory', component: Story, ...hd, durationInFrames: STORY_FRAMES, defaultProps: { named: true } },
	{ id: 'PricingStoryUnnamed', component: Story, ...hd, durationInFrames: STORY_FRAMES, defaultProps: { named: false } },
];
