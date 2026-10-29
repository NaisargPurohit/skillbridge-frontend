import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  SequenceSceneSchema,
  LoopSceneSchema,
  ManifestSchema,
  getFrameUrl,
  fetchManifest,
  getScene,
  normalizeManifest,
  clearManifestCache,
} from '../manifest.js';
import { calculateFrameIndex } from '../../../components/story/ScrollSequence.jsx';

describe('Manifest schema & validation', () => {
  beforeEach(() => {
    clearManifestCache();
    vi.restoreAllMocks();
  });

  it('validates a valid sequence scene schema', () => {
    const validSequence = {
      type: 'sequence',
      dir: '/story/s0',
      frames: 90,
      start: 0,
      digits: 4,
      ext: 'webp',
      desktop: { folder: 'desktop', width: 1920, height: 1080 },
      mobile: { folder: 'mobile', width: 768, height: 1024 },
      poster: '/story/s0/poster.webp',
      focal: [0.5, 0.5],
      alt: 'Bridge visual',
      bg: '#0B1F1D',
    };

    const parsed = SequenceSceneSchema.safeParse(validSequence);
    expect(parsed.success).toBe(true);
    expect(parsed.data.frames).toBe(90);
    expect(parsed.data.digits).toBe(4);
  });

  it('validates a valid loop scene schema', () => {
    const validLoop = {
      type: 'loop',
      mp4: '/story/s2/loop.mp4',
      webm: '/story/s2/loop.webm',
      poster: '/story/s2/poster.webp',
      alt: 'Coin visual',
      bg: '#0B1F1D',
    };

    const parsed = LoopSceneSchema.safeParse(validLoop);
    expect(parsed.success).toBe(true);
    expect(parsed.data.type).toBe('loop');
  });

  it('handles invalid manifest gracefully without throwing', () => {
    const invalidManifest = {
      scenes: {
        badScene: {
          type: 'unknown_type',
        },
      },
    };

    const parsed = ManifestSchema.safeParse(invalidManifest);
    expect(parsed.success).toBe(false);

    // normalizeManifest never throws on invalid input
    const normalized = normalizeManifest(invalidManifest);
    expect(normalized).toEqual({});
  });

  it('handles missing manifest file (404/network error) without throwing', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    });

    const manifest = await fetchManifest();
    expect(manifest).toBeDefined();
    expect(typeof manifest).toBe('object');

    // Missing scene returns a generated placeholder
    const scene = getScene('non_existent', manifest);
    expect(scene).toBeDefined();
    expect(scene.isPlaceholder).toBe(true);
  });

  it('handles fetch network exceptions without throwing', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    const manifest = await fetchManifest();
    expect(manifest).toEqual({});

    const scene = getScene('s0', manifest);
    expect(scene).toBeDefined();
    expect(scene.isPlaceholder).toBe(true);
  });
});

describe('getFrameUrl formatting with padding', () => {
  const mockScene = {
    type: 'sequence',
    dir: '/story/s0',
    frames: 100,
    start: 0,
    digits: 4,
    ext: 'webp',
    prefix: '',
    desktop: { folder: 'desktop', width: 1920, height: 1080 },
    mobile: { folder: 'mobile', width: 768, height: 1024 },
  };

  it('formats frame 0 with 4 digits padding for desktop', () => {
    const url = getFrameUrl(mockScene, 0, 'desktop');
    expect(url).toBe('/story/s0/desktop/0000.webp');
  });

  it('formats frame 42 with 4 digits padding for desktop', () => {
    const url = getFrameUrl(mockScene, 42, 'desktop');
    expect(url).toBe('/story/s0/desktop/0042.webp');
  });

  it('formats frame 7 for mobile folder', () => {
    const url = getFrameUrl(mockScene, 7, 'mobile');
    expect(url).toBe('/story/s0/mobile/0007.webp');
  });

  it('respects non-zero start index and custom prefix', () => {
    const offsetScene = {
      ...mockScene,
      start: 1,
      digits: 5,
      prefix: 'frame_',
      ext: 'jpg',
    };
    const url = getFrameUrl(offsetScene, 0, 'desktop');
    expect(url).toBe('/story/s0/desktop/frame_00001.jpg');
  });

  it('clamps frame index within [0, frames - 1]', () => {
    const negative = getFrameUrl(mockScene, -10, 'desktop');
    expect(negative).toBe('/story/s0/desktop/0000.webp');

    const exceeded = getFrameUrl(mockScene, 500, 'desktop');
    expect(exceeded).toBe('/story/s0/desktop/0099.webp');
  });

  it('returns empty string for non-sequence scene', () => {
    expect(getFrameUrl({ type: 'loop' }, 0)).toBe('');
    expect(getFrameUrl(null, 0)).toBe('');
  });
});

describe('frame index maths at progress 0, 0.5 and 1', () => {
  it('calculates frame index correctly at progress 0', () => {
    expect(calculateFrameIndex(0, 60)).toBe(0);
    expect(calculateFrameIndex(0, 100)).toBe(0);
    expect(calculateFrameIndex(0, 1)).toBe(0);
  });

  it('calculates frame index correctly at progress 0.5', () => {
    // For 61 frames: 0.5 * 60 = 30
    expect(calculateFrameIndex(0.5, 61)).toBe(30);

    // For 60 frames: 0.5 * 59 = 29.5 -> rounded to 30
    expect(calculateFrameIndex(0.5, 60)).toBe(30);

    // For 101 frames: 0.5 * 100 = 50
    expect(calculateFrameIndex(0.5, 101)).toBe(50);
  });

  it('calculates frame index correctly at progress 1', () => {
    expect(calculateFrameIndex(1, 60)).toBe(59);
    expect(calculateFrameIndex(1, 90)).toBe(89);
    expect(calculateFrameIndex(1, 100)).toBe(99);
  });

  it('clamps out of bounds progress correctly', () => {
    expect(calculateFrameIndex(-0.5, 60)).toBe(0);
    expect(calculateFrameIndex(1.5, 60)).toBe(59);
  });
});
