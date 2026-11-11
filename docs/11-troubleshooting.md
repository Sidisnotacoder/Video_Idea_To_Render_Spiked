# 11. Troubleshooting

Start with `node cli/svf.mjs doctor`. Most problems are a missing tool or an unset variable and doctor names it.

| Symptom | Cause | Fix |
|---|---|---|
| `SVF_WORKSPACE is not set` | no `.env`, or the variable is empty | `cp .env.example .env`, set `SVF_WORKSPACE` to a folder outside the repo |
| `No Python 3.10+ found` | Python missing, or `python` is the Microsoft Store stub | install Python 3.12 from python.org; `node cli/svf.mjs setup-python`; or set `SVF_PYTHON` |
| `ModuleNotFoundError: No module named 'svf_pipeline'` | you ran a pipeline module with `python -m` or `python -I -m` | run through the CLI, or `python -I pipeline/run.py <module> ...` (isolated mode ignores `PYTHONPATH` on purpose) |
| `ModuleNotFoundError: edge_tts` / `faster_whisper` / `requests` | the venv is not set up or not used | `node cli/svf.mjs setup-python` (the CLI prefers `.venv`) |
| `ffmpeg failed` / unknown filter `loudnorm` | a minimal ffmpeg build | install a **full** build; `ffmpeg -filters` must list loudnorm, ebur128, blackdetect, silencedetect |
| `Cannot find module '@remotion/renderer'` | `npm install` failed or was interrupted | delete `node_modules` and `package-lock.json`, run `npm install` again, and read its exit code (do not pipe it through `tail`) |
| `npm error ENOTEMPTY` during install | two installs ran at once, or an antivirus held a file | make sure no other npm/node runs, delete `node_modules`, reinstall |
| First render hangs "Downloading Chrome Headless Shell" | proxy/firewall | set `REMOTION_BROWSER` to an installed Chrome, or allow storage.googleapis.com |
| `svf stills` downloads Chrome again | the renderer API caches separately from the CLI | harmless, one-time (about 120 MB) |
| Pricing film renders a blank 3D scene | ANGLE GL renderer removed or unavailable | keep `Config.setChromiumOpenGlRenderer('angle')` in `engine/remotion.config.js` |
| Render exits with code 2: "already has a set" | `--dir` already exists | pick a new `--dir` (`v2-draft`). Renders are never overwritten |
| `Another render is running (pid N)` | a render is in progress, or a stale lock | wait; if no such process, delete `.svf-render.lock` |
| Audio plays at double speed | `--every-nth-frame` was used | never use it; `svf render` converts 60 -> 30 fps in ffmpeg |
| Video has no sound | the score/voice wav does not exist yet (audio is skipped silently) | `svf vo ...`, `svf cues`, `svf score`, then render |
| `cues.json uses scene "x" but this project registers: ...` | the cue sheet names a scene not in `SCENES` | register the scene in `<Id>.jsx`, or fix `cues.py` |
| `has no cues.py` | a seconds-timed project without a layout generator | add `cues.py` (copy the starter in `templates/engine-campaign/cues.py`) |
| QA: `speech matches the script` fails | the take differs from the text, or a cue is off | listen; fix the line text or re-record; check `at` in `cues.json`; rerun `svf qa` |
| ... fails on a line with prices or numbers (e.g. "twenty dollars" vs "$20") | whisper writes digits/symbols where the script spells words out (or the reverse), so the match drops | write numbers the way whisper transcribes them (digits: "$20 a month"), keep the spoken and captioned text identical, then render a **new** `--dir` |
| QA: `loudness` / `true peak` fails | rare after the render's own correction | re-run the render; if persistent, check for clipping in the score (`svf score check`) |
| QA: `voices are production recordings` WARN | at least one line is `tts` | `svf vo final <id>` or `svf vo import <id>`, then `svf cues`, `svf score`, new render dir |
| QA: banned term in source | a scene or `lines.json` contains SSO/SAML/SOC 2/... | remove it; if it is an archived old scene, list it in `qa.source.bannedExclude` |
| QA: `no text under 30 px` | a `fontSize` below 30 in a `fontScan` file | raise it; text must read on a phone |
| `vo final` skips lines | no `voice_id` for that role | set it in `brand/voices.json`, or record by hand and `svf vo import` |
| `ELEVENLABS_API_KEY is not set` | `.env` missing the key | add it, or use `svf vo import` |
| ElevenLabs 401/402/429 | bad key, no credits, rate limit | check the account; 429 retries automatically |
| `svf vo google` auth error | no Google credentials | `gcloud auth application-default login` or `GOOGLE_APPLICATION_CREDENTIALS` |
| `svf footage`: missing source recording | footage not in the workspace | put the raw capture at `<ws>/films/<id>/assets/footage/<name>.mp4` (path in `cues.json -> sources.*.file`) |
| `cannot derive ...: ... is missing` | trim step did not run first | `svf footage concierge` before `svf footage guide` (the guide derives from the concierge's trimmed clips) |
| `unknown asset(s)` from `svf score` | the asset has no `music` block / is not in `assets(ctx)` | run `svf cues` first, or name an existing asset |
| `svf publish`: `already exist` | the key is taken | use a new `--prefix` (new version, new name); `--force` only if told to replace |
| Stills look different from the render | an impure scene (random or time-based) | make the scene a pure function of the frame (`05-engine.md`) |
| Score differs between machines | a voice length differs (different voice file) | regenerate voices from the same source; check `vo-index.json` |
| Studio shows no compositions | a project's `index.js` threw while loading | open the terminal running `svf studio`; fix the import or JSON error |

## Still stuck
Re-read the command's `--help` text (`node cli/svf.mjs help`), `docs/03-workflow.md` for the stage you are in, and
`docs/10-lessons-learned.md`. If a behaviour contradicts the docs, the code is right: fix the doc and say so in your commit.
