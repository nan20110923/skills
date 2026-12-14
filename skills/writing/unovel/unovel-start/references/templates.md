# Book Setup Templates

Adapt headings and prose cleanly to the book's language (e.g., Chinese headings for Chinese novels, English headings for English novels) while keeping the simple YAML frontmatter keys (`title`, `genre`, `format`, `status`, `language`, `target_words`, `target_chapters`, `style_card`, `updated`) intact so helper scripts work reliably.

## 1. Main character profile (`settings/characters/<slug>.md`)

Keep only **stable traits** here. Changing story events (where they are right now, current injuries, newly learned secrets) belong in `notes/character-status.md`.

```markdown
---
name: Character Name
role: protagonist | antagonist | supporting
aliases: []
---

# Character Name

- **One-line impression**: ...
- **Core desire**: What they want most.
- **Core flaw / blind spot**: What trips them up.
- **Background**: Essential history that shapes how they act.
- **Voice & speech habits**: Tone, sentence rhythm, catchphrases, what they avoid saying.
- **Capabilities & limits**: What they can and cannot do.
- **Key boundaries**: Things this character would never do unless pushed to a breaking point.
```

## 2. World & setting (`settings/world.md`)

Write only the rules that actively shape plot choices or create constraints. Leave blank sections out instead of padding with filler lore.

```markdown
# World & Setting

## Era, Place & Atmosphere
- ...

## Rules That Matter to the Plot
- Rule 1 (and its cost or limitation): ...

## Key Locations
- **Location A**: Atmosphere, who controls it, why it matters.

## Factions & Organizations
- **Faction A**: Goal, resources, internal tension.
```

## 3. Character relationships (`settings/relationships.md`)

```markdown
# Character Relationships

## Character A ↔ Character B
- **Public relationship**: How others see them.
- **Underlying dynamic**: Unspoken tension, debt, trust, or rivalry.
- **What could change it**: Pressure point.
```

## 4. Long-form story outline (`outline/story-outline.md`)

```markdown
# Story Outline

## Central Premise & Conflict
- **Opening situation**: ...
- **Inciting turn**: ...
- **Main opposing force**: ...
- **Ending inclination**: (tentative / open / defined)

## Story Arcs / Volumes

### Arc 1: Title (approx. Ch 1–20)
- **Arc goal**: ...
- **Key turning points**:
  1. ...
  2. ...
- **Arc climax & shift**: What changes permanently by the end of this arc?

### Arc 2: Title (approx. Ch 21–45)
- ...
```

## 5. Short-story outline (`outline/story-outline.md`)

Keep short stories light and focused on momentum, emotional turn, and payoff:

```markdown
# Short Story Outline

- **Core hook**: Why the reader keeps reading from page one.
- **Main cast (2–3 people)**:
  - **Name**: Goal + flaw.
- **Opening**: Normal world + immediate spark.
- **Escalation / midpoint turn**: What complicates everything or shifts understanding.
- **Climax**: The decisive choice or confrontation.
- **Ending & aftertaste**: The final image or emotional note left with the reader.
```
