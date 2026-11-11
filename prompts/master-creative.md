# master-creative: a whole film from one creative prompt

**Purpose.** The prompt that produced the original 30-second showreel, generalized. Use it to brief a motion-design film (a website
showcase) end to end: references, source of truth, positioning, brand, a beat-by-beat storyboard, sound, deliverables, quality bar.
For an *ad campaign*, start with `idea-to-brief.md` instead (it adds the claims gate and distribution).

**Inputs.** A reference video (for pacing and energy, not content), the product's copy sources, the brand system (`brand/`), the length.

## Prompt
```
Make a dynamic {{length}}-second motion graphics video for SpikedAI (https://spiked.ai): Digital Colleagues for Knowledge Professionals.
Treat it like the showreel a world-class motion designer would put on a resume. Every frame should feel deliberate, premium and expensive,
with calm technical authority and no over-selling.

REFERENCE VIDEO: {{reference}}. Use it for pacing, cut rhythm (1 to 1.5 s holds broken by staccato bursts of cuts on 16th notes), transition style,
camera energy and polish. Do not copy its content, colors or branding.

SOURCE OF TRUTH
- Copy: {{copy sources, e.g. the website repo's src/lib/content/}}; messaging: messaging-2026.json. Brand tokens: brand/theme.json. Logo: brand/logo/spiked_logo.svg.
- Rebuild the real UI patterns in code (cards, eyebrow badges, .monochrome headlines, the cream hero card), from production (origin/production).
  No stock footage or AI imagery unless I say so.

POSITIONING RULES (non-negotiable)
- SpikedAI *is* your team of Digital Colleagues. It never gives, builds or provides them. Never say "digital twin".
- It works before, during and after a call as one continuous throughline. Show emitted signals (briefings, flagged risks, next best moves,
  CRM updates), not user prompts. The only ask/answer is live Q&A.
- One product, one subscription. No unsourced stats. No competitor names. No internal billing figures. No company or account names on screen.

BRAND SYSTEM
- Taglines: {{taglines}}
- Look: near-black #080809, surfaces #0a0a0a to #27272a, hairline borders, brand red #ef4444 / logo red #ff1f3d, cream #f7f3ec for punch cuts, green #10b981 and
  amber #f59e0b for signals only. White-to-red .monochrome gradient for emphasis words. Subtle grain.
- Type: Inter 800/700 display, tight tracking, big kinetic headlines; JetBrains Mono for data and labels. Nothing under 30 px.
- Motion: spring physics, magnetic snaps, masked reveals, letter flips, 3D depth swings, match cuts on the red-square motif, gooey liquid wipes.

{{length}}-SECOND STORYBOARD (96 BPM, one bar = 2.5 s, every cut on a beat)
{{beat-by-beat: "0.0-2.5 s NAME: what happens, what text, what the cut is motivated by"}}

SOUND
A punchy, minimal half-time electronic track at 96 BPM (we synthesise it: svf score). Every cut, flip, spark and toast lands on a beat.
Subtle UI foley: data blips, glass chime, whooshes, typing ticks, pings, click and spark, toast pops.

DELIVERABLES
1920x1080 (and 1080x1920 if asked) H.264 MP4, {{length}} s, 60 fps source, built in this framework (svf new film).

QUALITY BAR
Consistent easing, no dead frames, every headline on screen at least 0.6 s, safe margins, every transition motivated by a shape or motion from the previous shot.
```

## Output
A film project (`svf new film <id>`): `FILM.md` (the beat table), `cues.json` on the beat grid, scenes in `engine/src/projects/.../scenes/`, a score, and a render set.

## Example (the original showreel)
Storyboard: 0-2.5 COLD OPEN (ASCII noise and overload collapse into one red square) -> 2.5-5 HOOK ("Every signal," flips in; cut to the cream card "One decision") ->
5-10 BEFORE (briefing swings in on depth) -> 10-15 DURING (live call grid, a sourced answer surfaces) -> 15-17.5 AFTER (approve and sync) -> 17.5-22.5 CAPABILITY BLITZ
(24 tiles, about 8 frames each) -> 22.5-25 THE LOOP (3D ring) -> 25-27.5 PROOF (logo wall) -> 27.5-30 END CARD (collapse to the red square, hard cut to black).
The original is kept in `legacy-reference/film-docs/PROMPT.md` (it still says "Digital Teammates", the term since replaced).
