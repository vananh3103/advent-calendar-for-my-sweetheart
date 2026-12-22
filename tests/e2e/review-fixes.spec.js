// Các lỗi tìm ra ở lượt soát cuối: mỗi test tái hiện một lỗi.
import { test, expect } from '@playwright/test';
import { sampleContent, startApp, waitScene, toTree, withContent, collectErrors, editorPass } from './helpers.js';
import { encodeContent, normalizeContent } from '../../src/content/codec.js';

test('màn phong thư có nút Bỏ qua cho người đã xem phần đầu', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('advent.v1.seenIntro', '1'));
  await startApp(page);
  await waitScene(page, 'intro');
  await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.intro-next')).opacity) > 0.95);
  await page.locator('.intro-next').click();
  await waitScene(page, 'envelope');
  await page.waitForFunction(() => document.querySelectorAll('.scene').length === 1);
  const skip = page.getByRole('button', { name: 'Bỏ qua, đến cây thông' });
  await expect(skip).toBeVisible();
  await skip.click();
  await waitScene(page, 'tree');
});

test('nền trời ngừng vẽ khi ở cây thông, chạy lại khi rời đi', async ({ page }) => {
  await toTree(page);
  await page.waitForFunction(() => window.__app.ctx.sky.running === false);
  await page.getByRole('button', { name: 'Đọc lại thư' }).click();
  await waitScene(page, 'letter');
  await page.waitForFunction(() => window.__app.ctx.sky.running === true);
});

test('thư dài có dấu hiệu còn chữ bên dưới, hết dấu khi cuộn tới cuối', async ({ page }) => {
  const c = sampleContent();
  c.letter.body = 'Cảm ơn cậu vì tất cả. '.repeat(100).slice(0, 2000);
  await toTree(page, { content: c });
  await page.getByRole('button', { name: 'Đọc lại thư' }).click();
  await waitScene(page, 'letter');
  const text = page.locator('.letter-text');
  await expect(text).toHaveClass(/has-more/);
  await text.evaluate((t) => { t.scrollTop = t.scrollHeight; t.dispatchEvent(new Event('scroll')); });
  await expect(text).not.toHaveClass(/has-more/);
});

test('mạng chậm: lời dẫn chờ nội dung tải xong thay vì hiện câu mặc định', async ({ page }) => {
  const c = sampleContent();
  await page.route('**/content.dat*', async (route) => {
    await new Promise((r) => setTimeout(r, 4000));
    await route.fulfill({ status: 200, contentType: 'text/plain', body: encodeContent(c) });
  });
  await startApp(page, { content: null });
  await waitScene(page, 'intro', 30000);
  await expect(page.locator('.intro-line').first()).toHaveText(c.intro[0], { timeout: 15000 });
});

test.describe('trang soạn', () => {
  const PASS = editorPass();
  test.skip(!PASS, 'cần mật khẩu');

  test('mở khóa khi trang quà còn trống thì giữ nguyên bản nháp', async ({ page }) => {
    const draft = normalizeContent({ gifts: Array.from({ length: 24 }, (_, i) => (i === 4 ? 'Nháp số 5' : '')) });
    await page.addInitScript((d) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('advent.preview.draft', d); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify(draft));
    await withContent(page, normalizeContent(null));
    await page.goto('./soan.html?test=1');
    await expect(page.locator('textarea[data-gift="5"]')).toHaveValue('Nháp số 5');
    await page.getByLabel('Mật khẩu').fill(PASS);
    await page.getByRole('button', { name: 'Mở khóa' }).click();
    await expect(page.getByText('giữ nguyên bản nháp')).toBeVisible();
    await expect(page.locator('textarea[data-gift="5"]')).toHaveValue('Nháp số 5');
    await page.reload();
    await expect(page.locator('textarea[data-gift="5"]')).toHaveValue('Nháp số 5');
  });

  test('có bản nháp khác nội dung đã đăng thì hỏi trước khi thay; bấm Hủy thì giữ nháp', async ({ page }) => {
    const draft = normalizeContent({ gifts: Array.from({ length: 24 }, (_, i) => (i === 4 ? 'Nháp số 5' : '')) });
    await page.addInitScript((d) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('advent.preview.draft', d); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify(draft));
    await withContent(page, sampleContent());
    await page.goto('./soan.html?test=1');
    let asked = 0;
    page.on('dialog', (d) => { asked++; d.dismiss(); });
    await page.getByLabel('Mật khẩu').fill(PASS);
    await page.getByRole('button', { name: 'Mở khóa' }).click();
    await expect.poll(() => asked).toBe(1);
    await expect(page.locator('textarea[data-gift="5"]')).toHaveValue('Nháp số 5');
  });

  test('trình duyệt không có crypto.subtle (link http) thì báo rõ, không lỗi ngầm', async ({ page }) => {
    const errors = collectErrors(page);
    await page.addInitScript(() => {
      Object.defineProperty(Crypto.prototype, 'subtle', { get() { return undefined; }, configurable: true });
    });
    await page.goto('./soan.html?test=1');
    await page.getByLabel('Mật khẩu').fill('123');
    await page.getByRole('button', { name: 'Mở khóa' }).click();
    await expect(page.getByText('link https')).toBeVisible();
    expect(errors).toEqual([]);
  });
});
