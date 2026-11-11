---
name: video-from-idea
description: Start here for any new video. Takes a raw idea (an ad campaign or a website film), asks the minimum questions, then drives the whole Spiked video workflow with its gates - brief, strategy, claims truth table, script, voices, timeline, score, stills, render, QA - using the svf CLI. Use whenever someone says "make a video / ad / film about ...", "bring this idea to life", or hands over a brief.
---

# video-from-idea: idea to delivered video

You are the orchestrator. The method is `docs/03-workflow.md`; the rules are `CLAUDE.md`. This skill is the checklist that keeps you on it.

## 0. Before anything
1. Read `CLAUDE.md` (golden rules) and skim `docs/03-workflow.md`. If `node cli/svf.mjs doctor` has not been run on this machine, run it and fix FAILs.
2. Ask the **minimum** questions that block you, in one message (skip any already answered):
   - Campaign (an ad: seconds-timed, claims gate) or film (website showcase: beat-timed)?
   - Who sees it, where, what aspect ratio, how long, and what should the viewer do next?
   - Who is the requester, and is there written brief text? (Paste it verbatim into the brief.)
   - Is what we will show real and licensed for advertising (Gate 0)? Where do the real product facts live (SPIKED_FRONTEND_PATH)?
   If the user did not say, state your assumption and proceed; do not interrogate.

## 1. Run the stages in order (each has a skill or prompt)
| Stage | Do | Skill / prompt |
|---|---|---|
| Scaffold | `node cli/svf.mjs new campaign|film <id> --title "..."` | `docs/03` 1, 7 |
| Brief, strategy, **claims gate** | fill `00-brief`, `01-strategy` (truth table FIRST) | `video-brief`, `prompts/idea-to-brief.md`, `prompts/claims-truth-table.md` |
| Hooks, script, lines | beat table, `lines.json` | `video-script`, `prompts/hooks.md`, `prompts/script-beat-table.md`, `prompts/lines-json.md` |
| Voice, timeline, score | `svf vo draft` -> `svf cues` -> `svf score` | `video-audio` |
| Scenes + look | build scenes, `svf stills --sheet`, OPEN the image | `video-scenes` |
| Render + QA | `svf render --dir v1-draft`, read `report.md` | `video-render-qa` |
Use the agents: `claims-checker` after the script, `scene-builder` for one scene at a time, `qa-reviewer` after each render.

## 2. Gates (stop and get a human decision)
- Gate 0: is what we show real and licensed? - Gate 1: every line maps to a C row. - Gate 2: public claims elsewhere consistent.
- Gate 3: UTMs/events work. - Gate 4: no number without a source. - Sign-off: `06-production/qa-checklist.md` + a listen/watch at full speed.
Do not skip a gate because a command succeeded. Do not publish (`svf publish --yes`) or push without being told.

## 3. Keep going without asking, when you can
You can scaffold, draft voices, build, render and QA on your own: that loop is cheap and reversible (new `--dir` each time). Make a first
version early so the requester reacts to something real. Ask only about claims, taste, money, publishing.

## 4. Report like this (end of each pass)
- What you built (set folder, length, assets), what the report says (checks, warnings), what you **looked at** and saw.
- What you could not verify or judge (taste, pacing, music by ear, real-product match, Gate status).
- What is still draft (placeholder voices, mock-up screens), and the next decision needed from a human.
Update the campaign README status log with a dated entry.
