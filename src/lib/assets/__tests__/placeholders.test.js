import { describe, it, expect, vi } from 'vitest';
import { drawPlaceholderFrame } from '../placeholders.js';

function createMockCtx(fillTextSpy) {
  return {
    canvas: { width: 800, height: 600 },
    createRadialGradient: () => ({ addColorStop: vi.fn() }),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    bezierCurveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    roundRect: vi.fn(),
    measureText: () => ({ width: 100 }),
    fillText: fillTextSpy,
  };
}

describe('drawPlaceholderFrame dev badge behavior', () => {
  it('does not render dev badge when isDev is false or in production', () => {
    const fillTextSpy = vi.fn();
    const mockCtx = createMockCtx(fillTextSpy);

    drawPlaceholderFrame(mockCtx, { isDev: false });
    expect(fillTextSpy).not.toHaveBeenCalled();
  });

  it('renders dev badge when isDev is true in non-production development mode', () => {
    const fillTextSpy = vi.fn();
    const mockCtx = createMockCtx(fillTextSpy);

    drawPlaceholderFrame(mockCtx, { isDev: true, sceneId: 's1', frameIndex: 59, totalFrames: 60 });
    expect(fillTextSpy).toHaveBeenCalled();
    const textArg = fillTextSpy.mock.calls[0][0];
    expect(textArg).toContain('S1 • Frame 60/60');
  });
});
