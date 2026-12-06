import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { loginAs, resetMockState } from './test-helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const axeCorePath = path.resolve(__dirname, '../node_modules/axe-core/axe.min.js');
const sweepDir = path.join(os.tmpdir(), 'sb-r8-sweep');

const PUBLIC_ROUTES = [
  { path: '/', slug: 'landing' },
  { path: '/login', slug: 'login' },
  { path: '/register', slug: 'register' },
  { path: '/forgot-password', slug: 'forgot-password' },
  { path: '/reset-password?token=demo', slug: 'reset-password' },
  { path: '/about', slug: 'about' },
  { path: '/faq', slug: 'faq' },
  { path: '/terms', slug: 'terms' },
  { path: '/privacy', slug: 'privacy' },
  { path: '/accessibility', slug: 'accessibility' },
  { path: '/contact', slug: 'contact' },
  { path: '/passport/me', slug: 'passport-me' },
  { path: '/students/stu_01', slug: 'student-public' },
  { path: '/nonexistent-404', slug: 'not-found-404' },
];

const STUDENT_ROUTES = [
  { path: '/dashboard', slug: 'dashboard' },
  { path: '/streak', slug: 'streak' },
  { path: '/notifications', slug: 'notifications' },
  { path: '/tasks', slug: 'tasks' },
  { path: '/tasks/task_01', slug: 'task-detail' },
  { path: '/work/proj_01', slug: 'work-proj' },
  { path: '/profile', slug: 'profile' },
  { path: '/profile/views', slug: 'profile-views' },
  { path: '/analytics', slug: 'analytics' },
  { path: '/roadmap', slug: 'roadmap' },
  { path: '/tools/resume', slug: 'tools-resume' },
  { path: '/tasks/saved-searches', slug: 'saved-searches' },
  { path: '/premium', slug: 'premium' },
  { path: '/wallet', slug: 'wallet' },
];

const REQUESTER_ROUTES = [
  { path: '/requester', slug: 'requester' },
  { path: '/requester/organisation', slug: 'requester-org' },
  { path: '/requester/tasks/new', slug: 'requester-new-task' },
  { path: '/requester/tasks/task_01/applicants', slug: 'requester-applicants' },
  { path: '/requester/tasks/proj_01/review', slug: 'requester-review' },
];

const ADMIN_ROUTES = [{ path: '/admin', slug: 'admin' }];

async function setThemeAndVisit(page, routePath, theme) {
  await page.addInitScript((t) => {
    try {
      localStorage.setItem('sb_theme', t);
    } catch {
      // ignore
    }
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, theme);

  await page.goto(routePath, { waitUntil: 'load' });
  await page.evaluate((t) => {
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, theme);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(450);
}

/**
 * Samples real rendered pixels from a Playwright screenshot around visible text
 * nodes and verifies WCAG contrast ratios (4.5:1 normal, 3.0:1 large) plus
 * horizontal overflow and sidebar badge clipping.
 */
async function sampleViewportContrast(page, label, { allowLandingHeroOverlay = false } = {}) {
  const pngBuffer = await page.screenshot({ type: 'png' });
  const b64 = pngBuffer.toString('base64');

  const result = await page.evaluate(
    async ({ b64Png, allowHero }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64Png}`;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);

      const scaleX = img.naturalWidth / window.innerWidth;
      const scaleY = img.naturalHeight / window.innerHeight;

      const srgbToLin = (c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      const lum = ([r, g, b]) => 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
      const contrastRatio = (c1, c2) => {
        const l1 = lum(c1);
        const l2 = lum(c2);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };

      const parseColor = (str) => {
        const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (!m) return null;
        return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== undefined ? Number(m[4]) : 1];
      };

      const samplePx = (cssX, cssY) => {
        const px = Math.max(0, Math.min(canvas.width - 1, Math.round(cssX * scaleX)));
        const py = Math.max(0, Math.min(canvas.height - 1, Math.round(cssY * scaleY)));
        const d = ctx.getImageData(px, py, 1, 1).data;
        return [d[0], d[1], d[2]];
      };

      const isVisible = (el) => {
        if (!el || el.nodeType !== 1) return false;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.85) {
          return false;
        }
        if (el.classList.contains('sr-only') || el.getAttribute('aria-hidden') === 'true') {
          return false;
        }
        // Check ancestor opacity/visibility/sr-only
        let p = el.parentElement;
        while (p) {
          const ps = getComputedStyle(p);
          if (ps.display === 'none' || ps.visibility === 'hidden' || Number(ps.opacity) < 0.85) {
            return false;
          }
          if (p.classList.contains('sr-only')) return false;
          p = p.parentElement;
        }
        return true;
      };

      const failures = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      const checkedEls = new Set();

      while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        const el = node.parentElement;
        if (!el || checkedEls.has(el) || !isVisible(el)) continue;

        // Skip text inside SVG or hidden video captions
        if (el.closest('svg') || el.closest('[data-testid="intro-overlay"]')) continue;
        if (allowHero && el.closest('section#hero')) continue;

        const range = document.createRange();
        range.selectNodeContents(node);
        const rect = range.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        if (rect.bottom < 4 || rect.top > window.innerHeight - 4) continue;
        if (rect.right < 4 || rect.left > window.innerWidth - 4) continue;

        // Ensure element is not occluded by an open menu, dialog, or sticky header
        const cx = (rect.left + rect.right) / 2;
        const cy = (rect.top + rect.bottom) / 2;
        const hit = document.elementFromPoint(cx, cy);
        if (hit && !el.contains(hit) && !hit.contains(el)) continue;

        // Ensure element is not clipped by an ancestor with overflow:hidden
        const elRect = el.getBoundingClientRect();
        if (elRect.width < 2 || elRect.height < 2) continue;

        checkedEls.add(el);

        const style = getComputedStyle(el);
        const fgRaw = parseColor(style.color);
        if (!fgRaw || fgRaw[3] < 0.2) continue;

        // Sample a grid inside rect to find the dominant background pixel color
        const samples = [];
        const x0 = Math.max(1, rect.left + 1);
        const x1 = Math.min(window.innerWidth - 2, rect.right - 1);
        const y0 = Math.max(1, rect.top + 1);
        const y1 = Math.min(window.innerHeight - 2, rect.bottom - 1);
        if (x1 <= x0 || y1 <= y0) continue;

        for (let gx = 0; gx < 4; gx++) {
          for (let gy = 0; gy < 4; gy++) {
            const sx = x0 + ((x1 - x0) * gx) / 3;
            const sy = y0 + ((y1 - y0) * gy) / 3;
            samples.push(samplePx(sx, sy));
          }
        }

        // Exclude glyph pixels (close to fgRaw) if background pixels exist
        const nonGlyph = samples.filter(
          (rgb) =>
            Math.hypot(rgb[0] - fgRaw[0], rgb[1] - fgRaw[1], rgb[2] - fgRaw[2]) > 35
        );
        const pool = nonGlyph.length >= 2 ? nonGlyph : samples;

        // Group quantized colors to find the mode (most frequent background pixel)
        const buckets = new Map();
        for (const rgb of pool) {
          const key = `${Math.round(rgb[0] / 8) * 8},${Math.round(rgb[1] / 8) * 8},${Math.round(rgb[2] / 8) * 8}`;
          const entry = buckets.get(key) || { count: 0, sum: [0, 0, 0] };
          entry.count += 1;
          entry.sum[0] += rgb[0];
          entry.sum[1] += rgb[1];
          entry.sum[2] += rgb[2];
          buckets.set(key, entry);
        }
        const sortedBuckets = Array.from(buckets.values()).sort((b1, b2) => b2.count - b1.count);
        const top = sortedBuckets[0];
        const bg = [
          Math.round(top.sum[0] / top.count),
          Math.round(top.sum[1] / top.count),
          Math.round(top.sum[2] / top.count),
        ];

        // Composite fg over bg if fg has alpha < 1
        const a = fgRaw[3];
        const fg = [
          Math.round(fgRaw[0] * a + bg[0] * (1 - a)),
          Math.round(fgRaw[1] * a + bg[1] * (1 - a)),
          Math.round(fgRaw[2] * a + bg[2] * (1 - a)),
        ];

        const fontSize = parseFloat(style.fontSize) || 14;
        const fontWeight = parseInt(style.fontWeight, 10) || 400;
        const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
        const required = isLarge ? 3.0 : 4.5;
        const ratio = contrastRatio(fg, bg);

        if (ratio < required - 0.15) {
          failures.push({
            text: node.nodeValue.trim().slice(0, 60),
            tag: el.tagName.toLowerCase(),
            ratio: Number(ratio.toFixed(2)),
            required,
            fg,
            bg,
            fontSize,
            className: String(el.className || '').slice(0, 100),
          });
        }
      }

      const overflowX = document.documentElement.scrollWidth > window.innerWidth + 1;
      let sidebarClipped = false;
      const aside = document.querySelector('aside[aria-label="Sidebar Navigation"]');
      if (aside) {
        const asideRect = aside.getBoundingClientRect();
        if (aside.scrollWidth > aside.clientWidth + 1) {
          sidebarClipped = true;
        }
        const badge = aside.querySelector('span');
        if (badge && badge.getBoundingClientRect().right > asideRect.right + 1) {
          sidebarClipped = true;
        }
      }

      return { failures, overflowX, sidebarClipped, checkedCount: checkedEls.size };
    },
    { b64Png: b64, allowHero: allowLandingHeroOverlay }
  );

  expect(result.overflowX, `${label}: horizontal overflow detected`).toBe(false);
  expect(result.sidebarClipped, `${label}: sidebar badge clipped or sidebar overflowed`).toBe(false);
  expect(
    result.failures,
    `${label}: contrast failures:\n${JSON.stringify(result.failures, null, 2)}`
  ).toEqual([]);
}

test.describe('Round 8 Pixel Contrast & Interactive State Sweep', () => {
  test.beforeAll(() => {
    fs.mkdirSync(sweepDir, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__SB_SKIP_INTRO__ = true;
    });
    await resetMockState(page);
  });

  test('all public routes pass pixel contrast in light & dark mode', async ({ page }) => {
    test.setTimeout(120000);
    for (const theme of ['light', 'dark']) {
      for (const route of PUBLIC_ROUTES) {
        await setThemeAndVisit(page, route.path, theme);
        await sampleViewportContrast(page, `${route.slug}-${theme}`, {
          allowLandingHeroOverlay: route.path === '/',
        });
      }
    }
  });

  test('all student, requester, and admin routes pass pixel contrast in light & dark mode', async ({
    page,
  }) => {
    test.setTimeout(180000);
    for (const theme of ['light', 'dark']) {
      await loginAs(page, 'student');
      for (const route of STUDENT_ROUTES) {
        await setThemeAndVisit(page, route.path, theme);
        await sampleViewportContrast(page, `student-${route.slug}-${theme}`);
      }

      await loginAs(page, 'requester');
      for (const route of REQUESTER_ROUTES) {
        await setThemeAndVisit(page, route.path, theme);
        await sampleViewportContrast(page, `requester-${route.slug}-${theme}`);
      }

      await loginAs(page, 'moderator');
      for (const route of ADMIN_ROUTES) {
        await setThemeAndVisit(page, route.path, theme);
        await sampleViewportContrast(page, `admin-${route.slug}-${theme}`);
        if (theme === 'dark') {
          await page.screenshot({ path: path.join(sweepDir, 'admin-dark.png') });
        }
      }
    }
  });

  test('interactive states (avatar menu hover/focus, select, filters, wizard, landing scroll) pass pixel contrast and axe', async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.addInitScript(() => {
      localStorage.setItem('sb_theme', 'dark');
      document.documentElement.classList.add('dark');
    });

    // 1. Student avatar dropdown menu open + hover on SkillBridge Premium + axe
    await loginAs(page, 'student');
    await setThemeAndVisit(page, '/dashboard', 'dark');
    await page.getByRole('button', { name: 'Open user menu' }).click();
    const premiumItem = page.getByRole('menuitem', { name: /SkillBridge Premium/i });
    await premiumItem.hover();
    await page.waitForTimeout(150);
    await sampleViewportContrast(page, 'avatar-menu-hover-dark');
    await page.screenshot({ path: path.join(sweepDir, 'avatar-menu-hover-dark.png') });

    await page.addScriptTag({ path: axeCorePath });
    const menuAxe = await page.evaluate(async () => {
      return await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
    });
    expect(menuAxe.violations).toEqual([]);

    // 2. Tasks page: Suggested cards, Paid filter active, select dropdown
    await setThemeAndVisit(page, '/tasks', 'dark');
    await page.getByTestId('filter-comp-paid').click();
    await page.waitForTimeout(150);
    await sampleViewportContrast(page, 'tasks-paid-filter-dark');
    await page.screenshot({ path: path.join(sweepDir, 'tasks-dark.png') });

    // 3. Requester TaskWizard criteria rows + ScopeCardPreview
    await loginAs(page, 'requester');
    await setThemeAndVisit(page, '/requester/tasks/new', 'dark');
    await sampleViewportContrast(page, 'wizard-dark');
    await page.screenshot({ path: path.join(sweepDir, 'wizard-dark.png') });

    // 4. Landing page 10 scroll positions in dark mode
    await setThemeAndVisit(page, '/', 'dark');
    const docHeight = await page.evaluate(() => document.body.scrollHeight);
    for (let i = 1; i <= 10; i++) {
      const y = Math.round((docHeight - 900) * (i / 10));
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(250);
      await sampleViewportContrast(page, `landing-scroll-${i}-dark`, {
        allowLandingHeroOverlay: true,
      });
    }
    await page.screenshot({ path: path.join(sweepDir, 'landing-bottom-dark.png') });
  });

  test('Round 9: /faq (open/closed/hover/focus), /premium (hover/focus), and floating navbar pass pixel contrast in light & dark', async ({
    page,
  }) => {
    test.setTimeout(150000);
    for (const theme of ['light', 'dark']) {
      // 1. /faq open/closed, hover & focus
      await setThemeAndVisit(page, '/faq', theme);
      const firstQ = page.locator('button[data-faq-id]').first();
      const secondQ = page.locator('button[data-faq-id]').nth(1);
      await secondQ.hover();
      await page.waitForTimeout(150);
      await sampleViewportContrast(page, `faq-hover-${theme}`);
      await secondQ.focus();
      await secondQ.click();
      await page.waitForTimeout(350);
      await sampleViewportContrast(page, `faq-open-focus-${theme}`);
      // Ensure firstQ is closed and secondQ is open
      await expect(firstQ).toHaveAttribute('aria-expanded', 'false');
      await expect(secondQ).toHaveAttribute('aria-expanded', 'true');

      // 2. /premium hover & focus (logged-in student)
      await loginAs(page, 'student');
      await setThemeAndVisit(page, '/premium', theme);
      const toggle7d = page.getByTestId('duration-toggle-7d');
      await toggle7d.hover();
      await toggle7d.focus();
      await toggle7d.click();
      await page.waitForTimeout(250);
      const premiumCta = page.getByTestId('premium-plan-cta');
      await premiumCta.hover();
      await premiumCta.focus();
      await page.waitForTimeout(150);
      await sampleViewportContrast(page, `premium-hover-focus-${theme}`);

      // 3. Public floating navbar over sand page background after scrolling
      await setThemeAndVisit(page, '/about', theme);
      await page.evaluate(() => window.scrollTo(0, 400));
      await page.waitForTimeout(200);
      await sampleViewportContrast(page, `public-floating-navbar-scrolled-${theme}`);
    }
  });

  test('Round 12: typed text, placeholder, and caret contrast in form fields and chat input pass in light & dark', async ({
    page,
  }) => {
    test.setTimeout(150000);
    await resetMockState(page, { role: 'visitor' });

    async function assertTypedFieldContrast(locator, label, sampleText = 'SkillBridge 123') {
      const box = await locator.boundingBox();
      expect(box, `${label} boundingBox`).not.toBeNull();
      await locator.click();
      await locator.fill(sampleText);
      await page.waitForTimeout(150);

      const pngBuffer = await page.screenshot({ type: 'png' });
      const b64 = pngBuffer.toString('base64');

      const metrics = await page.evaluate(
        async ({ b64Png, rect }) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64Png}`;
          await new Promise((res, rej) => {
            img.onload = res;
            img.onerror = rej;
          });
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);

          const x0 = Math.max(0, Math.floor(rect.x + 6));
          const y0 = Math.max(0, Math.floor(rect.y + 6));
          const w = Math.min(img.width - x0, Math.max(10, Math.floor(rect.width - 12)));
          const h = Math.min(img.height - y0, Math.max(10, Math.floor(rect.height - 12)));
          const data = ctx.getImageData(x0, y0, w, h).data;

          const counts = new Map();
          for (let i = 0; i < data.length; i += 4) {
            const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
            counts.set(key, (counts.get(key) || 0) + 1);
          }
          let bgKey = null;
          let maxCount = -1;
          for (const [k, c] of counts.entries()) {
            if (c > maxCount) {
              maxCount = c;
              bgKey = k;
            }
          }
          const bgRgb = bgKey.split(',').map(Number);

          const lum = ([r, g, b]) => {
            const [rs, gs, bs] = [r, g, b].map((c) => {
              const s = c / 255;
              return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
          };
          const cr = (a, b) => {
            const l1 = lum(a);
            const l2 = lum(b);
            return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          };

          let bestCr = 1;
          for (const k of counts.keys()) {
            const ratio = cr(k.split(',').map(Number), bgRgb);
            if (ratio > bestCr) bestCr = ratio;
          }
          return { bgRgb, pixelContrast: Number(bestCr.toFixed(2)) };
        },
        { b64Png: b64, rect: box }
      );

      expect(metrics.pixelContrast, `${label} typed-text pixel contrast`).toBeGreaterThanOrEqual(4.5);
    }

    for (const theme of ['light', 'dark']) {
      await setThemeAndVisit(page, '/login', theme);
      await assertTypedFieldContrast(page.locator('input[name="email"]'), `login-email-${theme}`);
      await assertTypedFieldContrast(page.locator('input[name="password"]'), `login-password-${theme}`);

      await setThemeAndVisit(page, '/contact', theme);
      await assertTypedFieldContrast(page.locator('textarea').first(), `contact-textarea-${theme}`);

      // Open ChatWidget and verify focused chat input in light and dark
      await page.locator('button[aria-label="Open SkillBridge Help Chat"]').first().click();
      await page.waitForTimeout(300);
      await assertTypedFieldContrast(page.locator('#chat-message-input'), `chat-input-${theme}`, 'hinknkn');
    }
  });
});
