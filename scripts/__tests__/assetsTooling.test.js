import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {
  checkAssets,
  parseWebPDimensions,
  ASSET_BUDGETS,
} from '../checkAssets.mjs';
import {
  updateManifestWithSceneData,
  RAW_FILE_MAPPINGS,
  hasFfmpeg,
} from '../processAssets.mjs';

describe('WebP dimension header parser', () => {
  it('returns null for empty or non-WebP buffers', () => {
    expect(parseWebPDimensions(null)).toBeNull();
    expect(parseWebPDimensions(Buffer.from('not an image'))).toBeNull();
  });

  it('correctly parses VP8X extended WebP dimensions', () => {
    // Construct a mock 1280x720 VP8X header
    const buf = Buffer.alloc(32);
    buf.write('RIFF', 0, 'ascii');
    buf.writeUInt32LE(24, 4);
    buf.write('WEBP', 8, 'ascii');
    buf.write('VP8X', 12, 'ascii');
    buf.writeUInt32LE(10, 16); // chunk size
    buf.writeUInt8(0, 20); // flags

    // width - 1 = 1279 = 0x04FF
    buf[24] = 0xff;
    buf[25] = 0x04;
    buf[26] = 0x00;

    // height - 1 = 719 = 0x02CF
    buf[27] = 0xcf;
    buf[28] = 0x02;
    buf[29] = 0x00;

    const dims = parseWebPDimensions(buf);
    expect(dims).toEqual({ width: 1280, height: 720 });
  });
});

describe('Manifest updater in processAssets', () => {
  let tmpDir;
  let manifestPath;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-manifest-test-'));
    manifestPath = path.join(tmpDir, 'manifest.json');
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('updates scene data while preserving alt text, focal point, and un-processed scenes', () => {
    // Initial manifest with existing scenes
    const initialManifest = {
      version: '1.0.0',
      scenes: {
        s0: {
          type: 'sequence',
          dir: '/story/s0',
          frames: 60,
          alt: 'Original S0 Alt',
          focal: [0.5, 0.5],
          bg: '#0B1F1D',
        },
        s1: {
          type: 'sequence',
          dir: '/story/s1',
          frames: 40,
          alt: 'Crucial S1 Alt Text',
          focal: [0.4, 0.6],
          bg: '#FAF7F2',
        },
      },
    };

    fs.writeFileSync(manifestPath, JSON.stringify(initialManifest, null, 2), 'utf8');

    // Update only S1 with new processed frames and dimensions
    const updated = updateManifestWithSceneData({
      manifestPath,
      sceneId: 's1',
      sceneData: {
        frames: 75,
        desktop: { folder: 'd', width: 1280, height: 720 },
        mobile: { folder: 'm', width: 720, height: 405 },
        poster: '/story/s1/poster.webp',
      },
    });

    // S1 should have new frames and dimensions
    expect(updated.scenes.s1.frames).toBe(75);
    expect(updated.scenes.s1.desktop.folder).toBe('d');
    expect(updated.scenes.s1.desktop.width).toBe(1280);

    // S1 MUST preserve original alt, focal, and bg
    expect(updated.scenes.s1.alt).toBe('Crucial S1 Alt Text');
    expect(updated.scenes.s1.focal).toEqual([0.4, 0.6]);
    expect(updated.scenes.s1.bg).toBe('#FAF7F2');

    // Untouched S0 MUST be completely preserved
    expect(updated.scenes.s0).toBeDefined();
    expect(updated.scenes.s0.frames).toBe(60);
    expect(updated.scenes.s0.alt).toBe('Original S0 Alt');
  });
});

describe('checkAssets verification engine', () => {
  let tmpDir;
  let storyDir;
  let manifestPath;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-check-test-'));
    storyDir = path.join(tmpDir, 'story');
    fs.mkdirSync(storyDir, { recursive: true });
    manifestPath = path.join(storyDir, 'manifest.json');
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('reports all scenes as PLACEHOLDER and passes with exit 0 on empty story dir', () => {
    const manifest = {
      version: '1.0.0',
      scenes: {
        s0: {
          type: 'sequence',
          dir: '/story/s0',
          frames: 60,
          desktop: { folder: 'd', width: 1280, height: 720 },
          mobile: { folder: 'm', width: 720, height: 405 },
          poster: '/story/s0/poster.webp',
        },
        s2: {
          type: 'loop',
          mp4: '/story/s2/loop.mp4',
          webm: '/story/s2/loop.webm',
          poster: '/story/s2/poster.webp',
        },
      },
    };

    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

    const report = checkAssets({ storyDir, manifestPath });
    expect(report.success).toBe(true);
    expect(report.failedScenes).toBe(0);
    expect(report.placeholderScenes).toBe(2);
    expect(report.results[0].status).toBe('PLACEHOLDER');
    expect(report.results[1].status).toBe('PLACEHOLDER');
  });

  it('validates a complete, compliant sequence fixture as PASS', () => {
    const s1Dir = path.join(storyDir, 's1');
    const dDir = path.join(s1Dir, 'd');
    const mDir = path.join(s1Dir, 'm');
    fs.mkdirSync(dDir, { recursive: true });
    fs.mkdirSync(mDir, { recursive: true });

    // Create 3 contiguous frames
    const dummyWebP = Buffer.alloc(100);
    for (let i = 0; i < 3; i++) {
      const name = `${String(i).padStart(4, '0')}.webp`;
      fs.writeFileSync(path.join(dDir, name), dummyWebP);
      fs.writeFileSync(path.join(mDir, name), dummyWebP);
    }
    // Create poster
    fs.writeFileSync(path.join(s1Dir, 'poster.webp'), dummyWebP);

    const manifest = {
      scenes: {
        s1: {
          type: 'sequence',
          dir: '/story/s1',
          frames: 3,
          start: 0,
          digits: 4,
          ext: 'webp',
          desktop: { folder: 'd', width: 1280, height: 720 },
          mobile: { folder: 'm', width: 720, height: 405 },
          poster: '/story/s1/poster.webp',
        },
      },
    };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

    const report = checkAssets({ storyDir, manifestPath });
    expect(report.success).toBe(true);
    expect(report.passedScenes).toBe(1);
    expect(report.results[0].status).toBe('PASS');
  });

  it('fails when poster is missing in an existing scene', () => {
    const s1Dir = path.join(storyDir, 's1');
    const dDir = path.join(s1Dir, 'd');
    const mDir = path.join(s1Dir, 'm');
    fs.mkdirSync(dDir, { recursive: true });
    fs.mkdirSync(mDir, { recursive: true });

    const dummy = Buffer.alloc(10);
    fs.writeFileSync(path.join(dDir, '0000.webp'), dummy);
    fs.writeFileSync(path.join(mDir, '0000.webp'), dummy);
    // poster NOT created

    const manifest = {
      scenes: {
        s1: {
          type: 'sequence',
          frames: 1,
          start: 0,
          digits: 4,
          ext: 'webp',
          desktop: { folder: 'd' },
          mobile: { folder: 'm' },
          poster: '/story/s1/poster.webp',
        },
      },
    };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest), 'utf8');

    const report = checkAssets({ storyDir, manifestPath });
    expect(report.success).toBe(false);
    expect(report.failedScenes).toBe(1);
    expect(report.results[0].errors).toEqual(
      expect.arrayContaining([expect.stringContaining('Poster missing')])
    );
  });

  it('fails when frame numbering is non-contiguous or missing gap', () => {
    const s1Dir = path.join(storyDir, 's1');
    const dDir = path.join(s1Dir, 'd');
    const mDir = path.join(s1Dir, 'm');
    fs.mkdirSync(dDir, { recursive: true });
    fs.mkdirSync(mDir, { recursive: true });

    const dummy = Buffer.alloc(10);
    // 0000 and 0002 present, but 0001 is missing!
    fs.writeFileSync(path.join(dDir, '0000.webp'), dummy);
    fs.writeFileSync(path.join(dDir, '0002.webp'), dummy);
    fs.writeFileSync(path.join(mDir, '0000.webp'), dummy);
    fs.writeFileSync(path.join(mDir, '0002.webp'), dummy);
    fs.writeFileSync(path.join(s1Dir, 'poster.webp'), dummy);

    const manifest = {
      scenes: {
        s1: {
          type: 'sequence',
          frames: 3,
          start: 0,
          digits: 4,
          ext: 'webp',
          desktop: { folder: 'd' },
          mobile: { folder: 'm' },
          poster: '/story/s1/poster.webp',
        },
      },
    };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest), 'utf8');

    const report = checkAssets({ storyDir, manifestPath });
    expect(report.success).toBe(false);
    expect(report.results[0].errors).toEqual(
      expect.arrayContaining([expect.stringContaining('non-contiguous')])
    );
  });

  it('fails when sequence folder size exceeds maximum budget', () => {
    const s1Dir = path.join(storyDir, 's1');
    const dDir = path.join(s1Dir, 'd');
    const mDir = path.join(s1Dir, 'm');
    fs.mkdirSync(dDir, { recursive: true });
    fs.mkdirSync(mDir, { recursive: true });

    // Exceed desktop budget (> 8MB)
    const largeBuf = Buffer.alloc(ASSET_BUDGETS.desktopSequenceMaxBytes + 1024);
    fs.writeFileSync(path.join(dDir, '0000.webp'), largeBuf);
    fs.writeFileSync(path.join(mDir, '0000.webp'), Buffer.alloc(100));
    fs.writeFileSync(path.join(s1Dir, 'poster.webp'), Buffer.alloc(100));

    const manifest = {
      scenes: {
        s1: {
          type: 'sequence',
          frames: 1,
          start: 0,
          digits: 4,
          ext: 'webp',
          desktop: { folder: 'd' },
          mobile: { folder: 'm' },
          poster: '/story/s1/poster.webp',
        },
      },
    };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest), 'utf8');

    const report = checkAssets({ storyDir, manifestPath });
    expect(report.success).toBe(false);
    expect(report.results[0].errors).toEqual(
      expect.arrayContaining([expect.stringContaining('exceeds 8 MB budget')])
    );
  });
});

describe('Raw file mapping and ffmpeg detector', () => {
  it('maps key scene names to correct scene IDs', () => {
    expect(RAW_FILE_MAPPINGS.gap.sceneId).toBe('s1');
    expect(RAW_FILE_MAPPINGS.work.sceneId).toBe('s5');
    expect(RAW_FILE_MAPPINGS.impact.sceneId).toBe('s9');
    expect(RAW_FILE_MAPPINGS['hero-loop'].sceneId).toBe('s2');
  });

  it('checks hasFfmpeg function safely without throwing', () => {
    expect(typeof hasFfmpeg()).toBe('boolean');
  });
});
