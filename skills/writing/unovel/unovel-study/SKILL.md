---
name: unovel-study
description: Analyze an external reference novel or selected chapters for story structure, pacing, suspense, character arcs, and craft, producing an editable abstract craft checklist without copying original plot or characters. Use when the user wants to study a reference book, break down why a novel works, or turn craft lessons into reusable notes.
disable-model-invocation: true
---

# Study a reference book (`unovel-study`)

Break down an external reference book (or selected chapters) to learn **why it works** — structure, hooks, pacing, character arcs, and prose craft — and turn those observations into a clean, reusable **craft takeaway checklist** under `reference/`.

*(If the writer is bringing in their OWN draft to keep writing it, stop and hand off to **`/unovel-import`** instead.)*

## Ground rules

- Communicate in the writer's language using plain craft terms ("pacing", "chapter hook", "conflict structure", "craft takeaway").
- **Strict originality firewall**: Study patterns, structures, and techniques — NEVER copy the reference book's character names, unique worldbuilding, specific plot twists, or prose into the author's `settings/`, `outline/`, or `chapters/`.
- **Everything stays in `reference/` (or optional bookshelf `../shared/reference/`)**: Save study notes to `reference/study-<slug>.md` (or `../shared/reference/study-<slug>.md` if the writer wants to reuse them across multiple books). Reference files are inspiration and craft notes, never official facts of the author's book.
- **Evidence first, honesty about scope**: Every observation must cite short verbatim quotes from the chapters actually read. State clearly which chapters were analyzed (e.g., "Chapters 1–8 only") and mark tentative conclusions honestly.
- **Bounded reading**: For large TXT/MD books, use `scripts/preview-book.mjs` to inspect the chapter list first and study in focused slices (3–8 chapters per batch) instead of flooding context.

## Workflow

### 1. Define scope & analysis lenses

1. If the writer points to a large `.txt` or `.md` file, index it first (resolve `scripts/preview-book.mjs` relative to this skill directory):

   ```bash
   node <skill-dir>/scripts/preview-book.mjs index "<reference-file>"
   ```

2. Confirm with the writer:
   - **Which chapters/sections** to study (e.g., opening 5 chapters for hook & setup, a climax arc, or the whole book in batches).
   - **Which craft lenses** they care about most (default: all 5, or pick a subset — see `references/study-framework.md`):
     1. **Story structure & arc pacing** (how setups pay off, act shifts, chapter rhythm)
     2. **Character arcs & contrast** (how flaws, foils, and relationships generate friction)
     3. **Conflict, hooks & suspense** (how questions are opened, delayed, and escalated)
     4. **Emotional cadence & scene transitions** (buildup, release, quiet beats vs. peaks)
     5. **Prose & dialogue craft** (voice, subtext, sensory focus, pacing tools)

### 2. Read in bounded slices & extract evidence-backed observations

For each slice (typically 3–8 chapters at a time):

```bash
node <skill-dir>/scripts/preview-book.mjs slice "<reference-file>" --from 1 --to 5
```

Analyze only what is actually in the text read so far:
- Pair every structural or craft observation with **chapter number + short verbatim quote** as evidence.
- Note what makes the technique effective AND what trade-off or risk it carries (so the writer understands *when* to use it, not just blind rules).
- Separate concrete observations from the **abstract reusable principle** (strip out all original character names, settings, and plot specifics!).

### 3. Synthesize the abstract craft checklist & confirm

Present a concise, writer-editable takeaway summary (following `references/study-framework.md`):
1. **Coverage & limits**: Exact chapters studied and what wasn't covered.
2. **Evidence-backed findings** grouped by the chosen lenses.
3. **Abstract Craft Checklist (reusable takeaways)**: 5–12 concrete, original-book-free craft principles the writer can edit, keep, or drop.

Ask the writer which takeaways to keep or tweak, and whether to save to **this book's `reference/study-<slug>.md`** or the **optional bookshelf `../shared/reference/study-<slug>.md`** (back up any existing report with the same name into `history/` first if inside a book workspace).

### 4. Optional next-step handoffs

- Want to start a brand-new original book inspired by these abstract craft principles? → Start a fresh chat and run **`/unovel-start`** (referencing ONLY the abstract craft checklist in `reference/study-<slug>.md`, never the original book's characters or plot).
- Want to turn prose/dialogue observations into an editable voice note? → Run **`/unovel-style`** on a few approved short sample excerpts.

## Pitfalls

- Do not swallow a 500-chapter novel in one read: always index first and study targeted arcs or bounded batches.
- Do not copy character names, faction concepts, power systems, or plot beats from the reference book into the writer's own story files.
- Do not make sweeping claims about an entire book when you only read the first 5 chapters: state scope limits explicitly.

## Resources

- `references/study-framework.md`: the 5 craft analysis lenses, report template (`reference/study-<slug>.md`), and originality separation checklist.
- `scripts/preview-book.mjs`: indexes chapters and prints bounded chapter slices from large TXT/Markdown reference files.
