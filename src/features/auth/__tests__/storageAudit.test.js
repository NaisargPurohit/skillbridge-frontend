import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Source-level audit to enforce security architecture rules:
 * - The client must NEVER store tokens, user details, role, premium status, or wallet balances in browser storage.
 * - The ONLY permitted browser storage usage is sessionStorage for the temporary chat session ID in src/features/chat/utils/session.js.
 * - localStorage is strictly forbidden across all of src/.
 */
describe('Storage Audit (Security Architecture Rule)', () => {
  function getAllSourceFiles(dirPath, arrayOfFiles = []) {
    const files = fs.readdirSync(dirPath);

    for (const file of files) {
      const fullPath = path.join(dirPath, file);
      if (fs.statSync(fullPath).isDirectory()) {
        getAllSourceFiles(fullPath, arrayOfFiles);
      } else if (/\.(jsx?|tsx?)$/.test(file)) {
        arrayOfFiles.push(fullPath);
      }
    }

    return arrayOfFiles;
  }

  it('fails if sessionStorage or localStorage is used anywhere in src other than for the chat session id', () => {
    const srcDir = path.resolve(__dirname, '../../../');
    const sourceFiles = getAllSourceFiles(srcDir);

    const violations = [];

    const allowedChatSessionFile = path
      .normalize('src/features/chat/utils/session.js')
      .replace(/\\/g, '/');

    const allowedThemeFile = path
      .normalize('src/lib/theme/ThemeContext.jsx')
      .replace(/\\/g, '/');

    for (const filePath of sourceFiles) {
      const relativePath = path.relative(srcDir, filePath).replace(/\\/g, '/');
      const normalizedPath = `src/${relativePath}`;

      // Skip test files from checking themselves or other test assertions
      if (
        normalizedPath.includes('__tests__') ||
        normalizedPath.endsWith('.test.js') ||
        normalizedPath.endsWith('.test.jsx') ||
        normalizedPath.endsWith('.spec.js')
      ) {
        continue;
      }

      const content = fs.readFileSync(filePath, 'utf-8');
      // Strip block comments (/* ... */) while preserving line counts
      const withoutBlockComments = content.replace(/\/\*[\s\S]*?\*\//g, (match) => {
        return '\n'.repeat((match.match(/\n/g) || []).length);
      });

      const lines = withoutBlockComments.split('\n');

      lines.forEach((line, index) => {
        // Strip line comments (handling both CRLF and LF)
        const cleanLine = line.replace(/\r/g, '').replace(/\/\/.*$/, '').trim();

        // Check for localStorage in any file other than the allowlisted non-identifying theme preference file
        if (/\b(?:window\.)?localStorage\b/.test(cleanLine)) {
          const isAllowedThemeStorage =
            normalizedPath === allowedThemeFile &&
            (!cleanLine.includes('getItem') && !cleanLine.includes('setItem')
              ? true
              : cleanLine.includes('THEME_STORAGE_KEY'));
          if (!isAllowedThemeStorage) {
            violations.push({
              file: normalizedPath,
              line: index + 1,
              snippet: cleanLine,
              type: 'localStorage (only permitted for non-identifying sb_theme in ThemeContext.jsx)',
            });
          }
        }

        // Check for sessionStorage in any file other than allowed chat session utility
        if (
          normalizedPath !== allowedChatSessionFile &&
          /\b(?:window\.)?sessionStorage\b/.test(cleanLine)
        ) {
          violations.push({
            file: normalizedPath,
            line: index + 1,
            snippet: cleanLine,
            type: 'sessionStorage (only permitted for chat session id in session.js)',
          });
        }
      });
    }

    if (violations.length > 0) {
      const summary = violations
        .map((v) => `  ${v.file}:${v.line} - [${v.type}] ${v.snippet}`)
        .join('\n');
      expect.fail(`Detected unauthorized browser storage usage in src/:\n${summary}`);
    }

    expect(violations).toEqual([]);
  });
});
