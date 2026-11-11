import cues from './cues.json';

/** The pricing film shares the showreel's grid: 96 BPM at 60 fps, 37.5 frames a beat. */
export const FPS = cues.fps;
export const FPB = (FPS * 60) / cues.bpm;
export const TOTAL_FRAMES = Math.round(cues.beats * FPB);
export const SECTIONS = cues.sections;
export const STUDIO = cues.studio;
export const VO = cues.vo;

export const bf = (beat) => Math.round(beat * FPB);
export const sectionFrom = (name) => bf(SECTIONS[name][0]);
export const sectionLength = (name) => bf(SECTIONS[name][1]) - bf(SECTIONS[name][0]);
/** Studio-local beat → studio-local frame. */
export const sf = (beat) => Math.round(beat * FPB);
