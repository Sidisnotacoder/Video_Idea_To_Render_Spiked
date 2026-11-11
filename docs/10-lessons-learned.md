# 10. Lessons learned (read before you improvise)

Every item is a real failure or a real correction, with the reason, so you can judge edge cases instead of just obeying.

## Standing rules (from the maintainers)

| Rule | Why | How to apply |
|---|---|---|
| **Never overwrite a render.** New `--dir` every time | The user compares old against new; they rejected a plan that re-rendered over old files ("save each video as a new copy... do not replace old videos") | `svf render` enforces it. If you want to "redo", pick the next version name. Overwrite only when explicitly told to replace |
| **No internal rates or company names on screen** | The user rejected exact per-item credit figures in the pricing story: "cant look like some mild task ate all of it... Do not put any restricted info onto the platform videos" | Public prices and plan credits are fine; show usage illustratively; generic lines ("Joined 12 calls") |
| **Every line maps to the truth table** | Production does not do several things the first draft of Two Fridays claimed (see case study) | No C row, no claim. Say what you could not verify |
| **Read production UI with `git show origin/production:`** | The frontend working tree sits on an old feature branch | Never check out another branch to look |
| **Ask before publishing or pushing** | Outward-facing and hard to retract | `svf publish` is a dry run unless `--yes` |
| **No Claude/Anthropic co-author trailer** in the website repo | The user does not want Claude shown as an author on push | Ask whether it applies to this repo before adding one |

## Technical lessons

- **`--every-nth-frame` doubles the audio speed.** It is GIF-only in Remotion. v1 of Watch Ruby Work was rejected for it. Render at 60 fps
  and convert to 30 in ffmpeg (`svf render` does).
- **One render at a time.** Renders share a temp folder; two at once corrupt each other. `svf render` takes a lock.
- **Place everything from the measured voice length, never from a guess.** Replacing a placeholder with a real recording re-times the
  film. Nothing is sped up: if the lines do not fit 30 s, the film is longer (Two Fridays hero is about 42 s with real voices).
- **AAC can overshoot the true peak.** Target -1.6 dBTP before encoding and trim if the encoded file exceeds -0.5. (Built into render.)
- **`python -I` ignores `PYTHONPATH` and the cwd** (a safety feature). Pipeline modules run through `pipeline/run.py`, which adds only its
  own folder to `sys.path`.
- **Windows**: `read_text()` without `encoding='utf-8'` breaks on cp1252 (all new code passes it; `-X utf8` is forced); ffmpeg's
  `-pattern_type glob` does not exist in Windows builds (stills tile from numbered copies); `python` vs `python3`; shell quoting with
  `npx.cmd` (the CLI calls Remotion's entry with `node`, no shell).
- **WebGL needs the ANGLE renderer** in headless Chrome, or the 3D pricing scene renders blank (`remotion.config.js`).
- **Scenes must be pure functions of the frame.** No `Math.random()`, no time, no state (see `05-engine.md`).
- **Remotion versions must match** across all `@remotion/*` packages, and upgrades change pixels.
- **A score is deterministic only on a pinned numpy.** Same cues + voice lengths + seed + `numpy==2.2.6` -> the same WAV. A different numpy changes the random
  streams/FFT and so the music (found when a clean venv resolved numpy 2.5.4: scores differed by up to ~30% of full scale). If a score differs between
  machines, check `pip show numpy` first, then whether a voice length differs. Assets that share a random stream (the ad scores) only reproduce when
  all are regenerated together.
- **Raw recordings never belong in `out/` or in git.** They live in the workspace (`assets/footage/`).
- **`vo-source.json` is the honesty record.** A set with any `tts` line is not production-ready and the report says so.
- **The speech check retries a failing line on a short clip** before failing it (a long run of whisper can end early).
- **Music cannot be judged by a script.** The checks measure timing/level/balance. The user's ear decides; expect tuning rounds.

## Creative lessons (Two Fridays, v1 -> v9)

- **If viewers find the device hard to follow, no polish fixes it.** v3's "take one / take two" film was hard to follow; v4 rebuilt it as
  a **split screen** (Without vs With SpikedAI, the same call, forward time) and it landed.
- **Capture first, script second.** Mock-ups are fine for drafts; the final claim needs the real product on screen.
- **A big visual overhaul is a separate pass** (v6b: "cluttered, not fluid" -> one hero per beat, camera moves, the opening line as
  on-screen text). Do not fold it into a content change.
- **Keep every voice take as a decision, not an accident.** The user chose to keep all 7 lines (about 42 s) rather than cut to 30 s.
- **Original music beat licensed music** (no Content ID, no licensing). Upgrade the synth, do not buy a track.
- **Hook tests need the same body.** Only the opener differs, or the result means nothing.
- **A newer brief can supersede an older rule** (v5: Ruby named and joining the right side replaced "Ruby only on title cards"). Update
  the checker's allowed list in `project.json` when the rule changes, and note it in the README.

## Proving a change is safe (the parity method)

When you change the engine or pipeline, prove nothing visible/audible changed rather than hoping:
- **Pixels**: render the same frames from the old and new build (`remotion still`) and compare with ffmpeg SSIM
  (`ffmpeg -i new.png -i old.png -lavfi ssim -f null -`); `All:1.000000` is identical. Do this across **every** composition.
- **Audio / scores**: hash the WAVs (`sha256sum`); a synthesised score must be bit-identical for a fixed seed.
- **Timelines**: regenerate `cues.json` in a temp copy and byte-compare.
- **Whole renders**: audio stream MD5 and captions should match exactly; video differs by encoder variance (expect PSNR above ~45 dB;
  the framework port measured 50.1 dB average over a whole 42 s hero).
This is how the framework was built from the original scripts: 18 sampled frames across 17 of the 18 compositions at SSIM 1.000
(plus 3 Two Fridays frames again after the `core/Campaign.jsx` refactor), 14 of 14 score WAVs bit-identical, two cue sheets
byte-identical, voice-import durations equal to the originals, QA verdicts equal to the original report, and a full hero render
with bit-identical audio and captions.
