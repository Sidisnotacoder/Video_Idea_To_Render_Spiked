# lines-json: the code copy of the script

**Purpose.** Turn the script into `engine/src/projects/<id>/lines.json`. **Inputs.** The beat table with line IDs.

## Prompt
```
From the script in {{script path}} write engine/src/projects/{{id}}/lines.json:
{ "voices": { "<role>": { "voice": "<edge-tts voice>", "rate": "<-NN%>" } },
  "lines":  { "<ID>": { "voice": "<role>", "text": "<exactly what is spoken and captioned>", "cap": false?, "rate": "<override>"? } } }
Rules: key order = script order; `text` is what the narrator says word for word (no stage directions); `cap: false` only for lines already shown as large on-screen text;
role voices for drafts: narrator en-US-AndrewNeural -26%, buyer en-US-MichelleNeural -16%, seller en-US-BrianNeural -16%, colleague en-US-AvaNeural -16% (tune the rate for pace);
IDs are short and stable (W0..W7, N1...). Then run: node cli/svf.mjs vo draft {{id}} and report words/second per line.
```

## Output
A valid `lines.json` (validated by `tests/test_schemas.py`) and the first pace report.

## Example
`"W0": { "voice": "narrator", "text": "Q4 moves fast. And sometimes, one Friday can make all the difference.", "cap": false, "rate": "-10%" }`
