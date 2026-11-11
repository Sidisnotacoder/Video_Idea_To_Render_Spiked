# 07. Render and QA

## What `svf render <id> --dir <name>` does

1. Resolves the project, creates `<ws>/<project>/renders/<name>/{videos,captions,posters}`. **Refuses (exit 2) if `videos/`
   already exists: renders are never overwritten.** Takes a lock (`.svf-render.lock`): one render at a time (they share a temp folder).
2. Syncs brand assets into `engine/public`.
3. For each composition: Remotion renders at the native **60 fps** (`node remotion-cli.js render src/index.jsx <CompId> raw.mp4`).
4. **ffmpeg** converts to **30 fps** with a two-pass `loudnorm` to -14 LUFS / -1.6 dBTP, x264 CRF 16, AAC 192k 48 kHz, `+faststart`;
   re-measures and corrects (dynamic pass if >0.8 LU off; audio-only trim if true peak overshoots).
5. Writes the `.srt` (from `lines.json` + `vo-index.json`, the same data as the burned-in captions), a 1920x1080 poster and 1280x720
   thumbnail (from the hook), and `render-meta.json` (measured raw lengths).
6. Runs QA (below), then writes `report.md` and `MANIFEST.md`.
7. Exit code 1 if any check fails.

Why 60 -> 30 in ffmpeg: **never use Remotion's `--every-nth-frame`**. It is GIF-only and silently speeds the audio up 2x (the
Watch Ruby Work v1 drafts were rejected for exactly this). `alpha` compositions (ProRes 4444 `.mov`) are copied as rendered, with no audio or QA.

Flags: `--skip-checks` (no QA), `--skip-transcript` (no whisper; faster iteration), plus composition keys to render only some assets:
`svf render two-fridays --dir v10-draft hero bumper`.

## The QA checks (`pipeline/svf_pipeline/qa/check_renders.py`)

Thresholds are in `brand/rules.json`; per-project rules in `project.json -> qa`. Statuses: **pass**, **warn** (look at it),
**fail** (the set is not clean). Per video:

| Check | Fails when |
|---|---|
| size and rate | not the project's size at `deliverFps` (`1920x1080 at 30/1`) |
| length | differs from the cue sheet's `dur` (or `render-meta.json`) by 0.15 s or more |
| audio and video lengths match | differ by more than 0.25 s |
| loudness | not within 0.8 LU of -14 LUFS |
| true peak | above -0.5 dBTP |
| line pace (warn) | a line outside 1.5-3.6 words/second |
| black frames | black for 0.25 s+ outside the end card and title cards (warn for projects with no scene sheet) |
| speech matches the script | a faster-whisper (`small`, CPU) transcript at the cue time matches less than 85% of the line, or starts more than 0.6 s off. A failing line is retried on a short clip before it counts |
| captions | the `.srt` is missing or empty |

Once per set, **source scans** (when `qa.source` is set): voices are production recordings (warn); a restricted term (e.g. "Ruby")
appears only in allowed files; no `fontSize` under 30 px in `fontScan` files; no banned term (`brand/rules.json`) in the scene
source or `lines.json`; every scenario scene carries the `ScenarioTag` ("Illustrative scenario") marker.
If the score has a `music` block, `svf score check` runs too (see `06-audio.md`).

## Reading `report.md`

Top: the draft note, then whether placeholder voices remain ("Not production-ready: N of M lines are placeholder voices: ..."), then
one line "Checks: all passed / FAILED". A table of lengths, sizes, LUFS, true peak. Then every check with its detail. Last: **"What these
checks cannot judge"**. Take that seriously: listen to the video at full speed, and compare product moments with the real product.

## What QA does not replace
Taste, pacing at full speed, whether a mock-up matches the product, Gate 0 (licensing of what is shown), claims accuracy beyond banned
terms. That is `06-production/qa-checklist.md` and a human.

## Re-running QA on an existing set
`svf qa <id> --dir v9-draft [--skip-transcript]` prints the JSON verdict without re-rendering.

## Stills (review without rendering)
`svf stills <id> [--comp key] [--at 1.2,4,9 | --frames 100,900] [--sheet] [--cols 4]` bundles once and renders half-scale JPEGs to
`renders/_stills/<Composition>/`; `--sheet` tiles them into `stills-sheet.jpg` (no ffmpeg glob: Windows-safe). Frames past the end are skipped.

## Naming and sets
`fileName` in `project.json` (e.g. `fridays-{name}-16x9_{dir}`), `{name}` = composition `name`, `{dir}` = the `--dir`. Set folders are
`v<N>[letter]-draft`; keep "draft" until sign-off. The history of Two Fridays (v1-v9, with v6b, v7b, v7c) is the model: every pass is
its own folder, old ones left untouched, each logged in the campaign README.
