# Concierge Guide

A 72 s, 1920×1080, 60 fps demo of finding any feature by asking the Digital Concierge. Unlike the first Concierge film (`CONCIERGE.md`), the dashboard is not a recording. It is a rebuild of the product screen with a dummy meeting running throughout (a SpikedAI product demo; Priya, Daniel and Maya are fictional, and no other company is named). The Concierge answers two questions in its own voice (Reference 1: meeting objectives, Reference 2: Autopilot), with the UI acting out each step as it speaks, and two more in text.

Source: `src/guide/`. The timeline, meeting script, captions and camera are in `cues.json`. Stage times are in seconds from the stage's start; sections and foley are on the 96 BPM beat grid.

| Time | Scene | Picture | Sound |
|---|---|---|---|
| 0–5 s | Hook | "You're mid-meeting." / "And you can't find the setting." | Bed |
| 5–11 s | Live | The dashboard mid-meeting: transcript, keywords, forecasts, influence. "Your Digital Colleagues are already in the meeting." The cursor clicks Spiked Concierge. | Click |
| 11–41 s | Objectives | "How do I see my meeting objectives?" The new recording's answer (`ref2.mp4`, 24.3 s) with captions. The chip lights up while she defines objectives, then Account → Digital Colleague opens, scrolls to Meeting Objectives and fills three goals. The chip turns green: "3 meeting objectives". | `ref2-voice.wav`, bed ducked |
| 41–43 s | Bridge | "Questions coming faster than you can type?" | Bed |
| 43–65 s | Autopilot | "How do I use Autopilot?" The new recording's answer (`ref1.mp4`, 17.8 s). In order: the live meeting lights up, the client profile is picked (SpikedAI), Autopilot switches OFF → ON, Maya asks about CRM sync, and the answer card builds itself. | `ref1-voice.wav`, bed ducked |
| 65–76 s | Rapid | Two text answers: upload a presentation (the chip changes to SpikedAI Rollout.pdf), and Deal Simulator / Proposal Agent (lit in Features). | Ticks, pops |
| 76–81 s | Tag | "Any feature. Just ask." / "The Digital Concierge." over the blurred dashboard | Whoosh |
| 81–85 s | End | The football sting, "Digital Colleagues, / For You.", spiked.ai | Impact |

- **`Dashboard.jsx`:** the rebuilt screen. `TARGETS` names the rectangles the stage points at.
- **`ConciergeCard.jsx`:** the floating Concierge card. It loops the face area of the recordings (`FACE` in `timing.js`): talking footage while a voice plays, idle footage otherwise.
- **`Stage.jsx`:** the camera, step highlights, cursor, captions and text answers.

`scripts/make-guide-score.py` writes `public/guide/score.wav` (the Concierge film's bed and foley, retimed) and `public/concierge/ref1-voice.wav` / `ref2-voice.wav`. Her listening between answers is `public/guide/idle-a.mp4` / `idle-b.mp4`, seamless ping-pong loops cut from `out/Reference_*_new.mp4`. The `out/new_persona/` copy is the new-persona render (`npm run render:guide:new`); `cues.old-persona.json` is the old-persona timeline. It needs Python with numpy, and ffmpeg on the PATH.

```sh
cd video/showreel
python3 scripts/make-guide-score.py
npm run render:guide                      # out/spikedai-concierge-guide-1080p.mp4
```
