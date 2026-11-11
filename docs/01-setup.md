# 01. Setup: from clone to first render

Goal: `node cli/svf.mjs doctor` prints "Ready to render." Allow about 15 minutes plus downloads (Chrome ~120 MB on first
render, the whisper model ~500 MB on first QA run).

## 1. Prerequisites

| Tool | Version | How to get it |
|---|---|---|
| Node | 24.11.1 pinned (`.nvmrc`, `package.json` volta); 22+ works | nodejs.org, nvm, or Volta |
| Python | 3.12 | python.org. Windows: tick "Add to PATH" |
| ffmpeg + ffprobe | a **full** build (needs `loudnorm`, `ebur128`, `blackdetect`, `silencedetect`, `libx264`; `prores_ks` only for the alpha logo) | Windows: gyan.dev "full" build, put `bin` on PATH. macOS: `brew install ffmpeg`. Linux: distro package or a static build |
| git | any recent | |
| RAM / disk | 8 GB RAM (Remotion renders with concurrency 4); about 2 GB free for node_modules + caches | |

Bash is **not** required. Every helper is Node or Python so Windows works without Git Bash.

## 2. Install

```bash
git clone <this repo> spiked-video-framework
cd spiked-video-framework
npm install                         # engine + CLI dependencies (about 300 packages)
node cli/svf.mjs setup-python       # creates .venv and installs requirements.txt
cp .env.example .env                # then edit .env (next section)
node cli/svf.mjs doctor
```

`setup-python` creates `.venv` and installs numpy, edge-tts, faster-whisper, requests, jsonschema,
google-cloud-texttospeech, pytest (see `requirements.txt`). The CLI finds Python by `SVF_PYTHON`, then `.venv`, then `python` / `py` / `python3`.

## 3. Configure `.env`

Only `SVF_WORKSPACE` is required. Everything else turns on an optional capability, and `svf doctor` tells you the fallback.

| Variable | Needed for | If missing |
|---|---|---|
| `SVF_WORKSPACE` | **everything**: a folder outside the repo for campaigns, films and renders | doctor fails |
| `SVF_PYTHON` | a specific Python | auto-detected |
| `REMOTION_BROWSER` | a specific Chrome | Remotion downloads its own headless shell |
| `ELEVENLABS_API_KEY`, `ELEVENLABS_MODEL` | `svf vo final` (production voices via API) | record by hand, use `svf vo import` |
| `GOOGLE_APPLICATION_CREDENTIALS` (or `gcloud auth application-default login`) | `svf vo google` (Ruby's voice for the pricing/demo/story films) | those films' voices cannot be regenerated |
| `SPIKED_FRONTEND_PATH` | reading the real product UI (claims, mock-up accuracy) | you cannot verify claims against production |
| `SPIKED_WEBSITE_PATH` | copy source (`messaging-2026.json`), publishing context | optional |
| `CLOUDFLARE_R2_ACCOUNT_ID`, `_ACCESS_KEY_ID`, `_SECRET_ACCESS_KEY`, `_BUCKET`, `_PUBLIC_URL` | `svf publish` | cannot upload |

Never commit `.env` (it is gitignored). Never paste a key into a doc, a prompt or a commit.

## 3a. Get the workspace

A fresh clone has **no campaigns**: those live in the workspace. Either:
- **Start fresh**: create an empty folder, set `SVF_WORKSPACE` to it, then `svf new campaign <id>`.
- **Join existing work**: obtain the workspace (shared drive or zip) and point `SVF_WORKSPACE` at it. The two existing
  campaigns are `q4-two-fridays/` and `watch-ruby-work/`; films keep recordings in `films/<id>/assets/footage/`.

Generated audio (`engine/public/<ns>/vo`, scores) and trimmed footage are **not** in git. To reproduce them on a new machine,
see the "Rebuild generated files" section of `03-workflow.md`.

## 4. What `svf doctor` checks

Node and Python versions; the Python imports (numpy required; edge-tts, faster-whisper, requests, google-cloud-texttospeech
reported as optional); ffmpeg/ffprobe and each filter and encoder it needs; npm dependencies; brand assets; the workspace
(exists and writable); each optional key with its fallback; and finally **a real test render** (one still of the logo sting).
Green means the whole toolchain works, not just that files exist. Pass `--quick` to skip the test render.

## 5. Your first render (no keys needed)

```bash
node cli/svf.mjs new campaign hello --title "Hello"        # scaffolds a working placeholder campaign
node cli/svf.mjs vo draft hello                            # edge-tts needs internet, no key
node cli/svf.mjs cues hello && node cli/svf.mjs score hello
node cli/svf.mjs stills hello --at 0.8,2,5,8 --sheet      # look at it
node cli/svf.mjs render hello --dir v1-draft               # the report appears in <workspace>/hello/renders/v1-draft/
```

Expect a 10 s video, QA all green, one warning that the voices are placeholders. That is the whole loop. When you are done
experimenting, delete `engine/src/projects/hello/`, remove its two lines from `engine/src/projects/registry.js`, and delete
`engine/public/hello/`.

## Windows notes

- Paths in `.env` may use forward slashes (`E:/Spiked-Campaigns`).
- Remotion's first render downloads Chrome; if a corporate proxy blocks it, set `REMOTION_BROWSER` to an installed Chrome.
- If `python` opens the Microsoft Store, install Python from python.org or set `SVF_PYTHON`.
