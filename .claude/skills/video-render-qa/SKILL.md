---
name: video-render-qa
description: Render a Spiked video set, read the QA report, fix what failed and re-render into a new folder. Use for stages 12, 13, 16 of the video workflow, after any change that needs a new draft, or to re-check an existing set.
---

# video-render-qa: render, read, fix, re-render

Reference: `docs/07-render-and-qa.md`.

```
node cli/svf.mjs render <id> --dir v<N>-draft [--skip-transcript] [compositions...]
node cli/svf.mjs qa <id> --dir v<N>-draft            # re-run the checks on an existing set
```
1. Pick the next unused `--dir` (look in `<ws>/<project>/renders/`). **Never reuse one.** One render at a time.
2. Render (minutes for a 40 s hero). Use `--skip-transcript` while iterating; run it in full for the candidate set.
3. **Read `report.md`.** FAIL: fix the cause, not the check. WARN: understand it (line pace, placeholder voices) and say what you decided.
   The speech check retries a failing line before failing; a real fail means the take or the cue is wrong.
4. Look at the posters/stills and, where you can, frames from the video. Compare product moments with the real product.
5. Re-render into a new `--dir` after any change. Update the campaign README status log (date, folder, what changed, what is still draft).
6. Delegate a second opinion to the `qa-reviewer` agent.
7. Final: all voices production, checks pass, music checks pass; then the human sign-off (`06-production/qa-checklist.md`). Do not publish.
Report honestly: what the checks cannot judge (taste, pacing, real-product match, Gate 0).
