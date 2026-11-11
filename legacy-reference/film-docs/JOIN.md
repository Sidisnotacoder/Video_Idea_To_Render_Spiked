# Join Guide

A 78 s, 1920×1080, 60 fps demo of how SpikedAI gets into a conversation. It opens briefly on the Knowledge Agent and Salesforce, then shows three ways in: paste a link and Connect Twin, let the calendar invite it, or In-Person Mode. Same rebuilt dashboard as the Concierge Guide (`GUIDE.md`), with the Calendar page parked beside it for whip-pans. Text only, no voice. UI labels follow the SpikedAI app (`SpikedAI-Frontend`, production branch, Oct 7). Only Salesforce, Google Meet, Zoom and Teams are named; the meeting is SpikedAI's own (Priya, Daniel and Maya are fictional).

Source: `src/join/`. The timeline, captions, camera, cursor timings and meeting script are in `cues.json`, in seconds from the stage's start; sections are on the 96 BPM beat grid.

| Time | Scene | Picture | Caption |
|---|---|---|---|
| 0–5 s | Hook | Calendar chip "Pilot review · 2:00 PM" counting down | "Your meeting starts in five minutes." / "Your Digital Colleagues are already prepared." |
| 5–17 s | Knowledge | Meeting SetUp › 1. Knowledge Agent: four sources arc in and sort into folders; "Vectorizing Knowledge Base" fills to "Knowledge Base Ready". The Salesforce opportunity card unfolds; the client chip turns to SpikedAI. | "Ground every answer in your own documents." / "Bring your Salesforce pipeline into the room." |
| 17–20 s | Bridge | Three numbered chips slam in | "Now, get it into the meeting." |
| 20–37 s | ① Paste a link | Meet, Zoom and Teams orbit the link field; the Meet link types in; Connect Twin → Connecting... → the call window, "SpikedAI wants to join", Admit, SpikedAI's tile joins; IDLE → LIVE, Disconnect Twin, the success toast. The transcript and Intelli-Assist fill, a verified answer cites Rollout Plan.docx, and Summon Colleague brings up the Digital Colleague. | "Paste the link. Connect. Admit." / "Works in Google Meet, Zoom and Microsoft Teams." / "Summon your Digital Colleague on camera." |
| 37–43 s | Salesforce | Intelli-Assist › Integrations › Salesforce: link the opportunity, Analyze opportunity | "Link the meeting to its Salesforce opportunity." |
| 43–55 s | ② Calendar | Whip-pan to Google Calendar (Beta): events drop in, the Auto-Join toggles flip, external meetings turn red, Invite SpikedAI on Pilot review, the clock runs to 2:00, "Spiked Joined" | "Or let your calendar invite it." / "Spiked waits for your meeting to actually start before joining." |
| 55–64 s | ③ In-Person | Whip back; night tint around In-Person Mode; one click wakes the desktop app, which records the room with sonar rings from the mic while the transcript keeps flowing | "Meeting in person? Switch to In-Person Mode." / "The desktop app records the conversation in the room." |
| 64–70 s | Payoff | Triptych of the three ways, then Create next tasks: two tasks and "Synced to Salesforce" | "In the meeting. Grounded in your knowledge." / "Synced to Salesforce." |
| 70–78 s | Tag + End | "Three ways in." / "Zero setup on the call." over the blurred dashboard, then the football sting | |

- **`Stage.jsx`:** the camera (with whip-pan motion blur), cursor, rings, dashboard state over time, and the screen-space overlays.
- **`Knowledge.jsx`, `Salesforce.jsx`, `MeetingWindow.jsx`, `Calendar.jsx`, `Stealth.jsx`:** the scenes. **`Overlays.jsx`:** numerals, captions, bridge, toast, logo orbit, triptych, payoff and tag.
- The dashboard is `src/guide/Dashboard.jsx`; this film drives its pre-meeting, connecting and stealth states through `st` (see `MeetingControls`).

`scripts/make-join-score.py` writes `public/join/score.wav` (the guide's bed, with foley from `cues.json`). It needs Python with numpy.

**Short cut (`JoinGuideShort`, 60 s).** The same stage played faster, with a mild spotlight blur, so less of the dashboard is on show. `cues.short.warp` maps the short stage's seconds to source seconds, piecewise linear per part (about 1.25–1.45×); `Warped.jsx` feeds that to the stage through `Freeze`, so every cue in `cues.json` keeps its source time. `Stage`'s `spotlight` prop adds a radial-masked blur (1.4 px) and dim that follows `cues.short.focus` (screen pixels) and fades out for the triptych and tag. The score is rebuilt with `--short`. Renders to `out/spikedai-join-meeting-1080p_new_blurred.mp4`; the 78 s cut is unchanged.

```sh
cd video/showreel
python3 scripts/make-join-score.py --short
npm run render:join:short                 # out/spikedai-join-meeting-1080p_new_blurred.mp4
python3 scripts/make-join-score.py
npm run render:join                       # out/spikedai-join-meeting-1080p.mp4
```
