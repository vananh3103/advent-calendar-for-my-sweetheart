import { test, expect } from '@playwright/test';
import { sampleContent, withContent, collectErrors } from './helpers.js';
import { EDITOR_MARKER, parseEditorExport } from '../../src/content/codec.js';
import { readFileSync } from 'node:fs';

// Mật khẩu không nằm trong repo công khai: đọc từ biến môi trường hoặc file ngoài repo.
const PASS = (() => {
  if (process.env.EDITOR_PASS) return process.env.EDITOR_PASS;
  try { return readFileSync(new URL('../../../noi-dung-rieng/editor-pass.txt', import.meta.url), 'utf8').trim(); } catch { return ''; }
})();
const gift = (page, n) => page.locator(`textarea[data-gift="${n}"]`);
const openEditor = (page) => page.goto('./soan.html?test=1');

test('chưa nhập mật khẩu thì không điền gì; sai thì báo lỗi; đúng thì điền từ content.dat', async ({ page }) => {
  test.skip(!PASS, 'cần EDITOR_PASS hoặc noi-dung-rieng/editor-pass.txt');
  const errors = collectErrors(page);
  const c = sampleContent();
  await withContent(page, c);
  await openEditor(page);
  await expect(gift(page, 1)).toHaveValue('');
  await expect(page.locator('[data-field="body"]')).toHaveValue('');

  await page.getByLabel('Mật khẩu').fill('123456');
  await page.getByRole('button', { name: 'Mở khóa' }).click();
  await expect(page.getByText('Sai mật khẩu')).toBeVisible();
  await expect(gift(page, 1)).toHaveValue('');

  await page.getByLabel('Mật khẩu').fill(PASS);
  await page.getByRole('button', { name: 'Mở khóa' }).click();
  await expect(gift(page, 1)).toHaveValue(c.gifts[0]);
  await expect(page.locator('[data-field="body"]')).toHaveValue(c.letter.body);
  await expect(page.locator('input[data-intro]')).toHaveCount(c.intro.length);
  expect(errors).toEqual([]);
});

test('gõ món quà số 5, tải lại trang vẫn còn', async ({ page }) => {
  await openEditor(page);
  await gift(page, 5).fill('Một chiếc khăn len tự đan');
  await page.waitForTimeout(800);
  await page.reload();
  await expect(gift(page, 5)).toHaveValue('Một chiếc khăn len tự đan');
});

test('lời dẫn thêm và xóa dòng được', async ({ page }) => {
  await openEditor(page);
  const n0 = await page.locator('input[data-intro]').count();
  await page.getByRole('button', { name: '+ Thêm dòng' }).click();
  await expect(page.locator('input[data-intro]')).toHaveCount(n0 + 1);
  await page.getByRole('button', { name: 'Xóa dòng' }).last().click();
  await expect(page.locator('input[data-intro]')).toHaveCount(n0);
});

test.describe('sao chép', () => {
  test('Sao chép nội dung: clipboard có marker và đúng nội dung đã gõ', async ({ page, context, browserName }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    else {
      // WebKit trong Playwright không cho đọc clipboard: ghi lại chuỗi được sao chép.
      await page.addInitScript(() => {
        const orig = navigator.clipboard?.writeText?.bind(navigator.clipboard);
        if (navigator.clipboard) navigator.clipboard.writeText = (t) => { window.__copied = t; return orig ? orig(t).catch(() => {}) : Promise.resolve(); };
      });
    }
    await openEditor(page);
    await page.locator('input[data-intro]').first().fill('Đêm nay trời lạnh');
    await page.locator('[data-field="greeting"]').fill('Gửi cậu,');
    await page.locator('[data-field="body"]').fill('Thân thư\nnhiều dòng');
    await gift(page, 5).fill('Món số 5');
    await page.locator('[data-field="finale"]').fill('Hết rồi nè');
    await page.getByRole('button', { name: 'Sao chép nội dung' }).click();

    await expect(page.getByText('Đã sao chép')).toBeVisible();
    const text = browserName === 'chromium'
      ? await page.evaluate(() => navigator.clipboard.readText())
      : await page.evaluate(() => window.__copied);
    expect(text).toContain(EDITOR_MARKER);
    const c = parseEditorExport(text);
    expect(c.intro[0]).toBe('Đêm nay trời lạnh');
    expect(c.letter.greeting).toBe('Gửi cậu,');
    expect(c.letter.body).toBe('Thân thư\nnhiều dòng');
    expect(c.gifts[4]).toBe('Món số 5');
    expect(c.finale).toBe('Hết rồi nè');
  });

  test('máy chặn sao chép thì hiện ô chữ đã bôi đen sẵn toàn bộ nội dung', async ({ page }) => {
    await page.addInitScript(() => {
      if (navigator.clipboard) navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
    });
    await openEditor(page);
    await gift(page, 5).fill('Món số 5');
    await page.getByRole('button', { name: 'Sao chép nội dung' }).click();
    const fb = page.locator('textarea.copy-fallback');
    await expect(fb).toBeVisible();
    const st = await fb.evaluate((t) => ({ s: t.selectionStart, e: t.selectionEnd, len: t.value.length, v: t.value }));
    expect(st.s).toBe(0);
    expect(st.e).toBe(st.len);
    expect(parseEditorExport(st.v).gifts[4]).toBe('Món số 5');
  });
});

test('Xem trước mở tab mới, ô số 5 hiện đúng món vừa gõ', async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem('advent.preview.seenIntro', '1'));
  await openEditor(page);
  await gift(page, 5).fill('Quà xem trước số 5');
  const [popup] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('button', { name: 'Xem trước' }).click(),
  ]);
  await popup.waitForLoadState();
  expect(popup.url()).toContain('preview=1');
  await popup.getByText('Chạm để mở quà').waitFor();
  await popup.locator('.scene-start').click({ position: { x: 200, y: 300 } });
  await popup.waitForFunction(() => window.__app && window.__app.scene === 'sky');
  await popup.getByRole('button', { name: 'Bỏ qua, đến cây thông' }).click();
  await popup.waitForFunction(() => window.__app.scene === 'tree' && document.querySelectorAll('.scene').length === 1);
  await popup.waitForTimeout(400);
  await popup.locator('button.box[data-n="5"]').click();
  await expect(popup.locator('.gift-body')).toHaveText('Quà xem trước số 5');
});

test.describe('cỡ Pixel 7', () => {
  test.use({ viewport: { width: 412, height: 915 } });
  test('mọi ô nhập rộng ít nhất 90% màn hình, không cuộn ngang', async ({ page }) => {
    await openEditor(page);
    const widths = await page.locator('input, textarea:not(.copy-fallback)')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
    expect(widths.length).toBeGreaterThan(26);
    for (const w of widths) expect(w).toBeGreaterThanOrEqual(412 * 0.9);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(412);
  });
});

test('ảnh: trang soạn', async ({ page }, info) => {
  await openEditor(page);
  await page.screenshot({ path: `test-results/shots/${info.project.name}/07-editor.png` });
});

test.describe('cuộn bằng ngón tay', () => {
  // Lỗi thật trên điện thoại: thân trang thành khung cuộn rỗng + overscroll-behavior:none
  // nên cú vuốt bị nuốt, không cuộn xuống được các ô bên dưới.
  test('thân trang không phải khung cuộn riêng, không chặn chuyển cú vuốt', async ({ page }) => {
    await openEditor(page);
    const s = await page.evaluate(() => {
      const h = getComputedStyle(document.documentElement), b = getComputedStyle(document.body);
      return { bodyY: b.overflowY, bodyOver: b.overscrollBehaviorY, htmlOver: h.overscrollBehaviorY };
    });
    expect(s.bodyY).toBe('visible');
    expect(s.bodyOver).not.toBe('none');
    expect(s.htmlOver).not.toBe('none');
  });

  test('vuốt lên thì trang cuộn xuống, kể cả khi bắt đầu vuốt trên một ô nhập', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'giả lập chạm qua CDP chỉ có ở Chromium');
    await openEditor(page);
    await expect(gift(page, 1)).toBeVisible();
    const cdp = await page.context().newCDPSession(page);
    const swipe = async (x, y) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let i = 1; i <= 15; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - i * 25 }] });
        await page.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(500);
    };
    await swipe(200, 600);
    const y1 = await page.evaluate(() => scrollY);
    expect(y1).toBeGreaterThan(200);

    await page.evaluate(() => scrollTo(0, 1500));
    const box = await gift(page, 3).boundingBox();
    const startY = Math.min(650, Math.max(450, box ? box.y + 20 : 600));
    await swipe(200, startY);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(1700);
  });
});
