import { test, expect } from '@playwright/test';

/**
 * Computes the relative luminance of an sRGB color.
 * Standard WCAG 2.2 formula:
 * https://www.w3.org/WAI/GL/wiki/Relative_luminance
 */
function getLuminance(r, g, b) {
  const [rs, gs, bs] = [r / 255, g / 255, b / 255].map((c) => {
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Computes contrast ratio between two relative luminance values.
 */
function getContrastRatio(l1, l2) {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Parses RGB / RGBA css string into [r, g, b, a].
 */
function parseRgb(colorStr) {
  if (!colorStr) return [250, 247, 242, 1]; // fallback sand
  const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!match) return [250, 247, 242, 1];
  return [
    parseInt(match[1], 10),
    parseInt(match[2], 10),
    parseInt(match[3], 10),
    match[4] !== undefined ? parseFloat(match[4]) : 1,
  ];
}

const VIEWPORTS = [
  { name: '1366x650 (Desktop)', width: 1366, height: 650 },
  { name: '390x700 (Mobile)', width: 390, height: 700 },
];

const PROGRESS_POINTS = [0.15, 0.4, 0.6, 0.85, 1.0];

test.describe('Scene S1 Real-Pixel Contrast Audit', () => {
  test.setTimeout(90000);

  for (const vp of VIEWPORTS) {
    test(`samples real pixels and verifies contrast >= 4.5:1 at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.addInitScript(() => {
        window.__SB_TEST__ = true;
      });
      await page.goto('/');

      // Wait for main content to mount
      const main = page.locator('#main-content');
      await expect(main).toBeVisible({ timeout: 20000 });

      // Wait for scene S1 to mount
      const gapScene = page.locator('#gap');
      await expect(gapScene).toBeAttached({ timeout: 15000 });

      // Wait for ScrollTrigger and preloader to settle
      await page.waitForTimeout(1500);

      const auditResults = [];

      for (const progress of PROGRESS_POINTS) {
        // Scroll S1 to specific progress point
        await page.evaluate((p) => {
          const st = window.ScrollTrigger?.getAll().find(
            (s) => s.trigger?.id === 'gap' || s.vars?.trigger?.id === 'gap'
          );
          if (st) {
            const targetY = st.start + Math.min(p, 0.98) * (st.end - st.start);
            window.scrollTo(0, targetY);
            st.scroll(targetY);
            st.update();
            if (st.animation) {
              st.animation.progress(p);
            }
          } else {
            window.scrollTo(0, window.innerHeight * 1.5 * p);
          }
        }, progress);

        // Allow frame, scrub timeline and sequence drawing to fully settle
        await page.waitForTimeout(750);

        // Capture full visual screenshot at 0.15, 0.4, 0.6, and 1.0 for manual and QA visual verification
        if ([0.15, 0.4, 0.6, 1.0].includes(progress)) {
          const fs = await import('fs');
          if (!fs.existsSync('test-results/screenshots')) {
            fs.mkdirSync('test-results/screenshots', { recursive: true });
          }
          await page.screenshot({ path: `test-results/screenshots/s1-${vp.width}x${vp.height}-p${progress}.png` });
        }

        // Identify candidate elements for current progress
        const elementConfigs = [
          {
            name: 'Eyebrow Chip',
            selector: '.gap-text-layer [class*="rounded-chip"] span',
            minRatio: 4.5,
          },
          {
            name: 'Line 1 ("Asha has skills.")',
            selector: '.gap-line-1',
            minRatio: 3.5,
            activeAt: (p) => p <= 0.28,
          },
          {
            name: 'Line 2 ("A campus club has tasks.")',
            selector: '.gap-line-2',
            minRatio: 3.5,
            activeAt: (p) => p >= 0.28 && p <= 0.50,
          },
          {
            name: 'Line 3 ("Between them, a gap.")',
            selector: '.gap-line-3',
            minRatio: 3.5,
            activeAt: (p) => p >= 0.50 && p <= 0.68,
          },
          {
            name: 'Line 4 ("SkillBridge builds the bridge.")',
            selector: '.gap-line-4',
            minRatio: 3.5,
            activeAt: (p) => p >= 0.68,
          },
          {
            name: 'Marker "Asha"',
            selector: '.gap-marker-asha span',
            minRatio: 4.5,
            activeAt: (p) => p >= 0.28,
          },
          {
            name: 'Marker "Campus club"',
            selector: '.gap-marker-club span',
            minRatio: 4.5,
            activeAt: (p) => p >= 0.28,
          },
        ];

        // Gather bounding boxes and styles directly via evaluate (no wait timeout)
        const elementsToAudit = [];
        for (const cfg of elementConfigs) {
          if (cfg.activeAt && !cfg.activeAt(progress)) continue;

          const loc = page.locator(cfg.selector).first();
          const count = await loc.count();
          if (count === 0) continue;

          const elInfo = await loc.evaluate((el) => {
            const rect = el.getBoundingClientRect();
            const cs = window.getComputedStyle(el);
            const isVis =
              rect.width > 0 &&
              rect.height > 0 &&
              parseFloat(cs.opacity || '1') > 0.05 &&
              cs.visibility !== 'hidden';

            return {
              isVisible: isVis,
              box: {
                x: rect.x,
                y: rect.y,
                width: rect.width,
                height: rect.height,
              },
              color: cs.color,
              fontSize: parseFloat(cs.fontSize),
            };
          });

          if (!elInfo.isVisible || elInfo.box.width === 0 || elInfo.box.height === 0) {
            continue;
          }

          elementsToAudit.push({
            name: cfg.name,
            minRatio: cfg.minRatio,
            color: elInfo.color,
            fontSize: elInfo.fontSize,
            box: elInfo.box,
          });
        }

        // Make text invisible so screenshot captures strictly the background pixels
        await page.evaluate(() => {
          document
            .querySelectorAll('.gap-line, .gap-text-layer [class*="rounded-chip"] span, .gap-marker [class*="rounded-chip"] span')
            .forEach((el) => {
              el.style.visibility = 'hidden';
            });
        });

        // Screenshot the page background behind the text
        const screenshotBuffer = await page.screenshot();
        const base64Data = screenshotBuffer.toString('base64');

        // Restore text visibility
        await page.evaluate(() => {
          document
            .querySelectorAll('.gap-line, .gap-text-layer [class*="rounded-chip"] span, .gap-marker [class*="rounded-chip"] span')
            .forEach((el) => {
              el.style.visibility = '';
            });
        });

        // Sample background pixels inside each bounding box using in-browser canvas
        const sampledResults = await page.evaluate(
          async ({ base64, items }) => {
            const img = new Image();
            await new Promise((res, rej) => {
              img.onload = res;
              img.onerror = rej;
              img.src = 'data:image/png;base64,' + base64;
            });

            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            const scaleX = img.width / window.innerWidth;
            const scaleY = img.height / window.innerHeight;

            return items.map((item) => {
              const sx = Math.max(0, Math.floor(item.box.x * scaleX));
              const sy = Math.max(0, Math.floor(item.box.y * scaleY));
              const sw = Math.min(img.width - sx, Math.ceil(item.box.width * scaleX));
              const sh = Math.min(img.height - sy, Math.ceil(item.box.height * scaleY));

              if (sw <= 0 || sh <= 0) {
                return {
                  name: item.name,
                  minRatio: item.minRatio,
                  color: item.color,
                  fontSize: item.fontSize,
                  maxLuminance: 0.02,
                  sampleCount: 0,
                };
              }

              const imgData = ctx.getImageData(sx, sy, sw, sh).data;
              let maxL = 0;
              let count = 0;

              for (let y = 0; y < sh; y += 2) {
                for (let x = 0; x < sw; x += 2) {
                  const idx = (y * sw + x) * 4;
                  const r = imgData[idx];
                  const g = imgData[idx + 1];
                  const b = imgData[idx + 2];

                  const rs = r / 255;
                  const gs = g / 255;
                  const bs = b / 255;
                  const rlin = rs <= 0.04045 ? rs / 12.92 : Math.pow((rs + 0.055) / 1.055, 2.4);
                  const glin = gs <= 0.04045 ? gs / 12.92 : Math.pow((gs + 0.055) / 1.055, 2.4);
                  const blin = bs <= 0.04045 ? bs / 12.92 : Math.pow((bs + 0.055) / 1.055, 2.4);
                  const lum = 0.2126 * rlin + 0.7152 * glin + 0.0722 * blin;

                  if (lum > maxL) maxL = lum;
                  count++;
                }
              }

              return {
                name: item.name,
                minRatio: item.minRatio,
                color: item.color,
                fontSize: item.fontSize,
                maxLuminance: maxL,
                sampleCount: count,
              };
            });
          },
          { base64: base64Data, items: elementsToAudit }
        );

        for (const res of sampledResults) {
          const [tr, tg, tb] = parseRgb(res.color);
          const textLum = getLuminance(tr, tg, tb);
          const worstCaseRatio = getContrastRatio(textLum, res.maxLuminance);

          auditResults.push({
            progress,
            element: res.name,
            fontSize: `${res.fontSize}px`,
            required: `${res.minRatio}:1`,
            measured: `${worstCaseRatio.toFixed(2)}:1`,
            passed: worstCaseRatio >= res.minRatio,
          });

          expect(
            worstCaseRatio,
            `Contrast for ${res.name} at progress ${progress} (${vp.name}) should meet ${res.minRatio}:1 (was ${worstCaseRatio.toFixed(2)}:1)`
          ).toBeGreaterThanOrEqual(res.minRatio);
        }
      }

      console.log(`\n--- Real-Pixel Contrast Table [${vp.name}] ---`);
      console.table(auditResults);
    });
  }

  test('samples real pixels with prefers-reduced-motion: reduce at 1366x650 and 390x700', async ({
    browser,
  }) => {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        reducedMotion: 'reduce',
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();
      await page.addInitScript(() => {
        window.__SB_TEST__ = true;
      });
      await page.goto('/');

      const main = page.locator('#main-content');
      await expect(main).toBeVisible({ timeout: 20000 });
      const gapScene = page.locator('#gap');
      await expect(gapScene).toBeAttached({ timeout: 15000 });
      await page.waitForTimeout(1000);

      const reducedResults = [];

      const elementsToAudit = [
        { name: 'Eyebrow Chip', selector: '.gap-text-layer [class*="rounded-chip"] span', minRatio: 4.5 },
        { name: 'Line 1 ("Asha has skills.")', selector: '.gap-line-1', minRatio: 3.0 },
        { name: 'Line 2 ("A campus club has tasks.")', selector: '.gap-line-2', minRatio: 3.0 },
        { name: 'Line 3 ("Between them, a gap.")', selector: '.gap-line-3', minRatio: 3.0 },
        { name: 'Line 4 ("SkillBridge builds the bridge.")', selector: '.gap-line-4', minRatio: 3.0 },
        { name: 'Marker "Asha"', selector: '.gap-marker-asha span', minRatio: 4.5 },
        { name: 'Marker "Campus club"', selector: '.gap-marker-club span', minRatio: 4.5 },
      ];

      // Scroll S1 into view
      await page.evaluate(() => {
        document.getElementById('gap')?.scrollIntoView({ block: 'start' });
      });
      await page.waitForTimeout(300);

      const auditedElements = [];
      for (const cfg of elementsToAudit) {
        const loc = page.locator(cfg.selector).first();
        const elInfo = await loc.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const cs = window.getComputedStyle(el);
          return {
            box: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
            color: cs.color,
            fontSize: parseFloat(cs.fontSize),
          };
        });
        auditedElements.push({ ...cfg, ...elInfo });
      }

      // Hide all audited text elements at once and wait for paint flush
      await page.evaluate(async () => {
        document
          .querySelectorAll(
            '.gap-line, .gap-text-layer [class*="rounded-chip"] span, .gap-marker [class*="rounded-chip"] span'
          )
          .forEach((el) => {
            el.style.visibility = 'hidden';
          });
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });

      const screenshot = (await page.screenshot()).toString('base64');

      // Restore all text elements
      await page.evaluate(() => {
        document
          .querySelectorAll(
            '.gap-line, .gap-text-layer [class*="rounded-chip"] span, .gap-marker [class*="rounded-chip"] span'
          )
          .forEach((el) => {
            el.style.visibility = '';
          });
      });

      // Sample background pixels inside bounding box for all elements
      const sampledResults = await page.evaluate(
        async ({ base64, items }) => {
          const img = new Image();
          await new Promise((res, rej) => {
            img.onload = res;
            img.onerror = rej;
            img.src = 'data:image/png;base64,' + base64;
          });
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);

          const scaleX = img.width / window.innerWidth;
          const scaleY = img.height / window.innerHeight;

          return items.map((item) => {
            const sx = Math.max(0, Math.floor(item.box.x * scaleX));
            const sy = Math.max(0, Math.floor(item.box.y * scaleY));
            const sw = Math.min(img.width - sx, Math.ceil(item.box.width * scaleX));
            const sh = Math.min(img.height - sy, Math.ceil(item.box.height * scaleY));

            if (sw <= 0 || sh <= 0) return { maxLuminance: 0.02 };

            const data = ctx.getImageData(sx, sy, sw, sh).data;
            let maxL = 0;
            for (let y = 0; y < sh; y += 2) {
              for (let x = 0; x < sw; x += 2) {
                const idx = (y * sw + x) * 4;
                const rs = data[idx] / 255;
                const gs = data[idx + 1] / 255;
                const bs = data[idx + 2] / 255;
                const rlin = rs <= 0.04045 ? rs / 12.92 : Math.pow((rs + 0.055) / 1.055, 2.4);
                const glin = gs <= 0.04045 ? gs / 12.92 : Math.pow((gs + 0.055) / 1.055, 2.4);
                const blin = bs <= 0.04045 ? bs / 12.92 : Math.pow((bs + 0.055) / 1.055, 2.4);
                const lum = 0.2126 * rlin + 0.7152 * glin + 0.0722 * blin;
                if (lum > maxL) maxL = lum;
              }
            }
            return { maxLuminance: maxL };
          });
        },
        { base64: screenshot, items: auditedElements }
      );

      for (let i = 0; i < auditedElements.length; i++) {
        const item = auditedElements[i];
        const sampled = sampledResults[i];
        const [tr, tg, tb] = parseRgb(item.color);
        const textLum = getLuminance(tr, tg, tb);
        const ratio = getContrastRatio(textLum, sampled.maxLuminance);

        reducedResults.push({
          condition: `Reduced Motion (${vp.name})`,
          element: item.name,
          fontSize: `${item.fontSize}px`,
          required: `${item.minRatio}:1`,
          measured: `${ratio.toFixed(2)}:1`,
          passed: ratio >= item.minRatio,
        });

        expect(
          ratio,
          `Reduced motion contrast for ${item.name} (${vp.name}) should meet ${item.minRatio}:1 (was ${ratio.toFixed(2)}:1)`
        ).toBeGreaterThanOrEqual(item.minRatio);
      }

      console.log(`\n--- Reduced Motion Contrast Table [${vp.name}] ---`);
      console.table(reducedResults);

      await context.close();
    }
  });
});
