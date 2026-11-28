import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useSceneMedia } from '../useSceneMedia.js';
import { clearManifestCache } from '../manifest.js';

vi.mock('../../gsap/motionPrefs.js', () => ({
  useMotion: vi.fn(() => ({
    reduced: false,
    isMobile: false,
  })),
}));

import { useMotion } from '../../gsap/motionPrefs.js';

describe('useSceneMedia hook', () => {
  beforeEach(() => {
    clearManifestCache();
    vi.restoreAllMocks();
    useMotion.mockReturnValue({ reduced: false, isMobile: false });
  });

  it('returns valid placeholder structures when manifest is empty or fails to fetch', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    });

    const { result } = renderHook(() => useSceneMedia('s0'));

    // Immediate initial placeholder state for s0 loop
    expect(result.current.type).toBe('loop');
    expect(result.current.isPlaceholder).toBe(true);

    await waitFor(() => {
      expect(result.current.ready).toBe(true);
    });

    expect(result.current.isPlaceholder).toBe(true);
    expect(result.current.mp4).toContain('/story/s0/loop.mp4');

    // S1 sequence placeholder check
    const { result: s1Result } = renderHook(() => useSceneMedia('s1'));
    expect(s1Result.current.type).toBe('sequence');
    expect(s1Result.current.isPlaceholder).toBe(true);
    expect(s1Result.current.frameCount).toBe(60);
    expect(typeof s1Result.current.getFrameUrl).toBe('function');
    expect(s1Result.current.getFrameUrl(0)).toContain('/story/s1/desktop/0000.webp');
  });

  it('loads valid sequence scene from manifest successfully', async () => {
    const mockManifest = {
      version: '1.0.0',
      scenes: {
        s0: {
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
        },
      },
    };

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockManifest,
    });

    const { result } = renderHook(() => useSceneMedia('s0'));

    await waitFor(() => {
      expect(result.current.ready).toBe(true);
    });

    expect(result.current.type).toBe('sequence');
    expect(result.current.frameCount).toBe(90);
    expect(result.current.poster).toBe('/story/s0/poster.webp');
    expect(result.current.alt).toBe('Bridge visual');
  });

  it('switches type to poster when prefers-reduced-motion is true', async () => {
    useMotion.mockReturnValue({ reduced: true, isMobile: false });

    const mockManifest = {
      scenes: {
        s0: {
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
        },
      },
    };

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockManifest,
    });

    const { result } = renderHook(() => useSceneMedia('s0'));

    await waitFor(() => {
      expect(result.current.ready).toBe(true);
    });

    expect(result.current.type).toBe('poster');
    expect(result.current.frameCount).toBe(0);
  });
});
