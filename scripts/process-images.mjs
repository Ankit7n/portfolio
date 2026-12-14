import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const ROOT = process.cwd();
const ORIGINAL_DIR = path.join(ROOT, "public", "work", "design", "original");
const FULL_DIR = path.join(ROOT, "public", "work", "design", "full");
const THUMB_DIR = path.join(ROOT, "public", "work", "design", "thumb");
const MANIFEST_PATH = path.join(ROOT, "src", "data", "work.images.json");
const WORK_JS_PATH = path.join(ROOT, "src", "data", "work.js");

const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const BEFORE_SUFFIX = "-before";

async function fileExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function extractVersionHash(urlPath) {
  if (!urlPath || typeof urlPath !== "string") return "";
  const match = urlPath.match(/\?v=([a-f0-9]+)$/i);
  return match ? match[1] : "";
}

function extractWebpName(urlPath) {
  if (!urlPath || typeof urlPath !== "string") return "";
  return path.basename(urlPath.split("?")[0]);
}

async function readPreviousHashes() {
  const map = new Map();
  try {
    const raw = await fs.readFile(MANIFEST_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return map;

    for (const item of parsed) {
      if (item.full) {
        map.set(extractWebpName(item.full), extractVersionHash(item.full));
      }
      if (item.beforeFull) {
        map.set(
          extractWebpName(item.beforeFull),
          extractVersionHash(item.beforeFull)
        );
      }
    }
  } catch {
    // No existing manifest yet
  }
  return map;
}

async function cleanStaleWebp(dir, expectedWebpNames) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  let removed = 0;

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (path.extname(entry.name).toLowerCase() !== ".webp") continue;
    if (!expectedWebpNames.has(entry.name)) {
      await fs.unlink(path.join(dir, entry.name));
      removed += 1;
    }
  }

  return removed;
}

function formatWorkEntry(entry) {
  const fields = Object.entries(entry).map(
    ([key, value]) => `    ${key}: ${JSON.stringify(value)},`
  );
  return `  {\n${fields.join("\n")}\n  },`;
}

async function syncWorkJs(mainFiles) {
  let existingWork = [];
  try {
    const mod = await import(`${pathToFileURL(WORK_JS_PATH).href}?t=${Date.now()}`);
    if (Array.isArray(mod.work)) {
      existingWork = mod.work;
    }
  } catch {
    existingWork = [];
  }

  const presentFiles = new Set(mainFiles.map((item) => item.file));
  const keptWork = existingWork.filter((entry) => presentFiles.has(entry.file));
  const removedCount = existingWork.length - keptWork.length;

  const existingFiles = new Set(keptWork.map((entry) => entry.file));
  const newEntries = mainFiles
    .filter((item) => !existingFiles.has(item.file))
    .map((item) => ({
      file: item.file,
      title: "TITLE HERE",
      category: "DESIGN",
      tools: "PHOTOSHOP",
      split: "auto",
      description: "[YOUR DESCRIPTION]",
    }));

  if (newEntries.length === 0 && removedCount === 0) {
    return { added: 0, removed: 0 };
  }

  const merged = [...keptWork, ...newEntries];
  const content = `export const work = [\n${merged.map(formatWorkEntry).join("\n")}\n];\n`;
  await fs.writeFile(WORK_JS_PATH, content, "utf8");
  return { added: newEntries.length, removed: removedCount };
}

async function main() {
  await fs.mkdir(ORIGINAL_DIR, { recursive: true });
  await fs.mkdir(FULL_DIR, { recursive: true });
  await fs.mkdir(THUMB_DIR, { recursive: true });
  await fs.mkdir(path.dirname(MANIFEST_PATH), { recursive: true });

  const prevHashes = await readPreviousHashes();

  const entries = await fs.readdir(ORIGINAL_DIR, { withFileTypes: true });
  const sourceFiles = entries
    .filter(
      (entry) =>
        entry.isFile() &&
        SUPPORTED_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
    )
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const expectedWebpNames = new Set(
    sourceFiles.map((file) => `${path.parse(file).name}.webp`)
  );

  const removedFull = await cleanStaleWebp(FULL_DIR, expectedWebpNames);
  const removedThumb = await cleanStaleWebp(THUMB_DIR, expectedWebpNames);

  let processedCount = 0;
  let skippedCount = 0;
  const beforeByStem = new Map();
  const mainFiles = [];

  for (const file of sourceFiles) {
    const stem = path.parse(file).name;
    const srcPath = path.join(ORIGINAL_DIR, file);
    const webpName = `${stem}.webp`;
    const fullPath = path.join(FULL_DIR, webpName);
    const thumbPath = path.join(THUMB_DIR, webpName);

    const srcBuffer = await fs.readFile(srcPath);
    const hash = crypto
      .createHash("sha256")
      .update(srcBuffer)
      .digest("hex")
      .slice(0, 8);

    const [fullExists, thumbExists] = await Promise.all([
      fileExists(fullPath),
      fileExists(thumbPath),
    ]);

    if (prevHashes.get(webpName) === hash && fullExists && thumbExists) {
      skippedCount += 1;
    } else {
      await sharp(srcBuffer)
        .rotate()
        .resize({
          width: 2000,
          height: 2000,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toFile(fullPath);

      await sharp(srcBuffer)
        .rotate()
        .resize({
          width: 800,
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toFile(thumbPath);

      processedCount += 1;
    }

    if (stem.toLowerCase().endsWith(BEFORE_SUFFIX)) {
      const baseStem = stem.slice(0, -BEFORE_SUFFIX.length).trim();
      beforeByStem.set(baseStem, {
        fullPath,
        beforeFull: `/work/design/full/${webpName}?v=${hash}`,
        beforeThumb: `/work/design/thumb/${webpName}?v=${hash}`,
      });
    } else {
      mainFiles.push({ file, stem, fullPath, webpName, hash });
    }
  }

  const manifest = [];
  for (const item of mainFiles) {
    const meta = await sharp(item.fullPath).metadata();
    const before = beforeByStem.get(item.stem);
    let beforeFields = {};

    if (before) {
      const beforeMeta = await sharp(before.fullPath).metadata();
      beforeFields = {
        beforeWidth: beforeMeta.width,
        beforeHeight: beforeMeta.height,
        beforeFull: before.beforeFull,
        beforeThumb: before.beforeThumb,
      };
    }

    manifest.push({
      file: item.file,
      width: meta.width,
      height: meta.height,
      full: `/work/design/full/${item.webpName}?v=${item.hash}`,
      thumb: `/work/design/thumb/${item.webpName}?v=${item.hash}`,
      ...beforeFields,
    });
  }

  await fs.writeFile(
    MANIFEST_PATH,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8"
  );

  const workSync = await syncWorkJs(mainFiles);

  console.log(
    `process-images: ${processedCount} processed, ${skippedCount} skipped, ${removedFull + removedThumb} stale removed, ${manifest.length} total written to src/data/work.images.json, ${workSync.added} added / ${workSync.removed} removed in src/data/work.js`
  );
}

main().catch((err) => {
  console.error("process-images failed:", err);
  process.exit(1);
});
