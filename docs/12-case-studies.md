# 12. Case studies

Worked examples to copy from. Dates are from the project records.

## A. Q4 "Two Fridays": a campaign, end to end

**Brief.** The manager's Q4 draft: a committed Q4 deal, a buyer question on a call, and two Fridays: the follow-up lands late and
the deal slips, versus Ruby is on the call and the seller sends what the buyer needs that afternoon. Three drafts and a table, pasted
verbatim into `00-brief/brief.md`. Pack: `<workspace>/q4-two-fridays/` (README, then `00-brief` ... `08-product-asks`).

**The truth gate changed the campaign.** Checked against production code on 2026-11-09 (frontend `origin/production`, backend
`origin/main`; two backends were not on the machine). Production does *not* do several things the draft claimed:
- Ruby answers aloud **only when addressed** ("Hey Ruby"); Autopilot answer cards are **seller-only text** with file names. She does
  not post links or files into the meeting. (N1)
- No live deadline capture, only post-call summary or on-click. (N2)
- No follow-up draft with attachments: "Share" sends a fixed summary from SpikedAI. (N3)
- Sign-in is **Google OAuth**, not SSO/SAML/SCIM (N4); offboarding is an owner removing a billing seat (N5).
- The live `/security` page does not claim SOC 2 / ISO 27001 / HIPAA; the chatbot's training data does (N6, `07-risks/`).
Decision (user, 2026-11-09): **a truthful version now, upgrade later**; the manager's full story is scripted but gated on product
(`03-creative/scripts/full-story-gated.md`, `08-product-asks/`). Every line maps to C1..C9; buyer lines are labeled "Illustrative scenario".

**The creative path** (each is its own render set, none overwritten):
| Set | What happened |
|---|---|
| v1-draft | first pass: hero 49.8 s, three 20 s cuts H1/H2/H3, 6 s bumper; mock-up product screens, edge-tts voices |
| v3-draft | clean set with ElevenLabs voices, a "Meeting Questions" card; the checker passes |
| v4-draft | **rebuilt as split screen** (Without vs With SpikedAI, same call, forward time): the take-one/take-two device was hard to follow |
| v5-draft | the manager's revised script ("Q4 moves fast", Ruby named and joins the right side, CTA "Book your live demo") |
| v6b-draft | **visual overhaul** ("cluttered, not fluid"): `SplitScene` rewritten, one hero per beat, camera moves, the opening line as on-screen text; checker now enforces 30 px text |
| v7c-draft | the 7 real ElevenLabs recordings (W0-W7); v7/v7b were failed intermediates |
| v8-draft | end card holds to the last frame |
| v9-draft | **new original music** (the story score, `music.json`); licensed music rejected (Content ID) |

**What is still open** (not an engine problem): the real product capture (replaces the mock-up screens), the `/two-fridays`
landing page, UTMs/tracking, 9:16 versions, the security-claims reconciliation, Gate 0 (is Ruby real and licensed).

**In the framework**: `engine/src/projects/two-fridays/` (project.json, `cues.py` = the choreography that built v5-v9,
`score.py` = the story score, `scenes/`), generated with `svf cues two-fridays`, `svf score two-fridays`. The shipped v9 hero is
reproduced by the framework: identical audio and captions, same QA verdicts.

**Take-aways to copy**: paste the brief verbatim; make the truth table before the script; one render set per pass with a README
status entry; separate "visual overhaul" from "content change"; keep the story device simple enough to follow without sound.

## B. Pricing story: a film built from another film

A 60 s film in two cuts: **named** (competitor names and prices, each sourced and dated 2026-10-13 in `story/compare.js`) and
**unnamed** (categories instead of names). The story reuses the pricing *demo* film's scenes (Plans, Credits, ROI), time-scaled
into its own sections by `STORY_TIMING`; that is why `demo/` and `story/` live in one group (`website-films/`) and share a
`TimingContext`. Its 10 voice lines (`cues.json -> vo`) are Ruby (Google Chirp3-HD Kore at 0.95x), generated with `svf vo google story`; the score is
the shared `beat_film` arrangement. Note: the voice WAVs were not present on the machine the framework was ported from (only the
score was), so regenerate them (needs Google credentials) before rendering a voiced cut.

Rules that shaped it (from the user): **no internal billing figures** ("don't show exact credit usage as per billing"), usage shown
illustratively so a month of steady work (not one small task) drains the balance, **no company or account names** on screen, and
the **named comparison cut is the one deliberate exception**, with public sources.
Renders were saved as `..._final` then `..._final_v2`, never over the previous one.

**Take-aways**: when a film reuses another film's scenes, keep them in one group and share timing through a context; cite every
number's source in code next to the data; keep a named and an unnamed cut when a claim is only safe unnamed.

## C. Concierge / Guide / Join: films built on recorded product footage

Raw screen recordings of the product (`Reference_1_new.mp4`, `Reference_2_new.mp4`) are trimmed, cropped to the app viewport
(1776x880), converted to 60 fps, and have a header pill blurred while on screen (`cues.json -> sources`). The voice from the
recordings is mellowed for layering (`voice`, `soft` filters). Previously the recordings lived in a gitignored `out/` folder next to
renders; in the framework they live in the workspace (`films/concierge/assets/footage/`) and `svf footage` regenerates everything.
The Guide derives its voice files from the Concierge's trimmed clips, so run `svf footage concierge` first.

## D. Watch Ruby Work: what a rejected first pass teaches

v1 was rejected: the audio ran at 2x (Remotion's GIF-only `--every-nth-frame`), the SAPI voices were robotic, the look was flat.
v2 = three 30 s hook ads (A "manager's", B "10 meetings. One week.", C "Say Hey Ruby") + a 6 s bumper, neural edge-tts voices, a Ruby orb,
a redesigned look. Superseded by Two Fridays; kept as the second worked example of a seconds-timed campaign
(`engine/src/projects/watch-ruby-work/`). Its **Gate 0** (a trial user must meet the Ruby shown in the ad) carried into Two Fridays.
