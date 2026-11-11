# 08. Brand and copy

## The visual system

Dark, calm, executive, with one hot accent. Tokens are in `brand/theme.json` (mirrored in `engine/src/core/theme.js`; a test keeps
them equal). The look is a near-black background (`#080809`), white type, a **red** accent (`#ef4444`; logo red `#ff1f3d`), cream
(`#f7f3ec`) for light cards, green/amber/blue for status. Fonts: **Inter** (400-800) and **JetBrains Mono** for URLs and labels.

Signature treatments (all in `core/`):
- `monochrome`: white -> pink -> red gradient-clipped headline text with a soft red glow. Big, tight (`letterSpacing: -0.045em`).
- A living `Backdrop` (slow drifting color fields) under every campaign scene, with film **grain** on top.
- Glass panels (`fx/glass.js`), the **Ruby orb** (`fx/Orb.jsx`), the dashboard rebuilt as live UI (`kit/Dashboard.jsx`).
- Motion: scenes **whip** between each other (blurred push in/out) and drift forward; text flips in letter by letter (`HookText`).
- The **end card** (`kit/End.jsx`): the football logo sting on a dot grid, two big lines, a mono URL pill.
- Two beats, not three: headlines are two short beats ("Less waiting. More momentum.").

Type size: **nothing under 30 px** at 1920x1080 (readable on a phone-sized YouTube player). Captions are 44 px.
Safe zones for 9:16: keep the top 15% and bottom 25% free.

Logos: the Spiked wordmark (`brand/logo/spiked_logo.svg`; `core/components/Logo.jsx` animates the glyphs). Vendor logos
(`brand/assets/logos/`) only where the vendor is the point.

## The copy voice

Full rules: `brand/copy-voice.md` (the site's positioning and do/don't, verbatim) and the `spiked-copy` skill (14 rules learned from
the manager's rewrites, with every before/after in `examples.md`). In one paragraph: **calm, executive, about the reader's work, not
the product's internals; every section names a gap and closes it; your Digital Colleagues do the work and you stay in charge;
short two-beat headlines, plain verbs, no stunts, no invented numbers, no promise the product cannot keep in every case.**

The mistakes that recur most:
- **"SpikedAI is your team of Digital Colleagues"** (identity), never "SpikedAI gives/builds/provides Digital Colleagues" (deliverable).
- **Digital Colleagues**, plural, with plural verbs. "Digital Twin" is a retired term in marketing.
- **Never "autonomous"**; show the autonomy ("do the work and keep it moving between conversations") without naming it.
- **Never name a competitor** (except the deliberate, sourced comparison cut of the pricing story).
- **No AI-failure vocabulary** ("hallucination"); say "answers stay accurate and traceable to their sources".
- **Conversational ask/answer belongs to live Q&A only.** Elsewhere, copy reads as *the product surfaced this*, not *the user asked*.

## Rules specific to video

1. **No internal billing figures on screen** (per-action credit costs, billing rates). Public plan figures are fine. Show usage
   illustratively, sized so a month of steady work, not one small task, drains the balance.
2. **No company or account names on screen**: not even fictional ones, not tool names like Slack. Write "Joined 12 calls".
3. **"Illustrative scenario"** on every scene showing a made-up customer situation (people, dates, a deal). They are not product claims.
4. **Every product line maps to the truth table.** If it is not a C row, it is not said.
5. **Who acts must be accurate**: the seller sends the follow-up, never Ruby; Ruby answers aloud only when addressed ("Hey Ruby");
   Autopilot answer cards are seller-only text; nothing is sent by SpikedAI on the seller's behalf except the fixed Share summary.
6. **Never**: SSO, SAML, SCIM, Okta, SOC 2, ISO 27001, HIPAA (not claimed by the live site, not supported by the product).
7. **No number without a source**, and for a customer, written permission. Unproven outcome numbers do not ship.
8. **Product UI is rebuilt from production** (`origin/production`), with the real labels; where a mock-up invents a label
   (e.g. "Ruby found this for you"), the truth table says so and the real capture's wording replaces it.

## Naming: Ruby
"Ruby" is the **website chatbot** in code (never the product). In campaigns, Ruby is the Digital Colleague shown on a call. Each
campaign states where Ruby may be named (Q4 Two Fridays v5: in the title, end and split scenes; QA enforces `restrictedTerm`).
Gate 0: before launch, the Ruby shown in an ad must be the Ruby a trial user meets, and the face/voice licence must cover advertising.

## The claims truth table (the method)

One table per campaign (`01-strategy/claims-truth-table.md`):
`| ID | Claim | Verdict | Evidence | Wording allowed |` for claims that are real (**C1..**, verdict OK or "OK, conditions") and
`| ID | Claim | Verdict | Evidence |` for those that are not (**N1..**, "NOT as worded / NOT FOUND / NOT supported").
Evidence is a **file path or UI label** and any condition (a setting that must be ON). *Wording allowed* is the exact line you may
say. A pre-publish checklist closes the file. The Two Fridays table is the worked example (case study in `12-case-studies.md`).

How to verify a claim: read production code (`git show origin/production:<path>` in the frontend; backend `origin/main`), find what
the feature *actually* does and under what setting, and write down both. Where the draft claims more than the product does, that gap is
a NOT row *and* an entry in `08-product-asks/` (the feature request in disguise). Record **what you could not check** (a backend not on
your machine) and re-verify with product before anything ships; the real capture is the final proof.

## Sources of truth, in order of precedence
1. The manager's latest rewrites (`spiked-copy` skill `examples.md`).
2. The `spiked-copy` skill rules.
3. `brand/copy-voice.md` (site `CLAUDE.md`).
4. `messaging-2026.json` in the website repo (if available).
5. The campaign's `messaging-rules.md` (adds to, never loosens, the above).
Where they disagree, follow the higher one and say so.
