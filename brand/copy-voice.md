# Copy voice (the house voice, for scripts, on-screen text and captions)

> **Source of truth.** This file is the website repo's `CLAUDE.md` positioning and copy rules, copied verbatim on
> 2026-11-11 so the video framework can be read without the website repo. The manager's own rewrites beat it where they
> conflict: see the `spiked-copy` skill in `.claude/skills/spiked-copy/` (SKILL.md has 14 rules, examples.md has every
> before/after pair). If the website repo's rules change, re-copy the section below; the website repo wins.
>
> Sections referring to files in the website repo (`src/lib/...`, `messaging-2026.json`, commit hashes) are context only:
> you do not need that repo to write video copy, but if `SPIKED_WEBSITE_PATH` is set, `messaging-2026.json` is the
> messaging source of truth to read before writing.

## What this means for video (read this first)

Copy rules apply to **every spoken line, caption and word on screen**. Video adds rules the website does not need:

1. **Never show internal billing figures**: no per-action credit costs or billing rates (the site's `proRates` /
   `starterRates` / Metronome rate cards). Public plan figures (prices, monthly credits, 118 credits per $1, 20% annual)
   are fine. Show usage illustratively (counts, share-of-credits bars), sized so a month of steady work, not one small task,
   drains the balance. _(Why: the user rejected exact per-item credits in the pricing story, 2026-10-17: "dont show exact
   credit usage as per billing... Do not put any restricted info onto the platform videos".)_
2. **No company or account names on screen**, not even fictional ones (Northwind Health) and not tool names such as Slack.
   Write generic lines such as "Joined 12 calls". Payment providers and the named comparison cut of the pricing story are
   the deliberate exceptions.
3. **Ruby is the website chatbot** in code and in the Two Fridays campaign it is the Digital Colleague shown on a call.
   Name her only where the campaign's messaging rules allow (the QA step enforces this per project).
4. **A made-up customer situation is always labeled "Illustrative scenario" on screen.**
5. **Every product line maps to the campaign's claims truth table** (`01-strategy/claims-truth-table.md`): if it is not a
   C row, it is not said. Security certifications and SSO/SAML/SCIM are never claimed (`brand/rules.json` scans for them).
6. **Say who acts, accurately**: the seller sends the follow-up, never Ruby; Ruby answers aloud only when addressed.

---

## Product positioning (governs all marketing copy)

- **SpikedAI is Digital Colleagues (plural), not a chatbot.** "Digital Twin" is retired as a product term (2026-09-30) — write "Digital Colleagues". The product works automatically: it assembles context before a conversation, surfaces signals and next-best moves during it, and syncs CRM + follow-ups after — without the user prompting it. Canonical framing: "compresses overload into a single focused signal", "Every signal, one decision", "touchless CRM sync", "win the live moment, not just the debrief".
- **SpikedAI *is* your team of Digital Colleagues — it never gives, sells, builds, creates, provides, deploys, or generates them.** Write identity statements ("SpikedAI is your team of Digital Colleagues", "Digital Colleagues for Knowledge Professionals"), never deliverable statements ("SpikedAI gives you Digital Colleagues", "we build Digital Colleagues for..."). This is the single most common copy mistake in this codebase — `src/lib/chatbot/brand.js` sanitizes it (and any leftover "digital twin") out of live chatbot responses, but static page copy and training-data source files still need auditing by hand.
- **Canonical one-liner**: the homepage hero — "Digital Colleagues for Knowledge Professionals." with "Before. During. After. Your team of Digital Colleagues." (or "Your digital colleagues. Sell like a CEO." in tight spaces).
- **Known exceptions, kept deliberately:** pricing still labels the metered live-listening capacity "Live Digital Twin" (a separate billable from "Digital Colleague", the video avatar that joins calls — renaming both to Teammates would make them indistinguishable; pending a naming decision). URLs keep their old slugs (`/glossary/digital-twin`, the `/platform` anchor) so links don't break.
- **Structure**: SpikedAI is one product, one subscription. Meeting Q&A, Simulator, Knowledge Agent, Live-Note, Deal Simulator, Proposal Agent etc. are capabilities inside it, gated by plan limits — not separate purchases. Homepage keeps a product-card visual treatment for these (intentional, for scannability), but copy should still make clear they're facets of one product, not a suite.
- **Audience**: dual-track, individual rep and sales leadership (CRO) get roughly equal weight. "Knowledge workers" is the vision-level frame (about-us, brand copy) even though current go-to-market is sales-specific — don't force sales-only language into vision statements, and don't force broad "knowledge worker" language into product/ROI copy.
- **Competitive framing**: implicit contrasts are fine and encouraged ("works live, not after the call ends", "not a chatbot") — never name a competitor (Gong, Chorus, Salesforce Einstein, etc.) directly.
- **Tone**: calm, technical authority — let the mechanism speak for itself rather than over-selling it. Describe the before/during/after mechanism as one continuous throughline ("works before, during, and after a call"), not three disconnected verbs.
- **Stats and proof points need sourcing before they're asserted as fact.** Numbers like "+30% Quota Attainment", "150M Sellers Worldwide", or "110% Quota Attainment vs industry average" (`src/lib/content/routes/page.js`, `src/lib/content/components/landing/statsDashboard.js`) are advisor-informed approximations, not citable data — prefer directional language or real customer quotes until a study backs the number.
- **Conversational ask/answer belongs to live Q&A only** — the one surface where a user types or speaks a question mid-conversation and gets a sourced answer. Everywhere else, copy must read as *the product surfaced this*, not *the user asked for this*.
- Practical rule for page copy and UI mockups: no prompt/chat-input affordances, no "Ask SpikedAI to…", no typed-query examples outside live Q&A. Show emitted signals (account state, flagged risks, drafted follow-ups), not user prompts. Prefer verbs like *surfaces, assembles, syncs, captures* over *answers, responds, replies*.
- The separate website chatbot, **Ruby** (`src/lib/chatbot/`, name in `ASSISTANT_NAME` in `brand.js`), **is** a chatbot — a visitor-facing site assistant, not the product being marketed. Don't let its interaction model leak into product copy. The video greeting audio is pre-rendered: after changing the name or voice, run `npm run avatar:greeting`.
- Source of truth for messaging: `src/lib/chatbot/training-data/fixed/messaging-2026.json`. Read it before writing or revising marketing copy.

## Copy do/don't (from past corrections)

- **Use the `spiked-copy` skill** (`.claude/skills/spiked-copy/`) for any marketing copy. It is learned from the manager's 1:1 rewrite of the platform pages (2026-10-13) and holds every before/after pair; the manager's latest rewrites beat the rules below where they conflict. Log new manager edits into it.

- **US English, US vocabulary**: judgment, labeled, semester (not term), academic year (not school year). The buyers are US managers.
- **Identity, not deliverable**: ❌ "SpikedAI provides Digital Colleagues…" ✅ "SpikedAI is your team of Digital Colleagues…"
- **Plural "Digital Colleagues"**, with matching verbs ("they explain", not "it explains"). Never "the twin". Ruby is the site chatbot, never the product.
- **Full sentences, a real subject** (SpikedAI, or "Your Digital Colleagues" as the manager now prefers): ❌ "Surfaces the right answer — cited, live" ✅ "SpikedAI tracks the conversation as it happens and surfaces the right answer, cited and ready". No em-dash lists, no verb-only fragments.
- **Approved copy is carried over verbatim** in design/layout changes. Reword only when asked, and keep the hooks ("Practice like your toughest stakeholder is already in the room").
- **Explain how the parts connect, not site structure**: ❌ "Each part has its own page" ✅ "They work in a loop: what one part learns on a call, the others use on the next."
- **Name the audience by real job titles**. EdTech (`/industry/education`, label "EdTech"): professors, instructors, deans, department chairs, course coordinators. Never "teachers", "lessons", "course leads".
- **Legal pages stay provider-neutral**: "supported calendars", not "Google Calendar". The Google-specific disclosure lives only in the Privacy Policy (required for OAuth verification).
- **CRM = native HubSpot sync, automatic**. The in-app CRM agent that drafts changes for a person to approve is a chat feature; don't describe it (or "a person approves every CRM change") on marketing pages. Write "syncs to HubSpot automatically through the native integration". Business decisions a human should own (discounts, pricing exceptions, physician sign-off, follow-ups sent to customers) still say "held for approval / ready for your review".
- **Show autonomy, never say it**: no "autonomous"/"autonomy", and no "approved work" hedging. Write what happens without being asked: "do the work and keep it moving between conversations, without waiting to be asked", "runs governed workflows end to end, on its own".
- Qualification framework is **MEDDPICC** with "or your preferred process" (manager rewrite, 2026-10-13; older pages still say MEDPIC).
- **No AI-failure vocabulary in customer copy**: never "hallucination" or "Hallucination Check". Describe the safeguard positively: "Answer Verification", "answers stay accurate and traceable to their sources".
- **Titles must read plainly on first pass**: ❌ "Sourced, or silent", "Handoffs that hold", "Answer Gen" ✅ "Every answer shows its sources", "Complete handoffs between shifts", "Answer Generation".
- No hyphenated proper names: "Know Your Customer", not "Know-Your-Customer".
- **The latest reference rewrite is commit `291239a4`** (the manager's own 1:1 platform copy; pairs in the `spiked-copy` skill). The earlier one, `9bcedbfe` + `b5ee138c`, still holds where the newer one doesn't contradict it. What the earlier one does:
  - Headlines state the outcome: ✅ "Every decision / becomes execution." ✅ "Full context / before every critical moment." ❌ "The call ends. / The follow-through doesn't wait."
  - Short taglines open with an imperative verb: Ground, Unify, Bring, Interpret, Build, Surface, Execute, Verify. ❌ noun lists like "Answers, sentiment, influence and MEDPIC, live."
  - Enterprise register: verified knowledge, permissions, approval rules, governed workflows, audit trail, named approver.
  - "Conversation", "meeting" or "interaction" for the general case; "call" only when it really is a call.
  - Spell it out: ✅ "a coaching hint for the next attempt" ❌ "a coach hint"; ✅ "steer clear of" over terse "avoid"-style shorthand.
  - Card bodies close on the result: "…so pipeline reviews start from evidence", "…so the team's knowledge compounds over time".
  - Unproven outcome numbers carry a `// Spiked Labs` comment and don't ship to main until a study backs them.
