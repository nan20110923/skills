---
name: unovel-review
description: Review a draft, official chapter, selected passage, or complete short story for continuity, character consistency, brief fulfillment, and prose clichés, then apply writer-selected local fixes and optional rechecks. Use when the user wants to review a chapter, spot plot holes or OOC moments, reduce AI-sounding prose, polish weak spots, or recheck revisions.
disable-model-invocation: true
---

# Review & targeted repair (`unovel-review`)

Inspect a draft, official chapter, selected passage, or full short story with a sharp, evidence-based editorial eye — then apply ONLY the specific local fixes the writer approves, without rewriting untouched paragraphs.

## Ground rules

- Communicate in the book's language using plain editorial words ("Clear Issue", "Worth Checking", "Style Suggestion").
- **Every finding requires evidence.** Quote the exact passage from the text under review, and cite the exact setting, note, or brief line it conflicts with. Never invent quotes from files you did not read.
- **No false certainty and no "AI detector" claims.** Separate verified factual conflicts from subjective style suggestions. Prose checks target concrete writing habits (empty summaries, explanatory dialogue, mechanical repetition) — never claim to measure "AI probability".
- **Respect intentional choices.** Never fight deliberate repetition, stylistic rhythm, character catchphrases, or items the writer explicitly chose to keep.
- **Repair only what the writer selects.** Never silently rewrite an entire chapter when fixing 3 local spots. Always back up an official chapter into `history/` via `scripts/backup-file.mjs` before editing it.

## Workflow

### 1. Confirm target scope & load reference evidence

Identify what the writer wants reviewed:
- A draft in `drafts/`, an official chapter in `chapters/`, a specific selected passage, or a complete short story (`format: short`).
- Load `BOOK.md`, `style/rules.md`, and the matching chapter brief in `outline/plans/` (e.g., `outline/plans/005-<title>.md`) or short-story outline (`outline/story-outline.md`).
- Load relevant settings (`settings/`), recent chapters (`chapters/`), and story notes (`notes/arc-summaries.md` if present, `notes/recaps.md`, `notes/character-status.md`, `notes/timeline.md`, `notes/foreshadowing.md`) — only up to the target chapter (never judge a chapter against future chapters unless asked).
- If a prior review report exists in `drafts/reviews/review-<target>.md`, read its **Ignored / Kept Intentionally** list so you do not re-flag unchanged intentional lines.

### 2. Inspect along 4 dimensions (+ 5th for short stories)

Read the full rubric in `references/review-rubric.md`. If your environment supports a read-only subagent and you are reviewing right after drafting in the same chat, you may delegate the first read to a fresh read-only subagent to avoid author bias.

Check these dimensions (or a subset if the writer asks):
1. **Continuity & timeline**: contradictions in locations, injuries, objects, elapsed time, or earlier established facts.
2. **Character voice & information boundaries**: out-of-character behavior, or a character acting on information they do not yet know (cross-check `notes/character-status.md`!).
3. **Brief fulfillment**: missed `Must Include` items or violated `Must Avoid` rules. *(Important: when reviewing only a short passage, never claim a chapter-wide beat is missing!)*
4. **Prose & cliché habits**: check enabled items in `style/rules.md` (hollow summary endings, mechanical sentence repetition, over-explanatory dialogue, stacked filler modifiers). Keep plot intent and character voice first.
5. **Short-story arc check** *(when `format: short` and reviewing the full piece)*: opening hook strength, midpoint turn clarity, foreshadowing payoff, and ending resonance.

### 3. Present the numbered review report

Limit the report to the most actionable items (cap at 15–20 findings; group minor repeats rather than nitpicking every sentence). State honestly what files were checked (and any gaps, such as missing earlier recaps).

Format each finding cleanly:
- **#N [Category · Clear Issue / Worth Checking / Style Suggestion]**
- **In the text**: verbatim quote (or `[Missing from chapter]` + cited brief line for omissions)
- **Why it stands out**: exact conflict or habit note (citing the matching setting/note/chapter)
- **Suggested fix**: concise direction

Save a copy of the report to `drafts/reviews/review-<target>.md` (kept separate from chapter drafts in `drafts/`) so it stays traceable and can remember writer-ignored items.

### 4. Selective local repair (only on writer's choice)

Ask the writer which numbered items they want fixed, which to skip, and which to mark as **"keep intentionally"** (ignore):
- Record any "keep intentionally" items (with their verbatim quote) in `drafts/reviews/review-<target>.md`.
- For the selected items, draft concrete **Original → Suggested Revision → Reason** cards in chat. Merge overlapping fixes cleanly so edits do not collide.
- Edit ONLY the target paragraphs (or insert missing beats cleanly in scope). Leave unrelated paragraphs untouched.
- If the target file is in `chapters/`, back it up first before writing:

  ```bash
  node <skill-dir>/scripts/backup-file.mjs chapters/<NNN>-<title>.md
  ```

- If a finding actually means a setting or story note was wrong (not the chapter prose), do NOT silently edit `settings/` or `notes/` here — point it out so the writer can update the setting or run `/unovel-notes`.

### 5. Optional recheck

If the writer asks for a recheck after revisions:
- Re-read the updated text and latest notes/settings.
- Compare against the prior report using honest phrasing: **Still present** / **Not seen in this pass** / **Kept intentionally**, plus any **Newly noticed** items. Never claim the chapter is guaranteed error-free.

### Next-step handoff

- If reviewing a draft in `drafts/` and the writer is happy now → finalize it via **`/unovel-write`**.
- If an official long-form chapter was just edited → remind them to run **`/unovel-notes`** if facts, injuries, clues, or key events changed.
- If a short story is polished and done → export it via **`/unovel`**.

## Pitfalls

- Do not pass off personal style taste as a factual plot error: always mark taste notes as **Style Suggestion**.
- Do not claim a chapter-wide omission when the writer only asked you to review a single scene or selected paragraph.
- Do not silently rewrite untouched sections while applying local repairs.

## Resources

- `references/review-rubric.md`: detailed check criteria per dimension, Chinese and English examples of common prose clichés, repair card template, and ignored-item tracking format.
- `scripts/backup-file.mjs`: saves a timestamped backup into `history/` before applying edits to an official chapter.
