import { readFileSync } from 'node:fs';
import { encodeContent, normalizeContent } from '../../src/content/codec.js';

export const MESSENGER_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/MessengerForiOS;FBAV/480.0.0.40.108;FBBV/123;FBDV/iPhone12,1;FBMD/iPhone;FBSN/iOS;FBSV/18.2;FBSS/2;FBCR/;FBID/phone;FBLC/vi_VN;FBOP/5]';

export function sampleContent(overrides = {}) {
  return normalizeContent({
    intro: ['Đêm nay trời lạnh lắm', 'nhưng có một điều ấm áp', 'đang chờ cậu mở ra...'],
    letter: {
      greeting: 'Gửi người thương,',
      body: 'Giáng sinh này mình cùng ngắm phố lên đèn nhé. Cảm ơn vì đã luôn ở bên cạnh.',
      signature: 'Thương nhiều ♡',
    },
    gifts: Array.from({ length: 24 }, (_, i) => `Món quà số ${i + 1}: một buổi hẹn hò 🍿`),
    finale: 'Giáng sinh vui vẻ, mãi thương nhau nhé!',
    ...overrides,
  });
}

/** Chặn request content.dat và trả về nội dung đã mã hóa. */
export async function withContent(page, content) {
  await page.route('**/content.dat*', (route) =>
    route.fulfill({ status: 200, contentType: 'text/plain', body: encodeContent(content) }));
}

/** Lỗi console, bỏ qua thông báo tải tài nguyên 404 cố ý. */
export function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource/i.test(m.text())) errors.push(m.text());
  });
  return errors;
}

export const scene = (page) => page.evaluate(() => window.__app && window.__app.scene);

export async function waitScene(page, name, timeout = 15000) {
  await page.waitForFunction((n) => window.__app && window.__app.scene === n, name, { timeout });
}

/** Mở trang ở chế độ test và chạm để bắt đầu. */
export async function startApp(page, { content = sampleContent(), query = '' } = {}) {
  if (content) await withContent(page, content);
  await page.goto('./?test=1' + query);
  await page.getByText('Chạm để mở quà').waitFor({ state: 'visible' });
  await page.locator('.scene-start').click({ position: { x: 200, y: 300 } });
}

/** Đi thẳng tới cây thông qua nút bỏ qua (giả lập đã xem phần đầu). */
export async function toTree(page, opts = {}) {
  await page.addInitScript(() => localStorage.setItem('advent.v1.seenIntro', '1'));
  await startApp(page, opts);
  await waitScene(page, 'sky');
  await page.getByRole('button', { name: 'Bỏ qua, đến cây thông' }).click();
  await waitScene(page, 'tree');
  await page.waitForFunction(() => document.querySelectorAll('.scene').length === 1);
  await page.waitForTimeout(400);
}

/** Mật khẩu trang soạn: không nằm trong repo; đọc từ EDITOR_PASS hoặc file ngoài repo. */
export function editorPass() {
  if (process.env.EDITOR_PASS) return process.env.EDITOR_PASS;
  try { return readFileSync(new URL('../../../noi-dung-rieng/editor-pass.txt', import.meta.url), 'utf8').trim(); } catch { return ''; }
}
