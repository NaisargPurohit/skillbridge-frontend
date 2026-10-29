import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, render, screen } from '@testing-library/react';
import { ScrollProvider, useLenis } from '../ScrollProvider.jsx';
import { useScrollProgress } from '../useScrollProgress.js';

describe('ScrollProvider & useLenis', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('provides safe no-op functions when used outside ScrollProvider', () => {
    const { result } = renderHook(() => useLenis());

    expect(result.current.lenis).toBeNull();
    expect(typeof result.current.scrollTo).toBe('function');
    expect(typeof result.current.start).toBe('function');
    expect(typeof result.current.stop).toBe('function');

    // Should not throw
    expect(() => {
      result.current.scrollTo(100);
      result.current.start();
      result.current.stop();
    }).not.toThrow();
  });

  it('renders children within ScrollProvider', () => {
    render(
      <ScrollProvider>
        <div data-testid="child-element">Scroll Child</div>
      </ScrollProvider>
    );

    expect(screen.getByTestId('child-element')).toBeInTheDocument();
  });

  it('does not start Lenis when reduced motion is forced on', () => {
    const wrapper = ({ children }) => (
      <ScrollProvider forceReduced={true}>{children}</ScrollProvider>
    );

    const { result } = renderHook(() => useLenis(), { wrapper });

    expect(result.current.reduced).toBe(true);
    expect(result.current.lenis).toBeNull();
  });

  it('tracks scroll progress via useScrollProgress', () => {
    const wrapper = ({ children }) => (
      <ScrollProvider forceReduced={true}>{children}</ScrollProvider>
    );

    const { result } = renderHook(() => useScrollProgress(), { wrapper });

    expect(typeof result.current).toBe('number');
    expect(result.current).toBeGreaterThanOrEqual(0);
    expect(result.current).toBeLessThanOrEqual(1);
  });
});
