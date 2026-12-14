# Manuscript Import & Reverse-Extraction Guide

## 1. Handling tricky chapter headings

`scripts/split-txt.mjs` automatically recognizes:
- Chinese headings: `第X章`, `第X回`, `第X节`, `序章`, `楔子`, `尾声`, `番外`
- English headings: `Chapter N`, `Part N`, `Prologue`, `Epilogue`
- Markdown headings: `# ...`, `## ...`

If a manuscript uses another style (for example `001 标题` or `【一】`), pass a custom regex to both `preview` and `apply`:

```bash
node <skill-dir>/scripts/split-txt.mjs preview draft.txt --pattern "^\\s*\\d{3}\\s+\\S+"
```

Always check the preview output for:
- **0-word chapters** (usually a volume header immediately followed by Chapter 1 — merge or adjust `--pattern`).
- **Unusually huge chapters** (usually a missed chapter heading inside the body).
- **Encoding issues** (if non-UTF-8 Chinese GBK/GB18030 text looks garbled, help convert a copy to UTF-8 first before splitting — never overwrite the writer's original file).

## 2. Batching strategy for reverse extraction

| Imported chapters | Recommended extraction approach |
| --- | --- |
| 1–10 chapters | Extract in 1–2 passes, review once, save approved files. |
| 11–30 chapters | Work in batches of 5–8 chapters; save confirmed recaps/notes after each batch, then synthesize `outline/reverse-outline.md` at the end. |
| 30+ chapters | Ask the writer whether to extract the **last 10–15 chapters first** (fast start for continuing the book) or work arc-by-arc across multiple sessions. |

## 3. Reverse outline template (`outline/reverse-outline.md`)

Keep already-written history clearly separate from future plans (`outline/story-outline.md`):

```markdown
# Reverse Outline (Already Written)

> Summary of chapters already written in `chapters/`. Future plans belong in `outline/story-outline.md`.

## Coverage
- Imported chapters: Ch 1–15 (approx. 48,000 words)
- Notes extracted through: Ch 15

## Story Arcs So Far
### Opening (Ch 1–5)
- ... (evidence: Ch 1, Ch 4)

### Escalation (Ch 6–15)
- ... (evidence: Ch 8, Ch 14)

## Loose Ends Ready for Future Planning
- Unresolved thread 1 (first planted in Ch 2)
- Unresolved thread 2 (last seen in Ch 13)
```

## 4. Duplicate & existing-book safety

When importing into a book that already has chapters in `chapters/`:
- Use `--skip-duplicates` by default so exact already-imported chapters are never duplicated.
- If a chapter has the same title as an existing chapter but different text, warn the writer explicitly and let them decide whether to skip, import as a new chapter, or compare before deciding.
- Remember to stamp each extracted recap in `notes/recaps.md` with `<!-- unovel:ch=<id> hash=<12-char-sha256-of-trimmed-body> -->` (or run `/unovel-notes` afterward to verify all stamps are current).
