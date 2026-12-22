import { test, expect } from '@playwright/test';
import { withContent, sampleContent, collectErrors, waitScene, MESSENGER_UA } from './helpers.js';

test.describe('màn bắt đầu', () => {
  test('hiện chữ mời chạm bằng Great Vibes và dòng nhắc âm thanh', async ({ page }) => {
    await withContent(page, sampleContent());
    await page.goto('./?test=1');
    const title = page.getByText('Chạm để mở quà');
    await expect(title).toBeVisible();
    await expect(page.getByText('Bật âm thanh để nghe nhạc nhé 🎵')).toBeVisible();
    expect(await title.evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Great Vibes');
    expect(await page.evaluate(() => document.fonts.check('32px "Great Vibes"', 'Chạm để mở quà'))).toBe(true);
  });

  test('nền trời đêm hiện ngay, không có khung trắng', async ({ page }) => {
    await page.goto('./?test=1', { waitUntil: 'domcontentloaded' });
    const bg = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    expect(bg).toBe('rgb(12, 23, 51)');
  });

  test('chữ mời chạm chỉ hiện khi tài nguyên đã tải xong', async ({ page }) => {
    await withContent(page, sampleContent());
    let release;
    const gate = new Promise((r) => { release = r; });
    await page.route('**/seal-mask*.png', async (route) => { await gate; await route.continue(); });
    await page.goto('./?test=1', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(150);
    await expect(page.getByText('Chạm để mở quà')).toBeHidden();
    await expect(page.locator('.loading-dots')).toBeVisible();
    release();
    await expect(page.getByText('Chạm để mở quà')).toBeVisible();
  });

  test('tải quá lâu thì vẫn cho bắt đầu', async ({ page }) => {
    await withContent(page, sampleContent());
    await page.route('**/seal-mask*.png', () => { /* treo mãi */ });
    await page.goto('./?test=1', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Chạm để mở quà')).toBeVisible({ timeout: 5000 });
  });

  test('chạm thì bật nhạc và sang màn sao băng', async ({ page }) => {
    await withContent(page, sampleContent());
    await page.goto('./?test=1');
    await page.getByText('Chạm để mở quà').waitFor();
    await page.locator('.scene-start').click({ position: { x: 200, y: 300 } });
    await waitScene(page, 'sky');
    expect(await page.evaluate(() => window.__app.music.isOn())).toBe(true);
  });

  test('chạm liên tục năm lần chỉ chuyển một màn', async ({ page }) => {
    await withContent(page, sampleContent());
    await page.goto('./?test=1');
    await page.getByText('Chạm để mở quà').waitFor();
    await page.evaluate(() => {
      const el = document.querySelector('.scene-start');
      for (let i = 0; i < 5; i++) el.click();
    });
    await waitScene(page, 'sky');
    const log = await page.evaluate(() => window.__app.sceneLog);
    expect(log.filter((s) => s === 'sky').length).toBe(1);
  });

  test('nút nhạc hiện sau khi bắt đầu và bật/tắt được', async ({ page }) => {
    await withContent(page, sampleContent());
    await page.goto('./?test=1');
    await expect(page.locator('.music-btn')).toBeHidden();
    await page.getByText('Chạm để mở quà').waitFor();
    await page.locator('.scene-start').click({ position: { x: 200, y: 300 } });
    const btn = page.locator('.music-btn');
    await expect(btn).toBeVisible();
    await btn.click();
    expect(await page.evaluate(() => window.__app.music.isOn())).toBe(false);
    await btn.click();
    expect(await page.evaluate(() => window.__app.music.isOn())).toBe(true);
  });

  test('content.dat 404 vẫn chạy, không lỗi', async ({ page }) => {
    const errors = collectErrors(page);
    await page.route('**/content.dat*', (r) => r.fulfill({ status: 404, body: 'not found' }));
    await page.goto('./?test=1');
    await page.getByText('Chạm để mở quà').waitFor();
    await page.locator('.scene-start').click({ position: { x: 200, y: 300 } });
    await waitScene(page, 'sky');
    expect(errors).toEqual([]);
  });
});

test.describe('trong trình duyệt của Messenger', () => {
  test.use({ userAgent: MESSENGER_UA });
  test('hiện gợi ý mở bằng Safari', async ({ page }) => {
    await withContent(page, sampleContent());
    await page.goto('./?test=1');
    await expect(page.getByText('Mở bằng Safari để xem đẹp nhất')).toBeVisible();
  });
});

test('trình duyệt thường không hiện gợi ý Safari', async ({ page }) => {
  await withContent(page, sampleContent());
  await page.goto('./?test=1');
  await page.getByText('Chạm để mở quà').waitFor();
  await expect(page.getByText('Mở bằng Safari để xem đẹp nhất')).toHaveCount(0);
});
