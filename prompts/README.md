# Prompt library

One prompt per workflow stage, ready to paste into Claude (or any agent). Each file has the same shape:

- **Purpose**: when to use it and what it produces.
- **Inputs**: what you must have before running it.
- **Prompt**: the text, with `{{placeholders}}` to fill. Delete lines that do not apply.
- **Output**: the exact format to expect (so the next stage can consume it).
- **Example**: a filled-in case from a real Spiked project.

| Stage | Prompt |
|---|---|
| Whole film from a creative prompt | `master-creative.md` |
| 1 Brief | `idea-to-brief.md` |
| 2 Strategy | `strategy-audience.md` |
| 3 Claims gate | `claims-truth-table.md` |
| 4 Hooks | `hooks.md` |
| 5 Script | `script-beat-table.md` |
| 6 Lines | `lines-json.md` |
| 8, 15 Voice | `voice-direction.md` |
| 10 Scenes | `scene-design.md` |
| 11 Music | `music-brief.md` |
| 12, 16 QA review | `qa-review.md` |
| 14 Capture | `capture-plan.md` |
| Optional b-roll | `ai-clips.md` |
| 18 Distribution | `distribution-plan.md` |

Rules that apply to every prompt (they are also in `CLAUDE.md`): every product claim maps to the truth table; never the banned terms
(`brand/rules.json`); no internal rates or company names on screen; made-up scenarios are labeled "Illustrative scenario"; Digital Colleagues
(plural), never "Digital Twin"; identity ("SpikedAI is your team of Digital Colleagues") not deliverable; US English.
