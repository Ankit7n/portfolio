import { work } from "../data/work";
import { motion } from "../data/motion";

export function parseToolTokens(raw) {
  return String(raw || "")
    .split(/\/\/|\/|,/)
    .map((part) => part.trim().toUpperCase())
    .filter(Boolean);
}

export function pickRandomSubset(list, count) {
  const pool = [...list];
  const chosen = new Set();
  while (chosen.size < Math.min(count, list.length)) {
    const idx = Math.floor(Math.random() * pool.length);
    chosen.add(pool.splice(idx, 1)[0]);
  }
  return chosen;
}

const DESIGN_TOKEN_MAP = {
  "ADOBE PHOTOSHOP": "PHOTOSHOP",
  "ADOBE ILLUSTRATOR": "ILLUSTRATOR",
  "FIGMA": "FIGMA",
  "ADOBE AFTER EFFECTS": "AFTER EFFECTS",
  "ADOBE PREMIERE PRO": "PREMIERE PRO",
};

export const MARQUEE_TARGETS = {
  POSTERS: { sectionId: "work", filter: "PHOTOSHOP" },
  MOTION: { sectionId: "motion", filter: "ALL" },
  BRANDING: { sectionId: "work", filter: "ILLUSTRATOR" },
  SOCIAL: { sectionId: "work", filter: "ALL" },
};

function countTokenMatches(token) {
  const workCount = work.filter((item) =>
    parseToolTokens(item.tools).includes(token)
  ).length;
  const motionCount = motion.filter((item) =>
    parseToolTokens(item.tools).includes(token)
  ).length;
  return { workCount, motionCount };
}

export function getSkillSpotlight(label, group) {
  const upper = label.toUpperCase();
  const mappedToken = DESIGN_TOKEN_MAP[upper];

  if (mappedToken) {
    const { workCount, motionCount } = countTokenMatches(mappedToken);
    const parts = [];
    if (workCount > 0) {
      parts.push(`${workCount} DESIGN ${workCount === 1 ? "PIECE" : "PIECES"}`);
    }
    if (motionCount > 0) {
      parts.push(`${motionCount} MOTION ${motionCount === 1 ? "REEL" : "REELS"}`);
    }

    if (workCount > 0) {
      return {
        label,
        summary: `${parts.join(" + ")} — CLICK TO FILTER 01 WORK`,
        target: { sectionId: "work", filter: mappedToken },
      };
    }

    if (motionCount > 0) {
      return {
        label,
        summary: `${parts.join(" + ")} — CLICK TO FILTER 02 MOTION`,
        target: { sectionId: "motion", filter: mappedToken },
      };
    }
  }

  if (group === "design") {
    return {
      label,
      summary: "PART OF DESIGN SUITE — CLICK TO BROWSE 01 WORK",
      target: { sectionId: "work", filter: "ALL" },
    };
  }

  return {
    label,
    summary: "USED IN WHITEHAT CODERS MERN SYSTEM — CLICK TO VIEW PROJECT",
    target: { sectionId: "also-built", filter: null },
  };
}
