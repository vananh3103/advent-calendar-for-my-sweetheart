import { test, expect } from '@playwright/test';
import { toTree, waitScene, collectErrors } from './helpers.js';
import { ILLUSTRATIONS } from '../../src/art/illustrations.js';

const SIZES = [
  { width: 414, height: 896 },
  { width: 414, height: 715 },
  { width: 412, height: 915 },
];

for (const vp of SIZES) {
  test.describe(`cây thông ở ${vp.width}×${vp.height}`, () => {
    test.use({ viewport: vp });

    test('24 hộp nằm trọn trong màn hình, đủ lớn, không chồng nhau', async ({ page }) => {
      const errors = collectErrors(page);
      await toTree(page);
      const boxes = page.locator('button.box');
      await expect(boxes).toHaveCount(24);
      const rects = [];
      for (let i = 0; i < 24; i++) {
        const b = await boxes.nth(i).boundingBox();
        const n = await boxes.nth(i).getAttribute('data-n');
        rects.push({ n, ...b });
        expect(b.x, `ô ${n} lệch trái`).toBeGreaterThanOrEqual(0);
        expect(b.y, `ô ${n} lệch trên`).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width, `ô ${n} lệch phải`).toBeLessThanOrEqual(vp.width + 0.5);
        expect(b.y + b.height, `ô ${n} lệch dưới`).toBeLessThanOrEqual(vp.height + 0.5);
        expect(b.width, `ô ${n} hẹp`).toBeGreaterThanOrEqual(44);
        expect(b.height, `ô ${n} thấp`).toBeGreaterThanOrEqual(44);
      }
      for (let i = 0; i < 24; i++) for (let j = i + 1; j < 24; j++) {
        const a = rects[i], b = rects[j];
        const overlap = a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5
          && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;
        expect(overlap, `ô ${a.n} chồng ô ${b.n}`).toBe(false);
      }
      const nums = (await boxes.evaluateAll((els) => els.map((e) => +e.dataset.n))).sort((a, b) => a - b);
      expect(nums).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
      expect(errors).toEqual([]);
    });

    test('nút Đọc lại thư và dòng ghi công nhạc không che hộp nào', async ({ page }) => {
      await toTree(page);
      const others = [page.getByRole('button', { name: 'Đọc lại thư' }), page.locator('.music-credit')];
      await expect(others[0]).toBeVisible();
      await expect(others[1]).toBeVisible();
      const boxes = await page.locator('button.box').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
      for (const o of others) {
        const r = await o.boundingBox();
        expect(r.y + r.height).toBeLessThanOrEqual(vp.height + 0.5);
        for (const b of boxes) {
          const hit = r.x < b.x + b.width && b.x < r.x + r.width && r.y < b.y + b.height && b.y < r.y + r.height;
          expect(hit).toBe(false);
        }
      }
    });
  });
}

test('mỗi hộp là nút có data-n, data-opened và hình vẽ', async ({ page }) => {
  await toTree(page);
  const first = page.locator('button.box[data-n="1"]');
  await expect(first).toHaveAttribute('data-opened', 'false');
  await expect(first.locator('svg')).toHaveCount(1);
  await expect(page.locator('button.box[data-n="24"]')).toHaveClass(/box-star/);
});

test('dòng ghi công nhạc là chữ nhỏ, mờ', async ({ page }) => {
  await toTree(page);
  const credit = page.locator('.music-credit');
  await expect(credit).toContainText('Kevin MacLeod');
  const st = await credit.evaluate((e) => ({ size: parseFloat(getComputedStyle(e).fontSize), op: +getComputedStyle(e).opacity }));
  expect(st.size).toBeLessThanOrEqual(12);
  expect(st.op).toBeLessThan(0.9);
});

test('bấm Đọc lại thư thì sang màn thư', async ({ page }) => {
  await toTree(page);
  await page.getByRole('button', { name: 'Đọc lại thư' }).click();
  await waitScene(page, 'letter');
});

test('ảnh: cây thông và 24 hình vẽ', async ({ page }, info) => {
  await toTree(page);
  await page.screenshot({ path: `test-results/shots/${info.project.name}/05-tree.png` });
});

test('ảnh: bảng 24 hình vẽ', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium-pixel7', 'một bản là đủ');
  await page.setViewportSize({ width: 720, height: 1080 });
  const cells = Object.entries(ILLUSTRATIONS).map(([k, svg]) =>
    `<div style="width:170px;height:200px;border:3px solid #fff;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font:12px sans-serif"><div style="width:140px;height:140px">${svg}</div>${k}</div>`).join('');
  await page.setContent(`<body style="margin:0;background:#1e5a38;display:flex;flex-wrap:wrap;gap:8px;padding:8px"><style>svg{width:100%;height:100%}</style>${cells}</body>`);
  await page.screenshot({ path: `test-results/shots/illustrations.png`, fullPage: true });
});
