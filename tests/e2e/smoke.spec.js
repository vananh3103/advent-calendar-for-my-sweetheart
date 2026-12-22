import { test, expect } from '@playwright/test';

for (const path of ['./?test=1', './soan.html']) {
  test(`trang ${path} tải được, tiếng Việt, không lỗi console`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    const res = await page.goto(path);
    expect(res.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
    expect((await page.title()).length).toBeGreaterThan(0);
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  });
}
