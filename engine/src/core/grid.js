/**
 * The house timing grid. Every beat-timed film (showreel, pricing, demo, story, concierge, guide,
 * join) runs at 60 fps on a 96 BPM grid, so one beat is 37.5 frames and a bar (4 beats) is a whole
 * 150 frames. Projects re-export these and add their own sections / totals from their cues.json.
 * Ads and campaigns are timed in seconds instead: see ./seconds.js.
 */
export const FPS = 60;
export const BPM = 96;
/** Frames per beat: 37.5. */
export const FPB = (FPS * 60) / BPM;
/** Beat -> frame (rounded to the nearest frame). */
export const bf = (beat) => Math.round(beat * FPB);
/** One 16th note, in frames (9.375). */
export const SIXTEENTH = FPB / 4;
