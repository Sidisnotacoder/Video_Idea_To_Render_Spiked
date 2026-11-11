---
name: video-audio
description: Generate and manage voices (draft edge-tts, final ElevenLabs API or hand-recorded import, Ruby via Google), the timeline from measured lengths, and the original synthesised score for a Spiked video. Use for stages 8, 9, 11 and 15 of the video workflow, when a voice or line changes, or when the music needs tuning.
---

# video-audio: voice, timeline, score

Full reference: `docs/06-audio.md`. Prompts: `prompts/voice-direction.md`, `prompts/music-brief.md`.

## Order (re-run after ANY voice change)
```
svf vo draft <id> [IDs]          # placeholders, no key; writes vo/*.wav, vo-index.json (real lengths), vo-source.json (tts)
svf cues <id>                    # the timeline is built from vo-index.json
svf score <id> ; svf score check <id>
```
Final voices: `svf vo final <id>` (ElevenLabs API: needs `ELEVENLABS_API_KEY` and `voice_id`s in `brand/voices.json`; roles without one are skipped) or
`svf vo import <id>` (files named by line ID in `<ws>/<campaign>/assets/voice-drop/`). Both normalise (trim, 48 kHz, -23 dBFS mean, limiter) and flag
lines reading fast (>3.6 w/s) or slow (<1.5 w/s). Ruby for beat films: `svf vo google <id>` (Google credentials). Then `svf cues` and `svf score` again.

## Rules
- Never speed audio up; if lines do not fit, the film is longer. Fix a fast line by cutting words.
- A set with any `tts` line is **not production-ready**; say so.
- Music is original: edit `music.json` (`targetBpm`, `drums`, `brightness`, `musicDb`, `voiceDuckDb`, `seed`) or the project's `score.py`. The checks
  (speech-band margin >= 10 dB, downbeats within 30 ms, no silent tail, no clipping) measure timing/level/balance, **not taste: you cannot listen,
  so tell the user the score needs their ear and expect tuning rounds.**
- Scores are deterministic on the **pinned numpy** (`requirements.txt`; `svf doctor`/tests flag a mismatch): same inputs + seed = same WAV. If you change a score, say what you changed and why.
