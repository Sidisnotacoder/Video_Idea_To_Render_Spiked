import React from 'react';
import { Clip } from './Clip.jsx';
import { TOTAL_FRAMES } from './timing.js';
import { FPS } from '../../core/grid.js';
import CLIPS from './clips.json';

/** Time Machine dashboard clips: three silent 20 s live-call shots (raw product-style footage for the campaign edit). */
const make = (key) => () => React.createElement(Clip, { clip: CLIPS[key] });
export const compositions = [
	{ id: 'TMDashEngineer', component: make('engineer'), width: 1920, height: 1080, fps: FPS, durationInFrames: TOTAL_FRAMES },
	{ id: 'TMDashSales', component: make('sales'), width: 1920, height: 1080, fps: FPS, durationInFrames: TOTAL_FRAMES },
	{ id: 'TMDashExec', component: make('exec'), width: 1920, height: 1080, fps: FPS, durationInFrames: TOTAL_FRAMES },
];
