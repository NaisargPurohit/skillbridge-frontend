import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { debounce, useRefreshOnReady } from '../useRefreshOnReady.js';
import { ScrollTrigger } from '../../gsap/register.js';

describe('debounce utility', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('delays function execution until specified time elapses', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 200);

    debounced('first');
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(199);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('first');
  });

  it('coalesces rapid invocations and executes only once with latest args', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 150);

    debounced(1);
    vi.advanceTimersByTime(50);
    debounced(2);
    vi.advanceTimersByTime(50);
    debounced(3);

    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(150);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(3);
  });

  it('cancels pending invocation when .cancel() is called', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced('cancel-me');
    expect(fn).not.toHaveBeenCalled();

    debounced.cancel();
    vi.advanceTimersByTime(200);

    expect(fn).not.toHaveBeenCalled();
  });
});

describe('useRefreshOnReady hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(ScrollTrigger, 'refresh').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('refreshes ScrollTrigger on debounced window resize', () => {
    renderHook(() => useRefreshOnReady([], 100));

    expect(ScrollTrigger.refresh).not.toHaveBeenCalled();

    window.dispatchEvent(new Event('resize'));
    expect(ScrollTrigger.refresh).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(ScrollTrigger.refresh).toHaveBeenCalledTimes(1);
  });

  it('refreshes ScrollTrigger on debounced orientationchange', () => {
    renderHook(() => useRefreshOnReady([], 100));

    window.dispatchEvent(new Event('orientationchange'));
    expect(ScrollTrigger.refresh).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(ScrollTrigger.refresh).toHaveBeenCalledTimes(1);
  });

  it('cleans up event listeners and cancels pending debounce on unmount', () => {
    const { unmount } = renderHook(() => useRefreshOnReady([], 100));

    window.dispatchEvent(new Event('resize'));
    unmount();

    vi.advanceTimersByTime(200);
    expect(ScrollTrigger.refresh).not.toHaveBeenCalled();
  });
});
