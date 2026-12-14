---
name: unovel-write
description: Draft new novel chapters or short-story scenes, continue from a stopping point, rewrite or polish selected passages, run small sequential chapter batches, and safely finalize drafts into official chapters. Use when the user wants to write a chapter, draft a short story, continue a scene, rewrite a passage, or finalize a draft.
disable-model-invocation: true
---

# Write & revise prose (`unovel-write`)

Draft new chapters or short stories, continue from where you paused, rewrite or polish specific passages, and safely move approved drafts into official chapters — without ever silently overwriting finished work.

## Ground rules

- Write in the book's `language` and communicate with the writer in plain, everyday terms ("draft", "official chapter", "backup", "chapter brief").
- **Drafts stay in `drafts/` until approved.** Never overwrite an existing file in `chapters/` directly. When finalizing a chapter, always back up any prior official version first with `scripts/backup-file.mjs`.
- **Priority ladder** (highest wins whenever rules conflict):
  1. Writer's explicit instructions for this session
  2. Official story facts, character knowledge boundaries, and authentic character voice
  3. Active chapter brief (`Must Include` / `Must Avoid`)
  4. Active style note (`style/cards/`) and prose habits (`style/rules.md`)
- **Anti-spoiler discipline**: Do not read chapters numbered after the target chapter unless asked, and never treat planned future events in `outline/` or materials in `reference/` as established story facts.
- If `BOOK.md` has `status: archived`, stop and remind the writer to unarchive via `/unovel` before drafting.

## Workflow

### 1. Identify the mode & assemble the right context

Read `BOOK.md` first, then load ONLY the context this mode needs (see `references/drafting-checklist.md` for the full matrix):

- **Mode A — Draft a long-form chapter**:
  - Read the matching chapter brief in `outline/plans/` (e.g., `outline/plans/005-<title>.md`; if missing, either draft from the writer's verbal prompt or ask if they want to run `/unovel-plan` first).
  - Read linked settings from the brief + `## Always-Include Settings` / `## 常驻设定` in `BOOK.md`.
  - Read `notes/character-status.md` (pay strict attention to **who knows what** and **who believes something false**!) and `notes/foreshadowing.md` (for clues due or mentioned in the brief).
  - Read the last 1–3 official chapters in `chapters/` in full. For earlier chapters, if `notes/arc-summaries.md` exists (30–50+ chapters), read `notes/arc-summaries.md` plus the recent ~15 entries of `notes/recaps.md`; otherwise read `notes/recaps.md`. If a recent recap is missing or outdated, mention it briefly and ask whether to proceed using a quick excerpt of that chapter.
  - Read `style/rules.md` and the active style note in `BOOK.md` (`style_card` in `style/cards/` or optional bookshelf `../shared/styles/`), applying any scene or character conditions.
- **Mode B — Draft a short story (`format: short`)**:
  - Read `BOOK.md`, `outline/story-outline.md`, any character notes in `settings/`, `style/rules.md`, and active style note.
  - Ask whether to draft scene-by-scene or the full first draft at once. Keep voice and emotional momentum seamless across scenes.
- **Mode C — Continue from a stopping point**:
  - Read the current chapter/draft ending plus the chapter brief and active style note. Match the existing voice, rhythm, and POV seamlessly.
- **Mode D — Targeted rewrite or polish of a passage**:
  - Default to **narrow local context**: the selected passage, 2–3 surrounding paragraphs, the writer's requested adjustment, and `style/rules.md` (apply a style card only if the writer asks to use it for polish).
  - Present a clear **Original → Revised** comparison before applying changes to any official file.
- **Mode E — Small sequential batch (long-form, 2–3 chapters max)**:
  - Confirm the chapter briefs exist and the range is at most 3 chapters (keep batches small so plot drift stays controllable).
  - Write each chapter sequentially into `drafts/<NNN>-<title>-draft.md`. Chapter N+1 may reference Chapter N's draft in `drafts/` for continuity, while clearly keeping all batch drafts separate from `chapters/`.

### 2. Draft cleanly into `drafts/`

- Save new chapter drafts to `drafts/<NNN>-<title>-draft.md` (e.g., `drafts/001-Loomings-draft.md` or `drafts/010-风雪山神庙-draft.md`; use `drafts/story-draft.md` for a single-file short story).
- Keep the prose free of meta-commentary or AI preambles inside the file itself.
- If the writer requested one-off overrides (e.g., "skip the brief's constraint about X this time" or "relax the repetition habit for this speech"), apply them for this draft only without altering `outline/plans/` or `style/rules.md`.
- After saving the draft, give a brief summary in chat: approximate word count, key beats covered, and any judgment call worth checking.

### 3. Finalize into `chapters/` (only when the writer approves)

When the writer says the draft is ready to become official ("finalize", "approve", "定稿"):

1. If an official chapter file already exists at that chapter number in `chapters/`, back it up first (resolve `scripts/backup-file.mjs` relative to this skill directory):

   ```bash
   node <skill-dir>/scripts/backup-file.mjs chapters/<NNN>-<title>.md
   ```

2. Write the clean official chapter to `chapters/<NNN>-<title>.md` (or `chapters/story.md` for a single-file short story) with standard frontmatter (`id: ch-NNN`, `chapter: N`, `title`, `status: official`, `updated`).
3. Ask whether to delete the working draft in `drafts/` or keep it around.
4. Tell the writer clearly: *"Chapter X is now saved as an official chapter (previous version backed up in `history/` if applicable)."*

### 4. Next-step handoff

- Before finalizing (or right after finalizing): suggest starting a fresh chat and running **`/unovel-review`** for an unbiased editorial check.
- After finalizing a long-form chapter: remind them to run **`/unovel-notes`** so recaps, character status, and foreshadowing stay up to date before drafting further ahead.

## Pitfalls

- Do not silently overwrite `chapters/`, `settings/`, `outline/`, or `notes/` while drafting.
- Do not let a character act on secrets listed under another character's knowledge or under "Actual Reality (not yet known to protagonist)".
- Do not add neat moralizing wrap-up paragraphs at the end of scenes when `style/rules.md` advises against hollow summary endings.
- Do not draft 10 chapters in one batch: cap sequential batches at 2–3 chapters so the writer reviews before drift compounds.

## Resources

- `references/drafting-checklist.md`: context-loading matrix per mode, chapter frontmatter format, style-card application rules, and batch-drafting boundaries.
- `scripts/backup-file.mjs`: creates a timestamped backup in `history/` before overwriting any official chapter.
