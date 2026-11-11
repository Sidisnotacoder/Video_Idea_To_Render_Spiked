# legacy-reference

A frozen copy of the **original** pipeline, taken from the website repo's `video/showreel/` on 2026-11-11 (it was never committed there).
It exists for one reason: so anyone can see exactly what each framework module was ported from, and re-run the parity checks in
`docs/10-lessons-learned.md`. **Nothing here is used at runtime.** Do not edit it; do not add to it.

| Here | Ported to |
|---|---|
| `scripts/make-soundtrack.py` (instrument library + the showreel arrangement) | `pipeline/svf_pipeline/audio/synth.py`, `engine/src/projects/website-films/showreel/score.py` |
| `scripts/make-ad-score.py`, `make-fridays-score.py`, `make-fridays-score-v2.py` | `arrangements/campaign_bed.py`, `projects/two-fridays/score.py` |
| `scripts/make-{pricing,demo,concierge,guide,join}-score.py` | the film `score.py` files, `arrangements/beat_film.py` |
| `scripts/make-fridays-vo.py`, `make-ad-vo.py`, `import-fridays-vo.py`, `vo.mjs` | `pipeline/svf_pipeline/audio/vo.py` (draft / import / google; **final** is new) |
| `scripts/gen-split-cues.py`, `gen-ad-cues.py` (and `gen-fridays-cues.py`, `gen-split-cues-v4/v5.py`) | `projects/two-fridays/cues.py`, `projects/watch-ruby-work/cues.py` |
| `scripts/check-fridays-renders.py`, `check-fridays-score.py` | `pipeline/svf_pipeline/qa/check_renders.py`, `check_score.py` (rules moved to `brand/rules.json` and `project.json`) |
| `scripts/render-fridays.mjs`, `render-ads.mjs`, `finalize.sh` | `cli/render.mjs` |
| `scripts/stills.mjs`, `stills.sh`, `sheet.sh` | `cli/stills.mjs` |
| `scripts/make-concierge-score.py` (footage trim + voice derivatives) | `pipeline/svf_pipeline/footage/prep.py` |
| `film-docs/*.md` (`PROMPT.md`, `PRICING.md`, `STORY.md`, `CONCIERGE.md`, `GUIDE.md`, `JOIN.md`, `DEMO.md`, `README.md`) | still the best per-film notes; `PROMPT.md` generalized in `prompts/master-creative.md` |
| `package.json`, `remotion.config.js` | `engine/package.json` (versions pinned), `engine/remotion.config.js` |

Not ported (unneeded, or lives elsewhere): `gen-fridays-cues.py` / `gen-split-cues-v4.py` / `-v5.py` (older Two Fridays layouts, history only),
`make-fridays-score.py` (superseded by v2), `scripts/vo.mjs`'s dependency on the website's `voice-config.js` (the values moved to `brand/voices.json`).

Delete this folder once nobody needs to compare against the originals.
