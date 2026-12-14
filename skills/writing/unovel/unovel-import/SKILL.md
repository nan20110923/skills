---
name: unovel-import
description: Import an author's existing TXT or Markdown manuscript into a unovel workspace, split chapters cleanly with preview, and reverse-extract characters, story notes, open foreshadowing, and a reverse outline so they can keep writing. Use when the user has an existing draft they want to import and continue writing.
disable-model-invocation: true
---

# Import an existing manuscript (`unovel-import`)

Bring a writer's **own existing draft** (`.txt` or `.md`) into a `unovel` book folder — splitting chapters safely with preview first, then reverse-extracting characters, recaps, character status, timeline, open clues, and a **reverse outline** so they can seamlessly keep writing with `/unovel-plan` and `/unovel-write`.

*(If the writer wants to analyze someone else's book for craft inspiration rather than continue writing their own draft, stop and hand off to **`/unovel-study`** instead.)*

## Ground rules

- Communicate in the book's language using plain writing terms ("chapter preview", "already-written outline", "unfinished clues").
- **Preview before importing**: Never chop or write chapter files until the writer confirms the detected chapter list, titles, and range.
- **Never silently overwrite or duplicate**: Detect exact duplicate chapters before appending to an existing book, and back up any overwritten file into `history/`.
- **Keep already-written history separate from future plans**: Save the reverse-engineered outline as `outline/reverse-outline.md` (clearly marked as what has already happened), leaving `outline/story-outline.md` for where the story goes next.
- **Process long manuscripts in bounded batches**: Never cram 100 chapters into one pass. Extract story notes in manageable batches (5–10 chapters at a time, or let the writer start with the most recent 10–20 chapters!).

## Workflow

### 1. Preview chapter splits

Run the splitter preview script (resolved relative to this skill directory):

```bash
node <skill-dir>/scripts/split-txt.mjs preview "<source-file>"
```

- Show the detected chapter count, total word count, and chapter list (for long books, show first 10, last 10, and any unusual chapter lengths like 0-word or 30,000-word sections).
- If headings were missed or mis-split, ask for the chapter heading pattern and re-run with `--pattern "<regex>"`.
- Ask the writer to confirm:
  - Target book folder (new book folder vs. appending into an existing book folder)
  - Chapter range to import (all chapters, or `--from N --to M`)
  - Format (`long` or `short`) and book title / language (if creating a new book)

### 2. Initialize (if new) and import chapter files

- If creating a new book folder without `BOOK.md`, create the minimal starter layout (`BOOK.md`, `chapters/`, `drafts/`, `style/rules.md`); extra folders (`settings/`, `outline/`, `notes/`, `history/`) are created automatically when files are written.
- Run the import script (writes readable titled files like `chapters/001-<title>.md` with stable `id: ch-001` frontmatter):

  ```bash
  node <skill-dir>/scripts/split-txt.mjs apply "<source-file>" --dest "<book-dir>" --skip-duplicates
  ```

  Add `--from N --to M` and `--pattern "<regex>"` if specified.
- Report how many chapters were imported into `chapters/` and whether any exact duplicates were skipped.

### 3. Reverse-extract story memory (bounded & approval-first)

Ask the writer how much they want extracted right now:
- **Full manuscript** (processed in batches of 5–10 chapters so nothing gets fuzzy), OR
- **Recent chapters only** (e.g., the last 10 chapters — fastest way to start writing the next chapter right away!), OR
- **Skip extraction for now** (just keep the imported chapters and organize later).

For each batch (see `references/import-checklist.md`):
1. Read the batch of imported chapters in `chapters/`.
2. Draft structured proposals with **chapter & verbatim quote evidence** (marking uncertain guesses clearly):
   - **Characters & settings** → proposed files under `settings/` (stable traits only)
   - **Chapter recaps** → proposed entries for `notes/recaps.md` (include accurate freshness stamps matching each chapter!)
   - **Current character status & knowledge gaps** → proposed `notes/character-status.md` (location, injuries, items, who knows what)
   - **Timeline & unfinished foreshadowing** → proposed `notes/timeline.md` & `notes/foreshadowing.md`
   - **Reverse outline** → proposed `outline/reverse-outline.md` summarizing arcs already written
3. Present the batch findings in a clean numbered list. Save ONLY what the writer approves (backing up existing files into `history/` before updating).

### 4. Handoff to the main writing loop

Once imported and confirmed, summarize what is now ready (chapter count, total words, extracted notes) and guide the writer clearly:
- Ready to plan the next chapter? → Start a fresh chat and run **`/unovel-plan`**.
- Ready to jump straight into drafting the next chapter? → Start a fresh chat and run **`/unovel-write`**.
- Want to verify all chapter stamps and open clues? → Run **`/unovel`**.

## Pitfalls

- Do not confuse importing an author's own draft (`/unovel-import`) with studying an external reference book (`/unovel-study`): never pull another author's characters or plot into `settings/` or `chapters/`.
- Do not try to reverse-extract a 200-chapter book in a single turn: work in bounded 5–10 chapter batches and save confirmed progress after each batch.
- Do not silently write extracted settings or notes before the writer reviews and approves them.

## Resources

- `references/import-checklist.md`: chapter-splitting tips, batching rules for long manuscripts, duplicate handling, and reverse-extraction template.
- `scripts/split-txt.mjs`: deterministic chapter splitter with `preview` and `apply` modes, custom regex support, and duplicate detection.
