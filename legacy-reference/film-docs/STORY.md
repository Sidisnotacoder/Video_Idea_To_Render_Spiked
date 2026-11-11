# SpikedAI pricing story

A 60 s, 1920×1080, 60 fps pricing video that tells the whole story: what you pay, what you get, how it compares and how to pay. It comes in two cuts, which differ only in the comparison's column heads:

- `PricingStory`: names the competitors. Internal and review use only.
- `PricingStoryUnnamed`: uses categories ("Office suite AI add-on", "General AI assistant", …), which keeps the CLAUDE.md rule against naming a competitor.

Source: `src/story/`. It reuses the demo's Plans, Credits and ROI scenes, time-scaled through `TimingContext` (`src/demo/timing.js`, `src/story/timing.js`), and adds Opening, Hook, Target, Value, Compare, Pay and End scenes.

| Beats | Time | Scene | Picture | Ruby |
|---|---|---|---|---|
| 0–9 | 0–5.6 s | Opening | The showreel's overload collapses into the SpikedAI logo; it glitches and shrinks into "by SpikedAI" while "Ruby" decodes above it through ASCII glyphs into the site's headline type; the square period pops, "Digital Colleagues" rises in between, and the period swallows the frame | "Hi, I'm Ruby, one of your Digital Colleagues by SpikedAI. Here's how pricing works." |
| 9–13 | 5.6–8.1 s | Hook | Cream card: What you pay. / What you get. / Why it makes sense. | |
| 13–19 | 8.1–11.9 s | Target | "Q4. Your work moves 24/7." The quarter runs toward the target while the pre-work for the next meeting checks off; "Always on. Ready to use today." | "It's Q4, and your work moves twenty-four seven. Your Digital Colleagues are always on, with the pre-work done and ready to use today." |
| 19–25 | 11.9–15.6 s | Bonus | Leads the pricing, kept simple: "18% more credits." (on Business Pro, on your plan and every top-up), then "Save 20% with an annual plan" pops in beside it. No other numbers | "On Business Pro, you get eighteen percent more credits, and an annual plan saves you twenty percent." |
| 25–34 | 15.6–21.25 s | Plans | Starter $20, Business Pro $55 a seat, Enterprise Custom; Team, then Annual ($16 / $44, Save 20%) | "Plans start at twenty dollars a month, and Business Pro is fifty-five dollars a seat." |
| 34–42 | 21.25–26.25 s | Credits | A month of work, no company named: Ruby · Digital Colleagues pinned on top ("Joined 12 calls"), then Research Agent, Knowledge Agent, Deal Simulator and Proposal Agent with counts and illustrative share-of-credits bars (no per-item credit figures; billing rates are internal); balance draws down, runs low, +$5 → +590 credits, auto top-up, "Metered in real time by Metronome" | "Your seat. Your credits. Top up from five dollars whenever you need more, with no overages." |
| 42–52 | 26.25–32.5 s | Value | Before / During / After: Pre-work done (Always on), Joins your live conversations (Live), Bi-directional, touchless CRM sync (Synced); then all five capabilities on every plan | "Pre-work done and always ready. They join your live conversations in real time, and sync your CRM both ways, touchless, after. Every plan includes every capability." |
| 52–66 | 32.5–41.25 s | Compare | "Compare the price." Other AI pricing builds up as a wall of 12 squares, one published fact each, popping in one at a time and slightly askew (named cut: vendor logo, name and brand-color bar; unnamed cut: category). The wall steps back and SpikedAI's card rises above it: $55 / seat / mo, "18% more credits", "Save 20% with an annual plan", "One plan. Every capability. No other license to buy." The headline flips to "Compare the execution. Compare the impact." into the ROI | "Most AI plans stack seats, add-ons, licenses and credits. SpikedAI is one plan, built for the conversation itself." |
| 66–74 | 41.25–46.25 s | ROI | A graph, per rep over 12 months: value of the time back (≈29 hrs, ≈$1,860 a month) climbs to ≈$22,300 while the Business Pro seat stays at $660; labeled as a directional model | "Our ROI model estimates about twenty-nine hours back per person, every month. Over a year, that time is worth far more than the seat." |
| 74–89 | 46.25–55.6 s | Pay | "Pay your way. Easy signup, pay as you go." Stripe (card, Link or Klarna; Link → Paid), Google Cloud Marketplace, UPI AutoPay; the Metronome rail; Pay as you go · Save 20% · No overages · Top up from $5 | "Paying is easy. Sign up in one click with Link or Klarna, or on your Google Cloud bill. You pay as you go, metered in real time, so your invoice matches your usage." |
| 89–96 | 55.6–60 s | End | The football sting (src/logo/LogoFootball.jsx) as the logo, then the end card lines and spiked.ai/pricing | "SpikedAI. Your team of Digital Colleagues." |

## Numbers and sources

- **SpikedAI:** `src/lib/content/components/pricing/pricingV2.js` (plans, credits, the 18%, top-ups, 20% annual).
- **ROI:** `calculator.js`, using the "Sales Team" persona (60% reclaimed, $65/hr).
- **Payment methods:** `src/lib/checkout.svelte.js` and `src/lib/data/inr-plans.js` (UPI AutoPay, INR with GST, monthly), plus `src/lib/content/routes/partners.js` (Marketplace).
- **Metronome:** the billing backend's `metronome_pricing`, which grants and meters credits.
- **Klarna:** checkout doesn't offer Klarna yet (no Klarna in `src/`). Enable it in Stripe before the video is used publicly.
- **Logos:** sources are listed in `src/story/compare.js`.
- **Competitors:** `src/story/compare.js`, which lists each figure and the vendor page it came from (checked 2026-10-13). Re-check them before any outside use.

## Voiceover

Ruby's lines live in `src/story/cues.json → vo`. To record them, use Google Cloud credentials from the repo root:

```sh
node video/showreel/scripts/vo.mjs story       # public/story/vo/01.wav … 10.wav; warns on overruns
cd video/showreel
python3 scripts/make-demo-score.py story       # re-ducks the music to the real line lengths
npm run render:story && npm run render:story:unnamed
```

Without the WAVs, the film renders with the score only.
