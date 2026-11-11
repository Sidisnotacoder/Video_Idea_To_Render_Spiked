# Spiked video framework

Turn a video idea into a **checked, delivered video**: ad campaigns and website showcase films, from one repo.
Remotion (React) for pictures, an original synthesised score, TTS or recorded voices, ffmpeg delivery, and automated QA
(loudness, true peak, speech-vs-script, banned claims). One CLI, `svf`, drives all of it.

> **Using Claude Code or another agent?** Open this folder and say what video you want. `CLAUDE.md` tells the agent everything:
> the rules, the map, the workflow, the commands. Start a new idea with the `video-from-idea` skill.

## Quickstart (about 15 minutes)

```bash
git clone <this repo> spiked-video-framework && cd spiked-video-framework
npm install
node cli/svf.mjs setup-python            # .venv + Python dependencies
cp .env.example .env                     # set SVF_WORKSPACE (a folder outside this repo); other keys are optional
node cli/svf.mjs doctor                  # must end with "Ready to render."

# your first video: a working placeholder campaign, no keys needed
node cli/svf.mjs new campaign hello --title "Hello"
node cli/svf.mjs vo draft hello          # placeholder voices (edge-tts, internet, no key)
node cli/svf.mjs cues hello && node cli/svf.mjs score hello
node cli/svf.mjs stills hello --at 0.8,2,5,8 --sheet
node cli/svf.mjs render hello --dir v1-draft
```
The set lands in `<SVF_WORKSPACE>/hello/renders/v1-draft/` with a `report.md`. Requirements: Node 22+ (24.11.1 pinned), Python 3.12,
a full ffmpeg build. Details: `docs/01-setup.md`.

## What is in the box

| | |
|---|---|
| `docs/` | The manual. Start with `00-overview.md`, then `03-workflow.md` (the stage-by-stage playbook with gates) |
| `prompts/` | A ready-to-paste prompt per stage (brief, claims, hooks, script, voice, scenes, music, QA...) |
| `templates/` | The campaign pack (00-brief ... 08-product-asks), the film pack, and the starter engine projects |
| `brand/` | Tokens, machine-checked rules, voices, the copy voice, fonts, logos |
| `engine/` | The Remotion project: shared toolkit in `src/core`, the videos in `src/projects` |
| `pipeline/` | Python: synth + voice + score, timelines, footage, QA |
| `cli/` | `svf` |
| `.claude/` | Skills (`video-from-idea` and the stages) and agents (`claims-checker`, `qa-reviewer`, `scene-builder`) |
| `tests/` | `node cli/svf.mjs test` |

Campaign content, footage and renders live in a **workspace** outside git (`SVF_WORKSPACE`). Existing projects:
campaigns `two-fridays` (Q4, current), `watch-ruby-work` (superseded); films `showreel`, `pricing`, `demo`, `story`, `concierge`, `guide`, `join`, `logo`.
`node cli/svf.mjs list` shows them.

## The pipeline

`brief -> strategy -> claims truth table (gate) -> hooks -> script -> lines.json -> svf vo -> svf cues -> svf stills -> svf score -> svf render -> QA -> sign-off -> svf publish`

## Access you may need
Read access to `SpikedAI-Frontend` (branch `origin/production`, to verify claims and rebuild UI), the website repo (copy rules, publishing), an
ElevenLabs key (optional), R2 credentials (publishing only). See `docs/02-repos-and-access.md`.

## Principles
Never overwrite a render. Every claim maps to the truth table. Music is original. Look at the pictures before you say it is done. Ask before publishing.
(`CLAUDE.md` has all fifteen rules, each with its reason in `docs/10-lessons-learned.md`.)
