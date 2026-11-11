# {{title}}

> **How to use this folder.** This is one campaign's whole pack, created by `svf new campaign {{id}}`. It holds the thinking
> (brief, strategy, claims, scripts), the production record (voice, music, QA) and the outputs (`renders/`). The engine that
> makes the video lives in the framework repo (`engine/src/projects/{{id}}/`); this folder never contains code.
> Keep this README current: it is the first thing the next person (or agent) reads.

## The idea in one paragraph
_One paragraph: who sees this, what they should believe afterwards, and the device that carries it._

## Read in this order
1. `00-brief/brief.md`: what was asked, verbatim, and what we decided.
2. `01-strategy/strategy.md`, `audience.md`, `messaging-rules.md`.
3. `01-strategy/claims-truth-table.md`: **the gate**. Nothing is said or shown that is not in it.
4. `03-creative/scripts/`: the scripts. `03-creative/hooks.md`: the openers under test.
5. `06-production/`: how it is built and the QA checklist.
6. `05-distribution/`: where it runs and how we read the result.

## The one rule that shapes everything
_The single constraint every decision answers to (for example: "Only say what the product really does")._

## Gates (nothing ships until these clear)
| Gate | Question | Owner | Status |
|---|---|---|---|
| 0 | _Is the thing shown real and licensed?_ | | open |
| 1 | Does every spoken or on-screen claim map to the truth table? | | open |
| 2 | Are public claims elsewhere (site, chatbot) consistent with it? | | open |
| 3 | Do links, UTMs and events work end to end? | | open |
| 4 | Does every number on screen have a source (and, for a customer, written permission)? | | open |

## Decisions so far
_Dated bullets. Copy the decisions log from `00-brief/brief.md` here when it changes._

## Status log
_Newest last. One entry per render set: date, the folder under `renders/`, what changed, what is still draft._
- {{date}}: pack created.
