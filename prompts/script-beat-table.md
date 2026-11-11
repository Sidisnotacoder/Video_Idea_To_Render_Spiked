# script-beat-table: the script as a beat table

**Purpose.** Write `03-creative/scripts/hero.md` (and cut/bumper): the film beat by beat. **Inputs.** Hooks, strategy, truth table, target length.

## Prompt
```
Write the {{hero|cut|bumper}} script for "{{title}}", about {{length}} s, as a beat table:
| Brief time | Picture | Spoken (line ID) | Audio / foley | Claim |
- Picture: what is on screen, concretely (which scene, which UI element, what moves).
- Spoken: the exact words and a line ID (N1, W4...). One breath per line where possible. Mark lines whose words are already on screen as large text (these get cap:false).
- Audio/foley: whoosh, tick, click, pop, chime, impact, riser, and the music section (open / problem / build / lift / resolve / end) so the score can land on events.
- Claim: the C row ID it maps to, or "scenario" (then it carries "Illustrative scenario" on screen).
Then add: a word and pace check (count voiced words per line; 1.5 to 3.6 words/second is readable); "Departures from the brief, and why"; "Length" (the real length at natural voice pace;
never speed up); and notes for production. Use the same body for every hook variant; only the opener differs.
```

## Output
The beat table plus pace check, departures, length. Then lines.json (`lines-json.md`).

## Example
v5 "Q4 moves fast": split screen, the same buyer question played twice (Without SpikedAI / With SpikedAI, where Ruby joins and surfaces the answer on the rep's screen);
7 voiced lines W0-W7; about 42 s at natural pace (the 30 s target was exceeded, and the report says so).
