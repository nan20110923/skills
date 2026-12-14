# Drafting Context Matrix & Formatting Rules

## 1. Context assembly matrix

Load only what the current writing mode needs so attention stays sharp:

| Mode | Always load | Load conditionally | Do NOT load |
| --- | --- | --- | --- |
| **Long-form full chapter** | `BOOK.md`, matching brief in `outline/plans/`, last 1–3 chapters in `chapters/`, `notes/arc-summaries.md` (if present) + recent `notes/recaps.md`, `notes/character-status.md`, `notes/foreshadowing.md`, `style/rules.md`, bound style note | Linked files in `settings/`, `BOOK.md` always-include settings, explicit `reference/` files | Chapters numbered after target, unrelated setting files, `drafts/reviews/` or `drafts/trials/` |
| **Short story** | `BOOK.md`, `outline/story-outline.md`, `settings/` (if present), `style/rules.md`, bound style note, earlier scenes of this story | Explicit `reference/` files | Unrelated books or heavy long-form notes |
| **Continuation** | Current draft/chapter ending, active chapter brief (or short outline), `style/rules.md`, bound style note | Relevant `settings/` and `notes/character-status.md` if new characters enter | Distant early chapters already summarized |
| **Passage rewrite / polish** | Selected passage + 2–3 surrounding paragraphs, writer's instructions, `style/rules.md` | Style note ONLY if writer explicitly opts in; specific setting/note ONLY if checking a fact | Whole book outline, unrelated chapters |
| **Small batch (2–3 chapters)** | Same as Long-form chapter, plus earlier draft(s) produced in this batch under `drafts/` | Linked settings for each chapter | Never merge batch drafts into `chapters/` automatically |

## 2. Official chapter file format

Name numbered chapters with a zero-padded prefix plus the readable title (e.g., `chapters/001-Loomings.md` or `chapters/010-风雪山神庙.md`). Keep the stable internal `id` (`ch-001`, `ch-010`, ...) in frontmatter so recaps and notes never break if the title changes later:

```markdown
---
id: ch-001
chapter: 1
title: Loomings
status: official
updated: 2026-12-14
---

(Pure story prose starts here. Do not repeat YAML metadata or meta-notes inside the body.)
```

For a single-file short story, use `chapters/story.md` with `id: story` and `chapter: 1`.

## 3. Applying a style note (`style/cards/<name>.md` or optional `../shared/styles/<name>.md`)

- Send only the **confirmed rules** and any **author-selected short examples** (typically 1–3 brief snippets) into drafting — do not let raw source-analysis notes or source character names leak into the prose.
- If a rule is tagged with a **scene condition** (e.g., "quiet dialogue", "storm/action") or a **character condition**, apply it only when that scene or bound book character is active.
- Default behavior: active style note applies to **drafting** and **continuing**; for **passage rewrite / polish**, apply only when the writer asks for it.
- Always honor the priority ladder: explicit session instruction > story facts & character voice > chapter brief > style note & prose habits.

## 4. Handling missing or outdated context honestly

If a recent chapter has no recap in `notes/recaps.md` or has been edited since its recap:
- Do NOT pretend an outdated recap is current.
- Tell the writer clearly which chapter's notes are outdated/missing, and either read the relevant short section of that official chapter directly or let them update notes first with `/unovel-notes`.
- When pulling context from `reference/`, explicitly treat it as background inspiration, never as established story facts that override `settings/` or `chapters/`.
