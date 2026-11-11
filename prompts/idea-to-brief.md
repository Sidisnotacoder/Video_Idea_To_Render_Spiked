# idea-to-brief: from a raw idea to the brief and open questions

**Purpose.** Turn an idea (or a requester's draft) into `00-brief/brief.md` and `open-questions.md` without losing what was asked.
**Inputs.** The raw idea or the requester's text; who it is for; where it runs; length.

## Prompt
```
You are setting up a Spiked video campaign called "{{title}}". Here is exactly what was requested (verbatim, do not edit it):

<<<
{{requester text, drafts, table content}}
>>>

Do this, in the campaign pack `{{workspace}}/{{id}}/00-brief/`:
1. brief.md: paste the request VERBATIM under "Draft N" headings. Then "What we did with them": a table of every idea in it with the treatment
   (kept / used with changes / held back / dropped) and the reason (usually: the product does not do that yet). Then a decisions log (date, decision, by, reason).
2. open-questions.md: numbered questions only another person can answer. Question 1 is always Gate 0: is what we will show real and licensed for advertising?
   For each: who must answer, what is blocked until they do, and what we assume meanwhile.
3. List every product claim the request makes, as bullets, for the claims truth table (do not verify them yet).
Do not invent facts, numbers or customers. Say what you assumed. Keep the requester's own wording wherever it appears.
```

## Output
`brief.md` (verbatim + treatment + decisions), `open-questions.md`, and a bullet list of claims to verify.

## Example
Two Fridays: three drafts pasted verbatim; the table from a screenshot transcribed; "What we did with them" held back the SSO/security-review story and the
live deadline capture; open question 1: "Is Ruby real in the app? (Gate 0)".
