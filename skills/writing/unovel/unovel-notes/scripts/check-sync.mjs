#!/usr/bin/env node
/**
 * Check chapter-to-recap freshness, generate invisible source stamps, and back up note files.
 * Works with titled chapter files (001-Title.md), legacy ch-001.md, and story.md.
 * Zero external dependencies. Requires Node.js 22+.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

function normalizeText(text) {
  return text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
}

function parseFrontmatter(raw) {
  const text = normalizeText(raw);
  if (!text.startsWith("---\n")) return { meta: {}, body: text };
  const lines = text.split("\n");
  let end = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---") {
      end = i;
      break;
    }
  }
  if (end === -1) return { meta: {}, body: text };
  const meta = {};
  for (const line of lines.slice(1, end)) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    let val = match[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      try {
        val = val.startsWith('"') ? JSON.parse(val) : val.slice(1, -1);
      } catch {
        val = val.slice(1, -1);
      }
    }
    meta[match[1]] = val;
  }
  return { meta, body: lines.slice(end + 1).join("\n") };
}

function padChapter(num) {
  return String(num).padStart(3, "0");
}

function inferChapterId(filename, meta) {
  if (meta.id) return String(meta.id);
  if (filename.toLowerCase() === "story.md") return "story";
  const m = filename.match(/^(?:ch-)?(\d+)/i);
  if (m) return `ch-${padChapter(Number(m[1]))}`;
  return filename.replace(/\.md$/i, "");
}

function hashBody(body) {
  return createHash("sha256").update(normalizeText(body).trim(), "utf8").digest("hex").slice(0, 12);
}

function getFlag(args, name) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return null;
  return args[idx + 1];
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

function timestampSlug() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

async function cmdStamp(args) {
  const filePath = args.find((a) => !a.startsWith("--"));
  if (!filePath) throw new Error("Usage: check-sync.mjs stamp <chapter-file>");
  const abs = path.resolve(process.cwd(), filePath);
  const raw = await readFile(abs, "utf8");
  const { meta, body } = parseFrontmatter(raw);
  const id = inferChapterId(path.basename(abs), meta);
  const hash = hashBody(body);
  console.log(`<!-- unovel:ch=${id} hash=${hash} -->`);
}

async function cmdStatus(args) {
  const explicitRoot = getFlag(args, "--root");
  const jsonMode = args.includes("--json");
  const bookRoot = explicitRoot ? path.resolve(explicitRoot) : findBookRoot(process.cwd());
  if (!bookRoot) throw new Error("Could not find BOOK.md. Pass --root <book-dir>.");

  const chaptersDir = path.join(bookRoot, "chapters");
  const recapsPath = path.join(bookRoot, "notes", "recaps.md");
  const hasArcSummaries = existsSync(path.join(bookRoot, "notes", "arc-summaries.md"));
  const savedHashes = new Map();
  if (existsSync(recapsPath)) {
    const rawRecaps = await readFile(recapsPath, "utf8");
    const re = /<!--\s*unovel:ch=([^\s]+)\s+hash=([a-f0-9]+)\s*-->/gi;
    for (const match of rawRecaps.matchAll(re)) {
      savedHashes.set(match[1], match[2].toLowerCase());
    }
  }

  const rows = [];
  if (existsSync(chaptersDir)) {
    const entries = (await readdir(chaptersDir, { withFileTypes: true }))
      .filter((e) => e.isFile() && e.name.endsWith(".md") && !e.name.startsWith("."))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

    for (const name of entries) {
      const full = path.join(chaptersDir, name);
      const raw = await readFile(full, "utf8");
      const { meta, body } = parseFrontmatter(raw);
      const id = inferChapterId(name, meta);
      const title = String(meta.title || id);
      const hash = hashBody(body);
      const stem = name.replace(/\.md$/i, "");
      const saved = savedHashes.get(id) || savedHashes.get(stem);
      const state = !saved ? "missing" : saved === hash ? "current" : "stale";
      rows.push({ id, filename: name, title, state, stamp: `<!-- unovel:ch=${id} hash=${hash} -->` });
    }
  }

  const suggestArcSummaries = rows.length >= 40 && !hasArcSummaries;

  if (jsonMode) {
    console.log(JSON.stringify({ root: bookRoot, hasArcSummaries, suggestArcSummaries, chapters: rows }, null, 2));
    return;
  }

  if (rows.length === 0) {
    console.log("No official chapters found in chapters/.");
    return;
  }
  for (const r of rows) {
    console.log(`[${r.state.padEnd(7)}] ${r.filename} (${r.title})  ${r.stamp}`);
  }
  if (suggestArcSummaries) {
    console.log(
      `\nTip: ${rows.length} chapters recorded. Consider summarizing earlier arcs in notes/arc-summaries.md so drafting only needs recent recaps.`,
    );
  }
}

async function cmdBackup(args) {
  const explicitRoot = getFlag(args, "--root");
  const pos = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--root") {
      i += 1;
      continue;
    }
    pos.push(args[i]);
  }
  if (!pos[0]) throw new Error("Usage: check-sync.mjs backup <file> [--root <book-dir>]");
  const targetAbs = path.resolve(explicitRoot || process.cwd(), pos[0]);
  if (!existsSync(targetAbs)) {
    console.log(`Nothing to back up (file does not exist yet): ${pos[0]}`);
    return;
  }
  const bookRoot = explicitRoot ? path.resolve(explicitRoot) : findBookRoot(path.dirname(targetAbs)) || process.cwd();
  const rel = path.relative(bookRoot, targetAbs).split(path.sep).join("__").replace(/\.md$/i, "");
  const historyDir = path.join(bookRoot, "history");
  await mkdir(historyDir, { recursive: true });
  const stamp = timestampSlug();
  let dest = path.join(historyDir, `${rel}.${stamp}.md`);
  let seq = 1;
  while (existsSync(dest)) {
    dest = path.join(historyDir, `${rel}.${stamp}-${seq}.md`);
    seq += 1;
  }
  await copyFile(targetAbs, dest);
  console.log(`Backed up to ${path.relative(bookRoot, dest)}`);
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  if (!cmd || cmd === "-h" || cmd === "--help") {
    console.log(
      [
        "Usage: node check-sync.mjs <command> [options]",
        "",
        "Commands:",
        "  status [--root <dir>] [--json]      Show which chapters have missing or stale recaps",
        "  stamp <chapter-file>                Print the invisible stamp line for notes/recaps.md",
        "  backup <file> [--root <dir>]        Back up a note file into history/ before editing",
      ].join("\n"),
    );
    return;
  }

  switch (cmd) {
    case "status":
      await cmdStatus(args);
      break;
    case "stamp":
      await cmdStamp(args);
      break;
    case "backup":
      await cmdBackup(args);
      break;
    default:
      throw new Error(`Unknown command "${cmd}".`);
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
