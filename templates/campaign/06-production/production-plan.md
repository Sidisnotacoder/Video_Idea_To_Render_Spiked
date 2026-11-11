# Production plan

## What is real and what is made
| Element | Real or made | Notes |
|---|---|---|
| Product UI | made as mock-up until capture | rebuilt in React from the production frontend |
| Voices | draft (edge-tts) -> final (ElevenLabs) | |
| Music | original, synthesised | |

## Code
_The engine is `engine/src/projects/{{id}}/` in the framework repo. Reuse `core/` components; add scenes under `scenes/`._

## Lessons carried over (do not repeat)
- Never use `--every-nth-frame` (it speeds the audio up 2x). `svf render` converts 60 to 30 fps in ffmpeg.
- Never overwrite a render set: new `--dir` every time.
- One render at a time.

## New pieces to build
| Piece | What | Status |
|---|---|---|

## Phases and deliverables
| Phase | Deliverable | Done when |
|---|---|---|

## Risks

## Build status
_Dated entries, newest last: version folder, what changed._
