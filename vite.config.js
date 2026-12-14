import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const MIME_TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function serveWorkMediaDevPlugin() {
  const workRoot = path.resolve(process.cwd(), "public", "work");

  return {
    name: "serve-work-media-dev",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== "GET" && req.method !== "HEAD")) {
          return next();
        }

        const cleanUrl = decodeURIComponent(req.url.split("?")[0]);
        if (!cleanUrl.startsWith("/work/")) {
          return next();
        }

        const relPath = cleanUrl.slice("/work/".length);
        const targetPath = path.resolve(workRoot, relPath);
        if (!targetPath.startsWith(workRoot + path.sep)) {
          return next();
        }

        let stat;
        try {
          stat = fs.statSync(targetPath);
          if (!stat.isFile()) return next();
        } catch {
          return next();
        }

        const ext = path.extname(targetPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        res.setHeader("Content-Type", contentType);
        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Cache-Control", "no-store");

        const range = req.headers.range;
        if (range) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(range);
          if (match) {
            const start = match[1] ? Number(match[1]) : 0;
            const end = match[2]
              ? Math.min(Number(match[2]), stat.size - 1)
              : stat.size - 1;
            if (start <= end && start < stat.size) {
              res.statusCode = 206;
              res.setHeader(
                "Content-Range",
                `bytes ${start}-${end}/${stat.size}`
              );
              res.setHeader("Content-Length", end - start + 1);
              if (req.method === "HEAD") return res.end();
              return fs
                .createReadStream(targetPath, { start, end })
                .pipe(res);
            }
          }
        }

        res.setHeader("Content-Length", stat.size);
        if (req.method === "HEAD") return res.end();
        return fs.createReadStream(targetPath).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveWorkMediaDevPlugin()],
  server: {
    watch: {
      ignored: ["**/public/work/**"],
    },
  },
});
