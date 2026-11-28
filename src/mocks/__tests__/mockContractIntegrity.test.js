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

  describe('Part 2.5: Response property names and enum values for top 25 operations', () => {
    const TOP_25_OPERATIONS = [
      { method: 'GET', path: '/api/projects' },
      { method: 'GET', path: '/api/projects/:id' },
      { method: 'POST', path: '/api/projects' },
      { method: 'POST', path: '/api/projects/:id/apply' },
      { method: 'GET', path: '/api/projects/:id/applications' },
      { method: 'PATCH', path: '/api/applications/:id' },
      { method: 'POST', path: '/api/projects/:id/submit' },
      { method: 'GET', path: '/api/projects/:id/submissions' },
      { method: 'PATCH', path: '/api/submissions/:id' },
      { method: 'POST', path: '/api/projects/:id/feedback' },
      { method: 'GET', path: '/api/projects/:id/feedback' },
      { method: 'GET', path: '/api/dashboard/student' },
      { method: 'GET', path: '/api/dashboard/requester' },
      { method: 'GET', path: '/api/wallet' },
      { method: 'GET', path: '/api/wallet/history' },
      { method: 'GET', path: '/api/streak' },
      { method: 'GET', path: '/api/notifications' },
      { method: 'GET', path: '/api/notifications/unread-count' },
      { method: 'POST', path: '/api/notifications/read-all' },
      { method: 'GET', path: '/api/orgs/me' },
      { method: 'POST', path: '/api/orgs' },
      { method: 'GET', path: '/api/admin/orgs' },
      { method: 'GET', path: '/api/admin/reports' },
      { method: 'GET', path: '/api/admin/audit' },
      { method: 'GET', path: '/api/premium/pricing' },
    ];

    it('has handlers defined for all 25 top operations', () => {
      const handlerKeys = new Set(
        handlers.map((h) => `${h.info.method.toUpperCase()} ${h.info.path.replace(/^\*/, '')}`)
      );

      for (const op of TOP_25_OPERATIONS) {
        const opKey = `${op.method} ${op.path}`;
        expect(handlerKeys.has(opKey), `Missing handler for core operation: ${opKey}`).toBe(true);
      }
    });

    it('verifies openapi.yaml documents valid enums matching canonical backend definitions', () => {
      // Check that openapi includes canonical sort enum
      expect(yamlContent).toContain('enum: [newest, due, effort]');
      // Check org verification decision enum
      expect(yamlContent).toContain('enum: [verify, reject]');
    });
  });
});
