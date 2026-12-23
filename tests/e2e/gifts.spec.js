import { test, expect } from '@playwright/test';
import { toTree, sampleContent, waitScene, collectErrors } from './helpers.js';

const note = (page) => page.locator('.gift-note');
const closeNote = async (page) => {
  await page.getByRole('button', { name: 'Đóng' }).click();
  await expect(page.locator('.gift-overlay')).toHaveCount(0);
};
const openBox = async (page, n) => {
  await page.locator(`button.box[data-n="${n}"]`).click();
  await expect(note(page)).toBeVisible();
  await page.waitForFunction(() => !window.__app.ctx.boxBusy);
};

test('chạm ô 7: tờ note ghi Ô số 7 và đúng món quà, font Borel', async ({ page }) => {
  const c = sampleContent();
  await toTree(page, { content: c });
  await openBox(page, 7);
  await expect(note(page).locator('.gift-label')).toHaveText('Ô số 7');
  await expect(note(page).locator('.gift-body')).toHaveText(c.gifts[6]);
  const font = await note(page).locator('.gift-body').evaluate((e) => getComputedStyle(e).fontFamily);
  expect(font).toMatch(/Borel/);
});

test('đóng note thì ô 7 là đã mở, tải lại vẫn nhớ, chạm lại vẫn xem được', async ({ page }) => {
  const c = sampleContent();
  await toTree(page, { content: c });
  await openBox(page, 7);
  await closeNote(page);
  await expect(page.locator('button.box[data-n="7"]')).toHaveAttribute('data-opened', 'true');
  await expect(page.locator('button.box[data-n="8"]')).toHaveAttribute('data-opened', 'false');

  await page.reload();
  await page.getByText('Chạm để mở quà').waitFor();
  await page.locator('.scene-start').click({ position: { x: 200, y: 300 } });
  await waitScene(page, 'sky');
  await page.getByRole('button', { name: 'Bỏ qua, đến cây thông' }).click();
  await waitScene(page, 'tree');
  await expect(page.locator('button.box[data-n="7"]')).toHaveAttribute('data-opened', 'true');
  await page.waitForTimeout(400);
  await openBox(page, 7);
  await expect(note(page).locator('.gift-body')).toHaveText(c.gifts[6]);
});

test('hộp trống hiện câu đang chuẩn bị và không tính là đã mở', async ({ page }) => {
  const c = sampleContent();
  c.gifts[2] = '';
  await toTree(page, { content: c });
  await openBox(page, 3);
  await expect(note(page).locator('.gift-body')).toHaveText('Món quà này đang được chuẩn bị...');
  await closeNote(page);
  await expect(page.locator('button.box[data-n="3"]')).toHaveAttribute('data-opened', 'false');
  expect(await page.evaluate(() => localStorage.getItem('advent.v1.opened'))).toBeNull();
});

test('đang mở ô 7 mà chạm ô 3 thì không có note thứ hai; đóng hai lần không lỗi', async ({ page }) => {
  const errors = collectErrors(page);
  await toTree(page);
  await page.locator('button.box[data-n="7"]').click();
  await page.locator('button.box[data-n="3"]').click({ force: true, noWaitAfter: true }).catch(() => {});
  await page.waitForFunction(() => !window.__app.ctx.boxBusy);
  await expect(note(page)).toHaveCount(1);
  await expect(note(page).locator('.gift-label')).toHaveText('Ô số 7');
  const close = page.getByRole('button', { name: 'Đóng' });
  await close.evaluate((b) => { b.click(); b.click(); });
  await expect(page.locator('.gift-overlay')).toHaveCount(0);
  await page.waitForFunction(() => !window.__app.ctx.boxBusy);
  await openBox(page, 3);
  await expect(note(page)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('món quà 600 ký tự nằm gọn trong vùng chữ, cỡ chữ không dưới 16px', async ({ page }) => {
  const c = sampleContent();
  c.gifts[4] = ('Một món quà rất dài để thử co chữ. ').repeat(20).slice(0, 600);
  await toTree(page, { content: c });
  await openBox(page, 5);
  const m = await page.locator('.gift-text').evaluate((box) => {
    const body = box.querySelector('.gift-body');
    const n = box.closest('.gift-note').getBoundingClientRect();
    const r = box.getBoundingClientRect();
    return { size: parseFloat(getComputedStyle(body).fontSize), inside: r.left >= n.left - 1 && r.right <= n.right + 1 && r.top >= n.top - 1 && r.bottom <= n.bottom + 1,
      fits: box.scrollHeight <= box.clientHeight + 1 || getComputedStyle(box).overflowY === 'auto', sw: box.scrollWidth, cw: box.clientWidth };
  });
  expect(m.size).toBeGreaterThanOrEqual(16);
  expect(m.inside).toBe(true);
  expect(m.fits).toBe(true);
  expect(m.sw).toBeLessThanOrEqual(m.cw + 1);
});

test('mở đủ 24 ô thì sang màn kết có câu chúc và nút quay lại cây thông', async ({ page }) => {
  const c = sampleContent();
  await page.addInitScript(() => localStorage.setItem('advent.v1.opened', JSON.stringify(Array.from({ length: 23 }, (_, i) => i + 1))));
  await toTree(page, { content: c });
  await openBox(page, 24);
  await closeNote(page);
  await waitScene(page, 'finale');
  await expect(page.getByText(c.finale)).toBeVisible();
  await expect(page.locator('.finale-sub')).toHaveText('Honey đã mở hết 24 món quà rồi!');
  await page.getByRole('button', { name: 'Về cây thông' }).click();
  await waitScene(page, 'tree');
});

test('xem trước: mở hộp không ghi vào advent.v1.opened', async ({ page }) => {
  const c = sampleContent();
  await page.addInitScript((draft) => {
    localStorage.setItem('advent.preview.draft', draft);
    localStorage.setItem('advent.preview.seenIntro', '1');
  }, JSON.stringify(c));
  await toTree(page, { content: null, query: '&preview=1' });
  await openBox(page, 7);
  await expect(note(page).locator('.gift-body')).toHaveText(c.gifts[6]);
  await closeNote(page);
  expect(await page.evaluate(() => localStorage.getItem('advent.v1.opened'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('advent.preview.opened'))).toBe('[7]');
});

test('ảnh: tờ quà', async ({ page }, info) => {
  await toTree(page);
  for (const n of [7, 1]) {
    await openBox(page, n);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `test-results/shots/${info.project.name}/06-gift-${n}.png` });
    await closeNote(page);
  }
});

test('chạm nền tối khi hộp còn đang bay lên thì không đóng tờ note', async ({ page }) => {
  await toTree(page);
  await page.evaluate(() => window.__app.setSpeed(1)); // hiệu ứng mở chạy tốc độ thật để chắc chắn chạm lúc đang bay
  await page.locator('button.box[data-n="7"]').click();
  const busyAtTap = await page.evaluate(() => {
    const b = document.querySelector('.gift-backdrop');
    const busy = window.__app.ctx.boxBusy;
    b.click();
    return busy;
  });
  expect(busyAtTap).toBe(true);
  await page.waitForFunction(() => !window.__app.ctx.boxBusy);
  await expect(note(page)).toHaveCount(1);
  await expect(note(page).locator('.gift-label')).toHaveText('Ô số 7');
});
