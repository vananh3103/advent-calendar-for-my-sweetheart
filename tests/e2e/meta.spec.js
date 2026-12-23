import { test, expect } from '@playwright/test';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const URL_BASE = 'https://vananh3103.github.io/advent-calendar-for-my-sweetheart/';

test('thẻ xem trước khi gửi link trung tính, đủ og và twitter', async ({ page }) => {
  await page.goto('./');
  const meta = (sel) => page.locator(sel).getAttribute('content');
  await expect(page).toHaveTitle('Một món quà nhỏ cho Honey 🎄');
  expect(await meta('meta[property="og:title"]')).toBe('Một món quà nhỏ cho Honey 🎄');
  expect(await meta('meta[property="og:description"]')).toBe('Chạm để mở nhé');
  expect(await meta('meta[property="og:image"]')).toBe(URL_BASE + 'og.png');
  expect(await meta('meta[property="og:type"]')).toBe('website');
  expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
});

test('dist nhỏ hơn 3 MB', async ({}, info) => {
  test.skip(info.project.name !== 'chromium-pixel7', 'một lần là đủ');
  const size = (p) => statSync(p).isDirectory() ? readdirSync(p).reduce((s, f) => s + size(join(p, f)), 0) : statSync(p).size;
  const total = size('dist');
  console.log('dist bytes:', total);
  expect(total).toBeLessThan(3 * 1024 * 1024);
});
