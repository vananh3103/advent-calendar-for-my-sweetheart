# Advent Calendar Giáng sinh

Một trang web nhỏ làm quà Giáng sinh: chạm để bắt đầu, sao băng, lời dẫn, phong thư có dấu sáp, lá thư, rồi cây thông 24 hộp quà.

## Chạy trên máy

```bash
npm install
npm run dev        # mở trên máy và qua wifi (cổng 5173)
npm test           # unit test (Vitest)
npm run e2e        # test giao diện (Playwright: WebKit cỡ iPhone 11, Chromium cỡ Pixel 7)
npm run build      # dựng vào dist/
```

## Cập nhật nội dung

1. Mở trang soạn `soan.html`, viết nội dung. Bản nháp tự lưu trên máy, bấm **Xem trước** để xem thử.
2. Bấm **Sao chép nội dung**, dán vào chat với Claude.
3. Văn bản được lưu ở thư mục ngoài repo, rồi mã hóa thành `public/content.dat`:

   ```bash
   node scripts/encode-content.mjs <file-văn-bản>
   ```

4. Commit và push lên `main`. GitHub Actions tự dựng và đăng lên GitHub Pages.

Trước khi phát hành, `public/content.dat` chỉ chứa nội dung trống (`node scripts/encode-content.mjs --empty`).

## Quy trình phát hành

1. Dán nội dung (bấm **Sao chép nội dung** ở trang soạn) vào chat với Claude.
2. Claude lưu văn bản vào `../noi-dung-rieng/content.txt` (ngoài repo, không bao giờ được đẩy lên).
3. Khi nhắn "phát hành", Claude chạy:

   ```bash
   node scripts/encode-content.mjs ../noi-dung-rieng/content.txt
   git add public/content.dat
   git commit -m "content: release"
   git push
   ```

4. Chờ GitHub Actions chạy xong, mở trang thật và kiểm tra nội dung đã đổi (giải mã `content.dat` ra đúng nội dung).

Mật khẩu trang soạn chỉ lưu dưới dạng mã băm SHA-256. Test của trang soạn đọc mật khẩu từ biến `EDITOR_PASS` hoặc file `../noi-dung-rieng/editor-pass.txt`.

## Ghi công

- Nhạc: "Jingle Bells Calm" của Kevin MacLeod (incompetech.com), giấy phép CC BY 4.0.
- Font: Great Vibes, Itim, Borel (SIL Open Font License 1.1), đóng gói qua `@fontsource`.
- Hình vẽ hộp quà, bao thư và dấu sáp được vẽ bằng SVG cho dự án này.
