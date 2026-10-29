import React, { createRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { ScrollSequence, FrameLRUCache, calculateFrameIndex } from '../ScrollSequence.jsx';

describe('FrameLRUCache', () => {
  it('stores and retrieves frames in order', () => {
    const cache = new FrameLRUCache(3);
    const mockBitmap0 = { width: 100, height: 100 };
    const mockBitmap1 = { width: 100, height: 100 };

    cache.set(0, mockBitmap0);
    cache.set(1, mockBitmap1);

    expect(cache.has(0)).toBe(true);
    expect(cache.get(0)).toBe(mockBitmap0);
    expect(cache.get(1)).toBe(mockBitmap1);
    expect(cache.has(2)).toBe(false);
  });

  it('evicts the oldest item when capacity is exceeded and closes bitmap', () => {
    const cache = new FrameLRUCache(2);
    const closeSpy0 = vi.fn();
    const closeSpy1 = vi.fn();

    cache.set(0, { close: closeSpy0 });
    cache.set(1, { close: closeSpy1 });
    cache.set(2, { close: vi.fn() }); // Should evict 0

    expect(cache.has(0)).toBe(false);
    expect(closeSpy0).toHaveBeenCalled();
    expect(cache.has(1)).toBe(true);
    expect(cache.has(2)).toBe(true);
  });

  it('finds the nearest cached frame when exact frame is missing', () => {
    const cache = new FrameLRUCache(5);
    const b0 = { id: 'frame-0' };
    const b10 = { id: 'frame-10' };

    cache.set(0, b0);
    cache.set(10, b10);

    // Frame 4 is closer to 0 (diff 4) than 10 (diff 6)
    expect(cache.findNearest(4)).toBe(b0);

    // Frame 8 is closer to 10 (diff 2) than 0 (diff 8)
    expect(cache.findNearest(8)).toBe(b10);
  });
});

describe('ScrollSequence component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders canvas element with proper accessible role and label', () => {
    const { getByRole } = render(
      <ScrollSequence
        sceneId="s0"
        frameCount={60}
        alt="Scene visual sequence"
        isPlaceholder={true}
      />
    );

    const canvas = getByRole('img');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-label', 'Scene visual sequence');
  });

  it('exposes setProgress and preload via ref without throwing', () => {
    const ref = createRef();

    render(
      <ScrollSequence
        ref={ref}
        sceneId="s0"
        frameCount={60}
        isPlaceholder={true}
      />
    );

    expect(ref.current).toBeDefined();
    expect(typeof ref.current.setProgress).toBe('function');
    expect(typeof ref.current.preload).toBe('function');
    expect(typeof ref.current.getCurrentFrame).toBe('function');

    act(() => {
      ref.current.setProgress(0.5);
    });

    const expectedIndex = calculateFrameIndex(0.5, 60);
    expect(ref.current.getCurrentFrame()).toBe(expectedIndex);

    act(() => {
      ref.current.setProgress(1);
    });

    expect(ref.current.getCurrentFrame()).toBe(59);

    act(() => {
      ref.current.preload();
    });
  });
});
