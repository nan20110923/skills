#!/usr/bin/env node
/**
 * Preview and split an existing TXT or Markdown manuscript into clean titled unovel chapter files (001-Title.md).
 * Zero external dependencies. Requires Node.js 22+.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const CJK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;
const WORD_RE = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

const DEFAULT_HEADING_PATTERNS = [
  /^\s*第[一二三四五六七八九十百千万零〇两\d]+[章节回卷集部篇](?:[\s:：、.\-—]+.*)?$/,
  /^\s*(?:chapter|part|prologue|epilogue)\s+[0-9ivxlcdm]+(?:[\s:：.\-—]+.*)?$/i,
  /^\s*(?:序章|楔子|尾声|番外)(?:[\s:：、.\-—]+.*)?$/,
  /^#{1,2}\s+\S+.*$/,
];

function normalizeText(text) {
  return text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
}

function countWords(text) {
  const clean = normalizeText(text);
  const cjk = (clean.match(CJK_RE) || []).length;
  const latin = (clean.replace(CJK_RE, " ").match(WORD_RE) || []).length;
  return cjk + latin;
}

function hashBody(body) {
  return createHash("sha256").update(normalizeText(body).trim(), "utf8").digest("hex").slice(0, 12);
}

function padChapter(num) {
  return String(num).padStart(3, "0");
}

function chapterTitleSlug(title) {
  const raw = String(title || "").trim();
  const stripped = raw
    .replace(/^第[一二三四五六七八九十百千万零〇两\d]+[章节回卷集部篇][\s:：、.\-—]+/, "")
    .replace(/^chapter\s+[0-9ivxlcdm]+[\s:：.\-—]+/i, "")
    .trim();
  const cleaned = (stripped || raw)
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned.slice(0, 40).replace(/-$/, "");
}

function formatChapterFilename(num, title) {
  const slug = chapterTitleSlug(title);
  return slug ? `${padChapter(num)}-${slug}.md` : `${padChapter(num)}.md`;
}

function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function timestampSlug() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function getFlag(args, name) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return null;
  return args[idx + 1];
}

function cleanHeading(line) {
  return line.trim().replace(/^#{1,6}\s+/, "").trim();
}

function splitChapters(rawText, customPattern) {
  const text = normalizeText(rawText);
  const lines = text.split("\n");
  const matchers = customPattern ? [new RegExp(customPattern)] : DEFAULT_HEADING_PATTERNS;

  const headingIndices = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim().length === 0 || line.trim().length > 100) continue;
    if (matchers.some((re) => re.test(line))) {
      headingIndices.push(i);
    }
  }

  if (headingIndices.length === 0) {
    return [
      {
        index: 1,
        title: "Chapter 1",
        body: text.trim(),
        words: countWords(text),
        hash: hashBody(text),
      },
    ];
  }

  const sections = [];
  const preamble = lines.slice(0, headingIndices[0]).join("\n").trim();
  if (preamble.length > 0 && countWords(preamble) >= 30) {
    sections.push({
      index: sections.length + 1,
      title: "Preamble",
      body: preamble,
      words: countWords(preamble),
      hash: hashBody(preamble),
    });
  }

  for (let k = 0; k < headingIndices.length; k += 1) {
    const start = headingIndices[k];
    const end = k + 1 < headingIndices.length ? headingIndices[k + 1] : lines.length;
    const title = cleanHeading(lines[start]);
    const body = lines.slice(start + 1, end).join("\n").trim();
    sections.push({
      index: sections.length + 1,
      title,
      body,
      words: countWords(body),
      hash: hashBody(body),
    });
  }

  return sections;
}

function parseExistingBody(raw) {
  const text = normalizeText(raw);
  if (!text.startsWith("---\n")) return text;
  const lines = text.split("\n");
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---") {
      return lines.slice(i + 1).join("\n");
    }
  }
  return text;
}

function serializeChapter({ id, chapter, title, body }) {
  return [
    "---",
    `id: ${id}`,
    `chapter: ${chapter}`,
    `title: ${JSON.stringify(title)}`,
    "status: official",
    `updated: ${todayISO()}`,
    "---",
    "",
    body.trim(),
    "",
  ].join("\n");
}

async function cmdPreview(args) {
  const pattern = getFlag(args, "--pattern");
  const jsonMode = args.includes("--json");
  const pos = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--pattern") {
      i += 1;
      continue;
    }
    if (!args[i].startsWith("--")) pos.push(args[i]);
  }
  if (!pos[0]) throw new Error("Usage: split-txt.mjs preview <source-file> [--pattern <regex>] [--json]");
  const srcPath = path.resolve(process.cwd(), pos[0]);
  const raw = await readFile(srcPath, "utf8");
  const sections = splitChapters(raw, pattern);
  const totalWords = sections.reduce((sum, s) => sum + s.words, 0);

  if (jsonMode) {
    console.log(
      JSON.stringify(
        {
          source: srcPath,
          chapterCount: sections.length,
          totalWords,
          chapters: sections.map((s) => ({
            index: s.index,
            title: s.title,
            suggestedFile: formatChapterFilename(s.index, s.title),
            words: s.words,
            preview: s.body.replace(/\s+/g, " ").slice(0, 60),
          })),
        },
        null,
        2,
      ),
    );
    return;
  }

  console.log(`Detected ${sections.length} chapter(s), ${totalWords.toLocaleString()} words total:\n`);
  for (const s of sections) {
    const snippet = s.body.replace(/\s+/g, " ").slice(0, 48);
    console.log(
      `${String(s.index).padStart(3, " ")}. ${s.title} -> ${formatChapterFilename(s.index, s.title)} (${s.words.toLocaleString()} words) — ${snippet}`,
    );
  }
}

async function cmdApply(args) {
  const destArg = getFlag(args, "--dest");
  const pattern = getFlag(args, "--pattern");
  const fromRaw = getFlag(args, "--from");
  const toRaw = getFlag(args, "--to");
  const skipDuplicates = args.includes("--skip-duplicates");
  const pos = [];
  for (let i = 0; i < args.length; i += 1) {
    if (["--dest", "--pattern", "--from", "--to"].includes(args[i])) {
      i += 1;
      continue;
    }
    if (!args[i].startsWith("--")) pos.push(args[i]);
  }
  if (!pos[0] || !destArg) {
    throw new Error("Usage: split-txt.mjs apply <source-file> --dest <book-dir> [--from N] [--to N] [--pattern <regex>] [--skip-duplicates]");
  }

  const srcPath = path.resolve(process.cwd(), pos[0]);
  const bookDir = path.resolve(process.cwd(), destArg);
  const chaptersDir = path.join(bookDir, "chapters");
  await mkdir(chaptersDir, { recursive: true });

  const raw = await readFile(srcPath, "utf8");
  let sections = splitChapters(raw, pattern);
  const fromNum = fromRaw ? Number(fromRaw) : 1;
  const toNum = toRaw ? Number(toRaw) : sections.length;
  sections = sections.filter((s) => s.index >= fromNum && s.index <= toNum);
  if (sections.length === 0) throw new Error("No chapters matched the selected --from / --to range.");

  const existingFiles = (await readdir(chaptersDir, { withFileTypes: true }))
    .filter((e) => e.isFile() && e.name.endsWith(".md") && !e.name.startsWith("."))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

  const existingHashes = new Map();
  let maxNum = 0;
  for (const name of existingFiles) {
    const m = name.match(/^(?:ch-)?(\d+)/i);
    if (m) maxNum = Math.max(maxNum, Number(m[1]));
    const body = parseExistingBody(await readFile(path.join(chaptersDir, name), "utf8"));
    existingHashes.set(hashBody(body), name);
  }

  const imported = [];
  const skipped = [];
  let nextNum = maxNum + 1;

  for (const s of sections) {
    if (existingHashes.has(s.hash)) {
      if (skipDuplicates) {
        skipped.push({ title: s.title, existing: existingHashes.get(s.hash) });
        continue;
      }
      console.log(`Warning: "${s.title}" matches existing ${existingHashes.get(s.hash)} (importing as new chapter because --skip-duplicates was not set).`);
    }
    const id = `ch-${padChapter(nextNum)}`;
    const fileName = formatChapterFilename(nextNum, s.title);
    const destPath = path.join(chaptersDir, fileName);
    if (existsSync(destPath)) {
      const historyDir = path.join(bookDir, "history");
      await mkdir(historyDir, { recursive: true });
      const base = fileName.replace(/\.md$/i, "");
      await copyFile(destPath, path.join(historyDir, `chapters__${base}.${timestampSlug()}.md`));
    }
    await writeFile(destPath, serializeChapter({ id, chapter: nextNum, title: s.title, body: s.body }), "utf8");
    existingHashes.set(s.hash, fileName);
    imported.push({ id, chapter: nextNum, filename: fileName, title: s.title, words: s.words });
    nextNum += 1;
  }

  console.log(`Imported ${imported.length} chapter(s) into ${path.relative(process.cwd(), chaptersDir) || chaptersDir}.`);
  if (skipped.length > 0) {
    console.log(`Skipped ${skipped.length} exact duplicate(s): ${skipped.map((x) => `${x.title} (same as ${x.existing})`).join(", ")}`);
  }
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  if (!cmd || cmd === "-h" || cmd === "--help") {
    console.log(
      [
        "Usage: node split-txt.mjs <command> [options]",
        "",
        "Commands:",
        "  preview <file> [--pattern <regex>] [--json]               Preview detected chapters",
        "  apply <file> --dest <book-dir> [--from N] [--to N]        Write titled chapter files cleanly",
        "        [--pattern <regex>] [--skip-duplicates]",
      ].join("\n"),
    );
    return;
  }
  switch (cmd) {
    case "preview":
      await cmdPreview(args);
      break;
    case "apply":
      await cmdApply(args);
      break;
    default:
      throw new Error(`Unknown command "${cmd}".`);
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
