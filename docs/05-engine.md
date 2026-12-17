# 05. The engine (Remotion)

`engine/` is a Remotion 4 project (React 19, plain JSX, ESM). Remotion renders a React component frame by frame in headless
Chrome; a scene is a function of the frame number, so **any frame can be rendered alone** (that is what `svf stills` does).

Versions are **pinned exactly** in `engine/package.json` (`remotion` and every `@remotion/*` package 4.0.534, three 0.186.1,
@react-three/fiber 9.8.1, drei 10.7.9): Remotion requires all its packages to match, and upgrading changes pixels. If you
upgrade, re-run the parity method in `10-lessons-learned.md` ("proving a change is safe").

## Layout

```
engine/
  remotion.config.js    h264, CRF 16 (not for ProRes), yuv420p, jpeg frames q92, concurrency 4, ANGLE GL (WebGL scenes), entry src/index.jsx
  public/               staticFile() root. fonts/ grain/ icons/ logos/ spiked_logo.svg are SYNCED from /brand (gitignored);
                        <namespace>/ (ads, fridays, pricing, concierge, ...) is GENERATED (voice, score, footage; gitignored)
  src/
    index.jsx           registerRoot(Root)
    Root.jsx            renders a <Composition> for every entry of every project in projects/registry.js
    core/               the shared toolkit. Imports nothing from projects/.
    projects/
      registry.js       the only file Root reads (+ svf: markers that `svf new` edits)
      <group>/<id>/     a video: project.json, index.js, <Id>.jsx, timing.js, cues.json, scenes/, score.py, ...
```

Groups exist for **code sharing**, not for the CLI: `website-films/` (showreel, pricing, demo, story and their shared `scenes/`),
`concierge-films/` (concierge, guide, join: they share the recorded-footage components), `two-fridays/`, `watch-ruby-work/`,
`logo/`. The CLI addresses a project by its `project.json` `id`, wherever it sits.

## The two import rules (enforced by `tests/test_layering.py`)

1. **`core/` imports nothing from `projects/`.** Anything two projects need moves into `core/`.
2. **A project never imports another project's folder.** Within a group the sub-films share code by design (the story film is
   built from the demo film's scenes); across groups, go through `core/`.

## The core toolkit (what exists; reuse before writing)

| Module | Exports | Use |
|---|---|---|
| `core/theme.js` | `C` (colors), `FONT`, `monochrome`, `monochromeLight` | **Every** color and font. Never hardcode hex |
| `core/fonts.js` | (side effect) | `import '../../core/fonts.js'` loads Inter + JetBrains Mono via `FontFace` + `delayRender` |
| `core/grid.js` | `FPS`, `BPM`, `FPB`, `bf(beat)`, `SIXTEENTH` | The house grid: 60 fps, 96 BPM, 37.5 frames per beat |
| `core/seconds.js` | `FPS`, `sf(s)`, `ramp`, `out`, `win` | Second-timed helpers: `ramp(t,a,dur)` 0..1; `out` = expo-out pop; `win(t,a,b,fade)` fade in/out envelope |
| `core/anim.js` | `sp`, `ease`, `lerp`, `clamp01`, `rand`, `SPRING`, `EXPO_OUT`... | Frame-based animation primitives (`sp` spring, `rand` seeded) |
| `core/Campaign.jsx` | `makeCampaign({assets, scenes, motion, namespace, Captions})` | The whole campaign composition: scene registry, whips, backdrop, captions, grain, score, per-line audio |
| `core/Captions.jsx` | `makeCaptions({assets, lines, voIndex})` | Burned-in captions from the same data as the `.srt` |
| `core/components/` | `Burst`, `Goo`, `Icon`, `Logo`, `Mark`, `MicroViz`, `Waveform`/`useSpectrum`, `Grain`, `Cursor`, `ClickSpark`, `GridFloor`, `Glow`, `Img2`, `Panel`, `Eyebrow`, `Avatar`, `Dot`, `Chip`, `Label`, `FlipText`, `Reveal`, `Typed` | Small UI and effect pieces |
| `core/fx/` | `Backdrop`, `Orb`, `DocCard`, `glass`, `mix` | The living background; the Ruby orb; a document card that flies in; glassmorphism style |
| `core/kit/` | `Dashboard` (`Ic`, `GREEN`, `RED`, `rgba`, `BORDER`, `Y0`, `WIN`, `TARGETS`, `BrowserBar`, ...), `End`, `HookText`, `LogoFootball`/`DotGrid`/`BG`, `meeting.json` | The product dashboard rebuilt as live UI; the end card with the football sting; the big-type hook; the logo sting |

Each exported component has a doc comment at its definition. Read the file before using it: props are small and explicit.

## Campaigns: how `core/Campaign.jsx` plays a cue sheet

`cues.json -> assets.<key>.segments` is a list of `{ scene, from, to, p }`. For each, `<Sequence>` shows the scene for that range,
and the scene gets `t` (the **asset clock in seconds**), `from`, and `p`. Between scenes the camera **whips**: the outgoing scene
pushes away blurred as the next pushes in (`motion[scene].tin/tout` seconds), and each scene drifts forward (`push`).
Captions, grain, the score and one `<Audio>` per voice line are added; **audio only plays if the file exists** (`getStaticFiles`),
so an asset renders silently before its voice and score are generated.

To add a campaign scene:
1. Write `scenes/MyScene.jsx`: `export const MyScene = ({ t, from, p }) => ...`. Animate from `t` with `ramp/out/win` from `core/seconds.js`
   (`out(t, p.at, 0.4)` pops in at `p.at`). Take times from `p` (the cue sheet), never constants, so `cues.py` stays the one place
   that decides timing.
2. Register it in `<Id>.jsx`: `const SCENES = { ..., myScene: MyScene }`, optionally `MOTION.myScene = { tin, tout, push }`.
3. Have `cues.py` emit `{ "scene": "myScene", "from": ..., "to": ..., "p": {...} }`.
4. `svf stills <id> --at <t> --sheet` and look.

## Films: beat-timed

A film component maps `cues.json -> sections` to `<Sequence>`s using `sectionFrom(name)` / `sectionLength(name)` (`timing.js`),
adds `<Grain/>`, the score `<Audio>`, and one `<Audio>` per VO line at its beat (`bf(line.beat)`), each guarded by `getStaticFiles()`.
`TimingContext` (in `website-films/demo/timing.js`) lets one scene be reused by another film with different timing (the story film
reuses the demo's Plans/Credits/ROI scenes time-scaled into its own sections).

## Brand rules in code

- Colors/fonts only from `core/theme.js`. Min text size 30 px at 1920x1080 for campaigns (QA scans `fontScan` files).
- The "Illustrative scenario" label on every scene that shows a made-up customer situation. **`core/` has no such component yet**: the only
  `ScenarioTag` is inside `two-fridays/scenes/common.jsx` (16 px, so it also breaks the 30 px rule) and rule 2 forbids importing it. Write your
  own at 30 px or more (and promote it to `core/` if a second project needs it). The template does **not** enable the QA scans for this: add
  `qa.source.scenarioTag` and `qa.source.fontScan` to your `project.json` (see `04-data-formats.md`) so they are enforced.
- A new project is created **flat** at `engine/src/projects/<id>/`, not inside a group (groups are only for the existing sub-films).
- Scenes that react to a voice read its wav with `useAudioData(staticFile('<namespace>/vo/<ID>.wav'))` (see `two-fridays/scenes/ColleagueScene.jsx`).
- No internal rates, no company/account names, no tool names as text (see `08-brand-and-copy.md`).
- Product UI is **rebuilt from the production frontend**, not invented: read it with `git show origin/production:...` (`02-repos-and-access.md`).
- Logos for tools/vendors are in `brand/assets/logos/` (synced to `public/logos/`); use them only where a vendor is the point.

## Scenes must be pure functions of the frame

No `Math.random()` (use `rand(seed)` from `core/anim.js`), no `Date.now()`, no state across frames, no network. Rendering runs
frames in parallel and out of order; impure scenes flicker or differ between a still and a render. Fonts load through
`delayRender` (done by `core/fonts.js`); images/video via `staticFile`.

## WebGL / three.js

The pricing film's studio is real WebGL (`@remotion/three`, `ThreeCanvas`). Headless Chrome needs the software ANGLE backend
(`Config.setChromiumOpenGlRenderer('angle')`, already set). Do not remove it or the 3D scene renders blank.

## Studio

`svf studio` syncs the brand assets and starts Remotion Studio (compositions list on the left, scrub on the timeline). Studio is
for looking; deliverables always come from `svf render` so they get the 30 fps conversion, loudness and QA.

## Adding a project

`svf new campaign|film <id>`. It copies `templates/engine-<kind>/` into `engine/src/projects/<id>/`, creates the workspace pack from
`templates/<kind>/`, adds the project to `registry.js`, and adds `engine/public/<namespace>/` to `.gitignore` (above the
`# svf:public` marker) so generated voice, score and footage never get committed. A new project renders immediately.
To create one by hand: make the folder with a `project.json` and an `index.js` exporting `compositions`, add it to `registry.js`,
and add `engine/public/<namespace>/` to `.gitignore`.
