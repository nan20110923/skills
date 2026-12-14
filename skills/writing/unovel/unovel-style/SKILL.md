---
name: unovel-style
description: Extract editable style notes from sample passages, customize prose habits to avoid clichés, bind a style note to a book, and run side-by-side A/B trial paragraphs. Use when the user wants to define or mimic a writing voice, extract style from sample text, tweak prose habits, or test a style with a short trial.
disable-model-invocation: true
---

# Voice, prose habits & style trials (`unovel-style`)

Help a writer shape a consistent, natural voice — by extracting editable **style notes** from favorite passages, tuning gentle **prose habits** (`style/rules.md`), and running side-by-side **A/B trial paragraphs** so they can judge a voice with their own eyes.

## Ground rules

- Communicate in the book's language using plain writing terms ("style note", "prose habits", "trial comparison").
- **Evidence-backed & editable**: Every extracted voice rule must quote verbatim text from the provided sample(s) and distinguish **Clear Pattern** from **Tentative Observation**. Never invent traits not present in the sample.
- **No blind whole-book imitation**: Ask for 1–8 focused sample passages (not an entire 500-page novel; for whole-book structural study, hand off to `/unovel-study`).
- **Story & character always win**: Style rules shape expression, never plot facts. Map any sample character names into generic roles or this book's characters so outside names never leak into drafts.
- **Trials stay in `drafts/`**: Style trials never silently edit official chapters in `chapters/`.

## Workflow

Read `BOOK.md` and `style/rules.md` (if inside a book folder), then follow whichever branch the writer wants:

### Branch A: Extract or refine a style note (`style/cards/<name>.md`)

1. **Collect samples**: Ask for 1–8 short passages (pasted text, selected paragraphs from `chapters/`, or excerpts from `reference/`). Ask if there is a specific focus (e.g., "dialogue rhythm" or "restrained emotion").
2. **Analyze 5 concrete dimensions** (see `references/style-guide.md`):
   - Narrative POV & psychic distance
   - Sentence & paragraph rhythm
   - Dialogue texture & subtext
   - Sensory & physical detail
   - Emotional pacing & restraint
   When given multiple samples, separate **shared rules** from **scene-conditional rules** (e.g., quiet conversation vs. tense confrontation). List explicit **coverage limits** (e.g., "no action scenes in samples").
3. **Review rule by rule**: Present numbered rules, each with:
   - Rule instruction (clear, actionable, in the book's language)
   - Applies to (always / specific scene type / specific character voice)
   - Confidence (`Clear Pattern` / `Tentative`)
   - Exact sample quote as evidence
   Let the writer accept, edit, merge, or skip each rule, and optionally pick 1–3 short verbatim lines to keep as explicit drafting examples.
4. **Save & optionally bind**:
   - Ask the writer where to save the style note: **this book only** (`style/cards/<slug>.md`, fully independent) OR **bookshelf shared library** (`../shared/styles/<slug>.md`, reusable across multiple books). Back up any existing card with the same name into `history/` first.
   - If reusing a card from `../shared/styles/`, offer to **copy it into this book's `style/cards/`** (so future edits in another book won't unexpectedly alter this book's voice) or link directly — let the writer choose.
   - Ask if they want to set `style_card: <slug>.md` in `BOOK.md` as this book's default (note: by default it applies to drafting & continuing, and is opt-in for local polish/rewrite).

### Branch B: Tune prose habits (`style/rules.md`)

- Show the current checklist in `style/rules.md` (default 4 gentle habits: avoid hollow summary endings, avoid mechanical repetition, avoid over-explanatory dialogue, trim filler modifiers).
- Let the writer add custom habits, edit wording, or toggle `[x]` / `[ ]` (turning all off is allowed!).
- Back up the prior `style/rules.md` into `history/` before saving changes.

### Branch C: Side-by-side A/B style trial (`drafts/trials/style-trial-<slug>.md`)

1. Pick a short target: either a short passage the writer gives (roughly 1–3 paragraphs) or a brief scene from the current chapter brief / short-story outline.
2. Confirm which style note to test, plus any active scene or character conditions.
3. Generate **two short drafts** (about 300–600 English words or 500–1,000 Chinese characters) using the **exact same plot beats, facts, and settings**:
   - **Version A (With style note)**: applies the confirmed rules + explicit examples from the chosen style note.
   - **Version B (Control — plain)**: omits the style note so the writer can compare clearly.
4. Save both into `drafts/trials/style-trial-<slug>.md` (kept separate from chapter drafts in `drafts/`) and display them cleanly in chat. Ask which version feels closer to what they want, and offer to tweak specific rules if Version A felt too heavy or stiff.

### Next-step handoff

- Happy with the voice? Start a fresh chat and run **`/unovel-write`** to draft with it.
- Want to test how existing chapters stack up against your prose habits? Run **`/unovel-review`**.

## Pitfalls

- Do not dump raw sample analysis or full source excerpts into drafting prompts: keep analysis quotes in the bottom evidence section of `style/cards/<slug>.md`, separate from the concise **Active Rules** section.
- Do not copy sample character names or plot motifs into a style rule.
- Do not turn prose habits into a rigid banned-word blacklist: deliberate repetition and character catchphrases are valid craft.

## Resources

- `references/style-guide.md`: templates for `style/cards/<slug>.md` and `style/rules.md`, 5 analysis lenses, and A/B trial formatting.
