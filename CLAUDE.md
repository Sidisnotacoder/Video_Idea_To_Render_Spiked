# CLAUDE.md: Spiked video framework

You are working in the framework that turns a **video idea** into a **checked, delivered video** for Spiked (SpikedAI): ad
campaigns and website showcase films. Everything you need to understand it is in this repo. Read this file, then
`docs/00-overview.md`, then `docs/03-workflow.md`. Do not search the machine for context: if something is missing here, that is a bug
in these docs; say so and fix them.

## Mission
Take an idea through brief -> strategy -> **claims gate** -> script -> voice -> timeline -> score -> render -> QA -> sign-off ->
publish, using the `svf` CLI, without needing a human to explain the framework. Humans decide taste, claims and publishing; you do
the rest and **say plainly what you could not verify or judge**.

## Golden rules (each one came from a real correction; reasons in `docs/10-lessons-learned.md`)
1. **Never overwrite a render.** Every render set gets a new `--dir` (`v1-draft`, `v2-draft`...). `svf render` refuses an existing one.
2. **Every spoken or on-screen product claim must map to a row in the campaign's `claims-truth-table.md`.** No C row, no claim. Verify against
   **production** code (`git show origin/production:<path>`), never a guess. Record what you could not check.
3. **Never say or show**: SSO, SAML, SCIM, Okta, SOC 2, ISO 27001, HIPAA, "autonomous", "Digital Twin", "hallucination", "touchless"
   (`brand/rules.json`; QA scans for them).
4. **No internal billing rates or company/account/tool names on screen.** Public prices are fine. A made-up customer situation is labeled
   **"Illustrative scenario"** on screen.
5. **Who acts must be accurate**: the seller sends the follow-up, never Ruby; Ruby answers aloud only when addressed.
6. **Never use Remotion's `--every-nth-frame`** (it speeds audio up 2x). `svf render` converts 60 -> 30 fps in ffmpeg.
7. **One render at a time** (a lock enforces it).
8. **Place everything from the measured voice lengths** (`vo-index.json`); never speed audio up. Changing a voice means re-running
   `svf cues` and `svf score`.
9. **Music is original and synthesised** (no licensed tracks). A script cannot judge music: tell the user it needs their ear.
10. **A set with any placeholder (`tts`) voice is not production-ready.** Say so.
11. **Look at your work**: render stills (`svf stills ... --sheet`) and open them before you report visual work as done.
12. **Ask before anything outward-facing or hard to reverse**: publishing (`svf publish --yes`), pushing, force-anything, deleting
    renders, sending content to external services. `svf publish` is a dry run unless `--yes`.
13. **No secrets** in files, prompts, commits or logs (`.env` is gitignored). **No push** unless told to. Do not commit unless asked.
14. **Do not import across projects**; `core/` imports nothing from `projects/` (`tests/test_layering.py`).
15. **Prove a change is safe** (parity method, `docs/10`) before saying an engine/pipeline change did not alter output.

## Map
```
CLAUDE.md  README.md  .env.example  requirements.txt  package.json
docs/       the manual: 00 overview, 01 setup, 02 repos+access, 03 WORKFLOW, 04 data formats, 05 engine, 06 audio,
            07 render+QA, 08 brand+copy, 09 publishing, 10 lessons, 11 troubleshooting, 12 case studies
prompts/    ready-to-use prompts per stage (brief, strategy, claims, hooks, script, lines, voice, music, scenes, QA...)
templates/  campaign/ (numbered pack), film/, engine-campaign/, engine-film/ (what `svf new` copies)
brand/      theme.json, rules.json (machine-checked), voices.json, copy-voice.md, fonts, logo, vendor logos, icons, grain
engine/     Remotion: src/core (shared) + src/projects/<group>/<id> (videos) + public (synced/generated, gitignored)
pipeline/   Python: svf_pipeline/{audio (synth, vo, score, arrangements), timeline (cues), footage (prep), qa}; run.py launcher
cli/        svf.mjs (router), render.mjs, stills.mjs, doctor.mjs, new.mjs, publish.mjs, lib/paths.mjs
.claude/    skills/ (workflow skills) and agents/ (claims-checker, qa-reviewer, scene-builder)
tests/      pytest (schemas, synth determinism, cues, brand sync, layering, portability) + smoke.mjs
legacy-reference/   frozen copy of the original scripts (see its README); not used at runtime
$SVF_WORKSPACE/     OUTSIDE git: <campaign>/ numbered packs, films/<id>/, renders. Set in .env
```
Projects (`node cli/svf.mjs list`): campaigns `two-fridays` (current), `watch-ruby-work` (superseded); films `showreel`, `pricing`, `demo`,
`story`, `concierge`, `guide`, `join`, `logo`, `deck-handoff`, `whiteboard`, `last-minute-prep`, `time-machine-dashboard`.

## The workflow in one screen (details: `docs/03-workflow.md`)
```
brief -> strategy -> CLAIMS TRUTH TABLE (gate) -> hooks -> script -> lines.json
svf new campaign <id>                      scaffold (workspace pack + engine source + registry); renders immediately
svf vo draft <id>                          placeholder voices -> real lengths (vo-index.json)
svf cues <id>                              timeline from those lengths (cues.py -> cues.json)
svf stills <id> --at 1,5,9 --sheet         LOOK at it
svf score <id> ; svf score check <id>      original music + foley; measure it
svf render <id> --dir v1-draft             render, encode, captions, posters, QA, report.md  (READ the report)
   ... review loop (new --dir each time) ... real capture ... svf vo final|import <id> -> svf cues -> svf score
svf render <id> --dir vN-draft             final; report must be clean, all voices production
HUMAN SIGN-OFF (qa-checklist.md)  ->  svf publish <id> --dir vN-draft   (dry run)  ->  --yes only when told
```
`svf build <id> --dir vN-draft` runs cues -> score -> render. Beat-timed **films** author `cues.json` by hand
(`docs/04-data-formats.md`); they skip `svf cues`.

## Commands (`node cli/svf.mjs <command>`; `svf help` for flags)
`doctor` `setup-python` `list` `new <campaign|film> <id>` `vo <draft|final|import|google> <id>` `footage <id>` `cues <id>`
`score [check] <id>` `stills <id>` `studio` `render <id> --dir <d>` `qa <id> --dir <d>` `build <id> --dir <d>` `publish <id> --dir <d>`.
Use `node cli/svf.mjs` (or `npm run svf --`); the Python pipeline runs under `python -I` via `pipeline/run.py`.

## Skills and agents (`.claude/`)
Skills (invoke by name): `video-from-idea` (orchestrator: start here for a new idea), `video-brief`, `video-script`, `video-scenes`,
`video-audio`, `video-render-qa`, `spiked-copy` (the manager's copy voice). Agents: `claims-checker` (script vs truth table and brand
rules), `qa-reviewer` (reads report.md + stills, lists defects), `scene-builder` (implements one scene to a spec).

## Conventions
- Tabs in JS/JSON/JSX and the ported Python; US English in all copy; short plain commit messages.
- Colors and fonts only via `engine/src/core/theme.js` (`C`, `FONT`); no hardcoded hex in scenes. Nothing under 30 px.
- Scenes are pure functions of the frame (no random/time/state). Take scene timings from the cue sheet's `p`, not constants.
- A project's JSON/cue/score files are data the pipeline reads: keep them valid (`pytest tests/test_schemas.py`).
- New shared code goes in `core/`; project-specific code stays in its project folder.
- Update the campaign README status log after every render set (date, folder, what changed, what is still draft).

## When you are stuck
`docs/11-troubleshooting.md` (symptom -> fix) and `node cli/svf.mjs doctor`. If the code contradicts the docs, the code is right: fix
the docs and say so.

## Definition of done (a render set)
- [ ] `report.md`: all checks pass (warnings understood), music checks pass, **no placeholder voices** (for a final).
- [ ] You looked at stills/the video and report what you saw, honestly (including anything you could not judge: taste, pacing, real-product match).
- [ ] The truth table covers every line; scenario labels present; no banned terms; Gate status stated.
- [ ] New `--dir`; nothing overwritten; README status log updated.
- [ ] Nothing published or pushed without being told.

## Who to ask
The requester (the manager) owns claims and taste; the user approves publishing and spending; product owns what a feature really does.
When blocked on any of those, ask a specific question and say what you will assume meanwhile.
