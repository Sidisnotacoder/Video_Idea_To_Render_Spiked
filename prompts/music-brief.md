# music-brief: the score as a story

**Purpose.** Write `03-creative/music-brief.md`, then tune `music.json`. **Inputs.** The script's beats and events (hook, entrance, outcome, end card).

## Prompt
```
Write the music brief for {{project}}. The score is original and synthesised (no samples, no licensing). Describe it as sections that each land on a film event:
open (sparse pad, heartbeat) -> problem (suspended, unresolved, no drums) -> build (riser, rising hats, the last beat drops out) -> lift (bright, full groove: kick, clap, hats, bass,
arpeggio, pumping pad) -> resolve (settles on the tonic, drums thin out, bells) -> end (the logo's impact, one ringing chord to the last frame).
For each section: the film event it starts on (time from cues.json), the feel, instruments, tempo near targetBpm. The speech band (250 Hz to 4 kHz) must duck under every voice line.
Give starting values for music.json (targetBpm, drums, brightness, musicDb, voiceDuckDb, seed) and what to change if it is too busy / too dull / too loud.
```

## Output
`music-brief.md` + `music.json`. Run `svf score check <id>`. **A person must listen**; the checks do not judge taste.

## Example
Two Fridays v9: targetBpm 96-104 per section, downbeats on the hook, Ruby's entrance, Friday and the end card; lift section about -20.5 dBFS RMS before voices, speech-band margin 11-22 dB.
