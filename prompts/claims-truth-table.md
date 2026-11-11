# claims-truth-table: the gate

**Purpose.** Produce `01-strategy/claims-truth-table.md`: every claim real (C) or not (N), with evidence and the exact wording allowed.
**Inputs.** The list of claims from the brief; read access to the production frontend and backend (`SPIKED_FRONTEND_PATH`, `origin/production`; backend `origin/main`).

## Prompt
```
For each claim below, find out what the product REALLY does and write the truth table row.

Claims to verify:
{{bulleted claims from the brief}}

Method (do not guess; do not check out any branch):
1. Read production code: git -C "$SPIKED_FRONTEND_PATH" show origin/production:<path>  (UI labels, flows, settings, who can see what).
   Find files with: git ls-tree -r --name-only origin/production | grep -i <keyword>. Backend: origin/main (it has no production branch).
2. For each claim decide: OK / OK, conditions (name the setting that must be ON, who sees it) / NOT as worded / NOT FOUND / NOT supported.
3. Evidence = a file path or UI label, plus any condition. Wording allowed = the EXACT line we may say. Never stronger than the evidence.
4. Check who acts (does the seller do it, or the product?), what is seller-only vs shown to everyone, and what is a fixed template vs generated.
5. Write C rows (real) and N rows (not real). Add scenario lines (fictional, labeled "Illustrative scenario") and any document shown in the ad.
6. At the top state: repos, branches and snapshot DATE you checked, and what you could NOT check (a backend not on this machine). Say "re-verify with product".
7. For every N row, add an entry to 08-product-asks/product-asks.md (the feature that would unlock the claim).
Banned regardless: SSO, SAML, SCIM, Okta, SOC 2, ISO 27001, HIPAA, autonomous, Digital Twin, hallucination, touchless.
```

## Output
`claims-truth-table.md` with `| ID | Claim | Verdict | Evidence | Wording allowed |` (C rows), `| ID | Claim | Verdict | Evidence |` (N rows), scenario lines, a pre-publish checklist.

## Example row
`| C1 | Reps can sign in with a Google account | OK | Login page "Continue with Google" (Supabase OAuth). Not on the signup form | "Reps sign in with their Google account." |`
`| N4 | SSO, SAML, SCIM, an identity provider | NOT supported | No enterprise sign-in found; Google sign-in has no domain restriction |`
