# 03. Workflow: idea to delivered video

The playbook. Each stage lists its **inputs**, what to **do** (with the prompt in `prompts/` and the command), the
**outputs**, and **done when**. Stages marked **GATE** must be passed by a human decision, not by a command succeeding.

For a film (beat-timed), skip 3, 5, 6 and 8-9's `cues` step, and read the notes marked *(film)*.

```
 0 intake ─► 1 brief ─► 2 strategy ─► 3 CLAIMS GATE ─► 4 hooks ─► 5 script ─► 6 lines.json
 ─► 7 scaffold ─► 8 draft voice ─► 9 cues ─► 10 build scenes + stills ─► 11 score ─► 12 draft render + QA
 ─► 13 review loop ─► 14 capture / footage ─► 15 final voices ─► 16 final render ─► 17 SIGN-OFF GATE ─► 18 publish
```

Stages 7-12 are one tight loop you will run many times. Do not wait for a perfect script to see something move.

---

## 0. Intake
**Inputs**: a video idea, in any form. **Do**: ask only what blocks you (the *minimum* questions):
campaign or film? who sees it and where (placement, aspect)? target length? what must the viewer do after? is there a
requester whose words are the brief? **Done when**: you can state the idea in two sentences and the kind of project.

## 1. Brief
**Do**: `svf new campaign <id>` (or `film`). Paste what was asked, **verbatim**, into `00-brief/brief.md`
(*never tidy it*), then fill "What we did with them" and the decisions log. Put the open questions in
`00-brief/open-questions.md`, **Gate 0 first**: is what we will show real and licensed for advertising?
**Prompt**: `prompts/idea-to-brief.md`. **Done when**: nobody could later argue about what was asked.

## 2. Strategy
**Do**: `01-strategy/strategy.md` (the idea, the gap, the three beliefs after 45 s, the story device, what it is *not*, the
funnel, the proof stack), `audience.md`, `messaging-rules.md` (start from `brand/copy-voice.md`).
**Prompt**: `prompts/strategy-audience.md`. **Done when**: the story device and non-goals are written.

## 3. CLAIMS GATE: the truth table  **(GATE 1)**
**This is the most important stage.** Every product statement in the video must map to a row marked OK. For each claim in the
brief: find the evidence in the real product (production frontend via `git show origin/production:...`, and the backend),
record file/UI-label evidence, state any condition (a setting that must be ON), and write the *exact wording allowed*. Claims
the product cannot support go in the NOT rows (and become `08-product-asks/`).
**Prompt**: `prompts/claims-truth-table.md`; the `claims-checker` agent re-verifies a script against it.
**Done when**: every claim the script will make has a C row, and the file says what was checked, when, and what could not be.
Banned regardless (machine-scanned): SSO, SAML, SCIM, Okta, SOC 2, ISO 27001, HIPAA, "autonomous", "Digital Twin",
"hallucinat*", "touchless" (`brand/rules.json`).

## 4. Hooks
**Do**: three hooks that open the same body (so the test is clean). **Prompt**: `prompts/hooks.md`.
**Done when**: each hook lands in the first 5 s, is understandable with sound off, and maps to claims.

## 5. Script
**Do**: a beat table (`03-creative/scripts/hero.md`): time, picture, spoken line (ID), audio/foley, claim ID. Count voiced
words per line (1.5 to 3.6 words/second is the readable range). Note every departure from the brief and why.
**Prompt**: `prompts/script-beat-table.md`. **Done when**: every line has an ID and a claim; the length at natural pace is stated.

## 6. lines.json
**Do**: put every spoken line in `engine/src/projects/<id>/lines.json` (`voices` by role, `lines` by ID; see
`04-data-formats.md`). **Prompt**: `prompts/lines-json.md`. Mark `"cap": false` only for lines already on screen as large text.
`svf voice-sheet <id>` writes `03-creative/voice-sheet.md` if a human will record. **Done when**: the script and lines.json agree line for line.

## 7. Scaffold (if not done in stage 1)
`svf new campaign <id>` creates the workspace pack **and** the engine source and registers it, so it renders immediately with
a placeholder hook and end card. *(Film: `svf new film <id>`.)* **Everything in the scaffold is a placeholder** you replace: `lines.json` (two dummy lines), `cues.json` and `vo-index.json` (overwritten by `svf vo draft` + `svf cues`), `cues.py` (a generic hook -> lines -> end layout whose hook is just the first line's words: right for a narrator-led ad, wrong for a call scene), `scenes/EndCard.jsx` (copy), and the empty pack templates. The new project lives flat at `engine/src/projects/<id>/` (not inside a group).

## 8. Draft voices
```bash
svf vo draft <id>          # edge-tts: placeholder voices, no key, needs internet
```
Writes `engine/public/<ns>/vo/<ID>.wav`, `vo-index.json` (**measured seconds per line**: the timeline is built from these)
and `vo-source.json` (marks each line `tts`). **Done when**: every line has a wav and a duration. *(Film with Ruby: `svf vo google <id>`.)*

## 9. Cues (the timeline)
```bash
svf cues <id>
```
Runs the project's `cues.py` (the *choreography*) against the real voice lengths and writes `cues.json`. For a new campaign
the starter lays out hook -> each line -> end card; replace it with your design (worked example:
`engine/src/projects/two-fridays/cues.py`). **Rule**: place everything from `ctx.vo`, never from guesses; nothing is sped up:
if the lines do not fit the target length the film is longer and the report says so. *(Film: edit `cues.json` by hand on the
beat grid; `svf cues` only tells you it is hand-authored.)*

## 10. Build scenes and look at them
Write scenes in `engine/src/projects/<id>/scenes/` from `engine/src/core/` (catalogue in `05-engine.md`), register each in
`<Id>.jsx -> SCENES` under the name `cues.json` uses.
```bash
svf stills <id> --at 1,4,9,14 --sheet      # review frames; the contact sheet is stills-sheet.jpg
svf studio                                 # live preview with scrubbing
```
**Look at the pictures** (open the contact sheet): empty panels, clipped text, overlaps, readability at phone width.
**Prompt**: `prompts/scene-design.md`; the `scene-builder` agent implements one scene to a spec.
**Done when**: every beat has a frame you have looked at and would defend.

## 11. Score
```bash
svf score <id>             # original synthesised music + foley, ducked under the voice
svf score check <id>       # measures it: speech-band margin, downbeats, tail, clipping
# The check needs cues.json assets.<a>.music = { "score": "<ns>/score-<a>.wav", "sections": [["open", 0], ...] } (emit it from cues.py);
# without it the check reports there is nothing to check. The shared bed can read TOO LOUD: tune music.json {"duckDepth": 0.2, "bedGain": 0.4}.
```
Brief: `03-creative/music-brief.md` (`prompts/music-brief.md`). Tune with `music.json`. The checks measure timing, level and
balance, **not taste: someone must listen**. Music is always original (no licensed tracks: no Content ID, no licensing).

## 12. Draft render and QA
```bash
svf render <id> --dir v1-draft                 # add --skip-transcript to skip the slow speech check while iterating
```
Produces `<ws>/<project>/renders/v1-draft/{videos,captions,posters,report.md,MANIFEST.md}`. **Read `report.md`.** Anything
marked FAIL must be fixed; WARN must be understood. A placeholder-voice warning means the set is **not** production-ready.
*(All in one: `svf build <id> --dir v1-draft` = cues -> score -> render.)*

## 13. Review loop
Change a line -> `svf vo draft <id> <ID>` -> `svf cues <id>` -> `svf score <id>` -> render into a **new** `--dir` (`v2-draft`).
**Never overwrite a set.** Log each set in the campaign README status log (date, folder, what changed, what is still draft).

## 14. Capture / footage
Mock-ups are fine for drafts, never for the final claim. Plan a real capture (`03-creative/capture-plan.md`); put raw
recordings in `<ws>/<project>/assets/footage/`. For films built on recordings: `svf footage <id>` trims, crops, blurs and
derives the voice files (`project.json -> footage`, and `cues.json -> sources`). After the capture, update the truth table with
the product's **real wording** and rebuild the scenes to match.

## 15. Final voices
```bash
svf vo final <id>                  # ElevenLabs API (needs ELEVENLABS_API_KEY and voice_ids in brand/voices.json)
svf vo import <id>                 # or: files recorded by hand in <ws>/<project>/assets/voice-drop/, named by line ID
```
Both normalise to the same standard (trim, 48 kHz stereo, -23 dBFS mean) and mark lines `elevenlabs`; the old draft is kept once
in `vo-draft/`. Then re-run `svf cues <id>` and `svf score <id>`: **replacing voices re-times the whole film**.

## 16. Final render
`svf render <id> --dir v<N>-draft` (the name is yours; "draft" stays until sign-off). The report must show: all lines
production recordings, all checks pass, music checks pass.

## 17. SIGN-OFF  **(GATE)**
Human half of QA: `06-production/qa-checklist.md` (truth, words, picture, sound, captions, delivery), a listen-through at full
speed, Gates 0-4 cleared, and the approval recorded (who, date, version). A command cannot do this stage.

## 18. Publish
```bash
svf publish <id> --dir v<N>-draft                  # DRY RUN: lists what would upload and where
svf publish <id> --dir v<N>-draft --yes            # uploads to R2; refuses to overwrite an existing key
```
Then reference with `mediaUrl()` in the website, or upload to YouTube per `05-distribution/youtube-plan.md`.
**Ask before publishing**: uploading is outward-facing and may be cached or indexed even if deleted.

---

## Rebuild generated files on a new machine

`engine/public/<ns>/` (voice, score, trimmed footage) is gitignored. To regenerate for an existing project:
```bash
svf vo import <id>            # if the final voices are in the workspace drop folder (campaigns)  - or - svf vo final <id>
svf vo google <id>            # films voiced by Ruby (needs Google credentials)
svf footage <id>              # films built on recordings (needs assets/footage in the workspace)
svf cues <id> && svf score <id>
```
A score is deterministic: the same `cues.json`, `vo-index.json` and seed reproduce the same WAV, bit for bit.

## Common review feedback and where to apply it

| Feedback | Do |
|---|---|
| "Change this line" | edit `lines.json`; `svf vo final <id> <ID>` (or draft); `svf cues`; `svf score`; new render dir |
| "Too fast / too slow" | pace is voice length: re-record or change the line; QA flags <1.5 or >3.6 words/second |
| "Cluttered / not fluid" | `svf stills`, fix the scene; remember nothing under 30 px |
| "Music feels off" | `music.json` knobs; `svf score check`; ask for the user's ear, you cannot listen |
| "It is hard to follow" | the story device (strategy.md) is the problem, not the polish (Two Fridays v3 -> v4 split screen) |
| "Can we say X?" | only if a C row says so; otherwise it is a product ask |
