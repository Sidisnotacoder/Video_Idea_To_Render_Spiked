---
name: video-brief
description: Turn a video request into the brief, strategy, audience, messaging rules and - most importantly - the claims truth table for a Spiked campaign. Use for stages 1-3 of the video workflow, when verifying what the product really does, or when a script line needs a claim check.
---

# video-brief: brief, strategy, claims truth table

Files live in `<workspace>/<campaign>/` (`00-brief`, `01-strategy`). Prompts: `prompts/idea-to-brief.md`, `prompts/strategy-audience.md`, `prompts/claims-truth-table.md`.

## Brief (`00-brief/brief.md`)
Paste what was asked **verbatim** (drafts, table content). Never tidy it. Then "What we did with them" (kept / used with changes / held back /
dropped, and why) and the decisions log (date, decision, by, reason). Put what only another person can answer in `open-questions.md`; Gate 0 first.

## Strategy
The idea (2 sentences), the gap (name it, close it), the three beliefs after 45 s, the story device, what the campaign is **not**, the funnel,
the honest proof stack. Voice: `brand/copy-voice.md` and the `spiked-copy` skill.

## The truth table (the gate)
1. List every claim the brief makes about what the product does, who acts, and what it integrates with.
2. For each, **find evidence in the real product**: `git -C "$SPIKED_FRONTEND_PATH" show origin/production:<path>` (UI labels, flows, settings) and the
   backend (`origin/main`). Do not check out branches. Note repo, branch, date of snapshot, and what you could NOT check.
3. Write C rows (real; verdict OK or "OK, conditions" naming the setting that must be ON; **wording allowed** = the exact line to say) and N rows
   (not real: NOT as worded / NOT FOUND / NOT supported, with what the product does instead).
4. Every N row becomes an entry in `08-product-asks/product-asks.md`.
5. Add scenario lines (labeled "Illustrative scenario") and any document shown on screen (who wrote it; true statements only).
Banned always (`brand/rules.json`): SSO, SAML, SCIM, Okta, SOC 2, ISO 27001, HIPAA, autonomous, Digital Twin, hallucination, touchless.
Say honestly when the brief claims more than the product does; propose the truthful version now and the upgrade later.
