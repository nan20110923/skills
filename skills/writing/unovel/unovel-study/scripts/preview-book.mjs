#!/usr/bin/env node
/**
 * Preview chapter layout and extract a bounded chapter slice from a reference TXT/MD book
 * so large reference books can be studied in focused batches without overloading context.
 * Zero external dependencies. Requires Node.js 22+.
 */
import { readFile } from "node:fs/promises";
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

function getFlag(args, name) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return null;
  return args[idx + 1];
}

function splitChapters(rawText, customPattern) {
  const text = normalizeText(rawText);
  const lines = text.split("\n");
  const matchers = customPattern ? [new RegExp(customPattern)] : DEFAULT_HEADING_PATTERNS;

  const headingIndices = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim().length === 0 || line.trim().length > 100) continue;
    if (matchers.some((re) => re.test(line))) headingIndices.push(i);
  }

  if (headingIndices.length === 0) {
    return [{ index: 1, title: "Full Text", body: text.trim(), words: countWords(text) }];
  }

  const sections = [];
  for (let k = 0; k < headingIndices.length; k += 1) {
    const start = headingIndices[k];
    const end = k + 1 < headingIndices.length ? headingIndices[k + 1] : lines.length;
    const title = lines[start].trim().replace(/^#{1,6}\s+/, "").trim();
    const body = lines.slice(start + 1, end).join("\n").trim();
    sections.push({ index: sections.length + 1, title, body, words: countWords(body) });
  }
  return sections;
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  if (!cmd || cmd === "-h" || cmd === "--help") {
    console.log(
      [
        "Usage: node preview-book.mjs <command> <file> [options]",
        "",
        "Commands:",
        "  index <file> [--pattern <regex>]                  List chapters and word counts",
        "  slice <file> --from N --to M [--pattern <regex>]  Print chapters N..M for batch study",
      ].join("\n"),
    );
    return;
  }

  const pattern = getFlag(args, "--pattern");
  const pos = [];
  for (let i = 0; i < args.length; i += 1) {
    if (["--pattern", "--from", "--to"].includes(args[i])) {
      i += 1;
      continue;
    }
    if (!args[i].startsWith("--")) pos.push(args[i]);
  }
  if (!pos[0]) throw new Error("Provide a source file path.");

  const raw = await readFile(path.resolve(process.cwd(), pos[0]), "utf8");
  const sections = splitChapters(raw, pattern);

  if (cmd === "index") {
    const total = sections.reduce((sum, s) => sum + s.words, 0);
    console.log(`Found ${sections.length} section(s), ${total.toLocaleString()} words total:\n`);
    for (const s of sections) {
      console.log(`${String(s.index).padStart(3, " ")}. ${s.title} (${s.words.toLocaleString()} words)`);
    }
    return;
  }

  if (cmd === "slice") {
    const from = Number(getFlag(args, "--from") || 1);
    const to = Number(getFlag(args, "--to") || from);
    const selected = sections.filter((s) => s.index >= from && s.index <= to);
    if (selected.length === 0) throw new Error(`No sections matched range ${from}..${to}.`);
    for (const s of selected) {
      console.log(`=== [${s.index}] ${s.title} (${s.words} words) ===\n\n${s.body}\n`);
    }
    return;
  }

  throw new Error(`Unknown command "${cmd}".`);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
