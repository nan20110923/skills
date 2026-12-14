---
name: unovel-plan
description: Build or refine story outlines, structured chapter briefs for upcoming chapters, or scene beat sheets for short stories, and check what story context is ready before writing. Use when the user wants to plan upcoming chapters, break down an outline, decide what happens next, or prepare a chapter brief.
disable-model-invocation: true
---

# Plan outlines & chapter briefs (`unovel-plan`)

Turn high-level story ideas into clear, actionable chapter briefs (for long-form novels) or a single-sheet scene beat plan (for short stories), while checking which prior chapters, character states, and clues need attention before drafting.

## Ground rules

- Speak in the book's language using plain writing terms ("chapter brief", "due clues", "outdated recap").
- **Fill blanks first**: When helping refine an existing brief, fill empty fields and keep what the writer already wrote unless they explicitly ask to replace a field.
- **Planning never creates chapters**: Save briefs in `outline/plans/001-<title>.md` (or `outline/story-outline.md` for short stories). Do not create empty files in `chapters/`.
- **Do not leak future plans into story memory**: Planned future beats stay in `outline/`, never in `notes/timeline.md` or `notes/character-status.md`.
- Check `BOOK.md` status first: if the book is `archived`, remind the writer to unarchive via `/unovel` before planning new chapters.

## Workflow

### 1. Orient to the book

Read `BOOK.md` and `outline/story-outline.md`.
- Check `format`: follow **Path A (Long-form)** for `long`, or **Path B (Short story)** for `short`.
- If `BOOK.md` does not exist yet, suggest starting with `/unovel-start` (or let the writer give a 2-sentence premise to plan loosely if they prefer).

### Path A: Long-form chapter planning (1–5 chapters at a time)

1. **Gather current story state (without over-reading).**
   - Check the latest 1–3 chapters in `chapters/` (read full text of the most recent chapter).
   - For earlier chapters: if `notes/arc-summaries.md` exists (books with 30–50+ chapters), read `notes/arc-summaries.md` plus the most recent ~15 entries in `notes/recaps.md`; otherwise read `notes/recaps.md`.
   - Read `notes/foreshadowing.md` (highlight any clues that are overdue, due now, or coming up within 2 chapters!).
   - Read `notes/character-status.md` and relevant files in `settings/` for the characters likely to appear.
   - Check if any recent official chapter is missing a recap or looks edited since its recap. If so, gently mention it — do not silently rewrite `notes/` here.

2. **Decide scope with the writer.**
   - Ask which chapter(s) to plan (typically the next 1–5 chapters; avoid rigid chapter-by-chapter plans 50 chapters ahead unless asked).
   - If the story outline itself needs expansion first, update `outline/story-outline.md` after confirmation (backing up the old copy to `history/` first).

3. **Draft structured chapter brief(s).**
   Use the template in `references/plan-templates.md`. Every field is optional — keep it crisp and leave empty fields blank rather than inventing filler:
   - **Goal**: What this chapter achieves for the story.
   - **Conflict / tension**: What resists the protagonist or creates friction.
   - **Characters appearing**: Who is in the scene(s).
   - **Carry-in**: Exactly what threads/emotions carry over from the previous chapter.
   - **Carry-out / hook**: Where the chapter lands and what pulls the reader into the next one.
   - **Must include**: Specific beats, clues to plant/pay off, or required turns.
   - **Must avoid**: Secrets that must stay hidden, out-of-character shortcuts, or premature reveals.
   - **Linked settings & clues**: Which setting files, character statuses, and foreshadowing IDs matter for this chapter.
   - **Freeform notes**: Any dialogue sparks, atmosphere cues, or author reminders.

4. **Review & save.**
   - Present the proposed brief(s) in chat first. If updating an existing brief, clearly separate "filling blank fields" from "replacing existing text".
   - Once approved, save each brief to `outline/plans/<NNN>-<title>.md` (e.g., `outline/plans/001-Loomings.md` or `outline/plans/010-风雪山神庙.md`). If replacing an existing plan file, copy the old version to `history/` first.

5. **Show the Context Readiness summary.**
   Before ending, list in 5–8 clean bullet points what `/unovel-write` will reference for the next chapter:
   - Chapter brief path (`outline/plans/<NNN>-<title>.md`)
   - Recent full chapter(s) vs. earlier recaps (and `notes/arc-summaries.md` if present)
   - Linked settings & character-status notes
   - Due/upcoming foreshadowing clues
   - Any coverage gaps (e.g., "Chapter 4 doesn't have a recap yet — you can still draft, or run `/unovel-notes` first").

### Path B: Short-story beat sheet (`format: short`)

1. Read `BOOK.md`, `outline/story-outline.md`, and any brief character notes in `settings/`.
2. Draft a **3–6 scene beat sheet** covering the whole story on one page (see `references/plan-templates.md`):
   - Each scene lists: setting/moment, who appears, core shift, key detail/clue, and what NOT to reveal yet.
   - Verify pacing balance: strong opening hook, clear midpoint/escalation turn, earned climax, resonant ending.
3. Confirm with the writer and save into `outline/story-outline.md` (backing up any prior version into `history/` first).

### Next-step handoff

Tell the writer in plain words: *"The brief is saved. For the best writing focus, start a fresh chat and run `/unovel-write` to draft Chapter X (or the opening scenes)."*

## Pitfalls

- Do not plan 20 detailed chapters at once unless asked: plots evolve as characters come alive; rolling 1–5 chapter briefs stay fresh and flexible.
- Do not silently overwrite a writer's existing notes in `outline/plans/`: propose filling blanks first and ask before replacing.
- Do not forget due/overdue foreshadowing clues when planning upcoming chapters — surface them so the writer consciously decides whether to pay them off now, advance them, or adjust the target range.

## Resources

- `references/plan-templates.md`: templates for long-form chapter briefs (`outline/plans/ch-XXX.md`), short-story scene beat sheets, and the pre-drafting context readiness checklist.
