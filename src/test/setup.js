import '@testing-library/jest-dom';
import { toHaveNoViolations } from 'jest-axe';
import { expect, afterEach, beforeAll, afterAll, vi } from 'vitest';
import { configure as configureDom } from '@testing-library/dom';
import { cleanup, configure as configureReact } from '@testing-library/react';

configureDom({ asyncUtilTimeout: 15000 });
configureReact({ asyncUtilTimeout: 15000 });
import { server } from '../mocks/server.js';
import { resetMockUser } from '../mocks/handlers.js';
import { queryClient } from '../lib/api/query.js';

expect.extend(toHaveNoViolations);

// Polyfill requestAnimationFrame / cancelAnimationFrame for GSAP in Node / JSDOM
if (typeof globalThis.requestAnimationFrame === 'undefined') {
  globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 16);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
}
if (typeof window !== 'undefined') {
  window.requestAnimationFrame = globalThis.requestAnimationFrame;
  window.cancelAnimationFrame = globalThis.cancelAnimationFrame;
}

// Polyfill window.matchMedia for JSDOM / GSAP ScrollTrigger / framer-motion
if (typeof window !== 'undefined' && !window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

// Polyfill IntersectionObserver for JSDOM / framer-motion whileInView
if (typeof window !== 'undefined' && !window.IntersectionObserver) {
  class IntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  window.IntersectionObserver = IntersectionObserver;
  globalThis.IntersectionObserver = IntersectionObserver;
}

// Polyfill document.fonts for JSDOM
if (typeof document !== 'undefined' && !document.fonts) {
  document.fonts = {
    ready: Promise.resolve(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
}

// Polyfill ResizeObserver for JSDOM / Lenis
if (typeof window !== 'undefined' && !window.ResizeObserver) {
  class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  window.ResizeObserver = ResizeObserver;
  globalThis.ResizeObserver = ResizeObserver;
}

// Silence JSDOM window.scrollTo unimplemented warning
if (typeof window !== 'undefined') {
  window.scrollTo = vi.fn();
}

// Polyfill HTMLCanvasElement.prototype.getContext for JSDOM
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function () {
    return {
      canvas: this,
      fillRect: vi.fn(),
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      arc: vi.fn(),
      quadraticCurveTo: vi.fn(),
      bezierCurveTo: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      measureText: vi.fn(() => ({ width: 100 })),
      fillText: vi.fn(),
      roundRect: vi.fn(),
    };
  };
}

// Fix JSDOM / Node 24 Undici AbortSignal incompatibility in React Router Request
const NativeRequest = globalThis.Request;
if (NativeRequest) {
  class SafeRequest extends NativeRequest {
    constructor(input, init) {
      if (init && init.signal) {
        try {
          super(input, init);
          return;
        } catch (err) {
          if (err instanceof TypeError && err.message?.includes('AbortSignal')) {
            const { signal: _signal, ...rest } = init;
            super(input, rest);
            return;
          }
          throw err;
        }
      }
      super(input, init);
    }
  }

  globalThis.Request = SafeRequest;
  if (typeof window !== 'undefined') {
    window.Request = SafeRequest;
  }
}

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'bypass' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetMockUser();
  queryClient.clear();
});

afterAll(() => {
  server.close();
});
