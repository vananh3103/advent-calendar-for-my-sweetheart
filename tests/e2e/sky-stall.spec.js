// Trình duyệt ngừng vẽ canvas (tab ẩn, Messenger tạm dừng trang...) thì màn sao băng
// vẫn phải tự sang lời dẫn, không đứng mãi.
import { test } from '@playwright/test';
import { startApp, waitScene } from './helpers.js';

test('màn sao băng vẫn sang lời dẫn khi trang bị ẩn giữa chừng', async ({ page }) => {
  await startApp(page);
  await waitScene(page, 'sky');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await waitScene(page, 'intro', 10000);
});
