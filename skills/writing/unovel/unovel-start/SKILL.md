---
name: unovel-start
description: Start a new novel or short story workspace, brainstorm directions, and build core settings and outline step by step. Use when the user wants to start a new book, brainstorm story ideas, set up characters or worldbuilding, upgrade a short story into a novel, or fill in skipped setup sections.
disable-model-invocation: true
---

# Start a book (`unovel-start`)

Set up a clean book folder and turn a rough spark into a playable story foundation — supporting both **long-form novels** and **short stories**, with every stage optional so writers who want to dive straight into drafting are never blocked.

## Ground rules

- Match the writer's language in all dialogue and generated files. Use plain writing terms, never software jargon.
- **Every stage is skippable.** Working titles, blank target word counts, and undecided endings are completely fine.
- **Keep Day-1 folders light.** The initializer creates only `BOOK.md`, `chapters/`, `drafts/`, and `style/rules.md`. Extra folders (`settings/`, `outline/`, `notes/`, `reference/`, `history/`, `exports/`) are created automatically when their first file is saved.
- **Ask before overwriting.** When returning to an existing book, fill blanks by default; only replace approved settings or outlines when the writer explicitly chooses to replace (and back up existing files into `history/` first).
- **Future ideas stay plans.** Never write future plot ideas into `notes/timeline.md` or `notes/character-status.md` as if they have already happened.

## Workflow

Work through the stages below in conversation. Pause at each stage so the writer can pick, tweak, merge, or skip ahead.

### 1. Book type, location & folder setup

Ask 2–3 quick questions (skip anything the user already told you):
- **Long-form novel** or **short story** (roughly 3,000–30,000 words)?
- **Working title** (a temporary title is fine), **genre/vibe**, and **writing language**?
- **Where to create it**: current folder, or a new subfolder inside a bookshelf directory?

Run the initializer script (resolved relative to this skill directory):

```bash
node <skill-dir>/scripts/init-book.mjs \
  --dir "<book-dir>" \
  --title "<working-title>" \
  --format <long|short> \
  --genre "<genre>" \
  --lang <zh|en|...>
```

Add `--target-words <n>` or `--target-chapters <n>` only if the writer mentions goals.

**Upgrading a short story into a long novel**: if `BOOK.md` already exists with `format: short` and the writer wants to expand it, run:

```bash
node <skill-dir>/scripts/init-book.mjs --dir "<book-dir>" --upgrade-to-long
```

Then help expand settings and outline while keeping the existing draft intact.

### 2. Idea → 3 contrasting directions (optional)

If the writer starts from a loose premise (or wants inspiration), propose **3 genuinely different story directions** (differing in central conflict, tone, or premise twist — not 3 minor rephrasings):
- Let the writer pick one, combine elements from two or three, adjust the tone, or reject all three and try another round.
- Save the chosen direction into `BOOK.md` under `## Core Idea & Direction`.

### 3. Story foundation (synopsis & core cast)

Draft proposals and confirm item-by-item before writing files (see `references/templates.md` for exact layouts):
- **Synopsis**: 1 short paragraph capturing protagonist, inciting turn, central tension, and stakes → write into `BOOK.md`.
- **Main characters**:
  - *Short story*: 2–3 key characters briefly captured in `settings/characters.md` (or individual files if preferred).
  - *Long-form*: 1 file per main character in `settings/characters/<name>.md` covering **stable traits only** (personality, background, desire, flaw, speech habits — keep changing plot events out of character profiles!).

### 4. World & relationships (as light or deep as needed)

- **Short story**: Skip unless the story hinges on an unusual rule or setting (keep it to a short note in `settings/world.md`).
- **Long-form**: Draft only what the opening arc actually needs in `settings/world.md` (rules, key locations, factions) and `settings/relationships.md`. Remind the writer they can expand settings anytime as the story grows.
- Update `## Always-Include Settings` in `BOOK.md` with the 2–5 core files that matter in nearly every chapter.

### 5. Story outline

- **Long-form**: Draft a high-level arc in `outline/story-outline.md` (major turning points, act/volume milestones, main conflicts; endings may stay open or tentative). Do **not** auto-create empty chapter files yet.
- **Short story**: Draft a concise opening / turning point / climax / resolution sketch in `outline/story-outline.md` (ready for scene-by-scene beats in `/unovel-plan` or immediate drafting).

### 6. Confirm & hand off

Confirm `style/rules.md` was created with the 4 gentle default prose habits (mention they can customize voice anytime with `/unovel-style`), summarize what was saved, and point out the clear next step:
- Ready to map scenes/chapters? → Start a fresh chat and run **`/unovel-plan`**.
- Want to jump straight into writing chapter 1 or the short story? → Start a fresh chat and run **`/unovel-write`**.
- Want to dial in a specific writing voice first? → Run **`/unovel-style`**.

## Pitfalls

- Do not dump all stages at once in a giant wall of text: collaborate stage by stage so the writer steers the book.
- Do not mix dynamic plot events (injuries, temporary locations) into `settings/characters/`: stable traits belong in `settings/`, while changing story state belongs in `notes/character-status.md`.
- Do not force a short-story writer through heavy worldbuilding or multi-volume outlines.

## Resources

- `references/templates.md`: clean Markdown templates for `BOOK.md`, character profiles, worldbuilding, relationships, and story outlines (long-form and short story).
- `scripts/init-book.mjs`: creates the book folder, starter `BOOK.md`, default `style/rules.md`, and handles upgrading short stories to long-form.
