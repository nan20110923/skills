#!/usr/bin/env node
/**
 * Deterministic book & bookshelf management CLI for unovel.
 * Supports titled chapter files (001-Title.md), legacy ch-001.md, and single-file story.md.
 * Zero external dependencies. Requires Node.js 22+.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, cp, mkdir, readdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const CJK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;
const WORD_RE = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

function normalizeText(text) {
  return text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
}

function hashBody(body) {
  return createHash("sha256").update(normalizeText(body).trim(), "utf8").digest("hex").slice(0, 12);
}

function countWords(text) {
  const clean = normalizeText(text);
  const cjk = (clean.match(CJK_RE) || []).length;
  const withoutCjk = clean.replace(CJK_RE, " ");
  const latin = (withoutCjk.match(WORD_RE) || []).length;
  return cjk + latin;
}

function parseFrontmatter(raw) {
  const text = normalizeText(raw);
  if (!text.startsWith("---\n")) {
    return { meta: {}, body: text, hasFrontmatter: false };
  }
  const lines = text.split("\n");
  let end = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---") {
      end = i;
      break;
    }
  }
  if (end === -1) {
    return { meta: {}, body: text, hasFrontmatter: false };
  }
  const meta = {};
  for (const line of lines.slice(1, end)) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    const key = match[1];
    let val = match[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      try {
        val = val.startsWith('"') ? JSON.parse(val) : val.slice(1, -1);
      } catch {
        val = val.slice(1, -1);
      }
    }
    if (val === "null" || val === "~") val = null;
    else if (val === "true") val = true;
    else if (val === "false") val = false;
    else if (/^-?\d+$/.test(val)) val = Number(val);
    meta[key] = val;
  }
  return { meta, body: lines.slice(end + 1).join("\n"), hasFrontmatter: true };
}

function serializeFrontmatter(meta, body) {
  const lines = ["---"];
  for (const [key, value] of Object.entries(meta)) {
    if (value === undefined) continue;
    if (value === null) {
      lines.push(`${key}: null`);
    } else if (typeof value === "number" || typeof value === "boolean") {
      lines.push(`${key}: ${value}`);
    } else {
      const str = String(value);
      const needsQuote = str === "" || /[:#\[\]{}&*!|>'"%@`\n]/.test(str) || /^\s|\s$/.test(str);
      lines.push(`${key}: ${needsQuote ? JSON.stringify(str) : str}`);
    }
  }
  lines.push("---", "");
  return `${lines.join("\n")}${body.replace(/^\n+/, "")}`;
}

function padChapter(num) {
  return String(num).padStart(3, "0");
}

function timestampSlug(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function slugify(name, maxLen = 48) {
  const cleaned = String(name || "book")
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return (cleaned || "book").slice(0, maxLen).replace(/-$/, "");
}

function chapterTitleSlug(title) {
  const raw = String(title || "").trim();
  const stripped = raw
    .replace(/^第[一二三四五六七八九十百千万零〇两\d]+[章节回卷集部篇][\s:：、.\-—]+/, "")
    .replace(/^chapter\s+[0-9ivxlcdm]+[\s:：.\-—]+/i, "")
    .trim();
  return slugify(stripped || raw, 40);
}

function formatChapterFilename(num, title) {
  const slug = chapterTitleSlug(title);
  return slug ? `${padChapter(num)}-${slug}.md` : `${padChapter(num)}.md`;
}

function parseChapterFilename(filename) {
  if (filename.toLowerCase() === "story.md") {
    return { isNumbered: false, isStory: true, number: 1 };
  }
  let m = filename.match(/^(\d+)(?:-(.+))?\.md$/i);
  if (m) return { isNumbered: true, isStory: false, number: Number(m[1]), titlePart: m[2] || "" };
  m = filename.match(/^ch-(\d+)(?:-(.+))?\.md$/i);
  if (m) return { isNumbered: true, isStory: false, number: Number(m[1]), titlePart: m[2] || "" };
  return { isNumbered: false, isStory: false, number: null };
}

async function listMarkdownFiles(dir) {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(".md") && !e.name.startsWith("."))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}

function findBookRoot(startDir) {
  let cur = path.resolve(startDir);
  while (true) {
    if (existsSync(path.join(cur, "BOOK.md"))) return cur;
    const parent = path.dirname(cur);
    if (parent === cur) return null;
    cur = parent;
  }
}

async function discoverBooks(baseDir) {
  const resolved = path.resolve(baseDir);
  if (existsSync(path.join(resolved, "BOOK.md"))) {
    return { mode: "single", books: [resolved], shared: null };
  }
  const books = [];
  let shared = null;
  if (existsSync(resolved)) {
    const entries = await readdir(resolved, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
      if (entry.name === "shared") {
        const sharedDir = path.join(resolved, "shared");
        const styles = await listMarkdownFiles(path.join(sharedDir, "styles"));
        const refs = await listMarkdownFiles(path.join(sharedDir, "reference"));
        shared = { dir: sharedDir, styleCount: styles.length, referenceCount: refs.length };
        continue;
      }
      const candidate = path.join(resolved, entry.name);
      if (existsSync(path.join(candidate, "BOOK.md"))) {
        books.push(candidate);
      }
    }
  }
  books.sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  return { mode: "bookshelf", books, shared };
}

async function loadChapters(bookDir) {
  const chaptersDir = path.join(bookDir, "chapters");
  const files = await listMarkdownFiles(chaptersDir);
  const chapters = [];
  let fallbackIndex = 1;
  for (const filename of files) {
    const fullPath = path.join(chaptersDir, filename);
    const raw = await readFile(fullPath, "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const parsedName = parseChapterFilename(filename);
    const number =
      typeof meta.chapter === "number"
        ? meta.chapter
        : parsedName.number !== null
          ? parsedName.number
          : fallbackIndex;
    fallbackIndex += 1;
    const id = String(meta.id || (parsedName.isStory ? "story" : `ch-${padChapter(number)}`));
    const headingMatch = body.match(/^#\s+(.+)$/m);
    const title = String(
      meta.title || (headingMatch ? headingMatch[1].trim() : parsedName.titlePart || id),
    );
    const words = countWords(body);
    chapters.push({
      id,
      number,
      isNumbered: parsedName.isNumbered,
      isStory: parsedName.isStory,
      title,
      filename,
      relPath: path.join("chapters", filename),
      fullPath,
      words,
      hash: hashBody(body),
      updated: meta.updated ? String(meta.updated) : null,
      meta,
      body,
    });
  }
  chapters.sort((a, b) => a.number - b.number || a.filename.localeCompare(b.filename, "en", { numeric: true }));
  return chapters;
}

async function findMatchingPlan(bookDir, ch) {
  const plansDir = path.join(bookDir, "outline", "plans");
  const files = await listMarkdownFiles(plansDir);
  for (const name of files) {
    const full = path.join(plansDir, name);
    const raw = await readFile(full, "utf8");
    const { meta } = parseFrontmatter(raw);
    if (meta.id && String(meta.id) === ch.id) return { filename: name, fullPath: full };
    const parsed = parseChapterFilename(name);
    if (parsed.isNumbered && parsed.number === ch.number) return { filename: name, fullPath: full };
  }
  return null;
}

async function parseRecapMarkers(bookDir) {
  const recapsPath = path.join(bookDir, "notes", "recaps.md");
  if (!existsSync(recapsPath)) return new Map();
  const raw = await readFile(recapsPath, "utf8");
  const map = new Map();
  const re = /<!--\s*unovel:ch=([^\s]+)\s+hash=([a-f0-9]+)\s*-->/gi;
  for (const match of raw.matchAll(re)) {
    map.set(match[1], match[2].toLowerCase());
  }
  return map;
}

function normalizeForeshadowStatus(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (["planted", "已埋下", "埋设", "open"].includes(s)) return "planted";
  if (["advanced", "推进中", "推进"].includes(s)) return "advanced";
  if (["partial", "填了一半", "部分回收"].includes(s)) return "partial";
  if (["resolved", "已填坑", "已回收", "回收", "done"].includes(s)) return "resolved";
  if (["abandoned", "弃坑", "已放弃", "放弃"].includes(s)) return "abandoned";
  return s || "planted";
}

function parseTargetRange(raw) {
  const text = String(raw || "").trim();
  if (!text || text === "-" || text === "—" || /^none|待定|未定$/i.test(text)) {
    return { start: null, end: null };
  }
  const nums = [...text.matchAll(/\d+/g)].map((m) => Number(m[0]));
  if (nums.length === 0) return { start: null, end: null };
  if (nums.length === 1) return { start: nums[0], end: nums[0] };
  return { start: Math.min(nums[0], nums[1]), end: Math.max(nums[0], nums[1]) };
}

async function parseForeshadowing(bookDir, highestChapter) {
  const filePath = path.join(bookDir, "notes", "foreshadowing.md");
  if (!existsSync(filePath)) return [];
  const raw = normalizeText(await readFile(filePath, "utf8"));
  const items = [];
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|") || !trimmed.endsWith("|")) continue;
    const cells = trimmed
      .slice(1, -1)
      .split("|")
      .map((c) => c.trim());
    if (cells.length < 5) continue;
    if (/^[-:\s]+$/.test(cells[0])) continue;
    if (/^(id|编号)$/i.test(cells[0])) continue;
    const [id, title, statusRaw, planted, target, notes = ""] = cells;
    if (!id || !title) continue;
    const status = normalizeForeshadowStatus(statusRaw);
    const { start, end } = parseTargetRange(target);
    let reminder = "none";
    if (!["resolved", "abandoned"].includes(status) && start !== null && highestChapter > 0) {
      if (highestChapter > end) reminder = "overdue";
      else if (highestChapter >= start) reminder = "due";
      else if (start - highestChapter <= 2) reminder = "upcoming";
    }
    items.push({ id, title, status, planted, target, targetStart: start, targetEnd: end, reminder, notes });
  }
  return items;
}

async function inspectBook(bookDir) {
  const bookMdPath = path.join(bookDir, "BOOK.md");
  const rawBook = await readFile(bookMdPath, "utf8");
  const { meta } = parseFrontmatter(rawBook);
  const chapters = await loadChapters(bookDir);
  const totalWords = chapters.reduce((sum, ch) => sum + ch.words, 0);
  const highestChapter = chapters.length > 0 ? chapters[chapters.length - 1].number : 0;

  const recapMap = await parseRecapMarkers(bookDir);
  const staleRecaps = [];
  const missingRecaps = [];
  for (const ch of chapters) {
    const stem = ch.filename.replace(/\.md$/i, "");
    const savedHash = recapMap.get(ch.id) || recapMap.get(`ch-${padChapter(ch.number)}`) || recapMap.get(stem);
    if (!savedHash) missingRecaps.push({ id: ch.id, chapter: ch.number, title: ch.title });
    else if (savedHash !== ch.hash) staleRecaps.push({ id: ch.id, chapter: ch.number, title: ch.title });
  }

  const plans = await listMarkdownFiles(path.join(bookDir, "outline", "plans"));
  const rootDraftFiles = await listMarkdownFiles(path.join(bookDir, "drafts"));
  const chapterDrafts = rootDraftFiles.filter((f) => !/^review-|^style-trial-/i.test(f));
  const legacyReviews = rootDraftFiles.filter((f) => /^review-/i.test(f));
  const legacyTrials = rootDraftFiles.filter((f) => /^style-trial-/i.test(f));
  const reviewReports = [...(await listMarkdownFiles(path.join(bookDir, "drafts", "reviews"))), ...legacyReviews];
  const styleTrials = [...(await listMarkdownFiles(path.join(bookDir, "drafts", "trials"))), ...legacyTrials];

  const historyFiles = await listMarkdownFiles(path.join(bookDir, "history"));
  const styleCards = await listMarkdownFiles(path.join(bookDir, "style", "cards"));
  const hasArcSummaries = existsSync(path.join(bookDir, "notes", "arc-summaries.md"));
  const foreshadowing = await parseForeshadowing(bookDir, highestChapter);

  const bookStat = await stat(bookMdPath);
  let latestMtime = bookStat.mtimeMs;
  for (const ch of chapters) {
    const s = await stat(ch.fullPath);
    if (s.mtimeMs > latestMtime) latestMtime = s.mtimeMs;
  }

  return {
    dir: bookDir,
    name: path.basename(bookDir),
    title: String(meta.title || path.basename(bookDir)),
    genre: String(meta.genre || ""),
    format: String(meta.format || "long"),
    status: String(meta.status || "active"),
    language: String(meta.language || ""),
    targetWords: typeof meta.target_words === "number" ? meta.target_words : null,
    targetChapters: typeof meta.target_chapters === "number" ? meta.target_chapters : null,
    styleCard: String(meta.style_card || ""),
    lastModified: new Date(latestMtime).toISOString().slice(0, 16).replace("T", " "),
    chapterCount: chapters.length,
    highestChapter,
    totalWords,
    chapters: chapters.map((c) => ({
      id: c.id,
      chapter: c.number,
      title: c.title,
      filename: c.filename,
      words: c.words,
      hash: c.hash,
    })),
    plans,
    drafts: chapterDrafts,
    reviewReports,
    styleTrials,
    historyCount: historyFiles.length,
    styleCards,
    hasArcSummaries,
    suggestArcSummaries: String(meta.format || "long") === "long" && chapters.length >= 40 && !hasArcSummaries,
    staleRecaps,
    missingRecaps,
    foreshadowing: {
      total: foreshadowing.length,
      open: foreshadowing.filter((f) => !["resolved", "abandoned"].includes(f.status)).length,
      overdue: foreshadowing.filter((f) => f.reminder === "overdue"),
      due: foreshadowing.filter((f) => f.reminder === "due"),
      upcoming: foreshadowing.filter((f) => f.reminder === "upcoming"),
    },
  };
}

function formatSingleReport(info) {
  const lines = [];
  lines.push(`Book: ${info.title} (${info.format}, ${info.status})`);
  lines.push(`Folder: ${info.dir}`);
  if (info.genre) lines.push(`Genre: ${info.genre}`);
  if (info.styleCard) lines.push(`Style Note: ${info.styleCard}`);
  const wordGoal = info.targetWords ? ` / ${info.targetWords.toLocaleString()}` : "";
  const chGoal = info.targetChapters ? ` / ${info.targetChapters}` : "";
  lines.push(`Progress: ${info.chapterCount}${chGoal} chapter(s), ${info.totalWords.toLocaleString()}${wordGoal} words`);
  lines.push(`Last updated: ${info.lastModified}`);
  lines.push(
    `Plans: ${info.plans.length} | Chapter drafts waiting: ${info.drafts.length} | Review reports: ${info.reviewReports.length} | Style trials: ${info.styleTrials.length} | Backups: ${info.historyCount}`,
  );

  if (info.drafts.length > 0) {
    lines.push(`\nChapter drafts waiting in drafts/: ${info.drafts.join(", ")}`);
  }

  if (info.format === "long") {
    if (info.staleRecaps.length > 0) {
      lines.push(
        `\nOutdated recaps (chapter edited since recap): ${info.staleRecaps
          .map((c) => `Ch ${c.chapter} (${c.title})`)
          .join(", ")}`,
      );
    }
    if (info.missingRecaps.length > 0) {
      lines.push(
        `Missing recaps: ${info.missingRecaps.map((c) => `Ch ${c.chapter} (${c.title})`).join(", ")}`,
      );
    }
    if (info.suggestArcSummaries) {
      lines.push(
        `Tip: This book has ${info.chapterCount} chapters. Consider summarizing earlier arcs in notes/arc-summaries.md to keep future sessions fast and focused.`,
      );
    }
    if (info.foreshadowing.overdue.length > 0) {
      lines.push(
        `\nOverdue foreshadowing:\n${info.foreshadowing.overdue
          .map((f) => `  - [${f.id}] ${f.title} (target: ${f.target}, status: ${f.status})`)
          .join("\n")}`,
      );
    }
    if (info.foreshadowing.due.length > 0) {
      lines.push(
        `Due now:\n${info.foreshadowing.due
          .map((f) => `  - [${f.id}] ${f.title} (target: ${f.target}, status: ${f.status})`)
          .join("\n")}`,
      );
    }
    if (info.foreshadowing.upcoming.length > 0) {
      lines.push(
        `Coming up soon:\n${info.foreshadowing.upcoming
          .map((f) => `  - [${f.id}] ${f.title} (target: ${f.target}, status: ${f.status})`)
          .join("\n")}`,
      );
    }
  }
  return lines.join("\n");
}

async function backupFile(bookDir, targetPath) {
  const absTarget = path.resolve(bookDir, targetPath);
  if (!existsSync(absTarget)) return null;
  const rel = path.relative(bookDir, absTarget).split(path.sep).join("__");
  const base = rel.replace(/\.md$/i, "");
  const historyDir = path.join(bookDir, "history");
  await mkdir(historyDir, { recursive: true });
  const stamp = timestampSlug();
  let candidate = path.join(historyDir, `${base}.${stamp}.md`);
  let seq = 1;
  while (existsSync(candidate)) {
    candidate = path.join(historyDir, `${base}.${stamp}-${seq}.md`);
    seq += 1;
  }
  await copyFile(absTarget, candidate);
  return candidate;
}

function parseBackupRelPath(backupName) {
  const match = backupName.match(/^(.+)\.(\d{8}-\d{6}(?:-\d+)?)\.md$/);
  if (!match) return null;
  const encoded = match[1];
  const stamp = match[2];
  const relPath = `${encoded.split("__").join(path.sep)}.md`;
  return { relPath, stamp };
}

async function scanNoteMentions(bookDir, movedNumbers) {
  const notesDir = path.join(bookDir, "notes");
  if (!existsSync(notesDir) || movedNumbers.length === 0) return [];
  const files = await listMarkdownFiles(notesDir);
  const warnings = [];
  for (const name of files) {
    const raw = await readFile(path.join(notesDir, name), "utf8");
    const matched = [];
    for (const num of movedNumbers) {
      const padded = padChapter(num);
      const patterns = [
        new RegExp(`\\bch-0*${num}\\b`, "i"),
        new RegExp(`\\b${padded}-`),
        new RegExp(`第\\s*${num}\\s*章`),
        new RegExp(`\\bchapter\\s+${num}\\b`, "i"),
      ];
      if (patterns.some((re) => re.test(raw))) matched.push(num);
    }
    if (matched.length > 0) {
      warnings.push(`notes/${name} references chapter(s): ${matched.join(", ")}`);
    }
  }
  return warnings;
}

async function cmdStatus(args) {
  const jsonMode = args.includes("--json");
  const pos = args.filter((a) => !a.startsWith("--"));
  const targetDir = pos[0] || process.cwd();
  const discovery = await discoverBooks(targetDir);

  if (discovery.books.length === 0) {
    const payload = { mode: "empty", dir: path.resolve(targetDir), books: [], shared: discovery.shared };
    if (jsonMode) {
      console.log(JSON.stringify(payload, null, 2));
    } else {
      console.log(`No BOOK.md found in ${path.resolve(targetDir)} or its direct subfolders.`);
      if (discovery.shared) {
        console.log(
          `Shared library found at shared/ (${discovery.shared.styleCount} style note(s), ${discovery.shared.referenceCount} reference note(s)).`,
        );
      }
    }
    return;
  }

  const infos = [];
  for (const b of discovery.books) {
    infos.push(await inspectBook(b));
  }

  if (jsonMode) {
    console.log(JSON.stringify({ mode: discovery.mode, books: infos, shared: discovery.shared }, null, 2));
    return;
  }

  if (discovery.mode === "single") {
    console.log(formatSingleReport(infos[0]));
  } else {
    console.log(`Bookshelf (${infos.length} books in ${path.resolve(targetDir)}):\n`);
    for (const info of infos) {
      const flags = [];
      if (info.drafts.length > 0) flags.push(`${info.drafts.length} draft(s)`);
      if (info.staleRecaps.length > 0) flags.push(`${info.staleRecaps.length} outdated recap(s)`);
      const alertCount = info.foreshadowing.overdue.length + info.foreshadowing.due.length;
      if (alertCount > 0) flags.push(`${alertCount} foreshadowing due`);
      const suffix = flags.length > 0 ? ` — ${flags.join(", ")}` : "";
      console.log(
        `- [${info.status}] ${info.title} (${info.name}/) | ${info.format} | ${info.chapterCount} ch, ${info.totalWords.toLocaleString()} words | updated ${info.lastModified}${suffix}`,
      );
    }
    if (discovery.shared) {
      console.log(
        `\nShared library (shared/): ${discovery.shared.styleCount} style note(s), ${discovery.shared.referenceCount} reference note(s)`,
      );
    }
  }
}

function getFlag(args, name) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return null;
  return args[idx + 1];
}

function resolveBookDir(args) {
  const explicit = getFlag(args, "--root");
  if (explicit) {
    const resolved = path.resolve(explicit);
    if (!existsSync(path.join(resolved, "BOOK.md"))) {
      throw new Error(`No BOOK.md found at ${resolved}`);
    }
    return resolved;
  }
  const found = findBookRoot(process.cwd());
  if (!found) {
    throw new Error("Could not find BOOK.md in the current directory or its parents. Pass --root <book-dir>.");
  }
  return found;
}

async function cmdBackup(args) {
  const bookDir = resolveBookDir(args);
  const pos = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--root") {
      i += 1;
      continue;
    }
    pos.push(args[i]);
  }
  if (!pos[0]) throw new Error("Usage: book-tool.mjs backup <file> [--root <book-dir>]");
  const saved = await backupFile(bookDir, pos[0]);
  if (!saved) {
    console.log(`No existing file to back up at ${pos[0]}.`);
  } else {
    console.log(`Backed up to ${path.relative(bookDir, saved)}`);
  }
}

async function cmdHistory(args) {
  const sub = args[0];
  const rest = args.slice(1);
  const bookDir = resolveBookDir(rest);
  const historyDir = path.join(bookDir, "history");

  if (sub === "list") {
    const pos = [];
    for (let i = 0; i < rest.length; i += 1) {
      if (rest[i] === "--root") {
        i += 1;
        continue;
      }
      pos.push(rest[i]);
    }
    const filter = pos[0] ? pos[0].toLowerCase() : "";
    const files = (await listMarkdownFiles(historyDir)).reverse();
    const matched = filter ? files.filter((f) => f.toLowerCase().includes(filter)) : files;
    if (matched.length === 0) {
      console.log("No backups found in history/.");
      return;
    }
    for (const f of matched) {
      const parsed = parseBackupRelPath(f);
      const s = await stat(path.join(historyDir, f));
      const label = parsed ? `${parsed.relPath} @ ${parsed.stamp}` : f;
      console.log(`- history/${f}  (${label}, ${s.size} bytes)`);
    }
    return;
  }

  if (sub === "restore") {
    const targetOverride = getFlag(rest, "--to");
    const pos = [];
    for (let i = 0; i < rest.length; i += 1) {
      if (rest[i] === "--root" || rest[i] === "--to") {
        i += 1;
        continue;
      }
      pos.push(rest[i]);
    }
    if (!pos[0]) throw new Error("Usage: book-tool.mjs history restore <backup-path> [--to <relpath>] [--root <dir>]");
    const backupAbs = existsSync(path.resolve(bookDir, pos[0]))
      ? path.resolve(bookDir, pos[0])
      : path.join(historyDir, path.basename(pos[0]));
    if (!existsSync(backupAbs)) throw new Error(`Backup file not found: ${pos[0]}`);
    const parsed = parseBackupRelPath(path.basename(backupAbs));
    const destRel = targetOverride || (parsed ? parsed.relPath : null);
    if (!destRel) {
      throw new Error("Could not infer destination path from backup name. Pass --to <relative-path>.");
    }
    const destAbs = path.resolve(bookDir, destRel);
    const prevBackup = await backupFile(bookDir, destAbs);
    await mkdir(path.dirname(destAbs), { recursive: true });
    await copyFile(backupAbs, destAbs);
    if (prevBackup) {
      console.log(`Saved current version to ${path.relative(bookDir, prevBackup)}`);
    }
    console.log(`Restored ${destRel} from history/${path.basename(backupAbs)}`);
    return;
  }

  throw new Error("Usage: book-tool.mjs history <list|restore> ...");
}

async function cmdChapter(args) {
  const sub = args[0];
  const rest = args.slice(1);
  const bookDir = resolveBookDir(rest);

  if (sub === "list") {
    const chapters = await loadChapters(bookDir);
    if (chapters.length === 0) {
      console.log("No official chapters yet in chapters/.");
      return;
    }
    for (const ch of chapters) {
      console.log(`${padChapter(ch.number)} | ${ch.filename} (id=${ch.id}) | ${ch.title} | ${ch.words.toLocaleString()} words`);
    }
    return;
  }

  if (sub === "rename") {
    const pos = [];
    for (let i = 0; i < rest.length; i += 1) {
      if (rest[i] === "--root") {
        i += 1;
        continue;
      }
      pos.push(rest[i]);
    }
    const num = Number(pos[0]);
    const newTitle = pos.slice(1).join(" ").trim();
    if (!Number.isInteger(num) || !newTitle) {
      throw new Error("Usage: book-tool.mjs chapter rename <chapter-number> <new-title> [--root <dir>]");
    }
    const chapters = await loadChapters(bookDir);
    const target = chapters.find((c) => c.number === num);
    if (!target) throw new Error(`Chapter ${num} not found.`);
    await backupFile(bookDir, target.fullPath);

    const nextMeta = {
      ...target.meta,
      id: target.id,
      chapter: target.number,
      title: newTitle,
      status: target.meta.status || "official",
      updated: todayISO(),
    };
    const nextFileName = target.isStory ? target.filename : formatChapterFilename(target.number, newTitle);
    const nextPath = path.join(bookDir, "chapters", nextFileName);
    await writeFile(nextPath, serializeFrontmatter(nextMeta, target.body), "utf8");
    if (nextPath !== target.fullPath && existsSync(target.fullPath)) {
      await unlink(target.fullPath);
    }

    const plan = await findMatchingPlan(bookDir, target);
    if (plan) {
      await backupFile(bookDir, plan.fullPath);
      const pRaw = await readFile(plan.fullPath, "utf8");
      const pParsed = parseFrontmatter(pRaw);
      const pMeta = { ...pParsed.meta, id: pParsed.meta.id || target.id, chapter: target.number, title: newTitle, updated: todayISO() };
      const nextPlanPath = path.join(bookDir, "outline", "plans", nextFileName);
      await writeFile(nextPlanPath, serializeFrontmatter(pMeta, pParsed.body), "utf8");
      if (nextPlanPath !== plan.fullPath && existsSync(plan.fullPath)) {
        await unlink(plan.fullPath);
      }
    }
    console.log(`Renamed Chapter ${num} to "${newTitle}" (chapters/${nextFileName}). Previous version backed up in history/.`);
    return;
  }

  if (sub === "reorder") {
    const pos = [];
    for (let i = 0; i < rest.length; i += 1) {
      if (rest[i] === "--root") {
        i += 1;
        continue;
      }
      pos.push(rest[i]);
    }
    if (!pos[0]) throw new Error("Usage: book-tool.mjs chapter reorder <comma-separated-old-numbers> [--root <dir>]");
    const order = pos[0].split(",").map((s) => Number(s.trim()));
    const chapters = await loadChapters(bookDir);
    const numbered = chapters.filter((c) => c.isNumbered);
    if (order.length !== numbered.length) {
      throw new Error(`Expected ${numbered.length} chapter numbers, got ${order.length}.`);
    }
    const byNum = new Map(numbered.map((c) => [c.number, c]));
    const seen = new Set();
    for (const n of order) {
      if (!byNum.has(n) || seen.has(n)) {
        throw new Error(`Invalid reorder list: must contain each existing chapter number once (${numbered.map((c) => c.number).join(",")}).`);
      }
      seen.add(n);
    }

    const chaptersDir = path.join(bookDir, "chapters");
    const plansDir = path.join(bookDir, "outline", "plans");
    const movedOldNums = [];
    const staged = [];

    for (let i = 0; i < order.length; i += 1) {
      const oldNum = order[i];
      const newNum = i + 1;
      const ch = byNum.get(oldNum);
      if (oldNum !== newNum) movedOldNums.push(oldNum);
      await backupFile(bookDir, ch.fullPath);
      const tmpChapter = path.join(chaptersDir, `.tmp-reorder-${i}-${ch.id}.md`);
      await rename(ch.fullPath, tmpChapter);

      const plan = await findMatchingPlan(bookDir, ch);
      let tmpPlan = null;
      if (plan) {
        await backupFile(bookDir, plan.fullPath);
        tmpPlan = path.join(plansDir, `.tmp-reorder-${i}-${ch.id}.md`);
        await rename(plan.fullPath, tmpPlan);
      }
      staged.push({ ch, newNum, tmpChapter, tmpPlan });
    }

    for (const item of staged) {
      const destName = formatChapterFilename(item.newNum, item.ch.title);
      const destChapter = path.join(chaptersDir, destName);
      const nextMeta = {
        ...item.ch.meta,
        id: item.ch.id,
        chapter: item.newNum,
        title: item.ch.title,
        status: item.ch.meta.status || "official",
        updated: todayISO(),
      };
      await writeFile(item.tmpChapter, serializeFrontmatter(nextMeta, item.ch.body), "utf8");
      await rename(item.tmpChapter, destChapter);

      if (item.tmpPlan) {
        const destPlan = path.join(plansDir, destName);
        const pRaw = await readFile(item.tmpPlan, "utf8");
        const pParsed = parseFrontmatter(pRaw);
        const pMeta = { ...pParsed.meta, id: pParsed.meta.id || item.ch.id, chapter: item.newNum, title: item.ch.title, updated: todayISO() };
        await writeFile(item.tmpPlan, serializeFrontmatter(pMeta, pParsed.body), "utf8");
        await rename(item.tmpPlan, destPlan);
      }
    }

    console.log(`Reordered ${staged.length} chapters. Backups saved in history/.`);
    const warnings = await scanNoteMentions(bookDir, movedOldNums);
    if (warnings.length > 0) {
      console.log("Notes to double-check after reordering:");
      for (const w of warnings) console.log(`  - ${w}`);
    }
    return;
  }

  if (sub === "insert") {
    const pos = [];
    for (let i = 0; i < rest.length; i += 1) {
      if (rest[i] === "--root") {
        i += 1;
        continue;
      }
      pos.push(rest[i]);
    }
    const atNum = Number(pos[0]);
    const title = pos.slice(1).join(" ").trim() || `Chapter ${atNum}`;
    const chapters = await loadChapters(bookDir);
    const numbered = chapters.filter((c) => c.isNumbered);
    if (!Number.isInteger(atNum) || atNum < 1 || atNum > numbered.length + 1) {
      throw new Error(`Insert position must be between 1 and ${numbered.length + 1}.`);
    }

    const chaptersDir = path.join(bookDir, "chapters");
    const plansDir = path.join(bookDir, "outline", "plans");
    await mkdir(chaptersDir, { recursive: true });
    const toShift = numbered.filter((c) => c.number >= atNum).sort((a, b) => b.number - a.number);
    const movedNums = toShift.map((c) => c.number);

    for (const ch of toShift) {
      const nextNum = ch.number + 1;
      const nextName = formatChapterFilename(nextNum, ch.title);
      const nextPath = path.join(chaptersDir, nextName);
      await backupFile(bookDir, ch.fullPath);
      const nextMeta = { ...ch.meta, id: ch.id, chapter: nextNum, title: ch.title, status: ch.meta.status || "official", updated: todayISO() };
      await writeFile(nextPath, serializeFrontmatter(nextMeta, ch.body), "utf8");
      if (nextPath !== ch.fullPath && existsSync(ch.fullPath)) {
        await unlink(ch.fullPath);
      }

      const plan = await findMatchingPlan(bookDir, ch);
      if (plan) {
        await backupFile(bookDir, plan.fullPath);
        const pRaw = await readFile(plan.fullPath, "utf8");
        const pParsed = parseFrontmatter(pRaw);
        const pMeta = { ...pParsed.meta, id: pParsed.meta.id || ch.id, chapter: nextNum, title: ch.title, updated: todayISO() };
        const nextPlanPath = path.join(plansDir, nextName);
        await writeFile(nextPlanPath, serializeFrontmatter(pMeta, pParsed.body), "utf8");
        if (nextPlanPath !== plan.fullPath && existsSync(plan.fullPath)) {
          await unlink(plan.fullPath);
        }
      }
    }

    const existingIds = new Set(chapters.map((c) => c.id));
    let newIdNum = numbered.length + 1;
    while (existingIds.has(`ch-${padChapter(newIdNum)}`)) newIdNum += 1;
    const newId = `ch-${padChapter(newIdNum)}`;
    const newFileName = formatChapterFilename(atNum, title);
    const newFile = path.join(chaptersDir, newFileName);
    const stubMeta = { id: newId, chapter: atNum, title, status: "official", updated: todayISO() };
    await writeFile(newFile, serializeFrontmatter(stubMeta, "\n"), "utf8");

    console.log(`Inserted Chapter ${atNum} ("${title}") at chapters/${newFileName} (id=${newId}).`);
    const warnings = await scanNoteMentions(bookDir, movedNums);
    if (warnings.length > 0) {
      console.log("Notes to double-check after inserting:");
      for (const w of warnings) console.log(`  - ${w}`);
    }
    return;
  }

  throw new Error("Usage: book-tool.mjs chapter <list|rename|reorder|insert> ...");
}

async function cmdArchive(args, targetStatus) {
  const bookDir = resolveBookDir(args);
  const bookPath = path.join(bookDir, "BOOK.md");
  await backupFile(bookDir, bookPath);
  const raw = await readFile(bookPath, "utf8");
  const { meta, body } = parseFrontmatter(raw);
  const nextMeta = { ...meta, status: targetStatus, updated: todayISO() };
  await writeFile(bookPath, serializeFrontmatter(nextMeta, body), "utf8");
  console.log(`Updated ${meta.title || path.basename(bookDir)} status to "${targetStatus}".`);
}

function formatChapterHeading(ch, language, isSingleStory) {
  if (isSingleStory) return ch.title;
  const alreadyNumbered = /^(?:第[一二三四五六七八九十百千万零〇两\d]+[章节回]|chapter\s+\d+)/i.test(ch.title);
  if (alreadyNumbered) return ch.title;
  if (String(language || "").toLowerCase().startsWith("zh")) {
    return `第${ch.number}章 ${ch.title}`;
  }
  return `Chapter ${ch.number}: ${ch.title}`;
}

async function cmdExport(args) {
  const bookDir = resolveBookDir(args);
  const format = getFlag(args, "--format") || "txt";
  const fromRaw = getFlag(args, "--from");
  const toRaw = getFlag(args, "--to");
  const outOverride = getFlag(args, "--out");
  const noMeta = args.includes("--no-meta");

  if (!["txt", "chapters-txt", "markdown", "bundle"].includes(format)) {
    throw new Error(`Unsupported format "${format}". Use txt, chapters-txt, markdown, or bundle.`);
  }

  const rawBook = await readFile(path.join(bookDir, "BOOK.md"), "utf8");
  const { meta: bookMeta, body: bookBody } = parseFrontmatter(rawBook);
  const title = String(bookMeta.title || path.basename(bookDir));
  const slug = slugify(title);
  const allChapters = await loadChapters(bookDir);
  if (allChapters.length === 0) {
    throw new Error("No official chapters found in chapters/ to export.");
  }

  const fromNum = fromRaw ? Number(fromRaw) : null;
  const toNum = toRaw ? Number(toRaw) : null;
  if (fromNum !== null && toNum !== null && fromNum > toNum) {
    throw new Error(`Invalid chapter range: --from (${fromNum}) is greater than --to (${toNum}).`);
  }

  const selected = allChapters.filter((ch) => {
    if (fromNum !== null && ch.number < fromNum) return false;
    if (toNum !== null && ch.number > toNum) return false;
    return true;
  });
  if (selected.length === 0) {
    throw new Error("No chapters matched the requested --from / --to range.");
  }

  const isSingleStory = selected.length === 1 && selected[0].isStory;
  const rangeTag =
    fromNum !== null || toNum !== null
      ? `-ch${fromNum ?? selected[0].number}-${toNum ?? selected[selected.length - 1].number}`
      : "";
  const exportsDir = path.join(bookDir, "exports");
  await mkdir(exportsDir, { recursive: true });

  const synopsisMatch = bookBody.match(/##\s+(?:Synopsis|简介)\s*\n([\s\S]*?)(?=\n##\s+|$)/i);
  const synopsisRaw = synopsisMatch ? synopsisMatch[1].trim() : "";
  const synopsis = /^\(.*\)$|^（.*）$/.test(synopsisRaw) ? "" : synopsisRaw;
  const totalWords = selected.reduce((sum, c) => sum + c.words, 0);

  if (format === "txt") {
    const outPath = outOverride ? path.resolve(bookDir, outOverride) : path.join(exportsDir, `${slug}${rangeTag}.txt`);
    await mkdir(path.dirname(outPath), { recursive: true });
    const parts = [];
    if (!noMeta) {
      parts.push(title);
      if (synopsis) parts.push("", synopsis);
      parts.push("", "=".repeat(32), "");
    }
    for (const ch of selected) {
      const heading = formatChapterHeading(ch, bookMeta.language, isSingleStory);
      parts.push(heading, "", ch.body.trim(), "", "");
    }
    await writeFile(outPath, `${parts.join("\n").trim()}\n`, "utf8");
    console.log(`Exported ${selected.length} chapter(s) (${totalWords.toLocaleString()} words) to ${path.relative(bookDir, outPath)}`);
    return;
  }

  if (format === "chapters-txt") {
    const outDir = outOverride
      ? path.resolve(bookDir, outOverride)
      : path.join(exportsDir, `${slug}${rangeTag}-chapters`);
    await mkdir(outDir, { recursive: true });
    for (const ch of selected) {
      const heading = formatChapterHeading(ch, bookMeta.language, isSingleStory);
      const safeTitle = chapterTitleSlug(ch.title);
      const fileName = isSingleStory ? `${slug}.txt` : `${padChapter(ch.number)}-${safeTitle}.txt`;
      await writeFile(path.join(outDir, fileName), `${heading}\n\n${ch.body.trim()}\n`, "utf8");
    }
    console.log(`Exported ${selected.length} chapter file(s) (${totalWords.toLocaleString()} words) to ${path.relative(bookDir, outDir)}/`);
    return;
  }

  if (format === "markdown") {
    const outPath = outOverride ? path.resolve(bookDir, outOverride) : path.join(exportsDir, `${slug}${rangeTag}.md`);
    await mkdir(path.dirname(outPath), { recursive: true });
    const parts = [`# ${title}`, ""];
    if (!noMeta && synopsis) {
      parts.push(`> ${synopsis.replace(/\n+/g, "\n> ")}`, "");
    }
    for (const ch of selected) {
      const heading = formatChapterHeading(ch, bookMeta.language, isSingleStory);
      parts.push(`## ${heading}`, "", ch.body.trim(), "");
    }
    await writeFile(outPath, `${parts.join("\n").trim()}\n`, "utf8");
    console.log(`Exported ${selected.length} chapter(s) (${totalWords.toLocaleString()} words) to ${path.relative(bookDir, outPath)}`);
    return;
  }

  if (format === "bundle") {
    const outDir = outOverride
      ? path.resolve(bookDir, outOverride)
      : path.join(exportsDir, `${slug}${rangeTag}-bundle-${todayISO()}`);
    await mkdir(outDir, { recursive: true });
    await copyFile(path.join(bookDir, "BOOK.md"), path.join(outDir, "BOOK.md"));
    for (const sub of ["settings", "outline", "notes", "style"]) {
      const src = path.join(bookDir, sub);
      if (existsSync(src)) {
        await cp(src, path.join(outDir, sub), { recursive: true });
      }
    }
    const txtParts = [title, ...(synopsis ? ["", synopsis] : []), "", "=".repeat(32), ""];
    const mdParts = [`# ${title}`, ""];
    for (const ch of selected) {
      const heading = formatChapterHeading(ch, bookMeta.language, isSingleStory);
      txtParts.push(heading, "", ch.body.trim(), "", "");
      mdParts.push(`## ${heading}`, "", ch.body.trim(), "");
    }
    await writeFile(path.join(outDir, `${slug}.txt`), `${txtParts.join("\n").trim()}\n`, "utf8");
    await writeFile(path.join(outDir, `${slug}.md`), `${mdParts.join("\n").trim()}\n`, "utf8");
    console.log(`Exported book bundle (${selected.length} chapter(s), ${totalWords.toLocaleString()} words) to ${path.relative(bookDir, outDir)}/`);
  }
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  if (!cmd || cmd === "-h" || cmd === "--help") {
    console.log(
      [
        "Usage: node book-tool.mjs <command> [options]",
        "",
        "Commands:",
        "  status [dir] [--json]                         Inspect a book or a bookshelf of books",
        "  backup <file> [--root <dir>]                  Save a timestamped backup into history/",
        "  history list [filter] [--root <dir>]          List saved backups in history/",
        "  history restore <backup> [--to <rel>]         Restore a backup (backs up current first)",
        "  chapter list [--root <dir>]                   List official chapters and word counts",
        "  chapter rename <num> <title> [--root <dir>]   Rename a chapter and matching plan file",
        "  chapter reorder <csv> [--root <dir>]          Reorder chapters (e.g. 1,3,2)",
        "  chapter insert <num> <title> [--root <dir>]   Insert a chapter and shift later ones",
        "  archive [--root <dir>]                        Mark book status as archived",
        "  unarchive [--root <dir>]                      Mark book status as active",
        "  export --format <txt|chapters-txt|markdown|bundle> [--from N] [--to N] [--out path]",
      ].join("\n"),
    );
    return;
  }

  switch (cmd) {
    case "status":
      await cmdStatus(args);
      break;
    case "backup":
      await cmdBackup(args);
      break;
    case "history":
      await cmdHistory(args);
      break;
    case "chapter":
      await cmdChapter(args);
      break;
    case "archive":
      await cmdArchive(args, "archived");
      break;
    case "unarchive":
      await cmdArchive(args, "active");
      break;
    case "export":
      await cmdExport(args);
      break;
    default:
      throw new Error(`Unknown command "${cmd}". Run with --help to see available commands.`);
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
