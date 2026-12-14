# Story Notes Templates

Adapt headings and labels cleanly to the book's language. Keep the invisible `<!-- unovel:ch=... hash=... -->` stamp line in `notes/recaps.md` and the table columns in `notes/foreshadowing.md` intact so helper scripts can detect outdated recaps and due clues automatically.

*(Illustrative examples below draw on the public-domain classics Pride and Prejudice and The Count of Monte Cristo.)*

## 1. Chapter recaps (`notes/recaps.md`)

```markdown
# Chapter Recaps

## Chapter 16: Wickham's Account
<!-- unovel:ch=ch-016 hash=a1b2c3d4e5f6 -->
- **Summary**: At the Philipses' supper, George Wickham charms Elizabeth and claims Mr. Darcy cheated him out of a promised living left by the late Mr. Darcy.
- **Established facts**: Wickham served in the militia now stationed at Meryton; he avoids meeting Darcy openly.
- **Open hooks**: Why did Darcy grow visibly pale when passing Wickham on the street, and is Wickham's account truthful?
```

Note: In Markdown viewers (Obsidian, Typora, GitHub), the `<!-- unovel:... -->` stamp is invisible to the reader while allowing `book-tool.mjs` and `check-sync.mjs` to detect chapter edits without Git. Because the stamp tracks the stable `id` (`ch-016`), renaming `016-Wickhams-Account.md` never breaks recap tracking.

## 2. Arc summaries for long serials (`notes/arc-summaries.md`, optional for 30–50+ chapters)

Once a novel grows beyond ~30–50 chapters, condense completed early volumes/arcs here so `/unovel-plan` and `/unovel-write` only need to read `notes/arc-summaries.md` + the latest ~15 chapter recaps:

```markdown
# Completed Arc Summaries

## Arc 1: Marseille & Betrayal (Ch 1–14)
- Young sailor Edmond Dantès is promoted to captain of the Pharaon and engaged to Mercédès, provoking jealousy from Fernand, Danglars, and Caderousse.
- An anonymous denunciation accuses Dantès of carrying a Bonapartist letter; Deputy Prosecutor Villefort burns the letter to protect his own father and secretly imprisons Dantès in the Château d'If.
- **Lasting consequences**: Dantès's father is left unprotected; Villefort's rise depends on keeping Dantès vanished forever.
```

## 3. Character status & knowledge (`notes/character-status.md`)

Separate **what is actually true**, **what this character knows**, and **what this character mistakenly believes**:

```markdown
# Character Current Status

## Elizabeth Bennet
- **Location**: Longbourn, Hertfordshire (as of Ch 16)
- **Physical state**: Healthy
- **Relationships**: Warmly impressed by Mr. Wickham; deeply prejudiced against Mr. Darcy (Ch 16)
- **What she knows**:
  - Wickham and Darcy grew up on the same estate at Pemberley (Ch 16, quote: "...")
- **What she believes (may be wrong)**:
  - Believes Darcy vindictively withheld Wickham's rightful inheritance (Ch 16, quote: "...")

## Story Truths Not Yet Known to Protagonist
- Wickham actually forfeited his claim for cash, squandered it, and later attempted to elope with Darcy's young sister Georgiana for her fortune (Elizabeth does NOT know this until Ch 35).
```

## 4. Story timeline (`notes/timeline.md`)

Use spaced integer `Order` values (`10`, `20`, `30`) so flashbacks discovered later can slot cleanly in between (`5`, `15`). Leave `Order` as `unknown` when timing is unspecified.

```markdown
# Story Timeline

| Order | Story Time | Event | People Involved | Status | Revealed In | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 1815, Feb 24 | The Pharaon sails into Marseille; Dantès is named captain | Edmond Dantès, Morrel, Danglars | happened | Ch 1 | "On the 24th of February, 1815..." |
| 20 | 1815, Feb 27 | Danglars drafts the anonymous denunciation letter in ink; Fernand mails it | Danglars, Fernand, Caderousse | happened | Ch 4 | "Danglars picked up the pen with his left hand..." |
| 30 | 1815, Feb 28 | Dantès is arrested during his betrothal feast | Edmond Dantès, Mercédès | happened | Ch 5 | "In the name of the law..." |
```

## 5. Foreshadowing ledger (`notes/foreshadowing.md`)

Statuses accepted by scripts (English or Chinese):
- `planted` / `已埋下`
- `advanced` / `推进中`
- `partial` / `填了一半`
- `resolved` / `已填坑`
- `abandoned` / `弃坑`

```markdown
# Foreshadowing Ledger

| ID | Clue / Promise | Status | Planted | Target | Notes |
| --- | --- | --- | --- | --- | --- |
| F01 | Captain Leclère's sealed letter from Elba | advanced | Ch 1 | Ch 6..Ch 8 | Triggers Villefort's cover-up |
| F02 | Abbé Faria's hidden treasure on the Isle of Monte Cristo | planted | Ch 18 | Ch 24..Ch 26 | Map clues still incomplete |
```
