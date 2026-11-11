# SpikedAI pricing film

A 44.4 s, 1920×1080, 60 fps pricing film. It's the second composition (`Pricing`) in this Remotion project, so it shares the showreel's components, type, colour, cue system and synth. Source: `src/pricing/`.

## The idea: one deal, one day

Pricing isn't read out plan by plan. The film follows one deal through the product, using the showreel's own Before, During and After scenes. A small live credit meter rides along in the corner (top right), and the price lands as the punchline: *that whole deal barely dents a month on Business Pro.* Ruby's voice carries the story. On screen there are only numbers and a word or two.

| Beats | Time | Scene | Picture | Ruby |
|---|---|---|---|---|
| 0–4 | 0.0–2.5 s | Cold open | The showreel's overload locks into the mark | "Every deal has a day like this." |
| 4–12 | 2.5–7.5 s | Before | Briefing assembles. The credit meter opens out of a dot. | "Before the call, your Digital Teammate already knows the room." |
| 12–20 | 7.5–12.5 s | During | Live call. The sourced answer lands whole (no typing cursor). The meter ticks. | "During it, the signals arrive while they still matter." |
| 20–26 | 12.5–16.25 s | After | CRM update approved and synced, toasts. The meter ticks. | "After it, the CRM and the follow-up are already done." |
| 26–28 | 16.25–17.5 s | Peel | The After frame splits into three layers that fly back in 3D with motion blur. The meter's bar flies out and becomes the glass monolith. | |
| 28–39 | 17.5–24.4 s | Money | The red cube drops; the camera speed-ramps into an orbit; a light sweeps the glass; **$55** lands with a shape burst, a shake and an RGB split. | "That whole deal barely dents a month on Business Pro. Fifty-five a seat." |
| 39–44 | 24.4–27.5 s | Bonus | Crane up: the glass grows 18% past its line. **+18%** *more credits*. | "And every credit goes eighteen percent further." |
| 44–51 | 27.5–31.9 s | Plans | Speed-ramped pull-back: Starter rises on the left and an Enterprise skyline rises in a wave behind, with tracked callouts. | "Start solo from twenty, or scale across the whole org." |
| 51–64 | 31.9–40 s | Pay | The others sink away and the balance drains low. A red $5 slab drops on top (**+$5**, *No overages.*) and the column refills. Two light paths draw out to *Stripe · Link* and *Google Cloud Marketplace*. *Save 20% annually*. Dolly into the cube. | "Top up from five dollars, no overages. Pay with Stripe or Link, or on your Google Cloud bill." |
| 64–71 | 40–44.4 s | End | The showreel end card with spiked.ai/pricing | "SpikedAI. Your Digital Teammates." |

Plus and Starter Pro aren't named on screen. "From $20" covers Starter and Starter Pro; Business Pro's 18% rate (the same as Plus) is the hero. To add a beat for either, see `cues.json`.

## Motion language (After Effects techniques, built in code)

- **3D camera with keyframes and a curve per segment** (`Studio.jsx` → `KEYS`): speed-ramped moves (hang, whip, settle) between slow linear drifts, plus low-frequency handheld noise.
- **Tracked labels:** every super is pinned to a 3D point and projected each frame, so it moves with parallax, like an AE camera tracker.
- **Text animators:** a per-character rise with blur, tracking and overshoot (`Animated`).
- **Shape layers:** bursts made of trim-path rings and radial strokes on each hit (`Burst`), callout leader lines that draw on (`Callout`), and a trim-path light that runs around the meter's outline on every tick (`CreditMeter.jsx`).
- **Track matte:** a light band sweeps through the "$55" numerals.
- **Motion blur** (`@remotion/motion-blur`, 8 samples, 200° shutter) on the layers that peel away.
- **Impacts:** camera shake, a scale punch and an RGB-split (chromatic aberration) pass, all decaying.
- **Light leak** on the cut into the studio, and a moving point-light glint across the glass.
- **Materials:** frosted glass (physical transmission) with a glowing credit column and a bright meniscus inside, a red lacquer cube, and a seamless cream cyclorama with fog and soft shadows.

## Voiceover (Ruby)

Ruby is Google Cloud TTS, `en-US-Chirp3-HD-Kore` at 0.95× (`src/lib/server/tts/voice-config.js`). The lines live in `src/pricing/cues.json → vo`. With Google credentials, run this from the repo root:

```sh
node video/showreel/scripts/vo.mjs            # writes public/pricing/vo/01.wav … 09.wav, warns on overruns
python3 video/showreel/scripts/make-pricing-score.py   # re-ducks the music to the real line lengths
cd video/showreel && npm run render:pricing
```

Commit the WAVs. The composition plays each one at its cue automatically.

## Numbers

$20 Starter / Starter Pro, $55 Business Pro per seat (5-seat minimum), 18% more credits per dollar on Plus and Business Pro, top-ups from $5 with no overages, 20% off annually, and Enterprise custom. Source: `src/lib/content/components/pricing/pricingV2.js`.

The meter never shows numbers, because per-action credit costs are internal. That keeps "barely dents a month" qualitative.

## Rendering

The studio is real WebGL. In the container it renders through software ANGLE (`remotion.config.js`), at roughly 1–2 s per 3D frame. Post-processing passes (bloom, depth of field) don't run on software WebGL, so glow, leaks and the RGB split are composited in 2D over the canvas.
