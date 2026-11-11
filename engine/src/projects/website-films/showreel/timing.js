import cues from './cues.json';
import { BPM, FPB, FPS, SIXTEENTH, bf } from '../../../core/grid.js';

if (cues.fps !== FPS || cues.bpm !== BPM) throw new Error('showreel cues.json must sit on the house grid (60 fps, 96 BPM): see core/grid.js');
export { BPM, FPB, FPS, SIXTEENTH, bf };
export const TOTAL_FRAMES = Math.round(cues.beats * FPB);
export const SECTIONS = cues.sections;

export const sectionFrom = (name) => bf(SECTIONS[name][0]);
export const sectionLength = (name) => bf(SECTIONS[name][1]) - bf(SECTIONS[name][0]);
