// Chụp ảnh từng màn để soát bằng mắt (test-results/shots/<dự án>/...).
import { test } from '@playwright/test';
import { withContent, sampleContent, MESSENGER_UA } from './helpers.js';

const shot = (page, info, name) =>
  page.screenshot({ path: `test-results/shots/${info.project.name}/${name}.png` });

test('ảnh: màn bắt đầu', async ({ page }, info) => {
  await withContent(page, sampleContent());
  await page.goto('./?test=1');
  await page.getByText('Chạm để mở quà').waitFor();
  await page.waitForTimeout(400);
  await shot(page, info, '01-start');
});

test.describe('ảnh trong Messenger', () => {
  test.use({ userAgent: MESSENGER_UA });
  test('ảnh: màn bắt đầu có gợi ý Safari', async ({ page }, info) => {
    await withContent(page, sampleContent());
    await page.goto('./?test=1');
    await page.getByText('Chạm để mở quà').waitFor();
    await page.waitForTimeout(400);
    await shot(page, info, '01b-start-messenger');
  });
});
