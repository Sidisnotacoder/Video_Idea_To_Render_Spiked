# distribution-plan: where it runs and how we read it

**Purpose.** Write `05-distribution/*` (YouTube plan, test matrix, UTMs, calendar, budget). **Inputs.** Strategy, assets and lengths, budget and dates.

## Prompt
```
Write the distribution plan for "{{title}}":
- youtube-plan.md: prerequisites; which asset goes in which format (hero, cuts H1-H3, bumper); campaign structure; targeting hypotheses (labeled hypotheses); ad copy fields with limits; policy and safety checks; pacing (do not change anything before the learning phase ends).
- test-matrix.md: what we test (the hook, everything else constant); metrics; ONE primary KPI; decision rules (minimum data, winner, kill) with defaults to tune; hypotheses written BEFORE the data; a day-7 readout template.
- measurement-and-utm.md: UTM scheme (utm_source youtube, utm_medium paid_video, utm_campaign {{id}}, utm_content = hook id), what to build in the site later (with approval), the funnel and owners, reporting, privacy.
- calendar.md and budget-template.md: sequence, hard vs target dates, outside dependencies, slip rules; inputs, split, sanity check (does the budget buy enough views to read the KPI).
No invented performance numbers. Check the platform's current ad specs at upload time.
```

## Output
The five distribution files.

## Example
Hook test: only the opener differs across cut-h1..h3; primary KPI view rate; winner beats the others by a stated margin after a stated minimum number of views.
