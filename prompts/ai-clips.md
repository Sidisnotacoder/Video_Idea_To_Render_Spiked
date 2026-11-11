# ai-clips: prompts for optional AI b-roll (Firefly / Flow / Veo)

**Purpose.** Optional generated clips made by hand in a web UI (no API in the pipeline). Keep all prompts in one file so a clip is regenerable.
**Inputs.** The scene that needs b-roll, the style reference.

## Prompt
```
Write the clip list for {{project}} (03-creative/clip-shot-list.md):
- Settings for every clip: aspect 16:9, length, frame rate, style reference (calm, premium, dark, shallow depth of field, no text).
- A negative-prompt suffix for every prompt: no text, no logos, no watermark, no distorted hands or faces, no brand names.
- Tier 1 (matter most) and Tier 2 (nice to have): | ID | length | prompt | used in (scene) | status |.
- Prompts describe: subject, action, camera, light, mood, in 2 sentences. People are fictional and unidentifiable.
Imported clips go in <workspace>/<campaign>/assets/footage/ and are referenced from a scene; label any made-up customer situation "Illustrative scenario".
```

## Output
`clip-shot-list.md`.

## Example
"T1-01, 6 s: a calm over-the-shoulder shot of a person at a desk, late afternoon light, laptop showing an indistinct call grid, slow push-in. Negative: no text, no logos, no distorted hands."
