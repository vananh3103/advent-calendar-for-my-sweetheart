// Task 7: phong thư có dấu sáp và màn đọc thư.
import { test, expect } from '@playwright/test';
import { sampleContent, startApp, waitScene, scene, collectErrors } from './helpers.js';

const shot = (page, info, name) =>
  page.screenshot({ path: `test-results/shots/${info.project.name}/${name}.png` });

/** Chạy từ màn bắt đầu tới màn phong thư. */
async function toEnvelope(page, content = sampleContent()) {
  await startApp(page, { content });
  await waitScene(page, 'intro');
  const next = page.getByRole('button', { name: 'Tiếp tục' });
  await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.intro-next')).opacity) > 0.95);
  await next.click();
  await waitScene(page, 'envelope');
  await page.locator('.seal-btn').waitFor({ state: 'visible' });
}

async function toLetter(page, content) {
  await toEnvelope(page, content);
  await page.locator('.seal-btn').click({ force: true }); // dấu sáp luôn nhấp nhô nhẹ
  await waitScene(page, 'letter');
  await page.waitForFunction(() => document.querySelectorAll('.scene').length === 1);
}

test('phong thư gọi người nhận là Honey', async ({ page }) => {
  await toEnvelope(page);
  await expect(page.locator('.env-title')).toHaveText('Có một lá thư cho Honey');
});

test('dấu sáp có dải sáng tráng gương đang chạy', async ({ page }) => {
  await toEnvelope(page);
  const running = await page.evaluate(() => document.querySelector('.seal-shine')
    .getAnimations({ subtree: true }).some((a) => a.playState === 'running'));
  expect(running).toBe(true);
});

test('bao thư vẽ bằng SVG, có nắp trên riêng để lật', async ({ page }) => {
  await toEnvelope(page);
  await expect(page.locator('.envelope #flap')).toHaveCount(1);
  await expect(page.locator('.envelope svg filter')).toHaveCount(0);
});

test('chạm dấu sáp hai lần nhanh chỉ ra một lá thư', async ({ page }) => {
  const errors = collectErrors(page);
  await toEnvelope(page);
  await page.evaluate(() => { const b = document.querySelector('.seal-btn'); b.click(); b.click(); });
  await waitScene(page, 'letter');
  await page.waitForTimeout(600);
  await expect(page.locator('.letter')).toHaveCount(1);
  expect(await page.evaluate(() => window.__app.sceneLog.filter((s) => s === 'letter').length)).toBe(1);
  expect(errors).toEqual([]);
});

test('thân thư dùng Itim, dòng mở đầu và chữ ký dùng Great Vibes', async ({ page }) => {
  await toLetter(page);
  const fonts = await page.evaluate(() => ({
    body: getComputedStyle(document.querySelector('.letter-body')).fontFamily,
    greeting: getComputedStyle(document.querySelector('.letter-greeting')).fontFamily,
    signature: getComputedStyle(document.querySelector('.letter-signature')).fontFamily,
  }));
  expect(fonts.body).toContain('Itim');
  expect(fonts.greeting).toContain('Great Vibes');
  expect(fonts.signature).toContain('Great Vibes');
  await expect(page.locator('.letter-body')).toContainText('Giáng sinh này mình cùng ngắm phố lên đèn');
});

test('thư 2.000 ký tự nằm gọn trong giấy và cuộn được', async ({ page }) => {
  const body = ('Mỗi ngày bên cậu là một ngày vui. '.repeat(60)).slice(0, 2000);
  await toLetter(page, sampleContent({ letter: { greeting: 'Gửi cậu,', body, signature: 'Thương ♡' } }));
  const m = await page.evaluate(() => {
    const paper = document.querySelector('.letter').getBoundingClientRect();
    const t = document.querySelector('.letter-text');
    const r = t.getBoundingClientRect();
    return { paper: [paper.left, paper.top, paper.right, paper.bottom], text: [r.left, r.top, r.right, r.bottom],
      sh: t.scrollHeight, ch: t.clientHeight };
  });
  expect(m.text[0]).toBeGreaterThanOrEqual(m.paper[0]);
  expect(m.text[1]).toBeGreaterThanOrEqual(m.paper[1]);
  expect(m.text[2]).toBeLessThanOrEqual(m.paper[2]);
  expect(m.text[3]).toBeLessThanOrEqual(m.paper[3]);
  expect(m.sh).toBeGreaterThan(m.ch);
});

test.describe('màn hình Messenger thu ngắn 414×715', () => {
  test.use({ viewport: { width: 414, height: 715 } });
  test('nút Mở quà nằm trong màn hình', async ({ page }) => {
    await toLetter(page);
    const btn = page.getByRole('button', { name: 'Mở quà' });
    await btn.scrollIntoViewIfNeeded();
    await expect(btn).toBeInViewport({ ratio: 1 });
    const paper = await page.locator('.letter').boundingBox();
    expect(paper.y).toBeGreaterThanOrEqual(0);
  });
});

test('bấm Mở quà sang cây thông', async ({ page }) => {
  await toLetter(page);
  const btn = page.getByRole('button', { name: 'Mở quà' });
  await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.letter-open')).opacity) > 0.95);
  await btn.click();
  await waitScene(page, 'tree');
  expect(await scene(page)).toBe('tree');
});

test('thư trống vẫn có lời chào, chữ ký và câu mặc định', async ({ page }) => {
  await toLetter(page, sampleContent({ letter: { greeting: '', body: '', signature: '' } }));
  await expect(page.locator('.letter-greeting')).toHaveText('Gửi người thương,');
  await expect(page.locator('.letter-signature')).toHaveText('Thương nhiều ♡');
  expect((await page.locator('.letter-body').innerText()).trim().length).toBeGreaterThan(10);
  await expect(page.getByRole('button', { name: 'Mở quà' })).toBeVisible();
});

test.describe('giảm chuyển động', () => {
  test.use({ reducedMotion: 'reduce' });
  test('nắp thư mờ dần thay vì lật, vẫn tới được thư', async ({ page }) => {
    await toEnvelope(page);
    await page.locator('.seal-btn').click({ force: true }); // dấu sáp luôn nhấp nhô nhẹ
    await waitScene(page, 'letter');
    await expect(page.locator('.letter')).toHaveCount(1);
  });
});

test('ảnh: bao thư và thư', async ({ page }, info) => {
  await toEnvelope(page);
  await page.waitForTimeout(500);
  await shot(page, info, '03-envelope');
  await page.locator('.seal-btn').click({ force: true }); // dấu sáp luôn nhấp nhô nhẹ
  await waitScene(page, 'letter');
  await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.letter-open')).opacity) > 0.95);
  await shot(page, info, '04-letter');
});

test('mở thư chỉ dùng biến đổi 2D (an toàn cho Safari)', async ({ page }) => {
  await toEnvelope(page);
  await page.evaluate(() => {
    window.__seen3d = [];
    const els = () => [...document.querySelectorAll('.env-flap-wrap, .fold-half, .letter-fold')];
    const tick = () => {
      for (const el of els()) {
        const t = getComputedStyle(el).transform;
        if (t.startsWith('matrix3d')) window.__seen3d.push(el.className + ': ' + t);
      }
      if (window.__app.scene !== 'letter') requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.locator('.seal-btn').click({ force: true });
  await waitScene(page, 'letter');
  expect(await page.evaluate(() => window.__seen3d)).toEqual([]);
});
