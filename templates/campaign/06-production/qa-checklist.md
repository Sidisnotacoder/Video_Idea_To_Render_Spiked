# QA checklist (every asset, before the requester and again before upload)

> **Guidance.** `svf render` runs the automated half (loudness, true peak, length, black frames, speech vs script, banned
> terms, label presence) and writes `report.md`. This checklist is the human half. Do both.

## Gates
- [ ] Gate 0: what is shown is real and licensed for advertising.
- [ ] Gate 1: every product line maps to a C row; nothing from the N rows.
- [ ] Gate 2: public claims elsewhere are consistent (`07-risks/`).
- [ ] Gate 3: UTMs and events work end to end.
- [ ] Gate 4: no number on screen without a source (and, for a customer, written permission).

## Truth
- [ ] Anything shown from the product is what the capture produced.
- [ ] Who performs each action is accurate.
- [ ] "Illustrative scenario" on screen whenever made-up people, dates or deals appear.
- [ ] No internal rates, no company or tool names on screen.

## Words
- [ ] None of the banned words (`brand/rules.json`); US spelling; product names correct.

## Picture
- [ ] No empty panels, clipped text or overlaps (stills at each beat: `svf stills {{id}} --sheet`).
- [ ] Readable at phone width (360 px); 30 px text minimum.
- [ ] Safe zones in vertical cuts (top 15%, bottom 25%).

## Sound
- [ ] Words clear; music ducks under speech; no clicks; the sting lands on the end card.
- [ ] A listen-through at full speed (the checks cannot judge taste or pacing).

## Captions
- [ ] Every spoken word captioned, spelled correctly, in sync within 0.2 s.

## Delivery
- [ ] File names, sizes and lengths match `render-specs.md`; `report.md` present and clean.
- [ ] Approval recorded (who, date, version).

## Sign-off
| Asset | Version | QA by | Date | Result |
|---|---|---|---|---|
