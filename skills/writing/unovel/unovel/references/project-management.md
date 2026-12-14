# Project Management & Export Guide

All commands run through `scripts/book-tool.mjs` (resolved relative to the `unovel` skill directory). Pass `--root <book-dir>` when running from a parent bookshelf folder instead of inside the book folder.

## 1. Bookshelf & book status

```bash
# Inspect current folder (auto-detects single book or bookshelf of books)
node <skill-dir>/scripts/book-tool.mjs status

# Inspect a specific folder, or get JSON for precise follow-up
node <skill-dir>/scripts/book-tool.mjs status /path/to/bookshelf
node <skill-dir>/scripts/book-tool.mjs status /path/to/book --json
```

When reporting status to the writer, translate counts into a quick, readable summary:
- Book title, format (long-form or short story), active/archived state
- Official chapter count and total word count (plus target progress if set)
- Any chapter drafts sitting in `drafts/` waiting for review or finalization (kept separate from `drafts/reviews/` and `drafts/trials/`)
- Any outdated or missing chapter recaps (long-form), plus a gentle nudge to create `notes/arc-summaries.md` once a book crosses 40+ chapters
- Any foreshadowing clues that are overdue, due now, or coming up within 2 chapters
- In bookshelf mode: any optional `shared/` library (`shared/styles/`, `shared/reference/`) if the writer chose to keep cross-book notes there

## 2. Archiving and unarchiving a book

Always confirm before toggling status:

```bash
node <skill-dir>/scripts/book-tool.mjs archive --root <book-dir>
node <skill-dir>/scripts/book-tool.mjs unarchive --root <book-dir>
```

Archived books remain readable and exportable, and `BOOK.md` is backed up into `history/` before changing.

## 3. Chapter organization (list, rename, reorder, insert)

Always show the current chapter list first and confirm the exact plan with the writer before changing files:

```bash
# List official chapters with IDs and word counts
node <skill-dir>/scripts/book-tool.mjs chapter list --root <book-dir>

# Rename a chapter (updates frontmatter, renames chapters/004-<title>.md, and renames matching chapter brief)
node <skill-dir>/scripts/book-tool.mjs chapter rename 4 "Snowstorm at the Mountain Temple" --root <book-dir>

# Reorder chapters (provide all existing chapter numbers in the desired new order)
# Example: swap chapter 3 and chapter 4 in a 5-chapter book
node <skill-dir>/scripts/book-tool.mjs chapter reorder 1,2,4,3,5 --root <book-dir>

# Insert a new blank chapter at position 3 (shifts chapters 3+ down by 1, preserving titles)
node <skill-dir>/scripts/book-tool.mjs chapter insert 3 "The Midnight Escape" --root <book-dir>
```

Important safety notes:
- Every modified chapter and matching chapter brief in `outline/plans/` is automatically backed up into `history/` first.
- Each chapter keeps its stable internal `id` (e.g., `ch-004`), while readable filenames (`001-<title>.md`, `002-<title>.md`, ...) stay cleanly sorted for Finder and Obsidian.
- After `reorder` or `insert`, the script lists any files under `notes/` (recaps, foreshadowing, timeline) that mention shifted chapter numbers. Surface that reminder to the writer and suggest running `/unovel-notes` if they want notes updated to match.

## 4. Saved backups & restoring previous versions

Non-programmer safety net — no Git required:

```bash
# List all saved backups, or filter by chapter number or title
node <skill-dir>/scripts/book-tool.mjs history list --root <book-dir>
node <skill-dir>/scripts/book-tool.mjs history list 003 --root <book-dir>

# Restore a backup (automatically backs up the current version first so nothing is lost)
node <skill-dir>/scripts/book-tool.mjs history restore history/chapters__003-Loomings.20261214-153000.md --root <book-dir>
```

Before restoring, offer to preview the difference between the backup and the current file in plain language so the writer is confident they chose the right snapshot.

## 5. Exporting manuscripts

Export reads ONLY official chapters from `chapters/`, strips YAML metadata cleanly, and never includes `drafts/` or `history/`. Output lands in `exports/` by default (override with `--out <path>`).

| Format | Flag | What it produces | Best for |
| --- | --- | --- | --- |
| Full TXT | `--format txt` | Single clean UTF-8 `.txt` with title, synopsis, and chapter headers | Reading on phone/e-reader, quick sharing, backups |
| Per-chapter TXT | `--format chapters-txt` | One clean `.txt` per chapter in a folder (`001-Title.txt`, ...) | Uploading chapter-by-chapter to web-novel platforms |
| Full Markdown | `--format markdown` | Single clean compiled `.md` manuscript | Typora, Pandoc, EPUB/PDF conversion |
| Full book bundle | `--format bundle` | Folder containing compiled `.txt` + `.md` + `BOOK.md`, `settings/`, `outline/`, `notes/`, `style/` | Cloud drive archive or sharing full book materials with an editor |

Optional flags:
- `--from <n> --to <m>`: export a specific chapter range (e.g. `--from 1 --to 10` for submission sample chapters!).
- `--no-meta`: omit title/synopsis header block for `txt` or `markdown`.
- `--out <path>`: save to a custom file or folder path.

Examples:

```bash
# Export entire book as one clean TXT
node <skill-dir>/scripts/book-tool.mjs export --format txt --root <book-dir>

# Export chapters 1 to 10 as a submission sample
node <skill-dir>/scripts/book-tool.mjs export --format txt --from 1 --to 10 --root <book-dir>

# Export one TXT file per chapter for platform upload
node <skill-dir>/scripts/book-tool.mjs export --format chapters-txt --root <book-dir>

# Export a full readable archive bundle (manuscript + settings + outline + notes)
node <skill-dir>/scripts/book-tool.mjs export --format bundle --root <book-dir>
```
