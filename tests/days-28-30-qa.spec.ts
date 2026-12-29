import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const DAYS = [
  { name: 'Day 28', path: '/Day%2028/index.html', screenshot: 'day-28-contact-us' },
  { name: 'Day 29', path: '/Day%2029/index.html', screenshot: 'day-29-map' },
  { name: 'Day 30', path: '/Day%2030/index.html', screenshot: 'day-30-pricing' },
];

const VIEWPORTS = [
  { width: 320, height: 568, label: '320x568' },
  { width: 390, height: 844, label: '390x844' },
  { width: 1440, height: 900, label: '1440x900' },
];

// Ensure screenshot dir exists
const screenshotDir = path.join(__dirname, 'day-screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

for (const day of DAYS) {
  for (const vp of VIEWPORTS) {
    test(`${day.name} @ ${vp.label}`, async ({ page }) => {
      // Capture console errors and page errors
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => pageErrors.push(err.message));

      // Track failed requests (404s etc.) — ignore favicon.ico which browsers auto-request
      const failedRequests: string[] = [];
      page.on('requestfailed', (req) => {
        const url = req.url();
        if (url.includes('favicon.ico')) return;
        failedRequests.push(url);
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(day.path, { waitUntil: 'load' });

      // Wait for any dynamic content
      await page.waitForTimeout(1000);

      // No console errors (excluding resource 404 messages from favicon auto-requests)
      const realConsoleErrors = consoleErrors.filter((e) => !e.includes('Failed to load resource'));
      expect(realConsoleErrors).toEqual([]);
      // No page errors
      expect(pageErrors).toEqual([]);
      // No failed requests (excluding favicon)
      expect(failedRequests).toEqual([]);

      // No horizontal overflow: scrollWidth <= innerWidth
      const overflowCheck = await page.evaluate(() => {
        const body = document.body;
        const html = document.documentElement;
        return {
          bodyScrollWidth: body.scrollWidth,
          innerWidth: window.innerWidth,
          htmlScrollWidth: html.scrollWidth,
          hasOverflow: body.scrollWidth > window.innerWidth || html.scrollWidth > window.innerWidth,
        };
      });
      expect(overflowCheck.hasOverflow).toBe(false);

      // If desktop viewport, take a screenshot
      if (vp.width === 1440) {
        // Day 28: open Book a Call panel with date/time visible
        if (day.name === 'Day 28') {
          const bookingTab = page.locator('#tab-booking');
          if (await bookingTab.isVisible()) {
            await bookingTab.click();
            await page.waitForTimeout(500);
          }
        }
        // Day 29: select a pin to show route preview active
        if (day.name === 'Day 29') {
          const bkcPin = page.locator('#landmark-pins .pin[data-id="bkc"]');
          if (await bkcPin.isVisible()) {
            await bkcPin.click();
            await page.waitForTimeout(1000);
          }
        }
        // Day 30: open Team plan modal
        if (day.name === 'Day 30') {
          const teamBtn = page.locator('#tier-team .tier-btn[data-plan="team"]');
          if (await teamBtn.isVisible()) {
            await teamBtn.click();
            await page.waitForTimeout(500);
          }
        }

        await page.screenshot({
          path: `tests/day-screenshots/${day.screenshot}-desktop.png`,
          fullPage: false,
        });
      }
    });
  }
}
