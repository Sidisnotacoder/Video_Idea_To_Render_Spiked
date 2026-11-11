---
name: video-scenes
description: Design and build Remotion scenes for a Spiked video from the shared core toolkit, and review them with stills. Use for stage 10 of the video workflow, when a scene looks wrong, cluttered or empty, or when adding a scene to a project.
---

# video-scenes: build it, then look at it

Read `docs/05-engine.md` (core catalogue, rules) and `docs/08-brand-and-copy.md` (look). Prompt: `prompts/scene-design.md`.

## Build
- Scenes live in `engine/src/projects/<...>/scenes/`. Reuse `core/` (theme, anim, seconds/grid, components, fx, kit) before writing new pieces.
- Campaign scene: `({ t, from, p }) => ...`. Animate from `t` with `ramp/out/win` (`core/seconds.js`); take every time from `p` (the cue sheet), never constants.
  Register in `<Id>.jsx` (`SCENES`, optional `MOTION`) and have `cues.py` emit it.
- Pure functions of the frame: no `Math.random()` (use `rand(seed)`), no time, no state.
- Colors/fonts only `C`/`FONT` from `core/theme.js`. **Nothing under 30 px.** Label made-up customer scenes with the ScenarioTag ("Illustrative scenario").
- No internal rates, no company/account/tool names as text. Rebuild product UI from `origin/production` with its real labels.
- Never import another project; `core/` imports nothing from `projects/`.

## Look (not optional)
```
node cli/svf.mjs stills <id> --at 1,4,9,14 --sheet        # then OPEN renders/_stills/<Comp>/stills-sheet.jpg
```
Check each beat for: empty panels, clipped or overlapping text, readability at phone width (view small), the hook landing in 5 s, the end card.
Fix and re-run until you would defend every frame. Report what you saw, including what is still a mock-up.
For one scene to a precise spec, delegate to the `scene-builder` agent.
