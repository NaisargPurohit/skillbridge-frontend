#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseWebPDimensions } from './checkAssets.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_PROJECT_ROOT = path.resolve(__dirname, '..');

/**
 * Standard mapping between raw video files in assets-raw/ and landing scenes.
 */
export const RAW_FILE_MAPPINGS = {
  gap: { sceneId: 's1', type: 'sequence', filename: 'gap.mp4' },
  work: { sceneId: 's5', type: 'sequence', filename: 'work.mp4' },
  impact: { sceneId: 's7', type: 'sequence', filename: 'impact.mp4' },
  'hero-loop': { sceneId: 's2', type: 'loop', filename: 'hero-loop.mp4' },
  // Direct scene ID mappings
  s0: { sceneId: 's0', type: 'sequence', filename: 's0.mp4' },
  s1: { sceneId: 's1', type: 'sequence', filename: 's1.mp4' },
  s2: { sceneId: 's2', type: 'loop', filename: 's2.mp4' },
  s3: { sceneId: 's3', type: 'sequence', filename: 's3.mp4' },
  s4: { sceneId: 's4', type: 'sequence', filename: 's4.mp4' },
  s5: { sceneId: 's5', type: 'sequence', filename: 's5.mp4' },
  s6: { sceneId: 's6', type: 'sequence', filename: 's6.mp4' },
  s7: { sceneId: 's7', type: 'sequence', filename: 's7.mp4' },
  s8: { sceneId: 's8', type: 'sequence', filename: 's8.mp4' },
  s9: { sceneId: 's9', type: 'sequence', filename: 's9.mp4' },
};

/**
 * Checks whether ffmpeg and ffprobe are available in the current environment.
 * @returns {boolean}
 */
export function hasFfmpeg() {
  try {
    execSync('ffmpeg -version', { stdio: 'ignore' });
    execSync('ffprobe -version', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Prints installation instructions for ffmpeg across supported operating systems.
 */
export function printFfmpegInstallInstructions() {
  console.error('\n========================================================================');
  console.error('❌ ERROR: ffmpeg / ffprobe is not installed or not in your system PATH.');
  console.error('========================================================================\n');
  console.error('SkillBridge asset processing requires ffmpeg to transcode raw clips.');
  console.error('\nInstallation instructions:');
  console.error('  • Windows (PowerShell):  winget install Gyan.FFmpeg');
  console.error('                           or: choco install ffmpeg');
  console.error('  • macOS (Homebrew):      brew install ffmpeg');
  console.error('  • Linux (Ubuntu/Debian): sudo apt update && sudo apt install ffmpeg');
  console.error('  • Direct Download:       https://ffmpeg.org/download.html\n');
  console.error('After installing, restart your terminal and run `npm run assets:process`.\n');
}

/**
 * Reads video duration in seconds via ffprobe.
 * @param {string} filePath
 * @returns {number}
 */
export function probeDuration(filePath) {
  try {
    const cmd = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`;
    const out = execSync(cmd, { encoding: 'utf8' }).trim();
    const sec = parseFloat(out);
    return Number.isFinite(sec) && sec > 0 ? sec : 2.0;
  } catch {
    return 2.0;
  }
}

/**
 * Reads width and height of a media file via ffprobe.
 * @param {string} filePath
 * @returns {{ width: number, height: number } | null}
 */
export function probeDimensions(filePath) {
  try {
    const cmd = `ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "${filePath}"`;
    const out = execSync(cmd, { encoding: 'utf8' }).trim();
    const [w, h] = out.split('x').map(Number);
    if (w && h) return { width: w, height: h };
  } catch {
    // ignore
  }

  // Fallback: if it's a WebP file, parse its header directly
  if (filePath.endsWith('.webp') && fs.existsSync(filePath)) {
    return parseWebPDimensions(fs.readFileSync(filePath));
  }

  return null;
}

/**
 * Updates public/story/manifest.json with new scene details, preserving un-processed
 * scenes, existing alt text, focal points, and background colors.
 *
 * @param {object} options
 * @param {string} options.manifestPath
 * @param {string} options.sceneId
 * @param {object} options.sceneData
 * @returns {object} Updated manifest object
 */
export function updateManifestWithSceneData({ manifestPath, sceneId, sceneData }) {
  let manifest = {
    version: '1.0.0',
    totalScenes: 10,
    scenes: {},
  };

  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch {
      // ignore parse error and use default template
    }
  }

  if (!manifest.scenes) {
    manifest.scenes = {};
  }

  const existingScene = manifest.scenes[sceneId] || {};

  // Merge, strictly preserving alt, focal, and bg
  manifest.scenes[sceneId] = {
    ...existingScene,
    ...sceneData,
    alt: existingScene.alt || sceneData.alt || '',
    focal: existingScene.focal || sceneData.focal || [0.5, 0.5],
    bg: existingScene.bg || sceneData.bg || '#0B1F1D',
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return manifest;
}

/**
 * Main asset processing orchestrator.
 *
 * @param {object} options
 * @param {string} [options.projectRoot]
 * @param {string} [options.sceneFilter]
 * @param {number} [options.fps]
 * @returns {Promise<{ processed: string[], skipped: string[] }>}
 */
export async function processAssets({
  projectRoot = DEFAULT_PROJECT_ROOT,
  sceneFilter = null,
  fps = 15,
} = {}) {
  const rawDir = path.resolve(projectRoot, 'assets-raw');
  const storyDir = path.resolve(projectRoot, 'public/story');
  const manifestPath = path.resolve(storyDir, 'manifest.json');

  if (!fs.existsSync(rawDir)) {
    console.log(`Directory ${rawDir} not found. Creating assets-raw folder...`);
    fs.mkdirSync(rawDir, { recursive: true });
  }

  // Find candidate files in assets-raw
  const tasksToProcess = [];

  for (const [key, mapping] of Object.entries(RAW_FILE_MAPPINGS)) {
    if (sceneFilter && sceneFilter !== key && sceneFilter !== mapping.sceneId) {
      continue;
    }

    const candidatePath = path.resolve(rawDir, mapping.filename);
    if (fs.existsSync(candidatePath)) {
      tasksToProcess.push({
        name: key,
        rawPath: candidatePath,
        sceneId: mapping.sceneId,
        type: mapping.type,
      });
    }
  }

  if (tasksToProcess.length === 0) {
    console.log('\n========================================================================');
    console.log('SkillBridge Asset Processor');
    console.log('========================================================================\n');
    console.log('ℹ️  No matching raw video files found in assets-raw/.');
    console.log('   Expected inputs (drop any into assets-raw/):');
    console.log('   - gap.mp4       -> Scene S1 (Sequence)');
    console.log('   - work.mp4      -> Scene S5 (Sequence)');
    console.log('   - impact.mp4    -> Scene S7 (Sequence)');
    console.log('   - hero-loop.mp4 -> Scene S2 (Loop)');
    console.log('   - or s0.mp4..s9.mp4 for direct scene numbering.\n');
    console.log('Website continues running safely with procedural placeholders.\n');
    return { processed: [], skipped: [] };
  }

  // Verify ffmpeg presence
  if (!hasFfmpeg()) {
    printFfmpegInstallInstructions();
    process.exit(1);
  }

  const processed = [];
  const skipped = [];

  for (const task of tasksToProcess) {
    const { sceneId, rawPath, type } = task;
    console.log(`\n▶ Processing [${sceneId.toUpperCase()}] from ${path.basename(rawPath)} (type: ${type})...`);

    const sceneOutputDir = path.resolve(storyDir, sceneId);
    fs.mkdirSync(sceneOutputDir, { recursive: true });

    const duration = probeDuration(rawPath);
    const midTime = (duration / 2).toFixed(2);

    if (type === 'sequence') {
      const desktopDir = path.resolve(sceneOutputDir, 'd');
      const mobileDir = path.resolve(sceneOutputDir, 'm');
      fs.mkdirSync(desktopDir, { recursive: true });
      fs.mkdirSync(mobileDir, { recursive: true });

      // Clean existing frames
      for (const f of fs.readdirSync(desktopDir)) fs.unlinkSync(path.join(desktopDir, f));
      for (const f of fs.readdirSync(mobileDir)) fs.unlinkSync(path.join(mobileDir, f));

      // 1. Desktop frames (1280 wide, WebP q70, Lanczos filter)
      const dCmd = `ffmpeg -y -i "${rawPath}" -vf "fps=${fps},scale=1280:-2:flags=lanczos" -start_number 0 -c:v libwebp -quality 70 "${path.join(
        desktopDir,
        '%04d.webp'
      )}"`;
      execSync(dCmd, { stdio: 'inherit' });

      // 2. Mobile frames (720 wide, WebP q65)
      const mCmd = `ffmpeg -y -i "${rawPath}" -vf "fps=${fps},scale=720:-2:flags=lanczos" -start_number 0 -c:v libwebp -quality 65 "${path.join(
        mobileDir,
        '%04d.webp'
      )}"`;
      execSync(mCmd, { stdio: 'inherit' });

      // 3. Middle Poster (1280 wide, WebP q80)
      const posterPath = path.resolve(sceneOutputDir, 'poster.webp');
      const pCmd = `ffmpeg -y -ss ${midTime} -i "${rawPath}" -vframes 1 -vf "scale=1280:-2:flags=lanczos" -c:v libwebp -quality 80 "${posterPath}"`;
      execSync(pCmd, { stdio: 'inherit' });

      // Count generated frames
      const writtenFrames = fs.readdirSync(desktopDir).filter((f) => f.endsWith('.webp')).length;

      // Probe actual dimensions
      const sampleD = path.join(desktopDir, '0000.webp');
      const sampleM = path.join(mobileDir, '0000.webp');
      const dDims = probeDimensions(sampleD) || { width: 1280, height: 720 };
      const mDims = probeDimensions(sampleM) || { width: 720, height: 405 };

      updateManifestWithSceneData({
        manifestPath,
        sceneId,
        sceneData: {
          type: 'sequence',
          dir: `/story/${sceneId}`,
          frames: writtenFrames,
          start: 0,
          digits: 4,
          ext: 'webp',
          desktop: { folder: 'd', width: dDims.width, height: dDims.height },
          mobile: { folder: 'm', width: mDims.width, height: mDims.height },
          poster: `/story/${sceneId}/poster.webp`,
        },
      });

      console.log(`  ✓ Written ${writtenFrames} frames (Desktop: ${dDims.width}x${dDims.height}, Mobile: ${mDims.width}x${mDims.height})`);
      processed.push(sceneId);
    } else if (type === 'loop') {
      const mp4Path = path.resolve(sceneOutputDir, 'loop.mp4');
      const webmPath = path.resolve(sceneOutputDir, 'loop.webm');
      const posterPath = path.resolve(sceneOutputDir, 'poster.webp');

      // 1. MP4 (H.264, CRF 26, no audio, faststart)
      const mp4Cmd = `ffmpeg -y -i "${rawPath}" -an -c:v libx264 -crf 26 -pix_fmt yuv420p -movflags +faststart "${mp4Path}"`;
      execSync(mp4Cmd, { stdio: 'inherit' });

      // 2. WebM (VP9, CRF 34, no audio)
      const webmCmd = `ffmpeg -y -i "${rawPath}" -an -c:v libvpx-vp9 -crf 34 -b:v 0 "${webmPath}"`;
      execSync(webmCmd, { stdio: 'inherit' });

      // 3. Middle Poster
      const pCmd = `ffmpeg -y -ss ${midTime} -i "${rawPath}" -vframes 1 -vf "scale=1280:-2:flags=lanczos" -c:v libwebp -quality 80 "${posterPath}"`;
      execSync(pCmd, { stdio: 'inherit' });

      updateManifestWithSceneData({
        manifestPath,
        sceneId,
        sceneData: {
          type: 'loop',
          mp4: `/story/${sceneId}/loop.mp4`,
          webm: `/story/${sceneId}/loop.webm`,
          poster: `/story/${sceneId}/poster.webp`,
        },
      });

      console.log(`  ✓ Loop media generated (MP4 + WebM + Poster)`);
      processed.push(sceneId);
    }
  }

  console.log(`\n✅ Completed asset processing: ${processed.length} scenes updated in manifest.json\n`);
  return { processed, skipped };
}

// CLI Execution entry point
if (process.argv[1] === __filename) {
  const args = process.argv.slice(2);
  let sceneFilter = null;
  let fps = 15;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--scene' && args[i + 1]) {
      sceneFilter = args[i + 1];
      i++;
    } else if (args[i] === '--fps' && args[i + 1]) {
      fps = parseInt(args[i + 1], 10) || 15;
      i++;
    }
  }

  processAssets({ sceneFilter, fps }).catch((err) => {
    console.error('Error during asset processing:', err.message);
    process.exit(1);
  });
}
