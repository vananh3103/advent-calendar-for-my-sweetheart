import { test, expect } from '@playwright/test';
import { startApp, sampleContent, waitScene } from './helpers.js';

test('sao băng xong thì tự sang lời dẫn', async ({ page }) => {
  await startApp(page);
  await waitScene(page, 'sky');
  await waitScene(page, 'intro');
});

test('lời dẫn hiện từng dòng đúng thứ tự rồi mới có nút Tiếp tục', async ({ page }) => {
  await startApp(page, { content: sampleContent({ intro: ['Dòng một', 'Dòng hai', 'Dòng ba'] }) });
  await waitScene(page, 'intro');
  const lines = page.locator('.intro-line');
  await expect(lines).toHaveText(['Dòng một', 'Dòng hai', 'Dòng ba']);
  await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.intro-next')).opacity) > 0.95);
  for (let i = 0; i < 3; i++) expect(Number(await lines.nth(i).evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.9);
  expect(await lines.first().evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Great Vibes');
});

test('nút Tiếp tục chỉ hiện sau dòng cuối', async ({ page }) => {
  await startApp(page, { content: sampleContent({ intro: ['Một', 'Hai', 'Ba', 'Bốn', 'Năm', 'Sáu'] }) });
  await waitScene(page, 'intro');
  // Lấy mẫu liên tục: mỗi khi nút đã hiện thì dòng cuối phải hiện rõ.
  const bad = await page.evaluate(() => new Promise((resolve) => {
    let violated = false;
    const t0 = performance.now();
    (function poll() {
      const btn = Number(getComputedStyle(document.querySelector('.intro-next')).opacity);
      const last = Number(getComputedStyle([...document.querySelectorAll('.intro-line')].pop()).opacity);
      if (btn > 0.05 && last < 0.6) violated = true;
      if (btn > 0.95 || performance.now() - t0 > 5000) resolve(violated); else requestAnimationFrame(poll);
    })();
  }));
  expect(bad).toBe(false);
});

test('lời dẫn trống thì hiện câu mặc định', async ({ page }) => {
  await startApp(page, { content: sampleContent({ intro: [] }) });
  await waitScene(page, 'intro');
  await expect(page.locator('.intro-line').first()).toHaveText(/món quà/);
  await expect(page.getByRole('button', { name: 'Tiếp tục' })).toBeVisible();
});

test('Tiếp tục thì sang phong thư và nhớ đã xem lời dẫn', async ({ page }) => {
  await startApp(page);
  await waitScene(page, 'intro');
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await waitScene(page, 'envelope');
  expect(await page.evaluate(() => localStorage.getItem('advent.v1.seenIntro'))).toBe('1');
});

test('lần đầu không có nút bỏ qua', async ({ page }) => {
  await startApp(page);
  await waitScene(page, 'sky');
  await expect(page.getByRole('button', { name: 'Bỏ qua, đến cây thông' })).toHaveCount(0);
  await waitScene(page, 'intro');
  await expect(page.getByRole('button', { name: 'Bỏ qua, đến cây thông' })).toHaveCount(0);
});

test('đã xem rồi thì có nút bỏ qua, bấm vào đến cây thông', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('advent.v1.seenIntro', '1'));
  await startApp(page);
  await waitScene(page, 'sky');
  const skip = page.getByRole('button', { name: 'Bỏ qua, đến cây thông' });
  await expect(skip).toBeVisible();
  await skip.click();
  await waitScene(page, 'tree');
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.__app.scene)).toBe('tree');
});
