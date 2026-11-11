# Voice and captions

## Voices
| Role | Draft voice (edge-tts) | Final voice (ElevenLabs) | Notes |
|---|---|---|---|

## Pace
_Words per second target and how it is enforced (QA flags outside 1.5 to 3.6)._

## Voice lines
| ID | Role | Text | Caption? |
|---|---|---|---|

## Captions
Burned in by the Captions component and written as one `.srt` per video from the same `lines.json`, so they cannot drift
from the audio. A line with `"cap": false` is not captioned (use sparingly, for lines already on screen as large text).
