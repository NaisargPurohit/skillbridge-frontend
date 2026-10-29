#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_PROJECT_ROOT = path.resolve(__dirname, '..');

// Budget limits in bytes
export const ASSET_BUDGETS = {
  desktopSequenceMaxBytes: 8 * 1024 * 1024, // 8 MB
  mobileSequenceMaxBytes: 3 * 1024 * 1024,  // 3 MB
  loopMp4MaxBytes: 2.5 * 1024 * 1024,       // 2.5 MB
  loopWebmMaxBytes: 1.5 * 1024 * 1024,      // 1.5 MB
};

/**
 * Extracts width and height from a WebP image buffer without external libraries.
 * @param {Buffer} buf
 * @returns {{ width: number, height: number } | null}
 */
export function parseWebPDimensions(buf) {
  if (!buf || buf.length < 30) return null;
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    return null;
  }

  const chunkType = buf.toString('ascii', 12, 16);

  // Extended WebP (VP8X)
  if (chunkType === 'VP8X' && buf.length >= 30) {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }

  // Lossy WebP (VP8 )
  if (chunkType === 'VP8 ' && buf.length >= 30) {
    const width = (buf[26] | (buf[27] << 8)) & 0x3fff;
    const height = (buf[28] | (buf[29] << 8)) & 0x3fff;
    return { width, height };
  }

  // Lossless WebP (VP8L)
  if (chunkType === 'VP8L' && buf.length >= 25) {
    const b1 = buf[21];
    const b2 = buf[22];
    const b3 = buf[23];
    const b4 = buf[24];
    const width = 1 + (((b2 & 0x3f) << 8) | b1);
    const height = 1 + (((b4 & 0xf) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6));
    return { width, height };
  }

  return null;
}

/**
 * Validates public/story files against the manifest definition.
 *
 * @param {object} options
 * @param {string} [options.projectRoot]
 * @param {string} [options.storyDir]
 * @param {string} [options.manifestPath]
 * @returns {{
 *   success: boolean,
 *   totalScenes: number,
 *   passedScenes: number,
 *   failedScenes: number,
 *   placeholderScenes: number,
 *   results: Array<{
 *     sceneId: string,
 *     type: string,
 *     status: 'PASS' | 'FAIL' | 'PLACEHOLDER',
 *     details: string,
 *     errors: string[]
 *   }>
 * }}
 */
export function checkAssets({
  projectRoot = DEFAULT_PROJECT_ROOT,
  storyDir = path.resolve(projectRoot, 'public/story'),
  manifestPath = path.resolve(storyDir, 'manifest.json'),
} = {}) {
  const results = [];

  if (!fs.existsSync(manifestPath)) {
    return {
      success: false,
      totalScenes: 0,
      passedScenes: 0,
      failedScenes: 0,
      placeholderScenes: 0,
      results: [
        {
          sceneId: 'all',
          type: 'none',
          status: 'FAIL',
          details: `Manifest file not found at ${manifestPath}`,
          errors: [`Missing manifest.json at ${manifestPath}`],
        },
      ],
    };
  }

  let manifest;
  try {
    const raw = fs.readFileSync(manifestPath, 'utf8');
    manifest = JSON.parse(raw);
  } catch (err) {
    return {
      success: false,
      totalScenes: 0,
      passedScenes: 0,
      failedScenes: 0,
      placeholderScenes: 0,
      results: [
        {
          sceneId: 'all',
          type: 'none',
          status: 'FAIL',
          details: `Invalid JSON in manifest.json: ${err.message}`,
          errors: [err.message],
        },
      ],
    };
  }

  const scenes = manifest.scenes || {};
  const sceneEntries = Array.isArray(scenes)
    ? scenes.map((s) => [s.id, s])
    : Object.entries(scenes);

  for (const [sceneId, scene] of sceneEntries) {
    const sceneDir = path.resolve(storyDir, sceneId);
    const errors = [];

    if (scene.type === 'sequence') {
      const desktopFolder = scene.desktop?.folder || 'd';
      const mobileFolder = scene.mobile?.folder || 'm';
      const dDir = path.resolve(sceneDir, desktopFolder);
      const mDir = path.resolve(sceneDir, mobileFolder);
      const posterPath = path.resolve(storyDir, (scene.poster || '').replace(/^\/story\//, ''));

      const hasDesktopDir = fs.existsSync(dDir);
      const hasMobileDir = fs.existsSync(mDir);
      const hasPoster = fs.existsSync(posterPath);

      // Check if scene has any media files on disk
      const desktopFiles = hasDesktopDir ? fs.readdirSync(dDir).filter((f) => !f.startsWith('.')) : [];
      const mobileFiles = hasMobileDir ? fs.readdirSync(mDir).filter((f) => !f.startsWith('.')) : [];

      if (desktopFiles.length === 0 && mobileFiles.length === 0 && !hasPoster) {
        results.push({
          sceneId,
          type: 'sequence',
          status: 'PLACEHOLDER',
          details: 'No asset files on disk (clean procedural fallback active)',
          errors: [],
        });
        continue;
      }

      // 1. Poster check
      if (!hasPoster) {
        errors.push(`Poster missing at: ${scene.poster}`);
      }

      // 2. Count match check
      const expectedFrames = scene.frames || 0;
      if (desktopFiles.length !== expectedFrames) {
        errors.push(`Desktop frame count mismatch: expected ${expectedFrames}, found ${desktopFiles.length}`);
      }
      if (mobileFiles.length !== expectedFrames) {
        errors.push(`Mobile frame count mismatch: expected ${expectedFrames}, found ${mobileFiles.length}`);
      }

      // 3. Contiguous numbering check
      const start = scene.start || 0;
      const digits = scene.digits || 4;
      const ext = scene.ext || 'webp';
      const prefix = scene.prefix || '';

      let desktopSizeTotal = 0;
      for (let i = 0; i < expectedFrames; i++) {
        const frameNum = start + i;
        const expectedFilename = `${prefix}${String(frameNum).padStart(digits, '0')}.${ext}`;
        const filePath = path.join(dDir, expectedFilename);
        if (!fs.existsSync(filePath)) {
          errors.push(`Desktop frame missing or non-contiguous: ${expectedFilename}`);
          break; // break early to prevent spamming 100 errors
        } else {
          desktopSizeTotal += fs.statSync(filePath).size;
        }
      }

      let mobileSizeTotal = 0;
      for (let i = 0; i < expectedFrames; i++) {
        const frameNum = start + i;
        const expectedFilename = `${prefix}${String(frameNum).padStart(digits, '0')}.${ext}`;
        const filePath = path.join(mDir, expectedFilename);
        if (!fs.existsSync(filePath)) {
          errors.push(`Mobile frame missing or non-contiguous: ${expectedFilename}`);
          break;
        } else {
          mobileSizeTotal += fs.statSync(filePath).size;
        }
      }

      // 4. Per-scene size budget check
      if (desktopSizeTotal > ASSET_BUDGETS.desktopSequenceMaxBytes) {
        const mb = (desktopSizeTotal / (1024 * 1024)).toFixed(2);
        errors.push(`Desktop sequence exceeds 8 MB budget: ${mb} MB`);
      }
      if (mobileSizeTotal > ASSET_BUDGETS.mobileSequenceMaxBytes) {
        const mb = (mobileSizeTotal / (1024 * 1024)).toFixed(2);
        errors.push(`Mobile sequence exceeds 3 MB budget: ${mb} MB`);
      }

      // 5. Dimension checks (sample first frame)
      if (expectedFrames > 0 && desktopFiles.length > 0) {
        const firstFrameName = `${prefix}${String(start).padStart(digits, '0')}.${ext}`;
        const firstDFrame = path.join(dDir, firstFrameName);
        if (fs.existsSync(firstDFrame)) {
          const dims = parseWebPDimensions(fs.readFileSync(firstDFrame));
          if (dims && scene.desktop?.width && dims.width !== scene.desktop.width) {
            errors.push(`Desktop frame width mismatch: expected ${scene.desktop.width}, got ${dims.width}`);
          }
        }
      }

      const status = errors.length === 0 ? 'PASS' : 'FAIL';
      const details =
        errors.length === 0
          ? `${expectedFrames} frames (D: ${(desktopSizeTotal / 1024).toFixed(0)} KB, M: ${(mobileSizeTotal / 1024).toFixed(0)} KB)`
          : errors.join('; ');

      results.push({
        sceneId,
        type: 'sequence',
        status,
        details,
        errors,
      });
    } else if (scene.type === 'loop') {
      const mp4Path = path.resolve(storyDir, (scene.mp4 || '').replace(/^\/story\//, ''));
      const webmPath = path.resolve(storyDir, (scene.webm || '').replace(/^\/story\//, ''));
      const posterPath = path.resolve(storyDir, (scene.poster || '').replace(/^\/story\//, ''));

      const hasMp4 = fs.existsSync(mp4Path);
      const hasWebm = fs.existsSync(webmPath);
      const hasPoster = fs.existsSync(posterPath);

      if (!hasMp4 && !hasWebm && !hasPoster) {
        results.push({
          sceneId,
          type: 'loop',
          status: 'PLACEHOLDER',
          details: 'No asset files on disk (clean procedural fallback active)',
          errors: [],
        });
        continue;
      }

      if (!hasPoster) {
        errors.push(`Loop poster missing at: ${scene.poster}`);
      }

      let mp4Size = 0;
      if (!hasMp4) {
        errors.push(`Loop MP4 missing at: ${scene.mp4}`);
      } else {
        mp4Size = fs.statSync(mp4Path).size;
        if (mp4Size > ASSET_BUDGETS.loopMp4MaxBytes) {
          const mb = (mp4Size / (1024 * 1024)).toFixed(2);
          errors.push(`Loop MP4 exceeds 2.5 MB budget: ${mb} MB`);
        }
      }

      let webmSize = 0;
      if (!hasWebm) {
        errors.push(`Loop WebM missing at: ${scene.webm}`);
      } else {
        webmSize = fs.statSync(webmPath).size;
        if (webmSize > ASSET_BUDGETS.loopWebmMaxBytes) {
          const mb = (webmSize / (1024 * 1024)).toFixed(2);
          errors.push(`Loop WebM exceeds 1.5 MB budget: ${mb} MB`);
        }
      }

      const status = errors.length === 0 ? 'PASS' : 'FAIL';
      const details =
        errors.length === 0
          ? `MP4: ${(mp4Size / 1024).toFixed(0)} KB, WebM: ${(webmSize / 1024).toFixed(0)} KB`
          : errors.join('; ');

      results.push({
        sceneId,
        type: 'loop',
        status,
        details,
        errors,
      });
    } else {
      results.push({
        sceneId,
        type: scene.type || 'unknown',
        status: 'FAIL',
        details: `Unknown scene type: ${scene.type}`,
        errors: [`Unknown scene type: ${scene.type}`],
      });
    }
  }

  const failedScenes = results.filter((r) => r.status === 'FAIL').length;
  const passedScenes = results.filter((r) => r.status === 'PASS').length;
  const placeholderScenes = results.filter((r) => r.status === 'PLACEHOLDER').length;

  return {
    success: failedScenes === 0,
    totalScenes: results.length,
    passedScenes,
    failedScenes,
    placeholderScenes,
    results,
  };
}

/**
 * Formatted CLI printer for asset check summary.
 */
export function printCheckSummary(report) {
  console.log('\n========================================================================');
  console.log('SkillBridge Story Asset Verification');
  console.log('========================================================================\n');

  const rows = report.results.map((r) => ({
    Scene: r.sceneId.toUpperCase(),
    Type: r.type,
    Status: r.status,
    Details: r.details.length > 55 ? r.details.slice(0, 52) + '...' : r.details,
  }));

  console.table(rows);

  console.log(
    `Summary: ${report.totalScenes} total | ${report.passedScenes} passed | ${report.placeholderScenes} placeholders | ${report.failedScenes} failed\n`
  );

  if (report.failedScenes > 0) {
    console.error('❌ Asset verification FAILED. See issues listed above.\n');
  } else {
    console.log('✅ Asset verification PASSED. All scenes valid or using procedural placeholders.\n');
  }
}

// CLI Execution entry point
if (process.argv[1] === __filename) {
  const report = checkAssets();
  printCheckSummary(report);
  process.exit(report.success ? 0 : 1);
}
