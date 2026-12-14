# skills

Personal agent skills, written in English and installable with the
[`skills`](https://github.com/vercel-labs/skills) CLI.

## Skills

| Skill | Description |
| --- | --- |
| [`clx-dev`](skills/engineering/clx-dev/SKILL.md) | Scaffold, build, run, and debug coloX cartridges for ColoPLAY and ColoPLAY V2. |
| [`unovel`](skills/writing/unovel/unovel/SKILL.md) | Writing hub: route novel workflows, inspect books/bookshelves, answer story Q&A, manage chapters/backups, and export manuscripts. |
| [`unovel-start`](skills/writing/unovel/unovel-start/SKILL.md) | Start a new novel or short story workspace, brainstorm directions, and build core settings and outline. |
| [`unovel-plan`](skills/writing/unovel/unovel-plan/SKILL.md) | Build story outlines, structured chapter briefs, or short-story scene beat sheets with context readiness checks. |
| [`unovel-write`](skills/writing/unovel/unovel-write/SKILL.md) | Draft chapters or short stories, continue scenes, rewrite passages, run small batches, and safely finalize drafts. |
| [`unovel-review`](skills/writing/unovel/unovel-review/SKILL.md) | Review drafts or chapters for continuity, character knowledge, brief fulfillment, and prose habits with targeted local fixes. |
| [`unovel-notes`](skills/writing/unovel/unovel-notes/SKILL.md) | Update chapter recaps, character status and knowledge gaps, story timeline, and foreshadowing notes with approval. |
| [`unovel-style`](skills/writing/unovel/unovel-style/SKILL.md) | Extract editable style notes from sample text, customize prose habits, and run side-by-side A/B trial paragraphs. |
| [`unovel-import`](skills/writing/unovel/unovel-import/SKILL.md) | Import an author's existing TXT/Markdown draft with chapter split preview and reverse-extract story notes. |
| [`unovel-study`](skills/writing/unovel/unovel-study/SKILL.md) | Study an external reference book for structure, pacing, suspense, and craft without copying original plot or characters. |

## Install

Install the skills with:

```bash
# Every skill, every agent the CLI detects
npx skills add nan20110923/skills -a '*'

# One agent
npx skills add nan20110923/skills -a opencode
npx skills add nan20110923/skills -a claude-code

# A single skill
npx skills add nan20110923/skills --skill clx-dev -a opencode

# See what the repository contains without installing
npx skills add nan20110923/skills --list
```

Skills install into the current project by default. Add `-g` for a global
install, and `--copy` if symlinks are not supported on your machine. See the
[CLI reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)
for all options.

## Layout

```text
.
├── skills/
│   └── <category>/
│       ├── <skill-name>/
│       │   └── SKILL.md
│       └── <subcategory>/
│           └── <skill-name>/
│               └── SKILL.md
├── templates/
│   └── SKILL.md.template
└── scripts/
    └── validate.mjs
```

The tree shows both supported layouts: `skills/<category>/<skill-name>/` and
`skills/<category>/<subcategory>/<skill-name>/`. Categories exist to make skills
easy to find, so they are created when the first skill in them lands. Suggested
categories: `engineering/`, `design/`, `writing/`, `ops/`.

## Adding a skill

1. Copy `templates/SKILL.md.template` to
   `skills/<category>/<skill-name>/SKILL.md`.
2. Fill in the frontmatter. `name` must match the directory name.
3. Write the body: what the skill produces, when to use it, and the exact steps.
4. Put long references and scripts next to `SKILL.md`, not inside it.
5. Run `npm run validate`.
6. Commit and push.

The full authoring rules live in [`AGENTS.md`](AGENTS.md).

## Validation

```bash
npm run validate
```

The validator has no dependencies and requires Node.js 22 or later. It checks
frontmatter, naming, directory depth, referenced files, and accidental secrets.
CI runs the same command and smoke-tests skill discovery once at least one skill
exists.

## License

[MIT](LICENSE)
