---
name: spiked-copy
description: Write, rewrite or review SpikedAI marketing copy in the manager's voice, learned from the manager's line-by-line rewrites of AI-drafted pages. Use for any page copy, headline, feature card, capability list, CTA, industry/platform/pricing text, or when asked "does this read right", "make this sound like Ginnie", "review the copy". Also use to log new manager edits so the voice keeps improving.
---

# SpikedAI copy, in the manager's voice

This voice was learned from the manager rewriting all eight /platform pages
(2026-10-13). `examples.md` holds every before/after pair: **before** is what
an AI wrote, **after** is what the manager replaced it with. Read it before writing
anything longer than a sentence; the pairs teach more than the rules below.

Precedence: the manager's latest rewrites > this skill > CLAUDE.md copy rules
> messaging-2026.json. Where they disagree, follow the higher one and say so.

## The voice in one paragraph

Calm, executive, and about the reader's work, not the product's internals.
Every section names a **gap** and closes it. **Your Digital Colleagues** do the
work; **you** stay in charge. Short two-beat headlines, plain verbs, named
agents, no stunts, no invented numbers, nothing that makes a promise the
product can't keep in every case.

## Rules (each one came from a real correction)

1. **Open with the gap.** Ledes start "Close the gap between X and Y." or
   "Close [knowledge / preparation / qualification] gaps before …". Feature
   titles may too ("Close knowledge gaps before you act").
2. **"Your Digital Colleagues" is the actor**, plural, possessive, with plural
   verbs. Keep "SpikedAI" for safeguards ("SpikedAI flags the gap") and
   identity statements. Talk to the reader in imperatives: Connect, Review,
   Track, Use, Invite, Route, Rehearse.
3. **Headlines are two short beats**, often two sentences or a sentence and a
   fragment: "Connect your tools. Keep context together." "Stay present.
   Capture what matters." "Practice. Apply. Improve." "Your seat. Your
   credits. Top up when you need more." Never a descriptive noun phrase
   ("Google Drive files, kept in sync", "A live score of conversation health").
4. **The reader stays in control.** End actions with "ready for your review
   (and approval / refinement)", "check your interpretation before you act",
   "choose your response", "You keep the judgment. Your Digital Colleagues keep
   the context." Distinguish evidence from assumptions.
5. **Soften absolutes into honest outcomes.** "reducing manual entry", not
   "Nobody re-enters notes". "relevant answers", not "the right answer" /
   "the exact page". "supported integrations / supported tools", not a
   promise about every system. "helping you …", "so you can …".
6. **Executive, cross-functional audience.** "Built for" is "CEOs, CROs, CMOs,
   CIOs, CISOs, CFOs and their teams", not "reps", "RevOps", "ops admins",
   "enablement". Scenarios go beyond sales: "customer presentation,
   leadership review or stakeholder discussion".
7. **General nouns for the work.** conversation, meeting, discussion,
   everyday work, next step, next meeting agenda, follow-through. Avoid
   call, deal, buyer, rep, debrief, pipeline unless the page is truly
   sales-only.
8. **Name the agents as products** (capitalized): Research Agent(s),
   Knowledge Agent, Proposal Agent(s), Knowledge Hub, Proposal Hub, Deal
   Simulator, Digital Twins, Digital Colleagues. Show how they hand off:
   "Knowledge Agent and Research Agents supply context, Digital Twins guide
   your response, and Proposal Agents draft proposals in real time."
9. **Carry work forward.** Close on continuity: follow-ups, the next meeting
   agenda, "carry that context into …", "into the next conversation",
   "proposal drafts in real time".
10. **No invented numbers.** Replace outcome stats ("5 hours a week",
    "90% less time", "3 seconds", "2x") with availability or scope: "24/7
    connected context for everyday work", "100% focused on closing knowledge
    gaps". A real number needs a cited source.
11. **No stunts or jargon.** Cut: "No tab-switching. No guessing.", "Win the
    live moment, not just the debrief", "whispered", "Objection Whisperer",
    "Know who can say no", "the person most likely to block", "meeting bot",
    "hybrid search", "KYC", "gap score", "revenue influence score",
    "touchless". Say what the reader gets instead.
12. **Capability pills are category names, vendor-neutral where possible**:
    "Native Bi-Directional Sync" (not "Native HubSpot Sync"), "Connected Work
    Tools", "Meeting Intelligence", "Pay-As-You-Go Credits",
    "Source-Backed Intelligence". Name a vendor only when it is the point
    (Google Calendar auto-join, Google Drive folders, Jira/Asana/Dynamics 365).
13. **Qualification is MEDDPICC** with "or your preferred process" beside it,
    spelled out when listed: Metrics, Economic Buyer, Decision Criteria,
    Decision Process, Paper Process, Identify Pain, Champion and Competition.
14. **"Real time" and "everyday"** are the manager's words; "24/7" (or "24X7") marks
    always-on support. Use them, don't overuse them (once per section).

Still from CLAUDE.md and not overridden: US English; SpikedAI *is* your team
of Digital Colleagues (never gives/builds/provides them); no prompt or chat
affordances outside live Q&A; no "autonomous"; no "hallucination"; never name
a competitor.

Don't copy the manager's typos: "CIO's" → "CIOs", stray double periods and spaces.

## Writing process

1. Read `examples.md` (at least the section closest to what you're writing)
   and the page's current copy.
2. Draft in the existing content object's shape (src/lib/content/…); approved
   copy stays verbatim unless asked to change it.
3. Self-review every line against rules 1–14 and fix before showing it.
4. Show the result with a short list of anything you were unsure about
   (a claim you couldn't verify, a term the rules don't cover). Don't
   explain the rules back.

## Review mode

When asked to review copy: quote each line that breaks a rule, name the rule
number, and give the replacement. Group by page section. No essay.

## Learning from new manager edits

Whenever the manager (or the user, on their behalf) replaces copy, harvest it so
this skill improves instead of the same corrections repeating:

1. Get the pairs. From git: `git log -p -- src/lib/content/` around the
   manager's change, or `git show <before>:<file>` vs the new file. From pasted text:
   match each new block to the field it replaced.
2. Append them to `examples.md` under a dated heading, same format
   (`- before` / `+ after`), one pair per field.
3. If a pair shows a pattern no rule covers, or contradicts a rule, add or
   change the rule here and cite the example. Note the date.
4. Tell the user in one line which rules changed.
