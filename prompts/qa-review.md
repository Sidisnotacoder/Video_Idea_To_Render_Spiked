# qa-review: review a render set

**Purpose.** A structured review after every render (or hand it to the `qa-reviewer` agent). **Inputs.** `renders/<dir>/`, the campaign README.

## Prompt
```
Review the render set at {{workspace}}/{{project}}/renders/{{dir}}/.
1. Read report.md and MANIFEST.md. List every FAIL and WARN and whether its cause is understood. Flag placeholder voices and mock-up notes.
2. Check the folder contents and names against project.json fileName; captions present per video; posters present; no other set changed.
3. Open the posters and any stills sheet. Look for empty panels, clipped or overlapping text, text under 30 px, a wrong hook frame.
4. Run ffprobe on each video: 1920x1080 at 30 fps, audio present, length vs the cue sheet.
5. Read the README status log: is this set recorded and does it match the report?
6. State plainly what cannot be judged from files: taste, pacing at full speed, music by ear, whether product moments match the real product, Gate 0.
Answer: PASS / PASS WITH NOTES / FAIL, then a table of findings (severity, where, fix), then "Not checked".
```

## Output
A verdict and a findings table.

## Example finding
`| 1 | line pace WARN W7 1.29 w/s (slow) | minor | W7 | accept (a deliberate closing line) or re-record faster |`
