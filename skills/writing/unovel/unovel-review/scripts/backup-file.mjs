#!/usr/bin/env node
/**
 * Save a timestamped backup of an official book file into history/ before applying edits.
 * Zero external dependencies. Requires Node.js 22+.
 */
import { existsSync } from "node:fs";
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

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

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    console.log("Usage: node backup-file.mjs <file> [--root <book-dir>]");
    return;
  }
  const explicitRoot = getFlag(args, "--root");
  const pos = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--root") {
      i += 1;
      continue;
    }
    pos.push(args[i]);
  }
  if (!pos[0]) throw new Error("Provide a file path to back up.");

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

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
