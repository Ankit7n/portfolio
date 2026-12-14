import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const ROOT = process.cwd();
const MOTION_DIR = path.join(ROOT, "public", "work", "motion");
const MOTION_JS_PATH = path.join(ROOT, "src", "data", "motion.js");

const POSTER_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const PREVIEW_EXTENSIONS = new Set([".mp4", ".webm"]);

function getStem(filePath) {
  if (!filePath || typeof filePath !== "string") return "";
  return path.parse(filePath.split("?")[0]).name;
}

function formatMotionEntry(entry) {
  const fields = Object.entries(entry).map(
    ([key, value]) => `    ${key}: ${JSON.stringify(value)},`
  );
  return `  {\n${fields.join("\n")}\n  },`;
}

async function hashFileShort(filePath) {
  const buf = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 8);
}

async function detectPosterOrientation(filePath) {
  try {
    const meta = await sharp(filePath).metadata();
    if (!meta.width || !meta.height) return null;
    const swapped = meta.orientation >= 5 && meta.orientation <= 8;
    const width = swapped ? meta.height : meta.width;
    const height = swapped ? meta.width : meta.height;
    return height > width ? "portrait" : "landscape";
  } catch {
    return null;
  }
}

async function main() {
  await fs.mkdir(MOTION_DIR, { recursive: true });

  const entries = await fs.readdir(MOTION_DIR, { withFileTypes: true });
  const filesByStem = new Map();

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    const stem = path.parse(entry.name).name;

    if (!POSTER_EXTENSIONS.has(ext) && !PREVIEW_EXTENSIONS.has(ext)) {
      continue;
    }

    const fullFilePath = path.join(MOTION_DIR, entry.name);
    const current = filesByStem.get(stem) || {
      poster: "",
      preview: "",
      orientation: null,
    };

    if (POSTER_EXTENSIONS.has(ext) && !current.poster) {
      const hash = await hashFileShort(fullFilePath);
      current.poster = `/work/motion/${entry.name}?v=${hash}`;
      current.orientation = await detectPosterOrientation(fullFilePath);
    }
    if (PREVIEW_EXTENSIONS.has(ext) && !current.preview) {
      const hash = await hashFileShort(fullFilePath);
      current.preview = `/work/motion/${entry.name}?v=${hash}`;
    }
    filesByStem.set(stem, current);
  }

  let existingMotion = [];
  try {
    const mod = await import(`${pathToFileURL(MOTION_JS_PATH).href}?t=${Date.now()}`);
    if (Array.isArray(mod.motion)) {
      existingMotion = mod.motion;
    }
  } catch {
    existingMotion = [];
  }

  let updated = 0;
  let removed = 0;
  const matchedStems = new Set();
  const kept = [];

  for (const entry of existingMotion) {
    const stem =
      getStem(entry.poster) || getStem(entry.preview) || entry.id || "";
    const disk = filesByStem.get(stem);

    if (!disk) {
      removed += 1;
      continue;
    }

    matchedStems.add(stem);
    const nextOrientation =
      disk.orientation || entry.orientation || "landscape";
    const nextEntry = {
      ...entry,
      orientation: nextOrientation,
      poster: disk.poster,
      preview: disk.preview,
    };

    if (
      nextEntry.poster !== (entry.poster || "") ||
      nextEntry.preview !== (entry.preview || "") ||
      nextEntry.orientation !== (entry.orientation || "landscape")
    ) {
      updated += 1;
    }

    kept.push(nextEntry);
  }

  const sortedNewStems = Array.from(filesByStem.keys())
    .filter((stem) => !matchedStems.has(stem))
    .sort((a, b) => a.localeCompare(b));

  const newEntries = sortedNewStems.map((stem) => {
    const disk = filesByStem.get(stem);
    return {
      id: stem,
      title: "TITLE HERE",
      tools: "AFTER EFFECTS",
      description: "[YOUR DESCRIPTION]",
      orientation: disk.orientation || "landscape",
      poster: disk.poster,
      preview: disk.preview,
      videoUrl: "",
    };
  });

  const added = newEntries.length;

  if (added > 0 || updated > 0 || removed > 0) {
    const merged = [...kept, ...newEntries];
    const content = `export const motion = [\n${merged
      .map(formatMotionEntry)
      .join("\n")}\n];\n`;
    await fs.writeFile(MOTION_JS_PATH, content, "utf8");
  }

  console.log(
    `process-motion: ${added} added, ${updated} updated, ${removed} removed, ${kept.length + added} total in src/data/motion.js`
  );
}

main().catch((err) => {
  console.error("process-motion failed:", err);
  process.exit(1);
});
