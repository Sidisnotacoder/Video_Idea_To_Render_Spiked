# Claims truth table

> **This is the gate.** Every spoken or on-screen line about the product must map to a row marked OK here, or be a labeled
> scenario line. Nothing from the NOT rows. A claim that is not in this table is not said.
>
> **How to fill it.** For each claim in the brief, find the evidence in the real product: read the **production** frontend
> without checking it out (`git -C "$SPIKED_FRONTEND_PATH" show origin/production:<path>`) and the backend. Write the file
> path or the UI label as evidence. Then write the *exact wording allowed*. Re-verify with product before anything ships;
> the real capture (`03-creative/capture-plan.md`) is the final proof.
>
> Checked against: _repo, branch, date. Name what you could NOT check._

## What is real
| ID | Claim | Verdict | Evidence | Wording allowed |
|---|---|---|---|---|
| C1 | _claim_ | **OK** / **OK, conditions** | _file, UI label, or behaviour; state the condition (a setting that must be ON)_ | _the exact line you may say_ |

## What is not
| ID | Claim | Verdict | Evidence |
|---|---|---|---|
| N1 | _claim someone wants to make_ | **NOT as worded** / **NOT FOUND** / **NOT supported** | _what the product actually does instead_ |

## Scenario lines
_Lines about fictional people, dates and deals. They are not product claims and are always labeled "Illustrative scenario" on screen._

## Documents shown in the ad
_Any document, guide or slide that appears on screen: who wrote it and that it states only true things._

## Pre-publish check for every asset
- [ ] Each spoken or on-screen product line maps to a C row.
- [ ] No N-row claim, and none of the banned terms in `brand/rules.json` (the QA step also scans for them).
- [ ] "Illustrative scenario" is visible whenever the buyer, the dates or a deal appear.
- [ ] Anything shown from the product is what the capture really produced.
- [ ] Who performs each action is accurate (for example the seller sends the follow-up, never the assistant).
