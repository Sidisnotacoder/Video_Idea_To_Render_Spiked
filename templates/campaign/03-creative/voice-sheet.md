# Voice sheet: the lines to record

> **Guidance.** Generated from `lines.json` by `svf voice-sheet {{id}}` (or write by hand). It is what you paste into
> ElevenLabs, or hand to a voice actor. Group by speaker so each group is generated with the same voice and settings.
> With an API key you do not need this: `svf vo final {{id}}` generates the lines directly (set `voice_id`s in
> `brand/voices.json`).

## Rules
- One file per line, named by the line ID (`N1.mp3`, `W4.wav`); drop them in `assets/voice-drop/`.
- Deliver clean takes: no breaths clipped, no room noise, no music.
- Read the *Delivery* note, not just the words.

## {{Speaker 1}} (role, delivery in three words)
| ID | Say | Delivery | About |
|---|---|---|---|
| | | | |

## After you record
`svf vo import {{id}}` normalises every file (trim, 48 kHz, level), shows words per second and flags fast/slow takes;
then `svf cues {{id}}`, `svf score {{id}}`, `svf render {{id}} --dir vN-draft`.
