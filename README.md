# Ankit Singh Rawat — Portfolio

Static portfolio website built with **React**, **Vite**, and **Tailwind CSS**, designed to deploy directly to Vercel with zero backend or database.

## 1. How to Run the Site Locally

Requirements: **Node.js** (v18+ recommended).

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
   Open the local URL printed in the terminal (usually `http://localhost:5173`).
3. Create a production build:
   ```bash
   npm run build
   ```
4. Preview the production build locally:
   ```bash
   npm run preview
   ```

## 2. How to Edit Text, Links, and Resume

- **Text, Skills, Experience, Education, Project, and Contact links**:
  Edit `src/data/site.js`.
  - Replace placeholders like `"[YOUR INTRO LINE]"`, `"[YOUR ABOUT PARAGRAPH]"`, and GitHub's `"[PLACEHOLDER]"` with your real copy and URL.
  - Skills badge counts (`Design & Motion Tools` and `MERN & Web Stack`) are calculated automatically from the arrays in `src/data/site.js`.
- **Resume PDF**:
  Place your PDF file at `public/resume.pdf`. The `RESUME` button in the top navigation bar links directly to `/resume.pdf`.

## 3. How to Add a Design Image (`01 — WORK`)

Raw exports stay out of Git (`public/work/design/original/` is git-ignored), while the processed WebP files and JSON manifest are committed.

1. Export your finished piece from Photoshop / Illustrator / CorelDraw as `.jpg`, `.jpeg`, `.png`, or `.webp` at full size.
2. Name it with a numeric prefix for display order (for example `01-poster-name.jpg`) and drop it into:
   ```
   public/work/design/original/
   ```
   *(Optional Before/After)*: To enable a **Before / After** toggle on that image, also drop a matching file ending in `-before` (for example `01-poster-name-before.jpg`) into the same folder.
3. Run the image processing script:
   ```bash
   npm run images
   ```
   This creates/updates:
   - `public/work/design/full/*.webp` (long edge max `2000px`, quality `80`, never upscaled)
   - `public/work/design/thumb/*.webp` (width `800px`, never upscaled)
   - `src/data/work.images.json` (dimensions and paths sorted by file name)
   - `src/data/work.js` (automatically appends a starter template object for new images and removes entries whose source image was deleted, while keeping existing entries intact)
   Unchanged images are skipped automatically; removed originals have their stale WebP outputs and `work.js` entries cleaned up automatically.
4. Edit the new entry in `src/data/work.js` with your real details:
   ```js
   {
     file: "01-poster-name.jpg",
     title: "Poster Title",
     category: "POSTER",
     tools: "PHOTOSHOP",
     description: "Short project description.",
   }
   ```
5. Commit and push to deploy.

## 4. How to Add a Motion Video (`02 — MOTION`)

Full-length videos are hosted on YouTube (Unlisted) or Vimeo; only a short silent preview clip and poster image live in the repository.

1. Export your finished video from After Effects or Premiere Pro as an H.264 `.mp4`.
2. Upload the full video to YouTube (Unlisted) or Vimeo and copy its URL.
3. Generate a short silent preview loop (3–5 seconds, 720px wide, under ~3 MB) using `ffmpeg`:
   ```bash
   ffmpeg -i input.mp4 -ss 0 -t 4 -vf "scale=720:-2,fps=24" -an -c:v libx264 -crf 28 -preset slow -movflags +faststart preview.mp4
   ```
4. Generate a 1280px poster image using `ffmpeg`:
   ```bash
   ffmpeg -i input.mp4 -ss 1 -frames:v 1 -vf scale=1280:-2 poster.jpg
   ```
#### Step 3: Add Files to `public/work/motion/` and Run `npm run motion`
Drop your `.jpg` poster and/or `.mp4` preview loop in `public/work/motion/` with matching names (for example `03-logo-reveal.mp4` and `03-logo-reveal.jpg`), then run:
```bash
npm run motion
```
This automatically adds a starter entry in `src/data/motion.js` (whether you dropped both `.jpg` + `.mp4` or just one of them), updates `poster`/`preview` if you add the missing file later, and removes entries whose files were deleted.

#### Step 4: Fill In Your Video Details in `src/data/motion.js`
Open `src/data/motion.js` and replace `"TITLE HERE"`, `tools`, `description`, `orientation`, and `videoUrl`:
   ```js
   {
     id: "03-logo-reveal",
     title: "Logo Reveal",
     tools: "AFTER EFFECTS",
     description: "Short motion description.",
     orientation: "landscape", // or "portrait" for 9:16 vertical videos / Shorts
     poster: "/work/motion/03-logo-reveal.jpg",
     preview: "/work/motion/03-logo-reveal.mp4",
     videoUrl: "https://youtu.be/YOUR_VIDEO_ID",
   }
   ```
   Commit and push to deploy.

## 5. How to Deploy on Vercel

1. Push this repository to GitHub (make sure `public/work/design/full/`, `public/work/design/thumb/`, `public/work/motion/`, and `src/data/work.images.json` are committed).
2. In Vercel, click **Add New → Project** and import your GitHub repository.
3. Vercel automatically detects Vite with:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. Every subsequent push to your main branch automatically rebuilds and redeploys the site.
