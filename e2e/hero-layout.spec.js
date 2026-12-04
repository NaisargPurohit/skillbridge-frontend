import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const heroDir = path.join(os.tmpdir(), 'sb-r8-hero');

const VIEWPORTS = [
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '390x844', width: 390, height: 844 },
];

test.describe('S0 Hero Compact Layout & Contrast Without Caption Patches', () => {
  test.beforeAll(() => {
    fs.mkdirSync(heroDir, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__SB_SKIP_INTRO__ = true;
    });
  });

  for (const vp of VIEWPORTS) {
    test(`fits all hero elements inside ${vp.name} without caption patches`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'load' });
      await page.waitForTimeout(900);

      // No caption plates inside #scene-hero
      const plateCount = await page.locator('#scene-hero .caption-plate, #scene-hero .hero-caption-plate').count();
      expect(plateCount).toBe(0);

      const navBox = await page.getByTestId('landing-navbar').boundingBox();
      expect(navBox, `landing-navbar missing in ${vp.name}`).not.toBeNull();
      expect(navBox.y, `landing-navbar should float below top edge in ${vp.name}`).toBeGreaterThanOrEqual(8);

      const ids = ['hero-eyebrow', 'hero-heading', 'hero-subline', 'hero-buttons-group', 'hero-scroll-hint'];
      for (const id of ids) {
        const box = await page.getByTestId(id).boundingBox();
        expect(box, `${id} missing in ${vp.name}`).not.toBeNull();
        expect(box.y, `${id} overlapped by floating navbar in ${vp.name}`).toBeGreaterThanOrEqual(navBox.y + navBox.height);
        expect(box.y + box.height, `${id} clipped below ${vp.name} (${box.y + box.height} > ${vp.height})`).toBeLessThanOrEqual(vp.height);
      }

      await page.screenshot({ path: path.join(heroDir, `hero-${vp.name}.png`) });
    });
  }

  test('maintains hero legibility across 12 frames in light and dark themes', async ({ page }) => {
    test.setTimeout(90000);
    for (const theme of ['light', 'dark']) {
      await page.addInitScript((t) => {
        localStorage.setItem('sb_theme', t);
      }, theme);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/', { waitUntil: 'load' });
      await page.getByTestId('hero-heading').waitFor({ state: 'visible' });
      await page.waitForTimeout(800);

      for (let frame = 0; frame < 12; frame++) {
        await page.waitForTimeout(250);
        const png = await page.screenshot({ type: 'png' });
        const b64 = png.toString('base64');

        const check = await page.evaluate(async (b64Png) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64Png}`;
          await new Promise((res) => (img.onload = res));
          const c = document.createElement('canvas');
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0);

          const srgb = (v) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          };
          const lum = ([r, g, b]) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
          const cr = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

          const sampleCornerBg = (el) => {
            const r = el.getBoundingClientRect();
            const pts = [
              [r.left + 2, r.top + 2],
              [r.right - 2, r.top + 2],
              [r.left + 2, r.bottom - 2],
              [r.right - 2, r.bottom - 2],
            ];
            const rgbs = pts.map(([x, y]) => {
              const d = ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data;
              return [d[0], d[1], d[2]];
            });
            rgbs.sort((a, b) => lum(a) - lum(b));
            return rgbs[1];
          };

          const heading = document.querySelector('[data-testid="hero-heading"]');
          const subline = document.querySelector('[data-testid="hero-subline"]');
          const fg = [250, 247, 242]; // text-sand
          return {
            headingRatio: cr(fg, sampleCornerBg(heading)),
            sublineRatio: cr(fg, sampleCornerBg(subline)),
          };
        }, b64);

        expect(check.headingRatio, `${theme} frame ${frame} heading contrast`).toBeGreaterThanOrEqual(3.0);
        expect(check.sublineRatio, `${theme} frame ${frame} subline contrast`).toBeGreaterThanOrEqual(4.5);
      }

      await page.screenshot({ path: path.join(heroDir, `hero-1440x900-${theme}.png`) });
    }
  });

  test('FlipText preserves exact h1 textContent and renders static under reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForTimeout(400);

    const h1 = page.getByTestId('hero-heading');
    await expect(h1).toHaveText('Skills meet real work.');
    expect(await h1.textContent()).toBe('Skills meet real work.');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload({ waitUntil: 'load' });
    await expect(h1).toHaveText('Skills meet real work.');
    const charCount = await h1.locator('[data-char]').count();
    expect(charCount).toBe(0);
  });
});
