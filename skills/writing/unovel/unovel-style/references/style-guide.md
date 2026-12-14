# Style Notes, Prose Habits & A/B Trial Templates

Adapt headings and instructions to the book's language.

## 1. Style note template (`style/cards/<slug>.md` or optional `../shared/styles/<slug>.md`)

Keep **Active Rules** and **Explicit Examples** cleanly separated at the top so `/unovel-write` can apply them without dragging in long analysis commentary. *(Illustrative example inspired by the spare physical prose of Water Margin / 《水浒传》.)*

```markdown
---
name: Spare Physical Realism
language: zh
default_operations: [draft, continue]
updated: 2026-12-14
---

# Style Note: Spare Physical Realism

Taut, concrete narration that conveys tension through weather, objects, and small physical actions rather than abstract commentary.

## Active Rules (used when drafting)
1. **[Always] Concrete action over abstract summary**: Anchor tension in tangible details (snowfall, cold iron, flickering oil lamp) instead of naming the emotion directly.
2. **[Scene: Dialogue] Subtext over explanation**: Keep exchanges brief and guarded; let pauses and practical actions carry suspicion or resolve.
3. **[Character: Restrained protagonist] Understated observation**: Notice exits, weather, and tools first; hold inner outrage quiet until action erupts.

## Explicit Short Examples (author-approved, max 3)
> "那雪正下得紧。"

## Coverage Limits
- Samples covered winter travel and tavern scenes; court intrigue and crowd banquets were not included.

## Sample Evidence (reference only — not sent to drafting)
- Rule 1 (`Clear Pattern`): supported by Sample 1 — `"那雪正下得紧。"`
- Rule 2 (`Tentative`): supported by Sample 2 — `"..."`
```

## 2. Five analysis dimensions for sample text

When extracting a style note, examine:
1. **Narrative POV & distance**: first-person vs. close third vs. distant narrator; how tightly the prose filters through one character's senses.
2. **Sentence & paragraph rhythm**: mix of short punchy beats vs. flowing clauses; paragraph length; white space and pacing shifts.
3. **Dialogue texture**: clipped vs. lyrical; interruptions; action beats instead of dialogue tags; subtext vs. bluntness.
4. **Sensory & concrete detail**: which senses dominate (visual, sound, temperature, small physical habits); sparing vs. lush description.
5. **Emotional pacing & restraint**: shown through gesture/silence vs. direct inner monologue; how scenes close (sharp image, lingering question, quiet twist).

## 3. A/B trial output format (`drafts/trials/style-trial-<slug>.md`)

```markdown
# Style Trial: <Style Note Name>

- **Target scene / passage**: ...
- **Shared facts & beats**: ...
- **Style note tested**: `style/cards/<slug>.md` (active conditions: ...)

## Version A — With Style Note
(Draft text)

## Version B — Control (Without Style Note)
(Draft text)

## Quick Reflection Prompts
- Does Version A feel natural or forced?
- Which specific rule helped most, and which rule felt too strong?
```
