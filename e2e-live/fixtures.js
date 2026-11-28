import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const API_LOG_PATH = path.resolve(process.cwd(), 'e2e-live/.last-run-api.txt');

function normalizeApiPath(rawUrl) {
  const u = new URL(rawUrl);
  let p = u.pathname.replace(/^\/api/, '');
  p = p
    .split('/')
    .map((seg) => (/^[0-9a-f]{24}$/i.test(seg) ? ':id' : seg))
    .join('/');
  return p + u.search;
}

export const test = base.extend({
  apiGuard: [
    async ({ page, request }, use, testInfo) => {
      const consoleErrors = [];
      const pageErrors = [];
      const failedRequests = [];
      const unexpectedHttpErrors = [];
      const expectedErrors = [];

      const expectError = (status, code = null) => {
        expectedErrors.push({ status, code, used: false });
      };

      const isExpectedError = (status, bodyText) => {
        for (const rule of expectedErrors) {
          if (rule.status === status) {
            if (!rule.code) {
              return true;
            }
            if (bodyText && bodyText.includes(rule.code)) {
              return true;
            }
          }
        }
        return false;
      };

      const logLine = (method, rawUrl, status) => {
        const flowMatch = testInfo.title.match(/Flow (\d+)/);
        const flow = flowMatch ? flowMatch[1] : '0';
        const normPath = normalizeApiPath(rawUrl);
        fs.appendFileSync(API_LOG_PATH, `${flow}\t${method}\t${normPath}\t${status}\n`);
      };

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          const text = msg.text();
          // Ignore browser's generic "Failed to load resource: the server responded with a status of 4xx"
          // when the test explicitly expected that HTTP error, or for the standard /api/me 401 auth probe.
          if (text.includes('Failed to load resource: the server responded with a status of')) {
            const m = text.match(/status of (\d{3})/);
            if (m && (Number(m[1]) === 401 || expectedErrors.some((r) => r.status === Number(m[1])))) {
              return;
            }
          }
          consoleErrors.push(text);
        }
      });

      page.on('pageerror', (err) => {
        pageErrors.push(err?.message || String(err));
      });

      page.on('requestfailed', (req) => {
        const url = req.url();
        if (url.startsWith('http://localhost:5001')) {
          failedRequests.push(`${req.method()} ${url}: ${req.failure()?.errorText || 'failed'}`);
        }
      });

      const pendingBodyChecks = [];
      page.on('response', (res) => {
        const url = res.url();
        if (!url.startsWith('http://localhost:5001/api')) return;
        const status = res.status();
        const method = res.request().method();
        logLine(method, url, status);

        if (status >= 400) {
          // Standard unauthenticated session probe on /api/me is expected to return 401
          if (method === 'GET' && normalizeApiPath(url) === '/me' && status === 401) {
            return;
          }
          const p = res
            .text()
            .catch(() => '')
            .then((bodyText) => {
              if (!isExpectedError(status, bodyText)) {
                unexpectedHttpErrors.push(`${method} ${normalizeApiPath(url)} -> ${status}: ${bodyText.slice(0, 200)}`);
              }
            });
          pendingBodyChecks.push(p);
        }
      });

      // Also log direct Playwright request.* calls
      for (const mName of ['get', 'post', 'put', 'patch', 'delete']) {
        const orig = request[mName].bind(request);
        request[mName] = async (url, opts) => {
          const res = await orig(url, opts);
          if (typeof url === 'string' && url.startsWith('http://localhost:5001/api')) {
            logLine(mName.toUpperCase(), url, res.status());
          }
          return res;
        };
      }

      await use({ expectError });

      await Promise.allSettled(pendingBodyChecks);

      expect(pageErrors, `Uncaught pageerrors in ${testInfo.title}`).toEqual([]);
      expect(consoleErrors, `Console errors in ${testInfo.title}`).toEqual([]);
      expect(failedRequests, `Failed network requests in ${testInfo.title}`).toEqual([]);
      expect(unexpectedHttpErrors, `Unexpected 4xx/5xx API responses in ${testInfo.title}`).toEqual([]);
    },
    { auto: true },
  ],
});

/**
 * Helper to credit SkillCoins via the external launcher's ledgerService.earn endpoint.
 * Never edits the database directly; invokes backend's own ledgerService.earn.
 */
export async function creditCoinsViaSetupHelper(request, userId, amount, reason = 'e2e_test_credit') {
  const res = await request.post('http://127.0.0.1:5002/credit', {
    data: { userId, amount, reason, refId: `e2e_${userId}_${Date.now()}` },
  });
  expect(res.ok()).toBe(true);
  return res.json();
}

export { expect };
