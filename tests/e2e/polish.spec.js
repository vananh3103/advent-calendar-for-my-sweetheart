// Sửa nốt các điểm nhỏ sau lượt soát cuối.
import { test, expect } from '@playwright/test';
import { sampleContent, startApp, waitScene, toTree, collectErrors } from './helpers.js';

const toEnvelopeFast = async (page) => {
  await startApp(page);
  await waitScene(page, 'intro');
  await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.intro-next')).opacity) > 0.95);
  await page.locator('.intro-next').click();
  await waitScene(page, 'envelope');
  await page.waitForFunction(() => document.querySelectorAll('.scene').length === 1);
};

// ---------- Task 1 ----------
test('máy chậm chỉ giảm tuyết, nắp thư vẫn lật thật', async ({ page }) => {
  await toEnvelopeFast(page);
  await page.evaluate(() => window.__app.simulateSlow());
  const st = await page.evaluate(() => ({ r: window.__app.ctx.reduced, lp: window.__app.ctx.lowPower, d: window.__app.ctx.sky.density }));
  expect(st).toEqual({ r: false, lp: true, d: 0.35 });
  await page.evaluate(() => {
    window.__flipped = false;
    const tick = () => {
      const w = document.querySelector('.env-flap-wrap');
      if (w) { const m = getComputedStyle(w).transform.match(/matrix\(([^)]+)\)/); if (m && +m[1].split(',')[3] < -0.2) window.__flipped = true; }
      if (window.__app.scene !== 'letter') requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.locator('.seal-btn').click({ force: true });
  await waitScene(page, 'letter');
  expect(await page.evaluate(() => window.__flipped)).toBe(true);
});

test('màn kết: máy chậm giữ tuyết thưa; máy thường thì trả lại độ dày cũ khi rời màn', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('advent.v1.opened', JSON.stringify(Array.from({ length: 23 }, (_, i) => i + 1))));
  await toTree(page);
  await page.evaluate(() => window.__app.ctx.sky.setDensity(0.7));
  await page.locator('button.box[data-n="24"]').click();
  await page.waitForFunction(() => document.querySelector('.gift-note') && !window.__app.ctx.boxBusy);
  await page.getByRole('button', { name: 'Đóng' }).click();
  await waitScene(page, 'finale');
  // Trình duyệt test chậm có thể tự bật chế độ máy chậm: khi đó tuyết phải thưa.
  const lp1 = await page.evaluate(() => window.__app.ctx.lowPower);
  expect(await page.evaluate(() => window.__app.ctx.sky.density)).toBe(lp1 ? 0.35 : 1);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.finale-back')).pointerEvents === 'auto');
  await page.getByRole('button', { name: 'Về cây thông' }).click();
  await waitScene(page, 'tree');
  const lp2 = await page.evaluate(() => window.__app.ctx.lowPower);
  expect(await page.evaluate(() => window.__app.ctx.sky.density)).toBe(lp2 ? 0.35 : 0.7);
});

test('màn kết khi máy chậm: tuyết vẫn thưa', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('advent.v1.opened', JSON.stringify(Array.from({ length: 23 }, (_, i) => i + 1))));
  await toTree(page);
  await page.evaluate(() => window.__app.simulateSlow());
  await page.locator('button.box[data-n="24"]').click();
  await page.waitForFunction(() => document.querySelector('.gift-note') && !window.__app.ctx.boxBusy);
  await page.getByRole('button', { name: 'Đóng' }).click();
  await waitScene(page, 'finale');
  expect(await page.evaluate(() => window.__app.ctx.sky.density)).toBe(0.35);
});

// ---------- Task 2 ----------
test('chạm hộp khi cây thông còn đang hiện thì không mở; hiện xong thì mở được', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('advent.v1.seenIntro', '1'));
  await startApp(page);
  await waitScene(page, 'sky');
  await page.waitForFunction(() => document.querySelectorAll('.scene').length === 1);
  await page.evaluate(() => window.__app.setSpeed(0.15));
  await page.getByRole('button', { name: 'Bỏ qua, đến cây thông' }).click();
  await waitScene(page, 'tree', 30000);
  await page.locator('button.box[data-n="7"]').click({ force: true });
  await page.waitForTimeout(300);
  await expect(page.locator('.gift-overlay')).toHaveCount(0);
  await page.evaluate(() => window.__app.setSpeed(20));
  await page.waitForFunction(() => !window.__app.ctx.boxBusy && document.querySelectorAll('.scene').length === 1);
  await page.locator('button.box[data-n="7"]').click();
  await expect(page.locator('.gift-note')).toBeVisible();
});

// ---------- Task 4 (chốt hành vi đã đúng) ----------
test.describe('màn hình Messenger 414×715', () => {
  test.use({ viewport: { width: 414, height: 715 } });
  test('tờ note và nút Đóng nằm trọn trong màn hình, không chồng nút nhạc', async ({ page }) => {
    await toTree(page);
    for (const n of [7, 5, 6]) {
      await page.locator(`button.box[data-n="${n}"]`).click();
      await page.waitForFunction(() => document.querySelector('.gift-note') && !window.__app.ctx.boxBusy);
      const r = await page.evaluate(() => {
        const g = (s) => document.querySelector(s).getBoundingClientRect();
        return { note: g('.gift-note'), close: g('.gift-close'), music: g('.music-btn') };
      });
      for (const b of [r.note, r.close]) {
        expect(b.left).toBeGreaterThanOrEqual(-1);
        expect(b.top).toBeGreaterThanOrEqual(-1);
        expect(b.right).toBeLessThanOrEqual(415);
        expect(b.bottom).toBeLessThanOrEqual(716);
      }
      const hit = r.close.left < r.music.right && r.music.left < r.close.right && r.close.top < r.music.bottom && r.music.top < r.close.bottom;
      expect(hit).toBe(false);
      await page.getByRole('button', { name: 'Đóng' }).click();
      await expect(page.locator('.gift-overlay')).toHaveCount(0);
    }
  });
});

test('content.dat trả về 200 nhưng là chuỗi rác: không lỗi, hộp hiện câu đang chuẩn bị', async ({ page }) => {
  const errors = collectErrors(page);
  await page.route('**/content.dat*', (r) => r.fulfill({ status: 200, contentType: 'text/plain', body: '@@@ không phải base64 !!!' }));
  await toTree(page, { content: null });
  await page.locator('button.box[data-n="3"]').click();
  await expect(page.locator('.gift-body')).toHaveText('Món quà này đang được chuẩn bị...');
  expect(errors).toEqual([]);
});

test('bấm nút nhạc hoặc chạm chỗ Đọc lại thư khi hộp đang bay: không lỗi, tờ note vẫn mở', async ({ page }) => {
  const errors = collectErrors(page);
  await toTree(page);
  await page.evaluate(() => window.__app.setSpeed(0.5));
  await page.locator('button.box[data-n="7"]').click();
  await page.locator('.music-btn').click();
  const rr = await page.getByRole('button', { name: 'Đọc lại thư' }).boundingBox();
  await page.mouse.click(rr.x + rr.width / 2, rr.y + rr.height / 2);
  await page.evaluate(() => window.__app.setSpeed(20));
  await page.waitForFunction(() => !window.__app.ctx.boxBusy);
  expect(await page.evaluate(() => window.__app.scene)).toBe('tree');
  await expect(page.locator('.gift-note')).toBeVisible();
  expect(errors).toEqual([]);
});
