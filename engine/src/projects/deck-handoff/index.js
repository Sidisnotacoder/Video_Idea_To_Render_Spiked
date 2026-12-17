import { DeckHandoff } from './DeckHandoff.jsx';
import { TOTAL_FRAMES } from './timing.js';
import { FPS } from '../../core/grid.js';

/** Deck handoff: 60 fps on the 96 BPM beat grid. */
export const compositions = [{ id: 'DeckHandoff', component: DeckHandoff, width: 1920, height: 1080, fps: FPS, durationInFrames: TOTAL_FRAMES }];
