---
name: unovel-notes
description: Update chapter recaps, character status and knowledge gaps, story timeline, and foreshadowing notes from finished official chapters after writer approval. Use when the user finishes a chapter, edits an older chapter and needs notes synced, wants to track clues or character status, or checks for outdated recaps.
disable-model-invocation: true
---

# Update story notes (`unovel-notes`)

Extract and update long-form story memory — **chapter recaps**, **character current status & knowledge gaps**, **story timeline**, and **foreshadowing progress** — from finished official chapters, always showing exact chapter quotes and asking the writer to confirm before saving.

## Ground rules

- Communicate in the book's language using plain writing terms ("chapter recap", "who knows what", "foreshadowing list", "outdated recap").
- **Never auto-overwrite story notes.** Present every proposed addition or change as a numbered checklist with verbatim chapter quotes as evidence; write ONLY the items the writer approves.
- **Stable traits stay in `settings/`; changing facts go in `notes/`.** Never overwrite a character's core profile in `settings/characters/` during a routine note update (if a permanent trait needs updating, flag it separately for confirmation).
- **Separate three perspectives**:
  1. **Actual reality** (what actually happened in the story)
  2. **What a character knows** (confirmed facts they witnessed or learned)
  3. **What a character believes** (assumptions or misunderstandings)
  Never guess unknown details or silently assume an injury healed off-screen.
- **Separate story time from chapter order**: record *when* an event happened in the story separately from *which chapter* reveals it to the reader, so flashbacks and hidden twists never break.
- **Future plans stay out of `notes/`**: never log planned future events as already happened.

## Workflow

### 1. Check format & sync status

Read `BOOK.md`.
- **Short stories (`format: short`)**: Gently let the writer know short stories usually do not need chapter-by-chapter tracking; ask if they want to skip this step or if this short story is long enough that they really want notes.
- **Long-form (`format: long`)**: Run the sync checker (resolved relative to this skill directory):

  ```bash
  node <skill-dir>/scripts/check-sync.mjs status
  ```

  Report in plain words which chapters are **missing recaps** and which chapters were **edited after their recap was written** (`stale`). Ask which chapter(s) to update now (recommend 1–5 chapters at a time so accuracy stays high).

### 2. Read official chapter(s) & current notes

Read:
- The target official chapter(s) in `chapters/` (do not extract permanent story notes from unapproved drafts in `drafts/` unless the writer explicitly asks for a preview).
- Existing files in `notes/` (`recaps.md`, `character-status.md`, `timeline.md`, `foreshadowing.md`) so you propose updates/deduplications cleanly instead of creating duplicates.

### 3. Build a numbered proposal checklist

Follow the exact formats in `references/notes-templates.md` and propose updates across up to 4 sections:

1. **Chapter Recap (`notes/recaps.md`)**:
   - 3–5 bullet summary of what happened, key facts established, and open hooks at chapter end.
   - Generate the exact invisible freshness stamp using the script (never invent a hash!):

     ```bash
     node <skill-dir>/scripts/check-sync.mjs stamp chapters/<NNN>-<title>.md
     ```

   - **Long serials (30–50+ chapters)**: If `check-sync.mjs status` flags that the book has grown past 40 chapters (or an entire volume/arc just finished), offer to condense completed earlier arcs into a compact `notes/arc-summaries.md` so future drafting only needs arc summaries + the last ~15 chapter recaps instead of loading hundreds of recaps.

2. **Character Status & Information Gaps (`notes/character-status.md`)**:
   - Only log changes supported by the chapter text: new location, injury/recovery explicitly shown, items gained/lost, relationship shifts, new **knowledge**, or new **misunderstandings/beliefs**.
   - Distinguish **correction** (fixing an earlier note mistake) from **new story change** (updating state after a new event).
   - Cite a short verbatim quote from the chapter for each proposed change.

3. **Timeline Events (`notes/timeline.md`)**:
   - Record major events with a relative story order (e.g., `10`, `20`, leaving gaps for later flashbacks), a human-readable time label (e.g., "Three years earlier", "Same night"), the chapter where readers learn it, and `happened`. Leave time unknown if the chapter does not specify it.

4. **Foreshadowing List (`notes/foreshadowing.md`)**:
   - Propose new clues (`planted` / `已埋下`) or status updates on existing clue IDs (`advanced` / `partial` / `resolved` / `abandoned`), with optional target payoff chapter range and chapter quote evidence.
   - Note that partial payoff does not close a reminder — only `resolved` or `abandoned` closes it.

### 4. Review, back up, and save approved updates

- Show the numbered checklist to the writer. Let them reply simply (e.g., "approve all", "save 1–4, skip 5, edit 6 to say...").
- Before editing any existing file in `notes/`, back it up first:

  ```bash
  node <skill-dir>/scripts/check-sync.mjs backup notes/recaps.md
  node <skill-dir>/scripts/check-sync.mjs backup notes/character-status.md
  node <skill-dir>/scripts/check-sync.mjs backup notes/timeline.md
  node <skill-dir>/scripts/check-sync.mjs backup notes/foreshadowing.md
  ```

- Write ONLY approved changes. Place the exact `<!-- unovel:ch=... hash=... -->` stamp right under each updated chapter heading in `notes/recaps.md`.
- Re-run `node <skill-dir>/scripts/check-sync.mjs status` to verify the updated chapters now read as `current`.

### 5. Flag ripple effects & hand off

If an edited earlier chapter changed an established fact (e.g., a character never got injured, or a clue changed), list any later notes that might be affected so the writer can inspect them — do not silently rewrite later entries.

Suggest the natural next step: start a fresh chat and run **`/unovel-plan`** for the next chapter(s) (or **`/unovel-write`** if the next brief is already ready).

## Pitfalls

- Never guess or fabricate the `<!-- unovel:ch=... hash=... -->` stamp: always get it from `scripts/check-sync.mjs stamp`.
- Never treat an author-known secret in `Actual Reality` as automatically known by the protagonist or other characters.
- Never silently erase an outdated note without showing the writer what changed and getting approval.

## Resources

- `references/notes-templates.md`: clean Markdown templates for `recaps.md`, `character-status.md`, `timeline.md`, and `foreshadowing.md`.
- `scripts/check-sync.mjs`: detects missing or outdated recaps, generates exact freshness stamps, and backs up note files into `history/`.
