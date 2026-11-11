# scene-design: from a beat to a scene spec

**Purpose.** Convert one beat of the script into a spec a scene-builder can implement. **Inputs.** The beat row, the truth table, the core catalogue (`docs/05-engine.md`).

## Prompt
```
Spec the scene for beat "{{beat}}" of {{project}}:
1. Purpose: what the viewer must understand in this scene (one sentence).
2. Layout at 1920x1080: regions and what is in each; the hero element (one per beat); nothing under 30 px.
3. Content: exact on-screen strings (map each product string to a claim ID; made-up people/dates/deals get the "Illustrative scenario" label; no internal rates, company or tool names).
   Product UI strings must match origin/production labels; list the source file for each.
4. Motion: enter (whip in), the sequence of events as times RELATIVE to the scene's props p (e.g. p.questionAt, p.answerAt), exit; which core pieces to reuse (Backdrop, glass, Orb, Dashboard
   primitives, DocCard, HookText, End...).
5. Props contract: every key the scene reads from p (so cues.py can emit them) and its type/unit (seconds).
6. Audio: foley cues the scene needs (whoosh, pop, tick range, chime) as times for the cue sheet.
7. Acceptance: the stills to render (times) and what each must show.
```

## Output
A scene spec with a props contract. Hand it to the `scene-builder` agent; then `svf stills ... --sheet` and open the sheet.

## Example
Split scene (v5): left "Without SpikedAI", right "With SpikedAI"; props maya/hold/rep windows, questionAt, postponedAt, rubyAt, surfaceAt, guideAt, infoAt, answerAt, summaryAt, fridayAt, outcome {left,right}.
