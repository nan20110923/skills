# Flows, Fresh-Chat Guidance, and Plain Language

## 1. Long-form novel flow

```text
Idea / Blank folder
   │
   ▼
/unovel-start     Shape idea (3 directions), synopsis, core characters, world, outline
   │
   ▼
/unovel-plan      Draft chapter briefs for the next 1–5 chapters + check due clues
   │
   ▼  (start a fresh chat for focused drafting)
/unovel-write     Draft chapter into drafts/, revise if needed, finalize into chapters/
   │
   ▼  (start a fresh chat for an unbiased editorial eye)
/unovel-review    Check continuity, character knowledge, brief coverage, and prose habits
   │              → pick issues → apply targeted fixes → optional recheck
   ▼  (start a fresh chat to keep note extraction clean)
/unovel-notes     Extract chapter recap, character status/knowledge, timeline, foreshadowing
   │              → review checklist → save approved updates
   ▼
Back to /unovel-plan (or /unovel-write if next chapter brief is already ready)
```

### Recommended next step by book state (long-form)

| Current book state | Best next step |
| --- | --- |
| No `BOOK.md` yet | `/unovel-start` (fresh book) or `/unovel-import` (bring in an existing draft) |
| `BOOK.md` exists, no outline or next chapter brief | `/unovel-plan` (or `/unovel-write` directly if the writer prefers pantsing) |
| Next chapter brief ready, no draft yet | `/unovel-write` |
| Draft sitting in `drafts/` | `/unovel-review` (check & polish) or `/unovel-write` (revise or finalize into `chapters/`) |
| Official chapter saved, recap missing or outdated | `/unovel-notes` before planning or drafting further ahead |
| Overdue or due foreshadowing clues | Mention them and suggest `/unovel-plan` to weave them into upcoming chapters |
| Ready to share, submit, or back up | Export directly here via `/unovel` |

## 2. Short-story fast track (`format: short`)

Short stories (roughly 3,000–30,000 words) stay light so momentum never stalls:

1. **`/unovel-start`**: Pick `short` format. Capture the core hook, 2–3 main characters, and opening/turn/ending in a few minutes. Skip heavy worldbuilding.
2. **`/unovel-plan`**: Map the whole story onto one concise beat sheet (3–6 scenes) in `outline/story-outline.md`.
3. **`/unovel-write`**: Draft scene by scene or all at once into `drafts/`, keeping one continuous voice, then finalize into `chapters/story.md` (or numbered parts).
4. **`/unovel-review`**: Review the whole piece for pacing, opening hook, emotional payoff, character consistency, and prose polish.
5. **`/unovel` export**: Export clean `.txt` or `.md` for submission or reading.

Skip `/unovel-notes` for short stories unless the story spans many sections and the writer asks to track details. If a short story grows into a full book, upgrade it with `/unovel-start`.

## 3. On-ramps & standalone skills

- **Have an existing draft to keep writing** → `/unovel-import`: splits your TXT/Markdown into chapters (with preview first) and reverse-builds characters, recaps, timeline, open clues, and a reverse outline.
- **Want to learn from a book you admire** → `/unovel-study`: studies structure, pacing, suspense, character arcs, and craft into an abstract takeaway list in `reference/` (never copies original characters or plot).
- **Want a consistent voice or fewer clichés** → `/unovel-style`: extracts editable style notes from sample passages, edits `style/rules.md`, and runs side-by-side A/B trial paragraphs.

## 4. When to suggest a fresh chat (plain-language guidance)

Long chats gradually lose focus and mix drafting with editing. Give simple, practical advice without technical terms:

- **Stay in the same chat** when finishing closely linked steps (e.g., brainstorming and saving your setup in `/unovel-start`, or checking issues and applying chosen fixes inside `/unovel-review`).
- **Start a fresh chat** at natural handoffs:
  - After planning → before drafting a full chapter (`/unovel-write`).
  - After drafting → before reviewing (`/unovel-review`), so the reviewer reads with fresh eyes instead of defending what it just wrote.
  - After finalizing → before updating notes (`/unovel-notes`), so memory extraction stays crisp and accurate.
  - Between writing different chapters, so each chapter gets full attention.

Say it simply: *"To keep the writing sharp, start a fresh chat and run `/unovel-write Chapter 5`."*

## 5. Plain-language vocabulary table

Use the right column when speaking to the writer:

| Avoid saying | Say instead |
| --- | --- |
| Canon | Official chapters / approved story settings |
| Candidate / adoption | Draft / suggestion → finalize / add to settings |
| Baseline / hash / stale index | The chapter was edited after the recap was written |
| Structured task sheet | Chapter brief |
| Dual timeline | When events happened vs. which chapter reveals them |
| Epistemic perspective | What actually happened / who knows / who believes otherwise |
| Anti-AI rules | Prose habits / cliché checklist |
| Git diff / commit / branch | Side-by-side change card / saved backup in `history/` |
| Clear context window | Start a fresh chat |
