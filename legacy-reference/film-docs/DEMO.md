# SpikedAI pricing demo (2D)

A 48.75 s, 1920×1080, 60 fps pricing video in the plain product-demo format: no 3D, just the showreel's UI language. A cursor works through a pricing page, a credits panel, the ROI calculator and checkout, and Ruby carries the words. The composition is `PricingDemo` and the source is `src/demo/`.

| Beats | Time | Picture | Ruby |
|---|---|---|---|
| 0–4 | 0–2.5 s | The showreel's cold open (overload → mark) | – |
| 4–10 | 2.5–6.25 s | Red "Simple pricing." → cream "One product" / "Every capability" | "SpikedAI pricing is simple: one product, every capability." |
| 10–33 | 6.25–20.6 s | Pricing panel: Starter $20, Plus $55 (most popular), Enterprise. Click **Team** → Starter Pro / Business Pro, per seat, 5-seat minimum. Click **Annual** → $16 / $44, Save 20%. The camera pushes into Business Pro's "18% more credits". | "Start at twenty dollars a month. For teams, Business Pro is fifty-five a seat." / "Pay annually and save twenty percent." / "And on Business Pro, every credit goes eighteen percent further." |
| 33–44 | 20.6–27.5 s | Credits panel: the work draws the balance down, "Running low", click **+$5** → +590 credits, auto top-up on, No overages · No caps | "Credits cover everything it does. Running low? Top up from five dollars, with no overages." |
| 44–53 | 27.5–33.1 s | ROI calculator: drag hours per week 4 → 11; ≈ 29 hrs back and ≈ $1,860 per rep a month, against $55 a seat. The model's basis is on screen. | "Our ROI model puts it at about twenty-nine hours back per rep, every month." |
| 53–59 | 33.1–36.9 s | Keyword burst: Meet · Teams · Zoom · In person · Briefing ready · Live notes · Deal simulation · Proposal drafted · HubSpot Synced · Sources shown | "Every capability comes with every plan." |
| 59–71 | 36.9–44.4 s | Checkout: Business Pro, 5 seats × $44, $2,640 billed annually. **Pay with Link** → Paid; the camera eases to **Buy on Google Cloud Marketplace** | "Check out with Stripe or Link in a click, or buy through Google Cloud Marketplace." |
| 71–78 | 44.4–48.75 s | The showreel end card, spiked.ai/pricing | "SpikedAI. Your Digital Teammates." |

The numbers come from `src/lib/content/components/pricing/pricingV2.js` and `calculator.js`. The credits panel never shows per-action costs, because those are internal.

To render with the voice, run `node video/showreel/scripts/vo.mjs demo` from the repo root, then `python3 scripts/make-demo-score.py` and `npm run render:demo` in `video/showreel`. The full steps are in `video/README.md`.
