import cues from './cues.json';

/** Same grid as the other films: 96 BPM at 60 fps. */
export const FPS = cues.fps;
export const FPB = (FPS * 60) / cues.bpm;
export const TOTAL_FRAMES = Math.round(cues.beats * FPB);
export const SECTIONS = cues.sections;

export const bf = (beat) => Math.round(beat * FPB);
export const sectionLength = (name) => bf(SECTIONS[name][1]) - bf(SECTIONS[name][0]);

/** Stage seconds → stage frames (the stage's cues are in seconds from its start). */
export const sf = (s) => Math.round(s * FPS);

/** The Concierge's video inside the recordings (752×480): the face area of its floating card. */
export const FACE = { x: 535, y: 254, w: 131, h: 120 };
