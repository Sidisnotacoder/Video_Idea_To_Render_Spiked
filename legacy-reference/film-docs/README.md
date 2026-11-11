# SpikedAI showreel (Remotion)

A 30-second, 60fps motion-graphics reel for SpikedAI, built in code with Remotion. Lives in `video/showreel/` with its own `package.json`, separate from the site build and from the pricing film in `video/`. Copy, colours, type and logos come from the site (`src/lib/content/`, `src/app.css`, `static/`).

The `Pricing` composition (the pricing film) lives in `src/pricing/` and reuses these scenes; see `PRICING.md`.

## Commands

```sh
cd video/showreel && npm install
python3 scripts/make-soundtrack.py   # regenerates public/soundtrack.wav from src/cues.json (needs numpy)
npm run studio                       # live preview / scrubbing
npm run render                       # out/spikedai-showreel-1080p.mp4      (1920×1080)
npm run render:vertical              # out/spikedai-showreel-vertical.mp4   (1080×1920)
python3 scripts/make-pricing-score.py # public/pricing/score.wav for the pricing film
npm run render:pricing               # out/spikedai-pricing-1080p.mp4       (1920×1080)
node scripts/stills.mjs Showreel /tmp/st 300 900   # quick stills at half scale
```

`remotion.config.js` points at the Playwright Chromium in the cloud container. Locally, set `REMOTION_BROWSER` to a Chrome headless-shell path, or delete that line so Remotion downloads its own.

## Timing

96 BPM, 48 beats = 30.0s, one bar = 2.5s = 150 frames. `src/cues.json` is the single cue sheet. Scene boundaries (`sections`) and sound effects (`foley`) are written in beats. The video timeline (`src/timing.js`) and the soundtrack generator both read it, so if you move a cut, the hit moves with it. Burst montages cut on 16th notes (about 9 frames), matching the reference's staccato bursts.

| Beats | Time | Scene | What happens |
|---|---|---|---|
| 0–4 | 0.0–2.5s | Cold open | ASCII "overload" (inbox, CRM, Slack fragments) collapses into the red mark; glass chime; wordmark assembles |
| 4–8 | 2.5–5.0s | Hook | Mark floods the frame → "Every signal," → hard cut to cream "One decision" + square period |
| 8–16 | 5.0–10.0s | Before | Period becomes the calendar card accent; auto-join; KYC briefing swings in on depth; 16th-note burst |
| 16–24 | 10.0–15.0s | During | Live call: transcript, question detected → sourced answer, MEDPIC, sentiment, next best move |
| 24–28 | 15.0–17.5s | After | Suggested CRM update; cursor magnet-snaps, click-spark on the beat; toasts; liquid wipe |
| 28–36 | 17.5–22.5s | Blitz | 24 real capability tiles, about 8 frames each, over a marquee of the 8 loop steps; "One product. Every capability." |
| 36–40 | 22.5–25.0s | Loop | 3D intelligence-loop ring, audio-reactive core |
| 40–44 | 25.0–27.5s | Proof | Integration wall, trust pills, Google Cloud / NVIDIA Inception |
| 44–48 | 27.5–30.0s | End | Mark slams in, wordmark, "Digital Colleagues for Knowledge Professionals.", spiked.ai; cut to black on the last hit |

## Copy sources

- Headlines are the `/platform` pillar heroes (`platform-pillars.js`), the homepage hero label, and the `/platform` overview title.
- Capability names come from the pillar `capabilities` lists. Integration logos come from `integrations.js`.
- The account (Northwind Health) and the people (Dana, Sam, Priya) are fictional. Every number on screen belongs to that fictional deal. No product stats are claimed (see CLAUDE.md "Stats and proof points").
- The only Q&A is live Q&A: a buyer's question is detected and a sourced answer surfaces. There are no prompt boxes anywhere else.

## Audio

`scripts/make-soundtrack.py` synthesises an original track (A minor, Am–F–C–G, half-time drums, sidechained bass and pad) plus UI foley: data blips, riser, glass chime, whooshes, burst ticks, typing, pings, click, spark, toast pops and the final stab. To use a licensed track instead, drop it in `public/` at 96 BPM, change the `<Audio>` src in `src/Showreel.jsx`, and keep the foley as a second `<Audio>` layer if you want it.
