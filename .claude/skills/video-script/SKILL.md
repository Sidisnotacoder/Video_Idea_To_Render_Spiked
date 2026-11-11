---
name: video-script
description: Write hooks, the beat-table script and lines.json for a Spiked ad or film, mapped to claims and checked for pace. Use for stages 4-6 of the video workflow, or when a line must change.
---

# video-script: hooks, script, lines.json

Prompts: `prompts/hooks.md`, `prompts/script-beat-table.md`, `prompts/lines-json.md`, `prompts/voice-direction.md`.

1. **Hooks**: three openers over the *same* body (a clean test). Each lands in 5 s, reads with sound off, maps to a C row.
2. **Script** (`03-creative/scripts/hero.md`): beat table `| time | picture | spoken (ID) | audio/foley | claim |`. Count words per line.
   1.5 to 3.6 words/second is readable; QA flags outside it. If the lines do not fit the target length, the film is longer: say so, never speed up.
3. **lines.json** (`engine/src/projects/<id>/lines.json`): `voices` (role -> edge-tts voice, rate) and `lines` (ID -> voice role, `text`, optional `cap:false`).
   Text is exactly what is spoken *and* captioned. `cap:false` only where the words are already on screen as large text. Key order = script order.
4. Voice/copy rules: `brand/copy-voice.md`. Digital Colleagues plural; identity not deliverable; no "autonomous"; US English; no number without a source;
   who acts must be accurate (the seller sends the follow-up, never Ruby).
5. Run the `claims-checker` agent on the script before voices are generated. Fix every finding.
6. Note "Departures from the brief, and why" in the script file.
