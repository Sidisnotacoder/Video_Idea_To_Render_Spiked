# 00. Overview: what this framework is

The Spiked video framework turns a **video idea** into a **checked, delivered video**: an ad campaign, or a showcase film for
the website. One repo holds the engine, the brand, the method (docs, prompts, templates) and a CLI (`svf`). Campaign content
and renders live in a separate **workspace** folder so big files stay out of git.

If you are a Claude agent: read `CLAUDE.md` first (the rules and the command list), then this file, then
`03-workflow.md`. You need nothing outside this repo to understand the framework; you need the access listed in
`02-repos-and-access.md` to do real work.

## The two kinds of project

| | Campaign | Film |
|---|---|---|
| What | An ad (YouTube etc.): hero + cuts + bumper | A website showcase (showreel, pricing, concierge, guide, join, logo sting) |
| Timed in | **Seconds**, from the real voice lengths | **Beats**, on the 96 BPM grid (hand-authored `cues.json`) |
| Voice | Lines in `lines.json`: draft (edge-tts) -> final (ElevenLabs) | Ruby via Google TTS, or recorded product footage |
| Cue sheet | **Generated** by the project's `cues.py` | **Written by hand** against the grid |
| Needs a claims gate | **Yes** (every line maps to the truth table) | Yes for product claims; numbers need public sources |
| Workspace folder | `<workspace>/<id>/` (the full numbered pack) | `<workspace>/films/<id>/` (lighter) |
| Create with | `svf new campaign <id>` | `svf new film <id>` |

Both render through the same engine and the same `svf render`, and are checked by the same QA.

## The pipeline

```
 idea
  │  (human + agent)                                    workspace: <ws>/<project>/
  ▼
 brief ─► strategy ─► CLAIMS TRUTH TABLE ─► hooks ─► script (beat table) ─► lines.json
                         ▲ gate: every line must map to a row
                         │
  ┌──────────────────────┴───────────────── engine/src/projects/<id>/ ─────────────────────┐
  │ svf vo draft ─► vo/*.wav + vo-index.json      (real lengths, placeholder voices)       │
  │ svf cues     ─► cues.json                     (timeline built from those lengths)      │
  │ svf score    ─► score-<asset>.wav             (original synthesised music + foley)     │
  │ svf stills   ─► review frames + contact sheet (look before you render)                 │
  └──────────────────────────────────────────────────────────────────────────────────────────┘
  │ svf vo final / import ─► real voices ─► svf cues ─► svf score        (re-times everything)
  ▼
 svf render --dir vN-draft
     Remotion 60 fps ─► ffmpeg 30 fps, 2-pass loudnorm -14 LUFS ─► captions (.srt) ─► posters
     ─► QA (loudness, true peak, lengths, black frames, speech vs script, banned terms, labels)
     ─► report.md + MANIFEST.md                                  <ws>/<project>/renders/vN-draft/
  ▼
 human review + sign-off ─► svf publish (dry run by default) ─► media CDN / YouTube
```

## Repo vs workspace

```
spiked-video-framework/            (this repo: git)
  CLAUDE.md  README.md  docs/  prompts/  templates/  brand/
  engine/    Remotion project (src/core = shared toolkit, src/projects/<group>/<id> = the videos)
  pipeline/  Python: audio (synth, voice, score), timeline (cues), footage, qa
  cli/       the `svf` command
  .claude/   skills and agents for Claude Code
  legacy-reference/   frozen copy of the original scripts (porting reference; see its README)

$SVF_WORKSPACE/                    (outside git; default E:\Spiked-Campaigns)
  q4-two-fridays/  watch-ruby-work/ <your-next-campaign>/     numbered packs + assets + renders
  films/<film-id>/                                             film briefs, footage, renders
```

Why split: renders and raw footage are hundreds of MB and private; the method and engine are code. A new person clones the
repo, points `SVF_WORKSPACE` at a folder (or receives the existing one), and runs `svf doctor`.

## Where things live (so nobody searches)

| You want to change | Look in |
|---|---|
| A spoken line | `engine/src/projects/<id>/lines.json`, then `svf vo ...`, `svf cues` |
| What plays when (a campaign) | `engine/src/projects/<id>/cues.py` (choreography) -> generates `cues.json` |
| What plays when (a film) | `engine/src/projects/<group>/<id>/cues.json` (by hand) |
| How a scene looks | `engine/src/projects/<...>/scenes/*.jsx`, built from `engine/src/core/` |
| Brand colors, fonts | `brand/theme.json` + `engine/src/core/theme.js` (kept in sync by a test) |
| Banned terms, loudness, min text size | `brand/rules.json` |
| Voices (Ruby, ElevenLabs voice ids) | `brand/voices.json` |
| The music | `engine/src/projects/<...>/score.py` (+ `music.json` knobs) |
| What QA checks per project | `project.json` -> `qa` |
| Which videos exist in Studio | `engine/src/projects/registry.js` |

## Glossary

- **Asset**: one deliverable video of a campaign (`hero`, `cutH1`, `bumper`). A key in `cues.json -> assets`.
- **Composition**: a Remotion video definition (`FridaysHero`). `project.json -> compositions` maps asset key -> composition id.
- **Segment**: one scene shown for a time range inside an asset: `{ scene, from, to, p }`.
- **Line / line ID**: one spoken sentence, e.g. `W4`. Its text lives in `lines.json`, its audio in `public/<ns>/vo/W4.wav`.
- **Cue sheet (`cues.json`)**: the timeline: which scene when, which line when, which foley when.
- **Beat grid**: 96 BPM at 60 fps = 37.5 frames per beat, 150 per bar. Films are timed on it.
- **Namespace**: the folder under `engine/public/` for a project's generated files (`fridays`, `ads`, `pricing`...).
- **Draft set / render set**: one `renders/vN-draft/` folder: videos, captions, posters, report, manifest. Never overwritten.
- **Foley**: UI sound effects (whoosh, tick, click, pop, chime, impact).
- **Truth table**: the campaign's list of claims that are real (C rows) and not (N rows). The gate.
- **Gate**: a question that must be answered before anything ships (Gate 0 = "is what we show real and licensed?").
- **Placeholder voice**: an edge-tts draft. A set containing any is never production-ready and the report says so.
- **Ruby**: the website chatbot name; in campaigns, the Digital Colleague shown on a call (naming rules apply).
- **Digital Colleagues**: the product (plural). Never "Digital Twin" (retired term) in marketing copy.
