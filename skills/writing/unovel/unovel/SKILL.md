---
name: unovel
description: Navigate novel-writing workflows, inspect book or bookshelf status, answer read-only story questions, manage chapters and backups, and export manuscripts. Use when the user asks what to do next on a novel, checks progress or story notes, manages books or chapters, or wants to export their manuscript.
disable-model-invocation: true
---

# unovel

Your writing hub and guide. You only need to remember `/unovel`: ask what to do next, check where your book stands, look up story details, organize chapters or backups, or export your manuscript.

## Language & tone

- Always reply in the writer's language (match the book's `language` in `BOOK.md` or the user's message).
- Use plain, everyday writing words. Say "official chapters / story settings / drafts / chapter brief / foreshadowing list / saved backups" — never technical or internal jargon (no "canon", "candidate", "adoption", "baseline", "hash", "git diff", or `/clear`).
- Never assume the writer uses Git or the command line. Handle file commands yourself and summarize results clearly.

## Boundary: what `/unovel` handles vs. hands off

**Handle directly here:**
1. **Status & routing**: Run the book inspector, explain where the book stands, and recommend the next `/unovel-*` skill.
2. **Read-only story Q&A**: Answer quick questions by reading `BOOK.md`, `settings/`, `outline/`, `notes/`, or `chapters/` (e.g., "what happened in chapter 4?", "what clues are still open?", "does Elizabeth know the truth about Wickham yet?").
3. **Housekeeping & export**: Show the bookshelf, archive/unarchive a book, list/restore saved backups in `history/`, rename/reorder/insert chapters, and export clean manuscripts (`txt`, `chapters-txt`, `markdown`, `bundle`). Always ask for explicit confirmation before renaming, reordering, inserting, archiving, or restoring files.

**Hand off to a dedicated skill (never do inline here):**
- Brainstorming or setting up a book → `/unovel-start`
- Writing outlines or chapter briefs → `/unovel-plan`
- Drafting, continuing, rewriting, or finalizing prose → `/unovel-write`
- Reviewing a draft/chapter and fixing issues → `/unovel-review`
- Updating chapter recaps, character status, timeline, or foreshadowing → `/unovel-notes`
- Extracting voice rules, editing prose habits, or A/B style trials → `/unovel-style`
- Importing an existing manuscript to continue writing → `/unovel-import`
- Studying a reference book for craft ideas → `/unovel-study`

Before telling a writer what a sub-skill does or recommending they skip a step, read that sub-skill's `SKILL.md` if accessible; summaries here are for orientation only.

## Workflow

1. **Inspect the workspace first.** Resolve `scripts/book-tool.mjs` relative to this skill directory and run:

   ```bash
   node <skill-dir>/scripts/book-tool.mjs status
   ```

   - If multiple books are found (bookshelf folder), present the bookshelf overview and ask which book to work on (or whether to start a new one with `/unovel-start`).
   - If no `BOOK.md` exists yet, ask whether they want to start fresh (`/unovel-start`), import an existing draft (`/unovel-import`), or study a reference book (`/unovel-study`).
   - If one book is found, note its format (`long` or `short`), status (`active` or `archived`), word count, chapter drafts waiting in `drafts/`, outdated/missing recaps, due/overdue foreshadowing, and whether a long book (40+ chapters) would benefit from `notes/arc-summaries.md`.

2. **Route or handle the request.**
   - **Writer asks "what should I do next?"**: Match the book's current state to the flow map in `references/flows-and-boundaries.md`. Recommend one clear next skill, explain why in 1–2 plain sentences, and note whether starting a fresh chat is better before running it.
   - **Writer asks a story question**: Search and read only the relevant files (`notes/`, `settings/`, `outline/`, `chapters/`). Answer with exact chapter/note references without modifying any file.
   - **Writer asks for project management or export**: Follow `references/project-management.md` and run `scripts/book-tool.mjs`. Show a short preview and confirm before any file-changing operation (`rename`, `reorder`, `insert`, `archive`, `unarchive`, `history restore`).
   - **Writer wants to write, plan, review, or update notes**: Briefly clarify their goal (1 short question if needed), summarize the handoff sentence they can paste, and tell them which `/unovel-*` skill to run next.

3. **Respect archived books.** If `BOOK.md` has `status: archived`, allow reading and exporting, and remind the writer to unarchive before planning or drafting new chapters.

## Quick flow reference

- **Long-form main loop**: `/unovel-start` → `/unovel-plan` → `/unovel-write` → `/unovel-review` → `/unovel-notes` → repeat.
- **Short-story fast track** (`format: short`): `/unovel-start` → `/unovel-plan` (single beat sheet) → `/unovel-write` → `/unovel-review` → export via `/unovel`. Skip `/unovel-notes` unless the story is long enough to need tracking.
- **On-ramps**: Have an old manuscript? Start with `/unovel-import`, then join the main loop. Want to learn from a favorite book? Run `/unovel-study`.
- **Anytime**: Want to define voice, adjust prose habits, or test a style? Run `/unovel-style`.

## Pitfalls

- Do not draft chapters, rewrite scenes, or edit story notes inside `/unovel`: hand off to the specialist skill so each stage stays sharp.
- Do not run `chapter reorder`, `chapter insert`, `archive`, or `history restore` without showing the exact change and getting confirmation first.
- Never leak `drafts/` or `history/` into exports: always use `scripts/book-tool.mjs export`, which exports only official chapters from `chapters/`.

## Resources

- `references/flows-and-boundaries.md`: full flow maps (long-form, short story, on-ramps), plain-language guide, and when to start a fresh chat.
- `references/project-management.md`: bookshelf management, chapter reorder/insert/rename, backup restore, and export commands (`txt`, `chapters-txt`, `markdown`, `bundle`).
- `scripts/book-tool.mjs`: deterministic status inspector, backup/restore manager, chapter organizer, and manuscript exporter.
