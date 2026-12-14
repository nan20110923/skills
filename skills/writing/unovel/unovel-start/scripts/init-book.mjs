#!/usr/bin/env node
/**
 * Initialize a clean, minimal unovel book folder (long-form or short story),
 * or upgrade an existing short story workspace into a long-form book.
 * Extra folders (settings/, outline/, notes/, reference/, history/, exports/) are created lazily when used.
 * Zero external dependencies. Requires Node.js 22+.
 */
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

function getFlag(args, name) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return null;
  return args[idx + 1];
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

async function backupIfExists(bookDir, targetPath) {
  if (!existsSync(targetPath)) return null;
  const rel = path.relative(bookDir, targetPath).split(path.sep).join("__").replace(/\.md$/i, "");
  const historyDir = path.join(bookDir, "history");
  await mkdir(historyDir, { recursive: true });
  const dest = path.join(historyDir, `${rel}.${timestampSlug()}.md`);
  await copyFile(targetPath, dest);
  return dest;
}

function defaultBookMd({ title, genre, format, lang, targetWords, targetChapters }) {
  const safeTitle = JSON.stringify(title);
  const safeGenre = JSON.stringify(genre);
  const safeLang = JSON.stringify(lang);
  const header = [
    "---",
    `title: ${safeTitle}`,
    `genre: ${safeGenre}`,
    `format: ${format}`,
    "status: active",
    `language: ${safeLang}`,
    `target_words: ${targetWords ?? "null"}`,
    `target_chapters: ${targetChapters ?? "null"}`,
    'style_card: ""',
    `updated: ${todayISO()}`,
    "---",
    "",
    `# ${title}`,
    "",
  ];
  if (String(lang).toLowerCase().startsWith("zh")) {
    return [
      ...header,
      "## 简介",
      "",
      "（准备好后，在这里用几句话写下故事梗概。）",
      "",
      "## 核心方向",
      "",
      "（可选：故事卖点、基调、暂定结局倾向。）",
      "",
      "## 常驻设定",
      "",
      "<!-- 列出写每一章时都希望记住的核心设定文件。 -->",
      "",
    ].join("\n");
  }
  return [
    ...header,
    "## Synopsis",
    "",
    "(Write a short summary of the story when ready.)",
    "",
    "## Core Idea & Direction",
    "",
    "(Optional: core hook, tone, ending inclination.)",
    "",
    "## Always-Include Settings",
    "",
    "<!-- List key setting files that should always be kept in mind while writing. -->",
    "",
  ].join("\n");
}

function defaultStyleRules(lang) {
  if (String(lang).toLowerCase().startsWith("zh")) {
    return [
      "# 写作习惯与文笔避雷",
      "",
      "这些是温和的写作提醒，用来减少常见套话，让文字更自然。",
      "**剧情意图、人物真实口吻和作者明确要求永远优先于下面任何一条。**",
      "",
      "- [x] **减少空泛总结**：段落或章节结尾尽量落在具体动作、画面或情绪余韵上，少用“他明白了一个道理”“命运的齿轮开始转动”这类总结句。",
      "- [x] **减少机械重复句式**：避免连续多段使用完全一样的句型开头或同质化节奏；有意为之的排比和人物口头禅不受限。",
      "- [x] **减少解释型台词**：让角色按自己的立场和情绪说话，不要借角色之口硬给读者科普背景或直白解说内心。",
      "- [x] **删去冗余修饰**：能用一个准的动词或细节写清的，不堆砌一连串空洞形容词。",
      "",
      "## 本书自定义习惯",
      "",
      "<!-- 随时在这里补充你自己的偏好，或把上面不想启用项的 [x] 改成 [ ]。 -->",
      "",
    ].join("\n");
  }
  return [
    "# Prose Habits",
    "",
    "Gentle reminders to keep prose grounded and natural.",
    "**Story intent, character voice, and explicit author directions always take priority.**",
    "",
    "- [x] **Avoid hollow summary endings**: end scenes on concrete action, image, or emotional resonance instead of abstract moralizing or neat wrap-up lines.",
    "- [x] **Avoid mechanical sentence repetition**: vary rhythm across consecutive paragraphs while preserving intentional repetition and character catchphrases.",
    "- [x] **Avoid over-explanatory dialogue**: let characters speak from their own motives rather than explaining plot background directly to the reader.",
    "- [x] **Trim filler modifiers**: prefer one sharp verb or concrete detail over stacked adjectives and adverbs.",
    "",
    "## Custom Habits",
    "",
    "<!-- Add your own preferences here, or toggle any rule above from [x] to [ ]. -->",
    "",
  ].join("\n");
}

async function writeIfMissing(filePath, content, { bookDir, force }) {
  if (existsSync(filePath)) {
    if (!force) return "skipped";
    await backupIfExists(bookDir, filePath);
  }
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, content, "utf8");
  return "written";
}

async function upgradeToLong(bookDir) {
  const bookPath = path.join(bookDir, "BOOK.md");
  if (!existsSync(bookPath)) {
    throw new Error(`No BOOK.md found at ${bookDir}`);
  }
  await backupIfExists(bookDir, bookPath);
  const raw = await readFile(bookPath, "utf8");
  const updated = raw
    .replace(/^format:\s*short\b/m, "format: long")
    .replace(/^updated:\s*.+$/m, `updated: ${todayISO()}`);
  await writeFile(bookPath, updated, "utf8");
  console.log(`Upgraded ${bookDir} to long-form format. Existing files were preserved and BOOK.md was backed up.`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(
      [
        "Usage: node init-book.mjs [options]",
        "",
        "Options:",
        "  --dir <path>               Book directory (defaults to current directory)",
        "  --title <title>            Working book title",
        "  --format <long|short>      Book format (default: long)",
        "  --genre <genre>            Genre label (optional)",
        "  --lang <code|name>         Writing language, e.g. zh or en (default: en)",
        "  --target-words <n>         Optional target word count",
        "  --target-chapters <n>      Optional target chapter count",
        "  --upgrade-to-long          Upgrade an existing short-story workspace to long-form",
        "  --force                    Overwrite starter BOOK.md/rules.md (backing up first)",
      ].join("\n"),
    );
    return;
  }

  const bookDir = path.resolve(getFlag(args, "--dir") || process.cwd());
  if (args.includes("--upgrade-to-long")) {
    await upgradeToLong(bookDir);
    return;
  }

  const format = getFlag(args, "--format") || "long";
  if (!["long", "short"].includes(format)) {
    throw new Error(`Invalid --format "${format}". Use "long" or "short".`);
  }
  const title = getFlag(args, "--title") || path.basename(bookDir) || "Untitled Story";
  const genre = getFlag(args, "--genre") || "";
  const lang = getFlag(args, "--lang") || "en";
  const targetWordsRaw = getFlag(args, "--target-words");
  const targetChaptersRaw = getFlag(args, "--target-chapters");
  const targetWords = targetWordsRaw ? Number(targetWordsRaw) : null;
  const targetChapters = targetChaptersRaw ? Number(targetChaptersRaw) : null;
  const force = args.includes("--force");

  // Keep Day-1 layout clean and inviting; create settings/, outline/, notes/, reference/, history/, exports/ lazily on demand.
  const starterDirs = ["chapters", "drafts", "style"];
  await mkdir(bookDir, { recursive: true });
  for (const rel of starterDirs) {
    await mkdir(path.join(bookDir, rel), { recursive: true });
  }

  const bookStatus = await writeIfMissing(
    path.join(bookDir, "BOOK.md"),
    defaultBookMd({ title, genre, format, lang, targetWords, targetChapters }),
    { bookDir, force },
  );
  const rulesStatus = await writeIfMissing(
    path.join(bookDir, "style", "rules.md"),
    defaultStyleRules(lang),
    { bookDir, force },
  );

  console.log(`Initialized ${format} book "${title}" at ${bookDir}`);
  console.log(`- BOOK.md: ${bookStatus}`);
  console.log(`- style/rules.md: ${rulesStatus}`);
  console.log(`- Starter folders: ${starterDirs.join(", ")} (other folders are created automatically when needed)`);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
