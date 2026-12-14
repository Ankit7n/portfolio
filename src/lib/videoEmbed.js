const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{6,32}$/;
const VIMEO_ID_PATTERN = /^\d{4,20}$/;

function extractYouTubeId(parsed) {
  const host = parsed.hostname.replace(/^www\./, "").replace(/^m\./, "");

  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0] || "";
    return YOUTUBE_ID_PATTERN.test(id) ? id : null;
  }

  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parsed.pathname === "/watch") {
      const id = parsed.searchParams.get("v") || "";
      return YOUTUBE_ID_PATTERN.test(id) ? id : null;
    }

    const segments = parsed.pathname.split("/").filter(Boolean);
    if (
      segments.length >= 2 &&
      (segments[0] === "shorts" || segments[0] === "embed")
    ) {
      return YOUTUBE_ID_PATTERN.test(segments[1]) ? segments[1] : null;
    }
  }

  return null;
}

function extractVimeoId(parsed) {
  const host = parsed.hostname.replace(/^www\./, "");
  if (host !== "vimeo.com" && host !== "player.vimeo.com") {
    return null;
  }

  const segments = parsed.pathname.split("/").filter(Boolean);
  for (let i = segments.length - 1; i >= 0; i -= 1) {
    if (VIMEO_ID_PATTERN.test(segments[i])) {
      return segments[i];
    }
  }

  return null;
}

export function getVideoEmbed(url) {
  if (!url || typeof url !== "string" || !url.trim()) {
    return {
      embedUrl: null,
      error: "NO VIDEO URL SET YET — ADD A YOUTUBE OR VIMEO LINK IN SRC/DATA/MOTION.JS.",
    };
  }

  let parsed;
  try {
    parsed = new URL(url.trim());
  } catch {
    return {
      embedUrl: null,
      error: "INVALID VIDEO URL — USE A VALID YOUTUBE OR VIMEO LINK.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      embedUrl: null,
      error: "UNSUPPORTED VIDEO URL — USE A YOUTUBE OR VIMEO LINK.",
    };
  }

  const youtubeId = extractYouTubeId(parsed);
  if (youtubeId) {
    const isShort = parsed.pathname.split("/").filter(Boolean)[0] === "shorts";
    return {
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}`,
      isPortrait: isShort,
      error: null,
    };
  }

  const vimeoId = extractVimeoId(parsed);
  if (vimeoId) {
    return {
      embedUrl: `https://player.vimeo.com/video/${vimeoId}`,
      isPortrait: false,
      error: null,
    };
  }

  return {
    embedUrl: null,
    isPortrait: false,
    error: "UNSUPPORTED VIDEO URL — ONLY YOUTUBE AND VIMEO LINKS ARE SUPPORTED.",
  };
}
