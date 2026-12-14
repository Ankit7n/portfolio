const cacheMap = new Map();

/**
 * Fetches and caches a PDF into an in-memory Blob URL once per session.
 * Multiple callers share the same in-flight promise.
 */
export function loadResumeBlob(url, onProgress) {
  if (!url || typeof window === "undefined") {
    return Promise.reject(new Error("Invalid resume URL"));
  }

  const existing = cacheMap.get(url);
  if (existing?.status === "ready") {
    onProgress?.(100, existing.sizeKb);
    return Promise.resolve(existing.data);
  }
  if (existing?.status === "pending") {
    if (onProgress && existing.listeners) {
      existing.listeners.add(onProgress);
    }
    return existing.promise;
  }

  const listeners = new Set();
  if (onProgress) listeners.add(onProgress);

  const entry = {
    status: "pending",
    listeners,
    promise: null,
    data: null,
    sizeKb: null,
  };

  entry.promise = (async () => {
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const totalBytes = Number(response.headers.get("content-length")) || 0;
    const sizeKb = totalBytes ? Math.round(totalBytes / 1024) : null;
    let blob;

    if (response.body && totalBytes > 0) {
      const reader = response.body.getReader();
      const chunks = [];
      let received = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.length;
          const pct = Math.min(99, Math.round((received / totalBytes) * 100));
          for (const cb of entry.listeners) cb(pct, sizeKb);
        }
      }
      blob = new Blob(chunks, { type: "application/pdf" });
    } else {
      blob = await response.blob();
    }

    const finalKb = sizeKb || Math.round(blob.size / 1024);
    const blobUrl = URL.createObjectURL(blob);
    const result = { blobUrl, sizeKb: finalKb };

    entry.status = "ready";
    entry.data = result;
    entry.sizeKb = finalKb;
    for (const cb of entry.listeners) cb(100, finalKb);
    entry.listeners.clear();
    return result;
  })().catch((err) => {
    cacheMap.delete(url);
    throw err;
  });

  cacheMap.set(url, entry);
  return entry.promise;
}

export function prefetchResume(url) {
  if (!url || typeof window === "undefined") return;
  loadResumeBlob(url).catch(() => {
    // Silent background warm-up; errors are handled interactively in ResumeModal
  });
}

export function getCachedResumeSync(url) {
  const entry = cacheMap.get(url);
  return entry?.status === "ready" ? entry.data : null;
}
