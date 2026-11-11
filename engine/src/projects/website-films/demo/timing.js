import { createContext, useContext } from 'react';
import cues from './cues.json';

/** Same grid as the showreel: 96 BPM at 60 fps, 37.5 frames a beat. */
export const FPS = cues.fps;
export const FPB = (FPS * 60) / cues.bpm;
export const TOTAL_FRAMES = Math.round(cues.beats * FPB);
export const SECTIONS = cues.sections;
export const VO = cues.vo;

export const bf = (beat) => Math.round(beat * FPB);
/** Beat → frame, local to a section. */
export const lf = (section, beat) => bf(beat) - bf(SECTIONS[section][0]);
export const sectionLength = (name) => bf(SECTIONS[name][1]) - bf(SECTIONS[name][0]);

/**
 * The demo scenes (Plans, Credits, Roi, Checkout) write their cues as beats on
 * this film's sheet and read them through useTiming(). Another film can reuse
 * a scene by providing its own { lf, sectionLength } (see src/story/timing.js).
 */
export const DEMO_TIMING = { lf, sectionLength };
export const TimingContext = createContext(DEMO_TIMING);
export const useTiming = () => useContext(TimingContext);
