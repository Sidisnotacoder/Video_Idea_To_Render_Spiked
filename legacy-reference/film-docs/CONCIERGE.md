# Digital Concierge demo

A 53 s, 1920×1080, 60 fps demo of the Digital Concierge, the Digital Colleague on the dashboard that shows people how to use the page. It is built from two screen recordings of the new-avatar Concierge answering, in its own voice: `out/Reference_2_new.mp4` ("how do I see my meeting objectives", the answer scene) and `out/Reference_1_new.mp4` (Autopilot: connect, pick a client, toggle). `scripts/make-concierge-score.py` trims, crops (to the 1776×880 app viewport) and re-times them to 60 fps into `public/concierge/ref2.mp4` and `ref1.mp4`, per `cues.json → sources` (`ss`/`t` in source seconds), and blurs the HubSpot pill in the app header while it's on screen (`blur`: x, y, w, h, from, to). The files in `out/` are the untouched captures.

Source: `src/concierge/`. The timeline is in `cues.json`, on the same 96 BPM grid as the other films. The end card is `src/story/End.jsx` with this film's lines.

| Beats | Time | Scene | Picture | Sound |
|---|---|---|---|---|
| 0–13 | 0–8.1 s | Question | Cream card: "Have a question?", then "How do I" + a picker wheel that spins through `question.phrases` three times (5 s) and lands on "see my meeting objectives?" | Music bed, a tick per row, a chime on landing |
| 13–59 | 8.1–36.9 s | Answer | "Just ask the Concierge." under the Concierge's red icon; the icon opens out into the recording's frame. Then "You: How do I see my meeting objectives?" and the recording (24 s), with the camera pushing in on the Concierge (`answer.camera`) and captions (`answer.captions`) | The objectives recording's voice, mellowed (`ref2-voice.wav`); the bed ducks under it |
| 59–63.5 | 36.9–39.7 s | Simple | "And it's as simple as that." | Music bed |
| 63.5–77.5 | 39.7–48.4 s | Collage | 12 tiles (`collage.tiles`; `crop` is `left`, `center`, `right` or `avatar` from `timing.js`), each captioned with a question; the camera pulls back from the lead tile, "Have a doubt? Ask the Digital Concierge." lands over the wall, then it collapses to the center | The speaking tiles' voices, softened (`ref*-soft.wav`) and low (`collage.voiceGain`), over the bed |
| 77.5–85.5 | 48.4–53.4 s | End | The football sting, then "Digital Colleagues, / For You." and spiked.ai | Impact |

A tile's `from` is the source second showing when its tile lights up (or when it pops in, for a tile that doesn't light up). A tile whose recording runs out, or reaches its `hold`, keeps its last frame. The captions come from a whisper transcript of the objectives recording, so check them by ear after changing the trim.

`scripts/make-concierge-score.py` writes `score.wav` (pad, arpeggio and bass, foley), `tick.wav`, `ref2-voice.wav` (the objectives recording's audio with the top softened, the 3 kHz range cut and light compression) and `ref1-soft.wav` / `ref2-soft.wav` (darker, a little room, for the collage). It needs ffmpeg on the PATH.

```sh
cd video/showreel
python3 scripts/make-concierge-score.py
npm run render:concierge                  # out/spikedai-digital-concierge-1080p.mp4
```
