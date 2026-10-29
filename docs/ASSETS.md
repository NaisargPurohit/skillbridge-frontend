# SkillBridge Story Assets Guide

This guide describes how to import, process, verify, and deliver video clips and image sequences for the SkillBridge scroll-driven landing story (Scenes S0 to S9).

---

## 1. Quick Start for Teammates

### Step 1: Save Raw Video Clips
Drop raw source clips (from Google Flow or 3D animations) into the `assets-raw/` folder at the project root:

```text
assets-raw/
  ├── gap.mp4       # Scene S1 (Sequence: Classroom vs Real Work)
  ├── work.mp4      # Scene S5 (Sequence: Milestone Momentum & Streak)
  ├── impact.mp4    # Scene S7 (Sequence: Verified Impact Passport)
  ├── hero-loop.mp4 # Scene S2 (Loop: 100 SkillCoins rotating balance)
  └── [or s0.mp4..s9.mp4 for direct scene numbering]
```

> **Note**: `assets-raw/` is git-ignored and will never be published to production or overwritten by scripts.

### Step 2: Install ffmpeg (if not already installed)
Asset transcoding uses `ffmpeg` and `ffprobe`:
- **Windows (PowerShell)**: `winget install Gyan.FFmpeg` or `choco install ffmpeg`
- **macOS**: `brew install ffmpeg`
- **Linux (Ubuntu/Debian)**: `sudo apt update && sudo apt install ffmpeg`

### Step 3: Run the Asset Processor
Run the automated pipeline to transcode raw clips into desktop/mobile frames, posters, and web video:

```bash
npm run assets:process
```

To process an individual scene or customize framerate:
```bash
node scripts/processAssets.mjs --scene s1 --fps 15
node scripts/processAssets.mjs --scene hero-loop
```

### Step 4: Validate Against Quality & Performance Budgets
Run the verification script to confirm frame continuity, dimensions, and file size budgets:

```bash
npm run assets:check
```

---

## 2. Transcoding Specifications

The processor script (`scripts/processAssets.mjs`) automatically applies the following standards:

### Sequence Scenes (`s0`, `s1`, `s3`, `s4`, `s5`, `s6`, `s7`, `s8`, `s9`)
- **Framerate**: 15 fps (smooth scrub feel while keeping total byte weight low).
- **Desktop Frames** (`public/story/<scene>/d/`):
  - Resolution: 1280px wide (auto height, preserving aspect ratio).
  - Format: WebP (`-c:v libwebp -quality 70 -lossless 0 -compression_level 4`).
  - Naming: `0000.webp`, `0001.webp`, ... (4-digit zero padded).
- **Mobile Frames** (`public/story/<scene>/m/`):
  - Resolution: 720px wide (auto height).
  - Format: WebP (`-quality 65`).
  - Naming: `0000.webp`, `0001.webp`, ...
- **Poster** (`public/story/<scene>/poster.webp`):
  - Extracted from the exact midpoint of the video clip (`duration / 2`).
  - Resolution: 1280px wide, WebP quality 80.

### Loop Scenes (`s2`)
- **WebM** (`public/story/<scene>/loop.webm`):
  - Codec: VP9 (`-c:v libvpx-vp9 -crf 34 -b:v 0`), no audio (`-an`).
- **MP4** (`public/story/<scene>/loop.mp4`):
  - Codec: H.264 (`-c:v libx264 -crf 26 -pix_fmt yuv420p -movflags +faststart`), no audio (`-an`).
- **Poster** (`public/story/<scene>/poster.webp`):
  - Midpoint frame, WebP quality 80.

---

## 3. Performance Budgets

The verification checker (`npm run assets:check`) enforces hard file size caps:

| Asset Category | Target Budget | Hard Cap | Action on Failure |
| :--- | :--- | :--- | :--- |
| **Desktop Sequence** (`/d/`) | < 5.0 MB | **8.0 MB** | Lower WebP quality or reduce FPS |
| **Mobile Sequence** (`/m/`) | < 2.0 MB | **3.0 MB** | Lower WebP quality (e.g. 60) |
| **Loop MP4** (`loop.mp4`) | < 1.8 MB | **2.5 MB** | Increase CRF (e.g. 28) |
| **Loop WebM** (`loop.webm`) | < 1.0 MB | **1.5 MB** | Increase CRF (e.g. 36) |

---

## 4. Manifest Schema (`public/story/manifest.json`)

`public/story/manifest.json` tracks all story media. It contains two scene types:

### Sequence Scene
```json
{
  "type": "sequence",
  "dir": "/story/s1",
  "frames": 60,
  "start": 0,
  "digits": 4,
  "ext": "webp",
  "desktop": { "folder": "d", "width": 1280, "height": 720 },
  "mobile": { "folder": "m", "width": 720, "height": 405 },
  "poster": "/story/s1/poster.webp",
  "focal": [0.5, 0.4],
  "alt": "Split view comparing textbook theory with real campus deliverables.",
  "bg": "#FAF7F2"
}
```

### Loop Scene
```json
{
  "type": "loop",
  "mp4": "/story/s2/loop.mp4",
  "webm": "/story/s2/loop.webm",
  "poster": "/story/s2/poster.webp",
  "focal": [0.5, 0.5],
  "alt": "Golden 3D SkillCoin rotating smoothly with warm amber light.",
  "bg": "#0B1F1D"
}
```

---

## 5. Procedural Placeholders & Fallback Guarantee

**The website will never break or throw errors when assets are missing.**
- If a scene folder has no files on disk, `useSceneMedia` and `ScrollSequence` render procedural SVG/canvas animations using brand colors (`ink #0B1F1D`, `teal #0F766E`, `sand #FAF7F2`, `amber #F59E0B`, `leaf #16A34A`).
- The checker (`npm run assets:check`) marks missing scenes as `PLACEHOLDER` and exits with code 0.

---

## 6. Hand-off Checklist

Before opening a pull request with new processed assets:

- [ ] Raw clips placed in `assets-raw/` (verify they are not tracked by git).
- [ ] Run `npm run assets:process`.
- [ ] Run `npm run assets:check` — all scenes must report `PASS` or `PLACEHOLDER`, 0 failures.
- [ ] Open `/dev/media` in your browser and test smooth scrubbing on desktop and mobile viewports.
- [ ] Verify alt text in `public/story/manifest.json` describes the visual clearly for screen readers.
- [ ] Verify focal coordinates `[fx, fy]` accurately center the subject on mobile portrait screens.
- [ ] Verify `npm test` and `npm run build` succeed without errors.
