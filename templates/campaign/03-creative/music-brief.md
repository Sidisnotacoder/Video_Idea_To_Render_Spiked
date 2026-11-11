# Music brief

> **Guidance.** The score is original, synthesised in-house (`score.py`): no samples, no licensing, no Content ID. Describe
> the story the music tells, in sections that land exactly on film events, then tune with `music.json`.

| Section | Starts at (film event) | Feel | Instruments | Tempo |
|---|---|---|---|---|
| open | 0:00 | | | |
| problem | | tense, unresolved | | |
| build | | riser, rising hats, last beat drops out | | |
| lift | | bright, full groove | | |
| resolve | | settles on the tonic | | |
| end | the logo's impact | one ringing chord | | |

Knobs (`music.json`): `targetBpm`, `drums`, `brightness`, `musicDb`, `voiceDuckDb`, `seed`.
Check with `svf score check {{id}}` (speech-band margin at least 10 dB, downbeats within 30 ms, no silent tail, no clipping), then listen.
