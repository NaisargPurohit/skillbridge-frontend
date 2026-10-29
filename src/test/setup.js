import '@testing-library/jest-dom';
import { toHaveNoViolations } from 'jest-axe';
import { expect, afterEach, beforeAll, afterAll } from 'vitest';
import { cleanup } from '@testing-library/react';
import { server } from '../mocks/server.js';
import { resetMockUser } from '../mocks/handlers.js';
import { queryClient } from '../lib/api/query.js';

expect.extend(toHaveNoViolations);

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
