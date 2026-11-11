import cues from './cues.json';
import demo from '../demo/cues.json';

/** Same grid as the showreel and the demo: 96 BPM at 60 fps. */
export const FPS = cues.fps;
export const FPB = (FPS * 60) / cues.bpm;
export const TOTAL_FRAMES = Math.round(cues.beats * FPB);
export const SECTIONS = cues.sections;
export const VO = cues.vo;

export const bf = (beat) => Math.round(beat * FPB);
/** Beat → frame, local to one of this film's sections. */
export const local = (section, beat) => bf(beat) - bf(SECTIONS[section][0]);
export const sectionLength = (name) => bf(SECTIONS[name][1]) - bf(SECTIONS[name][0]);

/**
 * Timing for the demo scenes this film reuses (Plans, Credits, Roi). Their cues
 * are beats on the demo's sheet; each section is time-scaled linearly so the
 * scene's moments land inside this film's (shorter) section.
 * Plans uses only the demo's beats up to its 18% push-in (24.8): the credit
 * bonus now has its own scene before it.
 */
const DEMO_RANGE = { ...demo.sections, plans: [demo.sections.plans[0], 24.8] };
const scale = (s) => (SECTIONS[s][1] - SECTIONS[s][0]) / (DEMO_RANGE[s][1] - DEMO_RANGE[s][0]);
export const STORY_TIMING = {
	lf: (section, beat) => Math.round((beat - DEMO_RANGE[section][0]) * scale(section) * FPB),
	sectionLength,
};
