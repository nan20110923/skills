# Editorial Review Rubric & Repair Format

## 1. Certainty tags (plain language)

Always label every finding honestly:

- **Clear Issue** (`supported`): Backed by a verbatim quote in the text AND a direct contradiction in an official chapter, approved setting, character-status note, or chapter brief.
- **Worth Checking** (`possible`): Plausible inconsistency, pacing hiccup, or unclear motive that depends on the writer's intent.
- **Style Suggestion** (`preference`): Optional prose polish or cliché reduction. Never frame as an objective error.

## 2. Check dimensions

### A. Continuity & timeline
- Physical continuity: time of day, weather, injuries, clothing, objects carried/lost, travel distances.
- Fact continuity: names, titles, world rules, and earlier outcomes from `chapters/` and `notes/recaps.md`.
- Sequence sanity: events referenced as "yesterday" or "earlier" match `notes/timeline.md`.

### B. Character voice & information boundaries
- Speech & behavior match `settings/characters/<name>.md` (desires, flaws, tone, boundaries).
- **Information leak check**: verify against `notes/character-status.md` that no character reacts to, mentions, or deduces a fact they have not learned yet.
- **Misunderstanding check**: if a character holds a false belief, confirm they still act consistently with that belief until something in the story changes their mind.

### C. Brief fulfillment
- Check every `Must Include` item in the matching brief under `outline/plans/` (or scene beat in `outline/story-outline.md`).
- Check every `Must Avoid` rule (e.g., secret revealed too early).
- Scope rule: if reviewing only a selected passage, check only constraints applicable to that passage; never accuse a partial passage of omitting beats meant for the rest of the chapter.

### D. Prose & cliché habits (`style/rules.md`)
Check only the enabled `[x]` habits in `style/rules.md`. Common patterns to spot (in both Chinese and English prose):
1. **Hollow summary endings**:
   - Chinese examples: 「这一刻，他终于明白……」「命运的齿轮悄然转动」「一场更大的风暴即将来临」
   - English examples: "In that moment, she realized nothing would ever be the same.", "Little did he know..."
2. **Mechanical repetition**: consecutive paragraphs opening with identical syntax or repeating the same beat rhythm without rhetorical intent (preserve deliberate parallelism and character catchphrases).
3. **Over-explanatory dialogue**: characters lecturing each other about world history or announcing their own emotions instead of showing them through subtext and action ("As you know, our family has resented..." / 「你明知道我们两家三百年前就结了梁子……」).
4. **Filler modifiers**: stacked vague adjectives/adverbs where one concrete sensory verb or detail works harder.

### E. Short-story arc check (full short stories only)
- **Opening hook**: Does the first page raise an immediate question, tension, or distinct voice?
- **Turn & escalation**: Does each scene push the situation somewhere irreversible?
- **Payoff & ending**: Do planted details echo cleanly, and does the final image linger without over-explaining the theme?

## 3. Repair card format (for non-programmer writers)

Present selected repairs in plain readable cards — never raw git unified diffs. *(Illustrative example inspired by Jane Austen's Pride and Prejudice.)*

```markdown
### Fix #1 (matches Finding #2 — Character knowledge leak)
- **Original**: "Knowing Wickham had tried to elope with Georgiana for her fortune, Elizabeth watched his entrance with cold disgust."
- **Suggested**: "Elizabeth welcomed Wickham's easy smile, still half-convinced that Mr. Darcy's coldness toward him hid an old injustice."
- **Why**: In Chapter 16, Elizabeth only knows Wickham's version of events; Darcy's letter revealing the truth about Georgiana does not arrive until Chapter 35.
```

## 4. Saved report format (`drafts/reviews/review-<target>.md`)

```markdown
# Review Report: <Target>

- **Reviewed scope**: Full chapter / Passage / Full short story
- **Checked against**: `outline/plans/016-Wickhams-Story.md`, `notes/character-status.md`, `style/rules.md` (Note any missing/outdated recaps honestly)
- **Date**: 2026-12-14

## Findings
1. ...

## Kept Intentionally (Ignored)
<!-- Do not re-flag these in future passes unless the quoted text changes -->
- Quote: "..." — Reason: Intentional character catchphrase.
```
