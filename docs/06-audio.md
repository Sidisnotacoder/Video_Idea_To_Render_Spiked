# 06. Audio: voice, music, foley, levels

Audio is generated, not licensed: **voices** come from TTS or a recording, **music and foley are synthesised in-house** from
numpy. That is deliberate: "copyright free / fair use" does not clear paid ads, and original music avoids licensing and
Content ID entirely (decision 2026-11-10, Two Fridays v9).

## Voice: which mode when

| Mode | Command | Voice | Needs | Use for |
|---|---|---|---|---|
| Draft | `svf vo draft <id>` | Microsoft neural (edge-tts): Andrew, Michelle, Brian, Ava, Aria | internet, no key | **every first pass**: real lengths, placeholder sound. Never production |
| Final (API) | `svf vo final <id> [IDs] [--force]` | ElevenLabs | `ELEVENLABS_API_KEY`, a `voice_id` per role in `brand/voices.json` | production campaign voices |
| Final (hand) | `svf vo import <id> [--drop DIR]` | ElevenLabs web UI or any recording | a folder of files named by line ID | when there is no API key, or a human actor |
| Ruby | `svf vo google <id>` | Google Chirp3-HD "Kore" at 0.95x | Google credentials | beat-timed films (pricing, demo, story); the product's own voice |

All four write the same files, so everything downstream is identical:
`engine/public/<ns>/vo/<ID>.wav`, `vo-index.json` (seconds), `vo-source.json` (`tts` | `elevenlabs`), and the replaced draft kept once in
`vo-draft/`. **Re-run `svf cues` and `svf score` after any voice change**: the timeline is built from the measured lengths.

### Normalisation (final voices)
Every file entering via `final` or `import` goes through: trim silence at both ends (-50 dB), resample to 48 kHz stereo, level to
**-23 dBFS mean** (gain clamped to +-12 dB), then a soft limiter at 0.89. This evens out voices from different services.
Values live in `brand/voices.json -> import`. `import` prints seconds, words/second, previous length and gain per line, and flags
a take that reads **fast (>3.6 w/s) or slow (<1.5 w/s)**.

### ElevenLabs API details
`vo final` POSTs each line to `https://api.elevenlabs.io/v1/text-to-speech/{voice_id}` (mp3 44.1 kHz) with the role's settings
(`stability`, `similarity_boost`, `style`, `speed`, `use_speaker_boost`; defaults in `brand/voices.json`). It caches by a hash of
(text, voice, model, settings) so unchanged lines are skipped; `--force` regenerates. It retries on 429/5xx honoring `retry-after`.
Lines whose role has no `voice_id` are **skipped with a message** (record them by hand and `import`). Delivery notes
("calm, warm, unhurried") are for human actors; the API has no equivalent beyond the settings.

Tips for good takes: group lines by speaker and generate each group with the same voice and settings; keep a line to one breath
where you can; read the line aloud, a stumble in reading is a stumble in the take.

### Pace
1.5 to 3.6 words per second is the readable range. QA flags outside it (`line pace`: WARN). Fix a fast line by splitting or cutting
words, never by speeding the audio.

## Music: the synth library

`pipeline/svf_pipeline/audio/synth.py` is an importable module (it used to be `exec()`-ed from a script):

- **Instruments**: `kick clap hat crash bass_note pluck bell stab impact whoosh click tick pop spark blip riser`; building blocks
  `saw fft_filter sweep_noise reverb tt mtof`.
- **`Bus(n, bpm=None)`**: a stereo mix bus. `bpm=None`: `add(sig, seconds, gain, pan)`. `bpm=96`: times are beats.
- **Helpers**: `duck_under_voice`, `finish`, `write_wav`.
- **Determinism**: every instrument draws from `synth.rng`; `synth.seed(n)` reseeds. Same seed + same call order **on the same
  numpy version** = the same WAV, bit for bit (verified against the original scripts for all 14 score files of the shipped projects).
  Two conditions matter, both learned the hard way:
  1. **numpy is pinned exactly** (`requirements.txt`: `numpy==2.2.6`). NumPy does not keep its random streams or FFT stable across
     versions: regenerating a score on numpy 2.5.4 gave a different file (up to ~30% of full scale apart, as the random oscillator
     phases changed), not the music used in the render. `tests/test_pipeline.py::test_numpy_is_the_pinned_version` fails if your
     environment drifts; fix with `node cli/svf.mjs setup-python`. Upgrading numpy is a creative change: re-listen to every score.
  2. **A run's random stream is shared across its assets** unless the arrangement sets `RESEED_PER_ASSET = True`. The ad scores (Watch Ruby
     Work) were made in one run of four assets, so `svf score watch-ruby-work bumper` *alone* yields a different (equally valid) file
     than the shipped bumper: regenerate all four to reproduce. Join sets `RESEED_PER_ASSET = True`, so each cut is independent.

A project's `score.py` is its **arrangement** (the creative part); `pipeline/svf_pipeline/audio/score.py` is the runner that
supplies a `ScoreContext` (`cues`, `vo_len`, `music`, `public`, `out(name)`, `write(name, mix)`).

Contract: `assets(ctx) -> [keys]`, `build(ctx, key)`, optional `RESEED_PER_ASSET = True`. The ad scores share one random stream
across assets in a run (`False`, default); Join generates each cut from a fresh seed (`True`) because that is how it was made.

### Shared arrangements (a project's `score.py` can be two lines)
- `arrangements/campaign_bed.py`: pad + soft arpeggio + light bass (no drums), foley, a riser into the end card, ducked under every voice line.
- `arrangements/beat_film.py`: pad, arpeggio, drums (kick/clap/hats), bass and foley on the 96 BPM grid, ducked under Ruby.

### A "story" score (Two Fridays `score.py`)
The music tells the film's story in sections that land on film events: **open** (sparse pad + heartbeat) -> **problem** (suspended,
unresolved, no drums) -> **build** (riser, rising hats, the last beat drops out) -> **lift** (bright major, full groove, pumping
pad) -> **resolve** (settles on the tonic, drums thin, bells) -> **end** (the logo's impact, one ringing chord). Each section gets
its own tempo near `targetBpm` so it is a whole number of beats and the **downbeat lands on the event** whatever the voice
lengths. The music is split into bands and the **speech band (250 Hz-4 kHz) ducks under every voice line**, so the bed stays
full and the words stay clear. Sections come from `cues.json -> assets.<a>.music.sections`, written by `cues.py`.

### Checking a score
`svf score check <id>` (`qa/check_score.py`): (1) speech-band margin: music at least **10 dB** below each voice line, (2) a clear
onset within **30 ms** of each section start (`problem` and `build` start soft by design), (3) no silent tail, (4) no clipping,
(5) per-section level overview. These measure timing, level and balance, **not taste. Nobody can listen in a script: a person
must listen, and tuning rounds via `music.json` are normal.**

## Foley
Types: `whoosh` (scene change), `tick` / `tickRange` (typing), `click`, `pop` (a card/chip appears), `chime` (something lands),
`impact` (the logo), `spark`, `blip`, `burst`. Times in `cues.json` are asset seconds (campaigns) or beats (films).
Foley is **not ducked**; keep it quiet. Add a new foley type in `synth.py`, then place it from `cues.py`.

## Loudness (delivery)
Integrated **-14 LUFS**, true peak at most **-0.5 dBTP** (the encoder targets -1.6 so AAC has headroom). `svf render` does a two-pass
`loudnorm`, re-measures, falls back to a dynamic pass if more than 0.8 LU off, and trims the audio (video copied) if the AAC encode
overshoots the true peak. Targets live in `brand/rules.json -> loudness`.

## Footage audio (films built on recordings)
`svf footage <id>` derives mellowed voice copies from a recording: `voice` (high-pass 90 Hz, low-pass 7 kHz, tame the harsh 3 kHz range,
light compression) and `soft` (darker, a voice in the room, for layering in a collage). Defined in `footage/prep.py`.
