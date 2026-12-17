import { Whiteboard } from './Whiteboard.jsx';
import { TOTAL_FRAMES } from './timing.js';
import { FPS } from '../../core/grid.js';

/** Ask for the whiteboard: 60 fps on the 96 BPM beat grid. */
export const compositions = [{ id: 'Whiteboard', component: Whiteboard, width: 1920, height: 1080, fps: FPS, durationInFrames: TOTAL_FRAMES }];
