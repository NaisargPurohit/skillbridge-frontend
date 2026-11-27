import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { handlers } from '../handlers.js';

describe('MSW Mock Contract Integrity', () => {
  const openApiPath = path.resolve(__dirname, '../../../docs/backend-contract/openapi.yaml');
  const yamlContent = fs.readFileSync(openApiPath, 'utf8').replace(/\r/g, '');

  // Extract all operations from openapi.yaml
  const contractOperations = new Set();
  const lines = yamlContent.split('\n');
  let currentPath = '';

  for (const line of lines) {
    const pathMatch = line.match(/^ {2}(\/[^:]+):/);
    if (pathMatch) {
      currentPath = '/api' + pathMatch[1].trim().replace(/\{([^}]+)\}/g, (_, p1) => `:${p1}`);
    }
    const methodMatch = line.match(/^ {4}(get|post|put|patch|delete):/);
    if (methodMatch && currentPath) {
      contractOperations.add(`${methodMatch[1].toUpperCase()} ${currentPath}`);
    }
  }

  // Exactly 3 allowed testing/dev utilities
  const ALLOWLISTED_DEV_HELPERS = new Set([
    'POST /api/mock/reset',
    'POST /api/organisations/status-toggle',
    'POST /api/premium/mock-toggle',
  ]);

  it('contains all 84 operations documented in openapi.yaml', () => {
    expect(contractOperations.size).toBe(84);
  });

  it('asserts EVERY non-helper handler in handlers.js matches an operation in openapi.yaml by method and path', () => {
    const rogueHandlers = [];

    for (const handler of handlers) {
      const method = handler.info.method.toUpperCase();
      const rawPath = handler.info.path.replace(/^\*/, '');
      const operationKey = `${method} ${rawPath}`;

      if (ALLOWLISTED_DEV_HELPERS.has(operationKey)) {
        continue;
      }

      if (!contractOperations.has(operationKey)) {
        rogueHandlers.push(operationKey);
      }
    }

    expect(rogueHandlers, `Found uncontracted rogue handlers: ${rogueHandlers.join(', ')}`).toEqual([]);
  });

  it('fails if a rogue mock is added outside of contract and allowlist', () => {
    const rogueMock = { info: { method: 'GET', path: '*/api/rogue/uncontracted/endpoint' } };
    const method = rogueMock.info.method.toUpperCase();
    const rawPath = rogueMock.info.path.replace(/^\*/, '');
    const operationKey = `${method} ${rawPath}`;

    const isValid = ALLOWLISTED_DEV_HELPERS.has(operationKey) || contractOperations.has(operationKey);
    expect(isValid).toBe(false);
  });
});
